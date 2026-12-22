package main

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"errors"
	"log"
	"net"
	"net/http"
	"os"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/go-sql-driver/mysql"
)

var (
	db     *sql.DB
	wib    = time.FixedZone("WIB", 7*3600)
	jamSah = map[string]bool{"12.00": true, "13.00": true, "15.00": true, "18.00": true, "19.00": true, "20.00": true}
	polaHP = regexp.MustCompile(`^[0-9+ -]{9,20}$`)
)

type M = map[string]any

// galat yang aman ditampilkan ke pengguna
type galat string

func (g galat) Error() string { return string(g) }

func env(k, d string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return d
}

func acak(n int) string {
	b := make([]byte, n)
	if _, err := rand.Read(b); err != nil {
		panic(err)
	}
	return hex.EncodeToString(b)
}

func hash(s string) string { h := sha256.Sum256([]byte(s)); return hex.EncodeToString(h[:]) }

func kirim(w http.ResponseWriter, v any, err error) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Cache-Control", "no-store")
	if err != nil {
		var g galat
		var me *mysql.MySQLError
		kode, pesan := 500, "Terjadi kesalahan di server."
		if errors.As(err, &g) {
			kode, pesan = 400, string(g)
		} else if errors.As(err, &me) && me.Number == 1062 {
			kode, pesan = 409, "Meja baru saja dipesan orang lain."
		} else {
			log.Println(err)
		}
		w.WriteHeader(kode)
		v = M{"galat": pesan}
	}
	json.NewEncoder(w).Encode(v)
}

func baca(w http.ResponseWriter, r *http.Request, v any) error {
	// wajib JSON: formulir dari situs lain tidak bisa mengirimnya tanpa preflight
	if !strings.HasPrefix(r.Header.Get("Content-Type"), "application/json") {
		return galat("Format permintaan salah.")
	}
	d := json.NewDecoder(http.MaxBytesReader(w, r.Body, 8<<10))
	d.DisallowUnknownFields()
	if d.Decode(v) != nil {
		return galat("Data tidak valid.")
	}
	return nil
}

