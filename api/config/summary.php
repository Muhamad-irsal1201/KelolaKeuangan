<?php
// summary.php

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Jika dari domain lain
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

// Koneksi database
$host = 'localhost';
$db   = 'keuangan_db';   // ganti sesuai nama DB
$user = 'root';            // ganti sesuai user DB
$pass = '';                // ganti sesuai password DB
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}

// Ambil parameter dari URL
$user_id = isset($_GET['user_id']) ? intval($_GET['user_id']) : 0;
$start_date = isset($_GET['start_date']) ? $_GET['start_date'] : null;
$end_date   = isset($_GET['end_date']) ? $_GET['end_date'] : null;

if (!$user_id) {
    echo json_encode(['success' => false, 'message' => 'User ID tidak valid']);
    exit;
}

// Filter tanggal
$dateFilter = '';
$params = ['user_id' => $user_id];
if ($start_date && $end_date) {
    $dateFilter = ' AND tanggal BETWEEN :start_date AND :end_date';
    $params['start_date'] = $start_date;
    $params['end_date'] = $end_date;
}

// Query total pemasukan
$stmt = $pdo->prepare("SELECT SUM(nominal) AS total_pemasukan, COUNT(*) AS total_transaksi FROM pemasukan WHERE user_id = :user_id $dateFilter");
$stmt->execute($params);
$pemasukanData = $stmt->fetch();
$total_pemasukan = $pemasukanData['total_pemasukan'] ?? 0;
$total_transaksi = $pemasukanData['total_transaksi'] ?? 0;

// Query total pengeluaran
$stmt = $pdo->prepare("SELECT SUM(nominal) AS total_pengeluaran FROM pengeluaran WHERE user_id = :user_id $dateFilter");
$stmt->execute($params);
$pengeluaranData = $stmt->fetch();
$total_pengeluaran = $pengeluaranData['total_pengeluaran'] ?? 0;

// Hitung saldo
$saldo = $total_pemasukan - $total_pengeluaran;

// Kembalikan JSON
echo json_encode([
    'success' => true,
    'total_transaksi' => intval($total_transaksi),
    'total_pemasukan' => floatval($total_pemasukan),
    'total_pengeluaran' => floatval($total_pengeluaran),
    'saldo' => floatval($saldo)
]);
