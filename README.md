# Meja Bara

Aplikasi web restoran untuk melihat buku menu, reservasi meja, dan memesan makanan.

## Fitur

- Buku menu interaktif dan meja putar di halaman depan
- Reservasi meja lewat denah, dengan paket reservasi
- Pesanan di tempat, lewat reservasi, antar online, atau bawa pulang
- Paket makanan dan estimasi waktu masak
- Daftar dan masuk akun
- Simulasi pembayaran (QRIS, virtual account, e-wallet, kartu, tunai untuk di tempat)
- Tampilan responsif untuk HP dan desktop

> Pembayaran hanya simulasi. Tidak ada uang yang ditarik, jadi jangan isi data kartu asli.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | React 18, Vite 5, Framer Motion, komponen React Bits |
| Backend | Go |
| Database | MySQL / MariaDB |

## Struktur folder

```
Meja-Bara/
├── backend/    # API Go dan file database (meja_bara.sql)
└── frontend/   # aplikasi React
```

## Cara menjalankan

Siapkan Node.js 18 atau lebih baru, Go 1.22 atau lebih baru, dan MySQL/MariaDB (misalnya XAMPP).

### 1. Database

Buat database bernama `meja_bara`, lalu impor `backend/meja_bara.sql` lewat phpMyAdmin.

### 2. Backend

```bash
cd backend
go run .
```

Jika user MySQL memakai password, atur dulu variabelnya (PowerShell):

```powershell
$env:DB_PASS="password_kamu"; go run .
```

| Variabel | Bawaan | Keterangan |
|---|---|---|
| `DB_USER` | `root` | user database |
| `DB_PASS` | (kosong) | password database |
| `DB_ADDR` | `127.0.0.1:3306` | alamat database |
| `ALAMAT` | `127.0.0.1:8080` | alamat server API |
| `HTTPS` | (kosong) | isi `1` jika memakai HTTPS |

### 3. Frontend

Buka terminal baru:

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173`.

## Pembuat

Rio Syamsuri ([@Phobos489](https://github.com/Phobos489))