func daftar(q string, args ...any) ([]M, error) {
	rows, err := db.Query(q, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	kol, err := rows.ColumnTypes()
	if err != nil {
		return nil, err
	}
	hasil := []M{}
	for rows.Next() {
		v := make([]any, len(kol))
		p := make([]any, len(kol))
		for i := range v {
			p[i] = &v[i]
		}
		if err := rows.Scan(p...); err != nil {
			return nil, err
		}
		m := M{}
		for i, k := range kol {
			if b, ok := v[i].([]byte); ok {
				if strings.Contains(k.DatabaseTypeName(), "INT") {
					v[i], _ = strconv.Atoi(string(b))
				} else {
					v[i] = string(b)
				}
			}
			m[k.Name()] = v[i]
		}
		hasil = append(hasil, m)
	}
	return hasil, rows.Err()
}

func katalog(w http.ResponseWriter, r *http.Request) {
	hasil := M{}
	for k, q := range map[string]string{
		"menu":      `SELECT m.kode id, m.nama, m.harga, k.nama kat, m.keterangan info, m.menit_masak menit FROM menu m JOIN kategori k ON k.id=m.kategori_id ORDER BY m.id`,
		"paketResv": `SELECT kode id, nama, harga, jumlah_orang orang, minimal_orang min, keterangan info FROM paket_reservasi ORDER BY id`,
		"paketMakan": `SELECT p.kode id, p.nama, p.jumlah_orang orang, p.harga, CAST(SUM(m.harga*i.jumlah) AS UNSIGNED) normal, MAX(m.menit_masak) menit,
			GROUP_CONCAT(CONCAT(i.jumlah,' ',m.nama) SEPARATOR ', ') isi FROM paket_makanan p JOIN isi_paket i ON i.paket_id=p.id JOIN menu m ON m.id=i.menu_id GROUP BY p.id ORDER BY p.id`,
		"meja":  `SELECT kode id, kursi FROM meja ORDER BY id`,
		"tarif": `SELECT kursi, tarif FROM ukuran_meja`,
	} {
		v, err := daftar(q)
		if err != nil {
			kirim(w, nil, err)
			return
		}
		hasil[k] = v
	}
	kirim(w, hasil, nil)
}

func bersihkan() {
	_, err := db.Exec(`UPDATE tagihan t LEFT JOIN reservasi r ON r.tagihan_id=t.id SET t.status='kedaluwarsa', r.aktif=NULL
		WHERE t.status='menunggu' AND t.kedaluwarsa_pada < UTC_TIMESTAMP()`)
	if err != nil {
		log.Println(err)
	}
}

// meja yang dipakai hari ini: reservasi aktif atau pesanan di tempat 2 jam terakhir
const dipakaiHariIni = `SELECT meja_id FROM reservasi WHERE aktif=1 AND tanggal=?
	UNION SELECT p.meja_id FROM pesanan p JOIN tagihan t ON t.id=p.tagihan_id
	WHERE p.tipe='tempat' AND t.status IN ('menunggu','lunas') AND p.dibuat_pada > UTC_TIMESTAMP() - INTERVAL 2 HOUR`

func mejaTerisi(w http.ResponseWriter, r *http.Request) {
	bersihkan()
	tgl, jam := r.URL.Query().Get("tanggal"), r.URL.Query().Get("jam")
	var v []M
	var err error
	if jam == "" {
		v, err = daftar(`SELECT kode FROM meja WHERE id IN (`+dipakaiHariIni+`)`, time.Now().In(wib).Format("2006-01-02"))
	} else {
		v, err = daftar(`SELECT m.kode FROM meja m JOIN reservasi r ON r.meja_id=m.id WHERE r.aktif=1 AND r.tanggal=? AND r.jam=?`, tgl, jam)
	}
	kirim(w, v, err)
}

func buatTagihan(tx *sql.Tx, akunID int64, total int) (int64, M, error) {
	// batasi tagihan menggantung agar satu akun tidak memborong meja
	var n int
	if err := tx.QueryRow(`SELECT COUNT(*) FROM tagihan WHERE akun_id=? AND status='menunggu'`, akunID).Scan(&n); err != nil {
		return 0, nil, err
	}
	if n >= 3 {
		return 0, nil, galat("Selesaikan dulu tagihanmu yang belum dibayar (tunggu 15 menit).")
	}
	kode, token := acak(8), acak(32)
	batas := time.Now().UTC().Add(15 * time.Minute)
	res, err := tx.Exec(`INSERT INTO tagihan (kode,token_hash,total,kedaluwarsa_pada,akun_id) VALUES (?,?,?,?,?)`, kode, hash(token), total, batas, akunID)
	if err != nil {
		return 0, nil, err
	}
	id, err := res.LastInsertId()
	return id, M{"kode": kode, "token": token, "total": total, "batas": batas}, err
}

func pelanggan(tx *sql.Tx, nama, hp string) (int64, error) {
	res, err := tx.Exec(`INSERT INTO pelanggan (nama,no_hp) VALUES (?,NULLIF(?,''))`, nama, hp)
	if err != nil {
		return 0, err
	}
	return res.LastInsertId()
}

func namaSah(s string) bool { n := len([]rune(s)); return n > 0 && n <= 80 }

func reservasi(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Nama, Tanggal, Jam, Meja, Paket string
		Tamu                            int
	}
	if err := baca(w, r, &in); err != nil {
		kirim(w, nil, err)
		return
	}
	a, err := siapa(r)
	if err != nil {
		kirim(w, nil, err)
		return
	}
	in.Nama = a.Nama
	bersihkan()
	v, err := func() (M, error) {
		in.Nama = strings.TrimSpace(in.Nama)
		n := time.Now().In(wib)
		hariIni := time.Date(n.Year(), n.Month(), n.Day(), 0, 0, 0, 0, wib)
		tgl, err := time.ParseInLocation("2006-01-02", in.Tanggal, wib)
		if err != nil || !tgl.After(hariIni) || tgl.After(hariIni.AddDate(0, 0, 14)) || !jamSah[in.Jam] || !namaSah(in.Nama) || in.Tamu < 1 || in.Tamu > 6 {
			return nil, galat("Data reservasi tidak valid.")
		}
		tx, err := db.Begin()
		if err != nil {
			return nil, err
		}
		defer tx.Rollback()
		var paketID, harga int
		var orang, min sql.NullInt64
		if tx.QueryRow(`SELECT id,harga,jumlah_orang,minimal_orang FROM paket_reservasi WHERE kode=?`, in.Paket).Scan(&paketID, &harga, &orang, &min) != nil ||
			(orang.Valid && int(orang.Int64) != in.Tamu) || (min.Valid && in.Tamu < int(min.Int64)) {
			return nil, galat("Paket tidak sesuai jumlah tamu.")
		}
		var mejaID, tarif int
		if tx.QueryRow(`SELECT m.id,u.tarif FROM meja m JOIN ukuran_meja u ON u.kursi=m.kursi WHERE m.kode=? AND m.kursi=?`, in.Meja, (in.Tamu+1)/2*2).Scan(&mejaID, &tarif) != nil {
			return nil, galat("Meja tidak sesuai.")
		}
		if harga == 0 {
			harga = tarif
		}
		tag, hasil, err := buatTagihan(tx, a.ID, harga)
		if err != nil {
			return nil, err
		}
		pel, err := pelanggan(tx, in.Nama, "")
		if err != nil {
			return nil, err
		}
		if _, err = tx.Exec(`INSERT INTO reservasi (tagihan_id,pelanggan_id,meja_id,paket_id,tanggal,jam,jumlah_tamu) VALUES (?,?,?,?,?,?,?)`,
			tag, pel, mejaID, paketID, in.Tanggal, in.Jam, in.Tamu); err != nil {
			return nil, err
		}
		return hasil, tx.Commit()
	}()
	kirim(w, v, err)
}

