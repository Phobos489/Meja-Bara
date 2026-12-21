# Meja Bara

1. Impor tabel (database `meja_bara` sudah ada): `mysql -u root -p < backend/skema.sql`
2. Jalankan backend: `cd backend && go mod tidy && DB_USER=root DB_PASS=sandi go run .`
   (PowerShell: `$env:DB_PASS="sandi"; go run .`)
3. Jalankan frontend: `npm install && npm run dev`

Produksi: pakai user MySQL khusus (SELECT, INSERT, UPDATE saja), HTTPS lewat reverse proxy, dan payment gateway asli dengan webhook bertanda tangan.

## Pembaruan akun
Jalankan `backend/migrasi.sql` sekali, lalu `go mod tidy && go run .`

## Tambah pesanan, batas ubah 10 detik, estimasi masak
Jalankan `backend/migrasi_pesanan.sql` sekali pada database yang sudah ada (impor baru lewat `meja_bara.sql` sudah termasuk), lalu jalankan ulang backend.
- Pelanggan yang sudah memesan boleh menambah pesanan kapan saja (di tempat: otomatis ke mejanya selama 2 jam).
- Isi pesanan hanya bisa dikurangi, dihapus, atau dibatalkan dalam 10 detik sejak dibayar. Sesudah itu terkunci.
- Estimasi masak per pesanan: hidangan terlama + 1 menit tiap 2 porsi berikutnya. Lama masak tiap menu ada di kolom `menu.menit_masak`.

## Jadwal masak, bawa pulang, tunai
Jalankan `backend/migrasi_tunai.sql` sekali pada database lama, lalu **restart backend Go** (`go run .`). Tanpa restart, jadwal masak tidak terkirim ke browser dan estimasi masak muncul terlalu cepat.
- Reservasi: makanan baru dimasak saat tanggal dan jam reservasi tiba, sebelum itu tidak ada estimasi masak.
- Bawa pulang: jam ambil diketik (mis. 19.30), minimal 1 jam dari waktu memesan. Dimasak menjelang jam ambil.
- Antar online: setelah semua hidangan selesai dimasak, status menjadi "Pesanan dikirim".
- Di tempat: tersedia pembayaran tunai (bayar di kasir).
