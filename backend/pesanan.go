package main

import (
	"fmt"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"time"
)

// pesanan hanya bisa dikurangi atau dibatalkan selama 10 detik sejak dibayar
const batasUbah = 10 * time.Second

func angka(v any) int64 {
	switch n := v.(type) {
	case int:
		return int64(n)
	case int64:
		return n
	case uint64:
		return int64(n)
	}
	return 0
}

// perkiraan memasak: hidangan terlama, ditambah 1 menit tiap 2 porsi berikutnya
func estimasi(terlama, porsi int) int {
	if porsi < 1 {
		return terlama
	}
	return terlama + (porsi-1)/2
}

// tanggal "2006-01-02" dan jam "15.04" (WIB) menjadi waktu
func waktuWIB(tgl, jam string) (time.Time, bool) {
	t, err := time.ParseInLocation("2006-01-02 15:04", tgl+" "+strings.Replace(jam, ".", ":", 1), wib)
	return t, err == nil
}

// pesanan lunas milik akun beserta rinciannya (pesanan yang dibatalkan tidak ditampilkan)
func riwayatPesanan(akunID int64) ([]M, error) {
	ps, err := daftar(`SELECT p.id pid, t.kode, p.tipe, COALESCE(m.kode,'') meja, COALESCE(p.jam_ambil,'') ambil, COALESCE(g.alamat,'') alamat, b.metode,
			p.catatan, p.biaya_kemasan kemasan, p.ongkos_kirim ongkir, t.total,
			TIMESTAMPDIFF(MICROSECOND, b.dibayar_pada, UTC_TIMESTAMP(3)) usia,
			(p.tipe='tempat' AND p.dibuat_pada > UTC_TIMESTAMP() - INTERVAL 2 HOUR) aktif,
			COALESCE(DATE_FORMAT(r.tanggal,'%Y-%m-%d'),'') rtgl, COALESCE(r.jam,'') rjam
		FROM pesanan p JOIN tagihan t ON t.id=p.tagihan_id JOIN pembayaran b ON b.tagihan_id=t.id
		LEFT JOIN reservasi r ON r.id=p.reservasi_id
		LEFT JOIN meja m ON m.id=p.meja_id LEFT JOIN pengantaran g ON g.pesanan_id=p.id
		WHERE t.akun_id=? AND t.status='lunas' AND b.dibayar_pada IS NOT NULL ORDER BY p.id DESC LIMIT 10`, akunID)
	if err != nil {
		return nil, err
	}
	for _, p := range ps {
		pid, usia := angka(p["pid"]), angka(p["usia"])
		item, err := daftar(`SELECT m.kode id, m.nama, r.jumlah, r.harga_satuan harga, m.menit_masak menit
			FROM rincian_pesanan r JOIN menu m ON m.id=r.menu_id WHERE r.pesanan_id=? ORDER BY m.id`, pid)
		if err != nil {
			return nil, err
		}
		paket, err := daftar(`SELECT k.kode id, k.nama, x.jumlah, x.harga_satuan harga, k.jumlah_orang orang,
				(SELECT MAX(mm.menit_masak) FROM isi_paket ip JOIN menu mm ON mm.id=ip.menu_id WHERE ip.paket_id=k.id) menit
			FROM pesanan_paket x JOIN paket_makanan k ON k.id=x.paket_id WHERE x.pesanan_id=? ORDER BY k.id`, pid)
		if err != nil {
			return nil, err
		}
		terlama, porsi := 0, 0
		for _, i := range item {
			terlama = max(terlama, int(angka(i["menit"])))
			porsi += int(angka(i["jumlah"]))
		}
		for _, k := range paket {
			terlama = max(terlama, int(angka(k["menit"])))
			porsi += int(angka(k["orang"]) * angka(k["jumlah"]))
		}
		menit := estimasi(terlama, porsi)
		sisa := max(0, (batasUbah.Microseconds()-usia)/1000)
		p["item"], p["paket"], p["menit"] = item, paket, menit
		p["ubahMs"] = sisa
		// kapan mulai dimasak: reservasi menunggu tanggal dan jamnya, bawa pulang menunggu mendekati jam ambil
		sekarang := time.Now().UnixMilli()
		mulai := sekarang - usia/1000
		tipe, _ := p["tipe"].(string)
		rtgl, _ := p["rtgl"].(string)
		rjam, _ := p["rjam"].(string)
		ambil, _ := p["ambil"].(string)
		switch tipe {
		case "reservasi":
			if t, ok := waktuWIB(rtgl, rjam); ok {
				mulai = max(mulai, t.UnixMilli())
			}
		case "bawa":
			if t, ok := waktuWIB(time.UnixMilli(mulai).In(wib).Format("2006-01-02"), ambil); ok {
				mulai = max(mulai, t.UnixMilli()-int64(menit)*60000)
			}
		}
		p["sekarang"], p["mulai"], p["siap"] = sekarang, mulai, mulai+int64(menit)*60000
		delete(p, "rtgl")
		delete(p, "rjam")
		delete(p, "pid")
		delete(p, "usia")
	}
	return ps, nil
}

