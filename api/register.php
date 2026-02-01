<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

require_once 'config/database.php';
require_once 'config/functions.php';

$database = new Database();
$db = $database->getConnection();
$userCRUD = new UserCRUD($db);

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->username) && !empty($data->password)) {
    if ($userCRUD->register($data->username, $data->password)) {
        echo json_encode(["success" => true, "message" => "Registrasi berhasil"]);
    } else {
        echo json_encode(["success" => false, "message" => "Username sudah digunakan"]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Data tidak lengkap"]);
}
?>