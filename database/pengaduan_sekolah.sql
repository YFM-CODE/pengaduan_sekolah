-- =============================================================================
-- Basis Data: Sistem Pengaduan Layanan Sekolah
-- Proyek    : Asesmen Sumatif Akhir Semester Ganjil - RPL SMK PGRI 2 Ponorogo
-- Engine    : MySQL 8.0+ / MariaDB 10.4+ (XAMPP / Laragon)
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `pengaduan_sekolah`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `pengaduan_sekolah`;

-- Pastikan urutan drop aman terhadap foreign key saat re-import
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `complaints`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------------------------
-- 1. Tabel users
-- -----------------------------------------------------------------------------
CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(100) NOT NULL,
  `username` VARCHAR(50) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('admin', 'petugas', 'pelapor') NOT NULL DEFAULT 'pelapor',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_username` (`username`),
  KEY `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. Tabel categories
-- -----------------------------------------------------------------------------
CREATE TABLE `categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama_kategori` VARCHAR(100) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_nama` (`nama_kategori`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. Tabel complaints
-- -----------------------------------------------------------------------------
CREATE TABLE `complaints` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nomor_pengaduan` VARCHAR(30) NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `category_id` INT UNSIGNED NOT NULL,
  `judul` VARCHAR(150) NOT NULL,
  `isi` TEXT NOT NULL,
  `tanggal` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `status` ENUM('Baru', 'Diproses', 'Selesai') NOT NULL DEFAULT 'Baru',
  `catatan_petugas` TEXT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_complaints_nomor` (`nomor_pengaduan`),
  KEY `idx_complaints_user_id` (`user_id`),
  KEY `idx_complaints_category_id` (`category_id`),
  KEY `idx_complaints_status` (`status`),
  KEY `idx_complaints_tanggal` (`tanggal`),
  CONSTRAINT `fk_complaints_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_complaints_category`
    FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- Data Awal (Seeder untuk Praktik & Uji Isolasi Data)
-- Password akun demo (bcrypt):
--   admin    -> admin123
--   petugas  -> petugas123
--   pelapor1 -> pelapor123
--   pelapor2 -> pelapor123
-- =============================================================================

INSERT INTO `users` (`id`, `nama`, `username`, `password`, `role`) VALUES
(1, 'Administrator Sekolah', 'admin', '$2y$12$YxypZjnSzgKwKAGYFH.V7esusDQ1ZHQQ7Ss6Jm65JL771WMbUPbIa', 'admin'),
(2, 'Budi Santoso', 'petugas', '$2y$12$safkVEh8Y5Ph5281klEXXOTGyQkN1eXPm.zMzrdzbYq7yI5277p9y', 'petugas'),
(3, 'Siti Rahmawati', 'pelapor1', '$2y$12$9qicPeaDTXxmtILgy9V.y.uS133/plh8v9tOoal2X6uDGhPH5YG4K', 'pelapor'),
(4, 'Ahmad Fauzi', 'pelapor2', '$2y$12$9qicPeaDTXxmtILgy9V.y.uS133/plh8v9tOoal2X6uDGhPH5YG4K', 'pelapor');

INSERT INTO `categories` (`id`, `nama_kategori`) VALUES
(1, 'Sarana & Prasarana'),
(2, 'Kebersihan Lingkungan'),
(3, 'Layanan Administrasi & TU'),
(4, 'Jaringan & Laboratorium Komputer'),
(5, 'Keamanan & Ketertiban');

INSERT INTO `complaints` (`id`, `nomor_pengaduan`, `user_id`, `category_id`, `judul`, `isi`, `tanggal`, `status`, `catatan_petugas`) VALUES
(1, 'PGD-20261201-0001', 3, 1, 'Proyektor Ruang XII RPL 1 Redup', 'Lampu proyektor di ruang XII RPL 1 sangat redup sehingga materi praktikum sulit terbaca dari bangku belakang.', '2026-12-01 08:15:00', 'Diproses', 'Teknisi sarana sedang mengecek ketersediaan lampu pengganti.'),
(2, 'PGD-20261202-0001', 3, 2, 'Tempat Sampah Depan Lab Komputer Penuh', 'Tempat sampah terpilah di koridor depan Lab RPL 2 belum diangkut sejak kemarin sore.', '2026-12-02 09:30:00', 'Selesai', 'Sudah dibersihkan oleh tim kebersihan pagi ini.'),
(3, 'PGD-20261205-0001', 4, 4, 'Koneksi Wi-Fi Lab RPL 3 Sering Putus', 'Beberapa komputer di baris kanan Lab RPL 3 kehilangan koneksi internet saat ujian simulasi.', '2026-12-05 10:45:00', 'Baru', NULL);