type masukanPesanan struct {
	Tipe, Meja, Nama, Hp, Alamat, Ambil, Catatan, ReservasiKode string
	Paket                                                             map[string]int
	Item                                                                              map[string]int
}

func simpanPesanan(a akun, in masukanPesanan) (M, error) {
	in.Nama, in.Hp = a.Nama, a.Hp
	in.Nama, in.Alamat, in.Catatan = strings.TrimSpace(in.Nama), strings.TrimSpace(in.Alamat), strings.TrimSpace(in.Catatan)
	if len([]rune(in.Catatan)) > 200 || len([]rune(in.Alamat)) > 255 || len(in.Item) > 30 {
		return nil, galat("Data terlalu panjang.")
	}
	// READ COMMITTED agar pengecekan meja setelah FOR UPDATE membaca data terbaru
	tx, err := db.BeginTx(context.Background(), &sql.TxOptions{Isolation: sql.LevelReadCommitted})
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	// semua harga dihitung dari database, bukan dari browser
	type baris struct{ id, jumlah, harga int }
	var isi []baris
	total, porsi := 0, 0
	for kode, jml := range in.Item {
		b := baris{jumlah: jml}
		if jml < 1 || jml > 50 || tx.QueryRow(`SELECT id,harga FROM menu WHERE kode=?`, kode).Scan(&b.id, &b.harga) != nil {
			return nil, galat("Menu atau jumlah tidak valid.")
		}
		isi = append(isi, b)
		total += b.harga * jml
		porsi += jml
	}
	var mejaID, resvID, pelID, ambil any
	var paket []baris
	for kode, jml := range in.Paket {
		b := baris{jumlah: jml}
		var orang int
		if jml < 1 || jml > 100 || tx.QueryRow(`SELECT id,harga,jumlah_orang FROM paket_makanan WHERE kode=?`, kode).Scan(&b.id, &b.harga, &orang) != nil {
			return nil, galat("Paket atau jumlah tidak valid.")
		}
		paket = append(paket, b)
		total += b.harga * jml
		porsi += orang * jml
	}
	if porsi == 0 {
		return nil, galat("Pesanan masih kosong.")
	}
	kemasan, ongkir := 0, 0
	switch in.Tipe {
	case "tempat":
		var id, dipakai int
		if tx.QueryRow(`SELECT id FROM meja WHERE kode=? FOR UPDATE`, in.Meja).Scan(&id) != nil {
			return nil, galat("Meja tidak sesuai.")
		}
		// meja yang sedang dipakai akun ini sendiri boleh dipesani lagi (tambah pesanan)
		if err := tx.QueryRow(`SELECT COUNT(*) FROM (`+dipakaiHariIni+`) x WHERE meja_id=? AND meja_id NOT IN (
			SELECT p.meja_id FROM pesanan p JOIN tagihan t ON t.id=p.tagihan_id
			WHERE t.akun_id=? AND t.status='lunas' AND p.tipe='tempat' AND p.meja_id IS NOT NULL AND p.dibuat_pada > UTC_TIMESTAMP() - INTERVAL 2 HOUR)`,
			time.Now().In(wib).Format("2006-01-02"), id, a.ID).Scan(&dipakai); err != nil {
			return nil, err
		}
		if dipakai > 0 {
			return nil, galat("Meja sedang dipakai.")
		}
		mejaID = id
	case "reservasi":
		var id, meja int
		if tx.QueryRow(`SELECT r.id,m.id FROM reservasi r JOIN tagihan t ON t.id=r.tagihan_id JOIN meja m ON m.id=r.meja_id
			WHERE t.kode=? AND t.akun_id=? AND t.status='lunas'`, in.ReservasiKode, a.ID).Scan(&id, &meja) != nil {
			return nil, galat("Reservasi tidak valid.")
		}
		resvID, mejaID = id, meja
	case "antar", "bawa":
		if !namaSah(in.Nama) {
			return nil, galat("Isi nama penerima.")
		}
		kemasan = porsi * 2000
		hp := ""
		if in.Tipe == "antar" {
			if !polaHP.MatchString(in.Hp) || in.Alamat == "" {
				return nil, galat("Nomor HP atau alamat tidak valid.")
			}
			hp, ongkir = in.Hp, 12000
		} else if jm, err := jamAmbil(in.Ambil, time.Now().In(wib)); err != nil {
			return nil, err
		} else {
			ambil = jm
		}
		id, err := pelanggan(tx, in.Nama, hp)
		if err != nil {
			return nil, err
		}
		pelID = id
	default:
		return nil, galat("Tipe pesanan tidak dikenal.")
	}
	tag, hasil, err := buatTagihan(tx, a.ID, total+kemasan+ongkir)
	if err != nil {
		return nil, err
	}
	res, err := tx.Exec(`INSERT INTO pesanan (tagihan_id,pelanggan_id,tipe,meja_id,reservasi_id,biaya_kemasan,ongkos_kirim,jam_ambil,catatan,dibuat_pada)
		VALUES (?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP())`, tag, pelID, in.Tipe, mejaID, resvID, kemasan, ongkir, ambil, in.Catatan)
	if err != nil {
		return nil, err
	}
	pid, err := res.LastInsertId()
	if err != nil {
		return nil, err
	}
	for _, b := range paket {
		if _, err := tx.Exec(`INSERT INTO pesanan_paket VALUES (?,?,?,?)`, pid, b.id, b.jumlah, b.harga); err != nil {
			return nil, err
		}
	}
	for _, b := range isi {
		if _, err := tx.Exec(`INSERT INTO rincian_pesanan VALUES (?,?,?,?)`, pid, b.id, b.jumlah, b.harga); err != nil {
			return nil, err
		}
	}
	if in.Tipe == "antar" {
		if _, err := tx.Exec(`INSERT INTO pengantaran VALUES (?,?)`, pid, in.Alamat); err != nil {
			return nil, err
		}
	}
	return hasil, tx.Commit()
}