type masukanUbah struct {
	Item  map[string]int
	Paket map[string]int
}

// aksi "ubah": kurangi/hapus sebagian isi pesanan. aksi "batal": hapus semuanya.
func ubahPesanan(a akun, kode, aksi string, in masukanUbah) (M, error) {
	if (aksi != "ubah" && aksi != "batal") || len(in.Item) > 30 || len(in.Paket) > 30 {
		return nil, galat("Permintaan tidak dikenal.")
	}
	tx, err := db.Begin()
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	var tagID, pid, usia int64
	var tipe string
	var ongkir int
	if tx.QueryRow(`SELECT t.id, p.id, p.tipe, p.ongkos_kirim, TIMESTAMPDIFF(MICROSECOND, b.dibayar_pada, UTC_TIMESTAMP(3))
		FROM tagihan t JOIN pesanan p ON p.tagihan_id=t.id JOIN pembayaran b ON b.tagihan_id=t.id
		WHERE t.kode=? AND t.akun_id=? AND t.status='lunas' AND b.dibayar_pada IS NOT NULL FOR UPDATE`, kode, a.ID).
		Scan(&tagID, &pid, &tipe, &ongkir, &usia) != nil {
		return nil, galat("Pesanan tidak ditemukan.")
	}
	if usia > batasUbah.Microseconds() {
		return nil, galat("Sudah lebih dari 10 detik, pesanan tidak bisa diubah atau dihapus. Kamu masih bisa menambah pesanan baru.")
	}

	type baris struct{ id, jumlah, harga, orang int }
	muat := func(q string) (map[string]*baris, error) {
		rows, err := tx.Query(q, pid)
		if err != nil {
			return nil, err
		}
		defer rows.Close()
		h := map[string]*baris{}
		for rows.Next() {
			var k string
			b := &baris{}
			if err := rows.Scan(&k, &b.id, &b.jumlah, &b.harga, &b.orang); err != nil {
				return nil, err
			}
			h[k] = b
		}
		return h, rows.Err()
	}
	item, err := muat(`SELECT m.kode, m.id, r.jumlah, r.harga_satuan, 1 FROM rincian_pesanan r JOIN menu m ON m.id=r.menu_id WHERE r.pesanan_id=?`)
	if err != nil {
		return nil, err
	}
	paket, err := muat(`SELECT k.kode, k.id, x.jumlah, x.harga_satuan, k.jumlah_orang FROM pesanan_paket x JOIN paket_makanan k ON k.id=x.paket_id WHERE x.pesanan_id=?`)
	if err != nil {
		return nil, err
	}

	// jumlah baru per baris; "batal" menolkan semuanya
	baru := func(ada map[string]*baris, minta map[string]int) (map[string]int, error) {
		h := map[string]int{}
		for k, b := range ada {
			h[k] = b.jumlah
			if aksi == "batal" {
				h[k] = 0
			}
		}
		if aksi == "ubah" {
			for k, n := range minta {
				if b, ok := ada[k]; !ok || n < 0 || n > b.jumlah {
					return nil, galat("Pesanan hanya bisa dikurangi atau dihapus. Untuk menambah, buat pesanan baru.")
				}
				h[k] = n
			}
		}
		return h, nil
	}
	ni, err := baru(item, in.Item)
	if err != nil {
		return nil, err
	}
	np, err := baru(paket, in.Paket)
	if err != nil {
		return nil, err
	}

	terapkan := func(tabel, kolom string, ada map[string]*baris, nilai map[string]int) (total, porsi int, err error) {
		for k, b := range ada {
			n := nilai[k]
			if n == 0 {
				_, err = tx.Exec(`DELETE FROM `+tabel+` WHERE pesanan_id=? AND `+kolom+`=?`, pid, b.id)
			} else if n != b.jumlah {
				_, err = tx.Exec(`UPDATE `+tabel+` SET jumlah=? WHERE pesanan_id=? AND `+kolom+`=?`, n, pid, b.id)
			}
			if err != nil {
				return
			}
			total += b.harga * n
			porsi += b.orang * n
		}
		return
	}
	t1, p1, err := terapkan("rincian_pesanan", "menu_id", item, ni)
	if err != nil {
		return nil, err
	}
	t2, p2, err := terapkan("pesanan_paket", "paket_id", paket, np)
	if err != nil {
		return nil, err
	}
	porsi := p1 + p2
	if porsi == 0 {
		// semua dihapus: pesanan batal, meja kembali kosong
		if _, err := tx.Exec(`UPDATE tagihan SET status='batal', total=0 WHERE id=?`, tagID); err != nil {
			return nil, err
		}
		return M{"batal": true}, tx.Commit()
	}
	kemasan := 0
	if tipe == "antar" || tipe == "bawa" {
		kemasan = porsi * 2000
	}
	if _, err := tx.Exec(`UPDATE pesanan SET biaya_kemasan=? WHERE id=?`, kemasan, pid); err != nil {
		return nil, err
	}
	if _, err := tx.Exec(`UPDATE tagihan SET total=? WHERE id=?`, t1+t2+kemasan+ongkir, tagID); err != nil {
		return nil, err
	}
	return M{"batal": false}, tx.Commit()
}

