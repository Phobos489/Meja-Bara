package main

import (
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"golang.org/x/crypto/bcrypt"
)

type akun struct {
	ID       int64
	Nama, Hp string
}

func siapa(r *http.Request) (a akun, err error) {
	c, e := r.Cookie("sesi")
	if e != nil || db.QueryRow(`SELECT a.id,a.nama,a.no_hp FROM sesi s JOIN akun a ON a.id=s.akun_id
		WHERE s.token_hash=? AND s.kedaluwarsa_pada>UTC_TIMESTAMP()`, hash(c.Value)).Scan(&a.ID, &a.Nama, &a.Hp) != nil {
		return a, galat("Silakan masuk ke akunmu dulu.")
	}
	return a, nil
}

func cookie(w http.ResponseWriter, nilai string, umur int) {
	http.SetCookie(w, &http.Cookie{Name: "sesi", Value: nilai, Path: "/api", MaxAge: umur,
		HttpOnly: true, SameSite: http.SameSiteStrictMode, Secure: os.Getenv("HTTPS") == "1"})
}

var (
	kunci sync.Mutex
	gagal = map[string]int{}
	sejak = time.Now()
)

// maksimal 5 percobaan per nomor HP tiap 15 menit
func bolehCoba(hp string) bool {
	kunci.Lock()
	defer kunci.Unlock()
	if time.Since(sejak) > 15*time.Minute {
		gagal, sejak = map[string]int{}, time.Now()
	}
	gagal[hp]++
	return gagal[hp] <= 5
}

func masuk(w http.ResponseWriter, r *http.Request) {
	var in struct{ Nama, Hp, Sandi string }
	if err := baca(w, r, &in); err != nil {
		kirim(w, nil, err)
		return
	}
	v, err := func() (M, error) {
		in.Nama, in.Hp = strings.TrimSpace(in.Nama), strings.NewReplacer(" ", "", "-", "").Replace(in.Hp)
		if !polaHP.MatchString(in.Hp) || len(in.Sandi) < 8 || len(in.Sandi) > 72 {
			return nil, galat("Isi nomor HP yang benar dan kata sandi minimal 8 karakter.")
		}
		if !bolehCoba(in.Hp) {
			return nil, galat("Terlalu banyak percobaan. Coba lagi 15 menit lagi.")
		}
		var id int64
		if strings.HasSuffix(r.URL.Path, "daftar") {
			if !namaSah(in.Nama) {
				return nil, galat("Isi namamu.")
			}
			h, err := bcrypt.GenerateFromPassword([]byte(in.Sandi), bcrypt.DefaultCost)
			if err != nil {
				return nil, err
			}
			res, err := db.Exec(`INSERT INTO akun (nama,no_hp,sandi_hash) VALUES (?,?,?)`, in.Nama, in.Hp, h)
			if err != nil {
				return nil, galat("Pendaftaran gagal. Nomor mungkin sudah terdaftar.")
			}
			if id, err = res.LastInsertId(); err != nil {
				return nil, err
			}
		} else {
			var h []byte
			if db.QueryRow(`SELECT id,sandi_hash FROM akun WHERE no_hp=?`, in.Hp).Scan(&id, &h) != nil || bcrypt.CompareHashAndPassword(h, []byte(in.Sandi)) != nil {
				return nil, galat("Nomor HP atau kata sandi salah.")
			}
		}
		token := acak(32)
		if _, err := db.Exec(`INSERT INTO sesi VALUES (?,?,UTC_TIMESTAMP() + INTERVAL 7 DAY)`, hash(token), id); err != nil {
			return nil, err
		}
		cookie(w, token, 7*24*3600)
		return M{"ok": true}, nil
	}()
	kirim(w, v, err)
}

func keluar(w http.ResponseWriter, r *http.Request) {
	if c, err := r.Cookie("sesi"); err == nil {
		db.Exec(`DELETE FROM sesi WHERE token_hash=?`, hash(c.Value))
	}
	cookie(w, "", -1)
	kirim(w, M{"ok": true}, nil)
}

// data milik akun yang sedang masuk saja
func saya(w http.ResponseWriter, r *http.Request) {
	a, err := siapa(r)
	if err != nil {
		kirim(w, M{"akun": nil}, nil)
		return
	}
	bersihkan()
	resv, err := daftar(`SELECT t.kode, m.kode meja, m.kursi, DATE_FORMAT(r.tanggal,'%Y-%m-%d') tanggal, r.jam, t.total biaya
		FROM reservasi r JOIN tagihan t ON t.id=r.tagihan_id JOIN meja m ON m.id=r.meja_id
		WHERE t.akun_id=? AND t.status='lunas' AND r.tanggal>=? ORDER BY r.tanggal, r.jam`, a.ID, time.Now().In(wib).Format("2006-01-02"))
	if err != nil {
		kirim(w, nil, err)
		return
	}
	pesan, err := riwayatPesanan(a.ID)
	if err != nil {
		kirim(w, nil, err)
		return
	}
	kirim(w, M{"akun": M{"nama": a.Nama, "hp": a.Hp}, "reservasi": resv, "pesanan": pesan}, nil)
}
