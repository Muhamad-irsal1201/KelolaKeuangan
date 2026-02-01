<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type");

// Include database.php dan function.php
require_once __DIR__ . '/config/database.php';  // koneksi database
require_once __DIR__ . '/config/functions.php';  // fungsi getAllTransactions()

$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'GET') {
    $user_id = isset($_GET['user_id']) ? $_GET['user_id'] : null;
    $start_date = isset($_GET['start_date']) ? $_GET['start_date'] : null;
    $end_date = isset($_GET['end_date']) ? $_GET['end_date'] : null;

    if ($user_id) {
        // Panggil fungsi getAllTransactions yang ada di function.php
        $transaksi = getAllTransactions($user_id, $start_date, $end_date);
        echo json_encode($transaksi);
    } else {
        echo json_encode([]);
    }
}