func ubah(w http.ResponseWriter, r *http.Request) {
	var in masukanUbah
	if err := baca(w, r, &in); err != nil {
		kirim(w, nil, err)
		return
	}
	a, err := siapa(r)
	if err != nil {
		kirim(w, nil, err)
		return
	}
	v, err := ubahPesanan(a, r.PathValue("kode"), r.PathValue("aksi"), in)
	kirim(w, v, err)
}

var polaJam = regexp.MustCompile(`^([01]?\d|2[0-3])[.:]([0-5]\d)$`)

// jam ambil diketik pelanggan (19.30 atau 19:30): minimal 1 jam dari sekarang, dalam jam buka 11.00-22.00
func jamAmbil(s string, n time.Time) (string, error) {
	m := polaJam.FindStringSubmatch(strings.TrimSpace(s))
	if m == nil {
		return "", galat("Tulis jam ambil seperti 19.30.")
	}
	h, _ := strconv.Atoi(m[1])
	mi, _ := strconv.Atoi(m[2])
	if h < 11 || h > 22 || (h == 22 && mi > 0) {
		return "", galat("Jam ambil harus antara 11.00 dan 22.00.")
	}
	if time.Date(n.Year(), n.Month(), n.Day(), h, mi, 0, 0, wib).Before(n.Add(time.Hour)) {
		return "", galat("Jam ambil paling cepat 1 jam dari waktu memesan.")
	}
	return fmt.Sprintf("%02d.%02d", h, mi), nil
}