func pesanan(w http.ResponseWriter, r *http.Request) {
	var in masukanPesanan
	if err := baca(w, r, &in); err != nil {
		kirim(w, nil, err)
		return
	}
	a, err := siapa(r)
	if err != nil {
		kirim(w, nil, err)
		return
	}
	bersihkan()
	v, err := simpanPesanan(a, in)
	kirim(w, v, err)
}

// SIMULASI: di produksi, status lunas hanya boleh diubah oleh webhook payment gateway
func bayar(w http.ResponseWriter, r *http.Request) {
	var in struct{ Metode string }
	if err := baca(w, r, &in); err != nil {
		kirim(w, nil, err)
		return
	}
	a, err := siapa(r)
	if err != nil {
		kirim(w, nil, err)
		return
	}
	bersihkan()
	v, err := func() (M, error) {
		tx, err := db.Begin()
		if err != nil {
			return nil, err
		}
		defer tx.Rollback()
		var id int64
		var status string
		if tx.QueryRow(`SELECT id,status FROM tagihan WHERE kode=? AND token_hash=? AND akun_id=? FOR UPDATE`, r.PathValue("kode"), hash(r.Header.Get("X-Token")), a.ID).Scan(&id, &status) != nil || status != "menunggu" {
			return nil, galat("Tagihan tidak ditemukan, sudah dibayar, atau kedaluwarsa.")
		}
		if r.PathValue("aksi") == "metode" {
			if !map[string]bool{"qris": true, "va": true, "ewallet": true, "kartu": true, "cash": true}[in.Metode] {
				return nil, galat("Metode pembayaran tidak dikenal.")
			}
			if in.Metode == "cash" {
				// tunai hanya untuk pesanan di tempat
				var tipe string
				if tx.QueryRow(`SELECT tipe FROM pesanan WHERE tagihan_id=?`, id).Scan(&tipe) != nil || tipe != "tempat" {
					return nil, galat("Pembayaran tunai hanya untuk pesanan di tempat.")
				}
			}
			n, _ := strconv.ParseUint(acak(6), 16, 64)
			nomor := "8808" + strconv.FormatUint(n, 10)
			if in.Metode == "cash" {
				nomor = "TUNAI"
			}
			if _, err := tx.Exec(`INSERT INTO pembayaran (tagihan_id,metode,nomor_bayar) VALUES (?,?,?)
				ON DUPLICATE KEY UPDATE metode=VALUES(metode), nomor_bayar=VALUES(nomor_bayar)`, id, in.Metode, nomor); err != nil {
				return nil, err
			}
			return M{"nomor": nomor}, tx.Commit()
		}
		res, err := tx.Exec(`UPDATE pembayaran SET dibayar_pada=UTC_TIMESTAMP(3) WHERE tagihan_id=?`, id)
		if err != nil {
			return nil, err
		}
		if n, _ := res.RowsAffected(); n == 0 {
			return nil, galat("Pilih metode pembayaran dulu.")
		}
		if _, err := tx.Exec(`UPDATE tagihan SET status='lunas' WHERE id=?`, id); err != nil {
			return nil, err
		}
		return M{"status": "lunas"}, tx.Commit()
	}()
	kirim(w, v, err)
}

