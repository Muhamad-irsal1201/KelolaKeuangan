<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type");

require_once 'database.php';
require_once 'functions.php';

$database = new Database();
$db = $database->getConnection();
$transaksiCRUD = new TransaksiCRUD($db);

if (isset($_GET['user_id'])) {
    $user_id = $_GET['user_id'];
    $year = isset($_GET['year']) ? $_GET['year'] : date('Y');
    
    $chartData = $transaksiCRUD->getChartData($user_id, $year);
    
    $months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    $pemasukan = array_fill(0, 12, 0);
    $pengeluaran = array_fill(0, 12, 0);
    
    foreach ($chartData as $data) {
        $index = $data['bulan'] - 1;
        $pemasukan[$index] = (float)$data['pemasukan'];
        $pengeluaran[$index] = (float)$data['pengeluaran'];
    }
    
    echo json_encode([
        "success" => true,
        "months" => $months,
        "pemasukan" => $pemasukan,
        "pengeluaran" => $pengeluaran
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "User ID diperlukan"
    ]);
}
?>