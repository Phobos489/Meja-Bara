-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 21 Des 2026 pada 13.24
-- Versi server: 10.4.27-MariaDB
-- Versi PHP: 8.2.0

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `meja_bara`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `akun`
--

CREATE TABLE `akun` (
  `id` bigint(20) NOT NULL,
  `nama` varchar(80) NOT NULL,
  `no_hp` varchar(20) NOT NULL,
  `sandi_hash` char(60) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `akun`
--


-- --------------------------------------------------------

--
-- Struktur dari tabel `isi_paket`
--

CREATE TABLE `isi_paket` (
  `paket_id` int(11) NOT NULL,
  `menu_id` int(11) NOT NULL,
  `jumlah` tinyint(4) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `isi_paket`
--

INSERT INTO `isi_paket` (`paket_id`, `menu_id`, `jumlah`) VALUES
(1, 2, 1),
(1, 3, 1),
(1, 7, 2),
(2, 1, 1),
(2, 4, 1),
(2, 5, 1),
(2, 6, 1),
(2, 8, 4),
(3, 1, 2),
(3, 4, 2),
(3, 6, 2),
(3, 8, 6);

-- --------------------------------------------------------

--
-- Struktur dari tabel `kategori`
--

CREATE TABLE `kategori` (
  `id` int(11) NOT NULL,
  `nama` varchar(40) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `kategori`
--

INSERT INTO `kategori` (`id`, `nama`) VALUES
(2, 'Bakaran'),
(3, 'Kuah'),
(5, 'Minuman'),
(4, 'Sayur'),
(1, 'Utama');

-- --------------------------------------------------------

--
-- Struktur dari tabel `meja`
--

CREATE TABLE `meja` (
  `id` int(11) NOT NULL,
  `kode` varchar(5) NOT NULL,
  `kursi` tinyint(4) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `meja`
--

INSERT INTO `meja` (`id`, `kode`, `kursi`) VALUES
(1, 'A1', 2),
(2, 'A2', 2),
(3, 'A3', 2),
(4, 'A4', 2),
(5, 'A5', 2),
(6, 'A6', 2),
(7, 'A7', 2),
(8, 'A8', 2),
(9, 'B1', 4),
(10, 'B2', 4),
(11, 'B3', 4),
(12, 'B4', 4),
(13, 'B5', 4),
(14, 'B6', 4),
(15, 'C1', 6),
(16, 'C2', 6),
(17, 'C3', 6),
(18, 'A9', 2);

-- --------------------------------------------------------

--
-- Struktur dari tabel `menu`
--

CREATE TABLE `menu` (
  `id` int(11) NOT NULL,
  `kode` varchar(30) NOT NULL,
  `nama` varchar(80) NOT NULL,
  `harga` int(10) UNSIGNED NOT NULL,
  `kategori_id` int(11) NOT NULL,
  `keterangan` varchar(200) NOT NULL,
  `menit_masak` tinyint(3) UNSIGNED NOT NULL DEFAULT 10
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `menu`
--

INSERT INTO `menu` (`id`, `kode`, `nama`, `harga`, `kategori_id`, `keterangan`, `menit_masak`) VALUES
(1, 'rendang', 'Rendang Sapi', 58000, 1, 'Dimasak pelan sampai bumbunya pekat.', 25),
(2, 'nasi', 'Nasi Goreng Bara', 38000, 1, 'Nasi wangi arang dengan telur mata sapi.', 12),
(3, 'mie', 'Mie Goreng Udang', 42000, 1, 'Mie kenyal, udang, dan sawi.', 12),
(4, 'sate', 'Sate Ayam Madura', 45000, 2, 'Lima tusuk dengan bumbu kacang.', 15),
(5, 'soto', 'Soto Ayam Kuning', 35000, 3, 'Kuah kunyit hangat dan telur.', 10),
(6, 'gado', 'Gado-Gado', 32000, 4, 'Sayuran, tahu, dan saus kacang.', 8),
(7, 'cendol', 'Es Cendol', 22000, 5, 'Santan, gula aren, cendol pandan.', 5),
(8, 'jeruk', 'Es Jeruk Peras', 18000, 5, 'Jeruk segar diperas saat dipesan.', 3);

-- --------------------------------------------------------

--
-- Struktur dari tabel `paket_makanan`
--

CREATE TABLE `paket_makanan` (
  `id` int(11) NOT NULL,
  `kode` varchar(30) NOT NULL,
  `nama` varchar(60) NOT NULL,
  `jumlah_orang` tinyint(4) NOT NULL,
  `harga` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `paket_makanan`
--

INSERT INTO `paket_makanan` (`id`, `kode`, `nama`, `jumlah_orang`, `harga`) VALUES
(1, 'duo', 'Paket Berdua', 2, 110000),
(2, 'keluarga', 'Paket Keluarga', 4, 215000),
(3, 'kenduri', 'Paket Kenduri', 6, 340000);

-- --------------------------------------------------------

--
-- Struktur dari tabel `paket_reservasi`
--

CREATE TABLE `paket_reservasi` (
  `id` int(11) NOT NULL,
  `kode` varchar(30) NOT NULL,
  `nama` varchar(60) NOT NULL,
  `harga` int(10) UNSIGNED NOT NULL,
  `jumlah_orang` tinyint(4) DEFAULT NULL,
  `minimal_orang` tinyint(4) DEFAULT NULL,
  `keterangan` varchar(200) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `paket_reservasi`
--

INSERT INTO `paket_reservasi` (`id`, `kode`, `nama`, `harga`, `jumlah_orang`, `minimal_orang`, `keterangan`) VALUES
(1, 'reguler', 'Meja Reguler', 0, NULL, NULL, 'Meja sesuai jumlah tamu.'),
(2, 'romantis', 'Berdua Romantis', 175000, 2, NULL, 'Lilin, bunga, taplak khusus. Meja 2 orang.'),
(3, 'ultah', 'Ulang Tahun', 125000, NULL, 2, 'Dekorasi dan kue kecil. 2 sampai 6 orang.'),
(4, 'arisan', 'Arisan & Rapat', 210000, 6, NULL, 'Layar presentasi. Meja 6 orang.');

-- --------------------------------------------------------

--
-- Struktur dari tabel `pelanggan`
--

CREATE TABLE `pelanggan` (
  `id` bigint(20) NOT NULL,
  `nama` varchar(80) NOT NULL,
  `no_hp` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `pelanggan`
--


-- --------------------------------------------------------

--
-- Struktur dari tabel `pembayaran`
--

CREATE TABLE `pembayaran` (
  `tagihan_id` bigint(20) NOT NULL,
  `metode` enum('qris','va','ewallet','kartu','cash') NOT NULL,
  `nomor_bayar` varchar(40) NOT NULL,
  `dibayar_pada` datetime(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `pembayaran`
--


-- --------------------------------------------------------

--
-- Struktur dari tabel `pengantaran`
--

CREATE TABLE `pengantaran` (
  `pesanan_id` bigint(20) NOT NULL,
  `alamat` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `pesanan`
--

CREATE TABLE `pesanan` (
  `id` bigint(20) NOT NULL,
  `tagihan_id` bigint(20) NOT NULL,
  `pelanggan_id` bigint(20) DEFAULT NULL,
  `tipe` enum('tempat','reservasi','antar','bawa') NOT NULL,
  `meja_id` int(11) DEFAULT NULL,
  `reservasi_id` bigint(20) DEFAULT NULL,
  `biaya_kemasan` int(10) UNSIGNED NOT NULL,
  `ongkos_kirim` int(10) UNSIGNED NOT NULL,
  `jam_ambil` char(5) DEFAULT NULL,
  `catatan` varchar(200) NOT NULL,
  `dibuat_pada` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `pesanan`
--


-- --------------------------------------------------------

--
-- Struktur dari tabel `pesanan_paket`
--

CREATE TABLE `pesanan_paket` (
  `pesanan_id` bigint(20) NOT NULL,
  `paket_id` int(11) NOT NULL,
  `jumlah` smallint(5) UNSIGNED NOT NULL,
  `harga_satuan` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `reservasi`
--

CREATE TABLE `reservasi` (
  `id` bigint(20) NOT NULL,
  `tagihan_id` bigint(20) NOT NULL,
  `pelanggan_id` bigint(20) NOT NULL,
  `meja_id` int(11) NOT NULL,
  `paket_id` int(11) NOT NULL,
  `tanggal` date NOT NULL,
  `jam` char(5) NOT NULL,
  `jumlah_tamu` tinyint(4) NOT NULL,
  `aktif` tinyint(4) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `reservasi`
--


-- --------------------------------------------------------

--
-- Struktur dari tabel `rincian_pesanan`
--

CREATE TABLE `rincian_pesanan` (
  `pesanan_id` bigint(20) NOT NULL,
  `menu_id` int(11) NOT NULL,
  `jumlah` tinyint(3) UNSIGNED NOT NULL,
  `harga_satuan` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `rincian_pesanan`
--


-- --------------------------------------------------------

--
-- Struktur dari tabel `sesi`
--

CREATE TABLE `sesi` (
  `token_hash` char(64) NOT NULL,
  `akun_id` bigint(20) NOT NULL,
  `kedaluwarsa_pada` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `sesi`
--


-- --------------------------------------------------------

--
-- Struktur dari tabel `tagihan`
--

CREATE TABLE `tagihan` (
  `id` bigint(20) NOT NULL,
  `kode` char(16) NOT NULL,
  `token_hash` char(64) NOT NULL,
  `total` int(10) UNSIGNED NOT NULL,
  `status` enum('menunggu','lunas','kedaluwarsa','batal') NOT NULL DEFAULT 'menunggu',
  `kedaluwarsa_pada` datetime NOT NULL,
  `akun_id` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `tagihan`
--


-- --------------------------------------------------------

--
-- Struktur dari tabel `ukuran_meja`
--

CREATE TABLE `ukuran_meja` (
  `kursi` tinyint(4) NOT NULL,
  `tarif` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `ukuran_meja`
--

INSERT INTO `ukuran_meja` (`kursi`, `tarif`) VALUES
(2, 15000),
(4, 25000),
(6, 40000);

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `akun`
--
ALTER TABLE `akun`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `no_hp` (`no_hp`);

--
-- Indeks untuk tabel `isi_paket`
--
ALTER TABLE `isi_paket`
  ADD PRIMARY KEY (`paket_id`,`menu_id`),
  ADD KEY `menu_id` (`menu_id`);

--
-- Indeks untuk tabel `kategori`
--
ALTER TABLE `kategori`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nama` (`nama`);

--
-- Indeks untuk tabel `meja`
--
ALTER TABLE `meja`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `kode` (`kode`),
  ADD KEY `kursi` (`kursi`);

--
-- Indeks untuk tabel `menu`
--
ALTER TABLE `menu`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `kode` (`kode`),
  ADD KEY `kategori_id` (`kategori_id`);

--
-- Indeks untuk tabel `paket_makanan`
--
ALTER TABLE `paket_makanan`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `kode` (`kode`);

--
-- Indeks untuk tabel `paket_reservasi`
--
ALTER TABLE `paket_reservasi`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `kode` (`kode`);

--
-- Indeks untuk tabel `pelanggan`
--
ALTER TABLE `pelanggan`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `pembayaran`
--
ALTER TABLE `pembayaran`
  ADD PRIMARY KEY (`tagihan_id`);

--
-- Indeks untuk tabel `pengantaran`
--
ALTER TABLE `pengantaran`
  ADD PRIMARY KEY (`pesanan_id`);

--
-- Indeks untuk tabel `pesanan`
--
ALTER TABLE `pesanan`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `tagihan_id` (`tagihan_id`),
  ADD KEY `pelanggan_id` (`pelanggan_id`),
  ADD KEY `meja_id` (`meja_id`),
  ADD KEY `reservasi_id` (`reservasi_id`);

--
-- Indeks untuk tabel `pesanan_paket`
--
ALTER TABLE `pesanan_paket`
  ADD PRIMARY KEY (`pesanan_id`,`paket_id`),
  ADD KEY `paket_id` (`paket_id`);

--
-- Indeks untuk tabel `reservasi`
--
ALTER TABLE `reservasi`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `tagihan_id` (`tagihan_id`),
  ADD UNIQUE KEY `jadwal` (`meja_id`,`tanggal`,`jam`,`aktif`),
  ADD KEY `pelanggan_id` (`pelanggan_id`),
  ADD KEY `paket_id` (`paket_id`);

--
-- Indeks untuk tabel `rincian_pesanan`
--
ALTER TABLE `rincian_pesanan`
  ADD PRIMARY KEY (`pesanan_id`,`menu_id`),
  ADD KEY `menu_id` (`menu_id`);

--
-- Indeks untuk tabel `sesi`
--
ALTER TABLE `sesi`
  ADD PRIMARY KEY (`token_hash`),
  ADD KEY `akun_id` (`akun_id`);

--
-- Indeks untuk tabel `tagihan`
--
ALTER TABLE `tagihan`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `kode` (`kode`),
  ADD KEY `akun_id` (`akun_id`);

--
-- Indeks untuk tabel `ukuran_meja`
--
ALTER TABLE `ukuran_meja`
  ADD PRIMARY KEY (`kursi`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `akun`
--
ALTER TABLE `akun`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `kategori`
--
ALTER TABLE `kategori`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `meja`
--
ALTER TABLE `meja`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT untuk tabel `menu`
--
ALTER TABLE `menu`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT untuk tabel `paket_makanan`
--
ALTER TABLE `paket_makanan`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `paket_reservasi`
--
ALTER TABLE `paket_reservasi`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT untuk tabel `pelanggan`
--
ALTER TABLE `pelanggan`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `pesanan`
--
ALTER TABLE `pesanan`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `reservasi`
--
ALTER TABLE `reservasi`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `tagihan`
--
ALTER TABLE `tagihan`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `isi_paket`
--
ALTER TABLE `isi_paket`
  ADD CONSTRAINT `isi_paket_ibfk_1` FOREIGN KEY (`paket_id`) REFERENCES `paket_makanan` (`id`),
  ADD CONSTRAINT `isi_paket_ibfk_2` FOREIGN KEY (`menu_id`) REFERENCES `menu` (`id`);

--
-- Ketidakleluasaan untuk tabel `meja`
--
ALTER TABLE `meja`
  ADD CONSTRAINT `meja_ibfk_1` FOREIGN KEY (`kursi`) REFERENCES `ukuran_meja` (`kursi`);

--
-- Ketidakleluasaan untuk tabel `menu`
--
ALTER TABLE `menu`
  ADD CONSTRAINT `menu_ibfk_1` FOREIGN KEY (`kategori_id`) REFERENCES `kategori` (`id`);

--
-- Ketidakleluasaan untuk tabel `pembayaran`
--
ALTER TABLE `pembayaran`
  ADD CONSTRAINT `pembayaran_ibfk_1` FOREIGN KEY (`tagihan_id`) REFERENCES `tagihan` (`id`);

--
-- Ketidakleluasaan untuk tabel `pengantaran`
--
ALTER TABLE `pengantaran`
  ADD CONSTRAINT `pengantaran_ibfk_1` FOREIGN KEY (`pesanan_id`) REFERENCES `pesanan` (`id`);

--
-- Ketidakleluasaan untuk tabel `pesanan`
--
ALTER TABLE `pesanan`
  ADD CONSTRAINT `pesanan_ibfk_1` FOREIGN KEY (`tagihan_id`) REFERENCES `tagihan` (`id`),
  ADD CONSTRAINT `pesanan_ibfk_2` FOREIGN KEY (`pelanggan_id`) REFERENCES `pelanggan` (`id`),
  ADD CONSTRAINT `pesanan_ibfk_3` FOREIGN KEY (`meja_id`) REFERENCES `meja` (`id`),
  ADD CONSTRAINT `pesanan_ibfk_4` FOREIGN KEY (`reservasi_id`) REFERENCES `reservasi` (`id`);

--
-- Ketidakleluasaan untuk tabel `pesanan_paket`
--
ALTER TABLE `pesanan_paket`
  ADD CONSTRAINT `pesanan_paket_ibfk_1` FOREIGN KEY (`pesanan_id`) REFERENCES `pesanan` (`id`),
  ADD CONSTRAINT `pesanan_paket_ibfk_2` FOREIGN KEY (`paket_id`) REFERENCES `paket_makanan` (`id`);

--
-- Ketidakleluasaan untuk tabel `reservasi`
--
ALTER TABLE `reservasi`
  ADD CONSTRAINT `reservasi_ibfk_1` FOREIGN KEY (`tagihan_id`) REFERENCES `tagihan` (`id`),
  ADD CONSTRAINT `reservasi_ibfk_2` FOREIGN KEY (`pelanggan_id`) REFERENCES `pelanggan` (`id`),
  ADD CONSTRAINT `reservasi_ibfk_3` FOREIGN KEY (`meja_id`) REFERENCES `meja` (`id`),
  ADD CONSTRAINT `reservasi_ibfk_4` FOREIGN KEY (`paket_id`) REFERENCES `paket_reservasi` (`id`);

--
-- Ketidakleluasaan untuk tabel `rincian_pesanan`
--
ALTER TABLE `rincian_pesanan`
  ADD CONSTRAINT `rincian_pesanan_ibfk_1` FOREIGN KEY (`pesanan_id`) REFERENCES `pesanan` (`id`),
  ADD CONSTRAINT `rincian_pesanan_ibfk_2` FOREIGN KEY (`menu_id`) REFERENCES `menu` (`id`);

--
-- Ketidakleluasaan untuk tabel `sesi`
--
ALTER TABLE `sesi`
  ADD CONSTRAINT `sesi_ibfk_1` FOREIGN KEY (`akun_id`) REFERENCES `akun` (`id`);

--
-- Ketidakleluasaan untuk tabel `tagihan`
--
ALTER TABLE `tagihan`
  ADD CONSTRAINT `tagihan_ibfk_1` FOREIGN KEY (`akun_id`) REFERENCES `akun` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;