<?php
// Enable all error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

// Cek apakah file dependencies ada
if (!file_exists('config/database.php')) {
    echo json_encode([
        "success" => false,
        "message" => "File database.php tidak ditemukan"
    ]);
    exit;
}

if (!file_exists('config/functions.php')) {
    echo json_encode([
        "success" => false, 
        "message" => "File functions.php tidak ditemukan"
    ]);
    exit;
}

require_once 'config/database.php';
require_once 'config/functions.php';

try {
    $database = new Database();
    $db = $database->getConnection();
    
    if (!$db) {
        echo json_encode([
            "success" => false,
            "message" => "Koneksi database gagal"
        ]);
        exit;
    }
    
    $transaksiCRUD = new TransaksiCRUD($db);
} catch (Exception $e) {
    echo json_encode([
        "success" => false,
        "message" => "Error inisialisasi: " . $e->getMessage()
    ]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $user_id = isset($_GET['user_id']) ? $_GET['user_id'] : null;
        
        if (!$user_id) {
            echo json_encode([
                "success" => false,
                "message" => "Parameter user_id diperlukan"
            ]);
            exit;
        }
        
        try {
            $start_date = isset($_GET['start_date']) ? $_GET['start_date'] : null;
            $end_date = isset($_GET['end_date']) ? $_GET['end_date'] : null;
            
            $pemasukan = $transaksiCRUD->readByType('pemasukan', $user_id, $start_date, $end_date);
            
            $result = [];
            foreach ($pemasukan as $p) {
                $result[] = [
                    'id' => $p->getId(),
                    'tipe' => $p->getTipe(),
                    'nominal' => $p->getNominal(),
                    'kategori' => $p->getKategori(),
                    'tanggal' => $p->getTanggal(),
                    'keterangan' => $p->getKeterangan(),
                    'user_id' => $p->getUserId()
                ];
            }
            
            echo json_encode($result);
            
        } catch (Exception $e) {
            echo json_encode([
                "success" => false,
                "message" => "Error membaca data: " . $e->getMessage()
            ]);
        }
        break;
        
    case 'POST':
        $raw_data = file_get_contents("php://input");
        $data = json_decode($raw_data);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            echo json_encode([
                "success" => false,
                "message" => "Data JSON tidak valid"
            ]);
            exit;
        }
        
        if (!$data) {
            echo json_encode([
                "success" => false,
                "message" => "Data tidak valid atau kosong"
            ]);
            exit;
        }
        
        // Validasi field
        $required_fields = ['nominal', 'kategori', 'tanggal', 'user_id'];
        $missing_fields = [];
        
        foreach ($required_fields as $field) {
            if (empty($data->$field)) {
                $missing_fields[] = $field;
            }
        }
        
        if (!empty($missing_fields)) {
            echo json_encode([
                "success" => false,
                "message" => "Field berikut wajib diisi: " . implode(", ", $missing_fields)
            ]);
            exit;
        }
        
        try {
            $pemasukan = new Pemasukan(
                floatval($data->nominal),
                $data->kategori,
                $data->tanggal,
                isset($data->keterangan) ? $data->keterangan : '',
                intval($data->user_id)
            );
            
            if ($transaksiCRUD->create($pemasukan)) {
                echo json_encode([
                    "success" => true, 
                    "message" => "Pemasukan berhasil ditambahkan"
                ]);
            } else {
                echo json_encode([
                    "success" => false, 
                    "message" => "Gagal menambahkan pemasukan ke database"
                ]);
            }
            
        } catch (Exception $e) {
            echo json_encode([
                "success" => false,
                "message" => "Error: " . $e->getMessage()
            ]);
        }
        break;
        
    case 'PUT':
        $raw_data = file_get_contents("php://input");
        $data = json_decode($raw_data);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            echo json_encode([
                "success" => false,
                "message" => "Data JSON tidak valid"
            ]);
            exit;
        }
        
        if (!$data) {
            echo json_encode([
                "success" => false,
                "message" => "Data tidak valid atau kosong"
            ]);
            exit;
        }
        
        // Validasi field untuk update
        $required_fields = ['id', 'nominal', 'kategori', 'tanggal', 'user_id'];
        $missing_fields = [];
        
        foreach ($required_fields as $field) {
            if (empty($data->$field)) {
                $missing_fields[] = $field;
            }
        }
        
        if (!empty($missing_fields)) {
            echo json_encode([
                "success" => false,
                "message" => "Field berikut wajib diisi: " . implode(", ", $missing_fields)
            ]);
            exit;
        }
        
        try {
            // Buat objek pemasukan untuk diupdate
            $pemasukan = new Pemasukan(
                floatval($data->nominal),
                $data->kategori,
                $data->tanggal,
                isset($data->keterangan) ? $data->keterangan : '',
                intval($data->user_id)
            );
            $pemasukan->setId($data->id);
            
            // Update data
            if ($transaksiCRUD->update($pemasukan)) {
                echo json_encode([
                    "success" => true,
                    "message" => "Pemasukan berhasil diupdate"
                ]);
            } else {
                echo json_encode([
                    "success" => false,
                    "message" => "Gagal mengupdate pemasukan"
                ]);
            }
            
        } catch (Exception $e) {
            echo json_encode([
                "success" => false,
                "message" => "Error: " . $e->getMessage()
            ]);
        }
        break;
        
    case 'DELETE':
        $raw_data = file_get_contents("php://input");
        $data = json_decode($raw_data);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            echo json_encode([
                "success" => false,
                "message" => "Data JSON tidak valid"
            ]);
            exit;
        }
        
        if (!$data) {
            echo json_encode([
                "success" => false,
                "message" => "Data tidak valid atau kosong"
            ]);
            exit;
        }
        
        // Validasi field
        if (empty($data->id) || empty($data->user_id)) {
            echo json_encode([
                "success" => false,
                "message" => "ID dan user_id diperlukan"
            ]);
            exit;
        }
        
        try {
            // Gunakan method delete
            $success = $transaksiCRUD->delete('pemasukan', $data->id, $data->user_id);
            
            if ($success) {
                echo json_encode([
                    "success" => true,
                    "message" => "Pemasukan berhasil dihapus"
                ]);
            } else {
                echo json_encode([
                    "success" => false,
                    "message" => "Gagal menghapus pemasukan"
                ]);
            }
            
        } catch (Exception $e) {
            echo json_encode([
                "success" => false,
                "message" => "Error: " . $e->getMessage()
            ]);
        }
        break;
        
    default:
        echo json_encode([
            "success" => false,
            "message" => "Method tidak didukung: " . $method
        ]);
        break;
}
?>