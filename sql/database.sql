-- Database: keuangan_db
CREATE DATABASE IF NOT EXISTS keuangan_db;
USE keuangan_db;

-- Tabel users
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel pemasukan (terpisah)
CREATE TABLE IF NOT EXISTS pemasukan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nominal DECIMAL(15,2) NOT NULL,
    kategori VARCHAR(50) NOT NULL,
    tanggal DATE NOT NULL,
    keterangan TEXT,
    user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabel pengeluaran (terpisah)
CREATE TABLE IF NOT EXISTS pengeluaran (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nominal DECIMAL(15,2) NOT NULL,
    kategori VARCHAR(50) NOT NULL,
    tanggal DATE NOT NULL,
    keterangan TEXT,
    user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Data dummy untuk testing
INSERT INTO users (username, password) VALUES 
('demo', 'password123'),
('test', 'test123');

-- Data pemasukan
INSERT INTO pemasukan (nominal, kategori, tanggal, keterangan, user_id) VALUES
(5000000, 'Gaji', '2024-01-15', 'Gaji bulan Januari', 1),
(1000000, 'Freelance', '2024-01-20', 'Project website', 1),
(7500000, 'Gaji', '2024-02-15', 'Gaji bulan Februari', 1),
(2000000, 'Bonus', '2024-02-20', 'Bonus tahunan', 1),
(3000000, 'Investasi', '2024-03-10', 'Dividen saham', 1),
(1500000, 'Freelance', '2024-03-25', 'Project desain', 1);

-- Data pengeluaran
INSERT INTO pengeluaran (nominal, kategori, tanggal, keterangan, user_id) VALUES
(1500000, 'Sewa Rumah', '2024-01-05', 'Bayar sewa bulanan', 1),
(500000, 'Makanan', '2024-01-10', 'Belanja bulanan', 1),
(300000, 'Transportasi', '2024-01-12', 'Bensin dan parkir', 1),
(2000000, 'Sewa Rumah', '2024-02-05', 'Bayar sewa bulanan', 1),
(750000, 'Makanan', '2024-02-10', 'Belanja bulanan', 1),
(400000, 'Transportasi', '2024-02-15', 'Bensin dan tol', 1),
(1000000, 'Hiburan', '2024-03-05', 'Nonton konser', 1),
(300000, 'Kesehatan', '2024-03-12', 'Checkup dokter', 1);