// batas 120 permintaan per menit per IP
func batasi(h http.Handler) http.Handler {
	var mu sync.Mutex
	hitung, mulai := map[string]int{}, time.Now()
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ip, _, _ := net.SplitHostPort(r.RemoteAddr)
		// di Vercel, IP asli pengunjung ada di header ini
		if f := r.Header.Get("X-Forwarded-For"); os.Getenv("VERCEL") == "1" && f != "" {
			ip = strings.TrimSpace(strings.Split(f, ",")[0])
		}
		mu.Lock()
		if time.Since(mulai) > time.Minute {
			hitung, mulai = map[string]int{}, time.Now()
		}
		hitung[ip]++
		n := hitung[ip]
		mu.Unlock()
		if n > 120 {
			http.Error(w, `{"galat":"Terlalu banyak permintaan."}`, 429)
			return
		}
		h.ServeHTTP(w, r)
	})
}

func main() {
	c := mysql.NewConfig()
	c.User, c.Passwd = env("DB_USER", "root"), os.Getenv("DB_PASS")
	c.Net, c.Addr, c.DBName = "tcp", env("DB_ADDR", "127.0.0.1:3306"), "meja_bara"
	c.TLSConfig = os.Getenv("DB_TLS") // "true" untuk database di cloud
	var err error
	if db, err = sql.Open("mysql", c.FormatDSN()); err != nil {
		log.Fatal(err)
	}
	if err = db.Ping(); err != nil {
		log.Fatal(err)
	}
	db.SetMaxOpenConns(20)
	db.SetConnMaxLifetime(3 * time.Minute)

	mux := http.NewServeMux()
	mux.HandleFunc("POST /api/daftar", masuk)
	mux.HandleFunc("POST /api/masuk", masuk)
	mux.HandleFunc("POST /api/keluar", keluar)
	mux.HandleFunc("GET /api/saya", saya)
	mux.HandleFunc("GET /api/katalog", katalog)
	mux.HandleFunc("GET /api/meja-terisi", mejaTerisi)
	mux.HandleFunc("POST /api/reservasi", reservasi)
	mux.HandleFunc("POST /api/pesanan", pesanan)
	mux.HandleFunc("POST /api/pesanan/{kode}/{aksi}", ubah)
	mux.HandleFunc("POST /api/tagihan/{kode}/{aksi}", bayar)

	alamat := env("ALAMAT", "127.0.0.1:8080")
	if port := os.Getenv("PORT"); port != "" { // diisi oleh hosting
		alamat = ":" + port
	}
	s := &http.Server{Addr: alamat, Handler: batasi(mux), ReadTimeout: 10 * time.Second, WriteTimeout: 15 * time.Second, IdleTimeout: time.Minute}
	log.Println("Server berjalan di", s.Addr)
	log.Fatal(s.ListenAndServe())
}