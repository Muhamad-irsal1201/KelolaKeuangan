<?php
include_once 'database.php';

$database = new Database();
$conn = $database->getConnection(); // inisialisasi $conn global
// Kelas dasar Transaksi
abstract class Transaksi {
    protected $id;
    protected $nominal;
    protected $kategori;
    protected $tanggal;
    protected $keterangan;
    protected $user_id;
    
    public function __construct($nominal, $kategori, $tanggal, $keterangan, $user_id) {
        $this->nominal = $nominal;
        $this->kategori = $kategori;
        $this->tanggal = $tanggal;
        $this->keterangan = $keterangan;
        $this->user_id = $user_id;
    }
    
    abstract public function getTipe();
    
    // Getter dan Setter
    public function getId() { return $this->id; }
    public function getNominal() { return $this->nominal; }
    public function getKategori() { return $this->kategori; }
    public function getTanggal() { return $this->tanggal; }
    public function getKeterangan() { return $this->keterangan; }
    public function getUserId() { return $this->user_id; }
    
    public function setId($id) { $this->id = $id; }
    public function setNominal($nominal) { $this->nominal = $nominal; }
    public function setKategori($kategori) { $this->kategori = $kategori; }
    public function setTanggal($tanggal) { $this->tanggal = $tanggal; }
    public function setKeterangan($keterangan) { $this->keterangan = $keterangan; }
}

// Kelas Pemasukan
class Pemasukan extends Transaksi {
    public function getTipe() {
        return 'pemasukan';
    }
}

// Kelas Pengeluaran
class Pengeluaran extends Transaksi {
    public function getTipe() {
        return 'pengeluaran';
    }
}

// ==================== USER CRUD ====================
class UserCRUD {
    private $conn;
    
    public function __construct($db) {
        $this->conn = $db;
    }
    
    // Register user
    public function register($username, $password) {
        $check_query = "SELECT id FROM users WHERE username = :username";
        $check_stmt = $this->conn->prepare($check_query);
        $check_stmt->bindParam(":username", $username);
        $check_stmt->execute();
        
        if ($check_stmt->rowCount() > 0) {
            return false;
        }
        
        $query = "INSERT INTO users (username, password) VALUES (:username, :password)";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":username", $username);
        $stmt->bindParam(":password", $password);
        
        return $stmt->execute();
    }
    
    // Login user
    public function login($username, $password) {
        $query = "SELECT id, username FROM users WHERE username = :username AND password = :password";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":username", $username);
        $stmt->bindParam(":password", $password);
        $stmt->execute();
        
        if ($stmt->rowCount() > 0) {
            return $stmt->fetch(PDO::FETCH_ASSOC);
        }
        
        return false;
    }
    
    // Get user by ID
    public function getUser($id) {
        $query = "SELECT id, username, created_at FROM users WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        $stmt->execute();
        
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
}
// ==================== END USER CRUD ====================

// CRUD Operations untuk Transaksi
class TransaksiCRUD {
    private $conn;
    
    public function __construct($db) {
        $this->conn = $db;
    }

    // Get total pemasukan dan pengeluaran
    public function getSummary($user_id, $start_date = null, $end_date = null) {
        error_log("getSummary called with user_id: $user_id, start_date: $start_date, end_date: $end_date");
        
        $query_pemasukan = "SELECT COALESCE(SUM(nominal),0) as total FROM pemasukan WHERE user_id = :user_id";
        $query_pengeluaran = "SELECT COALESCE(SUM(nominal),0) as total FROM pengeluaran WHERE user_id = :user_id";
        
        if ($start_date && $end_date) {
            $query_pemasukan .= " AND tanggal BETWEEN :start_date AND :end_date";
            $query_pengeluaran .= " AND tanggal BETWEEN :start_date AND :end_date";
        }
        
        $stmt_pemasukan = $this->conn->prepare($query_pemasukan);
        $stmt_pemasukan->bindValue(":user_id", (int)$user_id, PDO::PARAM_INT);
        if ($start_date && $end_date) {
            $stmt_pemasukan->bindValue(":start_date", $start_date);
            $stmt_pemasukan->bindValue(":end_date", $end_date);
        }
        $stmt_pemasukan->execute();
        $result_pemasukan = $stmt_pemasukan->fetch(PDO::FETCH_ASSOC);
        $total_pemasukan = isset($result_pemasukan['total']) ? (float)$result_pemasukan['total'] : 0;
        
        $stmt_pengeluaran = $this->conn->prepare($query_pengeluaran);
        $stmt_pengeluaran->bindValue(":user_id", (int)$user_id, PDO::PARAM_INT);
        if ($start_date && $end_date) {
            $stmt_pengeluaran->bindValue(":start_date", $start_date);
            $stmt_pengeluaran->bindValue(":end_date", $end_date);
        }
        $stmt_pengeluaran->execute();
        $result_pengeluaran = $stmt_pengeluaran->fetch(PDO::FETCH_ASSOC);
        $total_pengeluaran = isset($result_pengeluaran['total']) ? (float)$result_pengeluaran['total'] : 0;
        
        $saldo = $total_pemasukan - $total_pengeluaran;
        
        return [
            'total_pemasukan' => $total_pemasukan,
            'total_pengeluaran' => $total_pengeluaran,
            'saldo' => $saldo
        ];
    }

    // ==================== CHART DATA ====================
    public function getChartData($user_id, $year) {
        $query = "
            SELECT 
                MONTH(tanggal) AS bulan,
                SUM(pemasukan) AS pemasukan,
                SUM(pengeluaran) AS pengeluaran
            FROM (
                SELECT tanggal, nominal AS pemasukan, 0 AS pengeluaran
                FROM pemasukan
                WHERE user_id = :user_id AND YEAR(tanggal) = :year
                UNION ALL
                SELECT tanggal, 0 AS pemasukan, nominal AS pengeluaran
                FROM pengeluaran
                WHERE user_id = :user_id AND YEAR(tanggal) = :year
            ) AS transaksi
            GROUP BY MONTH(tanggal)
            ORDER BY bulan
        ";

        $stmt = $this->conn->prepare($query);
        $stmt->bindValue(':user_id', (int)$user_id, PDO::PARAM_INT);
        $stmt->bindValue(':year', (int)$year, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    // ================== END CHART DATA ==================

    // Create transaksi
    public function create(Transaksi $transaksi) {
        $tableName = ($transaksi instanceof Pemasukan) ? 'pemasukan' : 'pengeluaran';
        $query = "INSERT INTO {$tableName} (nominal, kategori, tanggal, keterangan, user_id) 
                  VALUES (:nominal, :kategori, :tanggal, :keterangan, :user_id)";
        
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":nominal", $transaksi->getNominal());
        $stmt->bindParam(":kategori", $transaksi->getKategori());
        $stmt->bindParam(":tanggal", $transaksi->getTanggal());
        $stmt->bindParam(":keterangan", $transaksi->getKeterangan());
        $stmt->bindParam(":user_id", $transaksi->getUserId());
        
        $result = $stmt->execute();
        return $result;
    }
    
    // Read transaksi berdasarkan tipe
    public function readByType($tipe, $user_id, $start_date = null, $end_date = null) {
        $tableName = ($tipe === 'pemasukan') ? 'pemasukan' : 'pengeluaran';
        $query = "SELECT * FROM {$tableName} WHERE user_id = :user_id";
        if ($start_date && $end_date) {
            $query .= " AND tanggal BETWEEN :start_date AND :end_date";
        }
        $query .= " ORDER BY tanggal DESC";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":user_id", $user_id);
        if ($start_date && $end_date) {
            $stmt->bindParam(":start_date", $start_date);
            $stmt->bindParam(":end_date", $end_date);
        }
        $stmt->execute();

        $transaksi_array = [];
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $transaksi = ($tipe === 'pemasukan') ?
                new Pemasukan($row['nominal'], $row['kategori'], $row['tanggal'], $row['keterangan'], $row['user_id']) :
                new Pengeluaran($row['nominal'], $row['kategori'], $row['tanggal'], $row['keterangan'], $row['user_id']);
            $transaksi->setId($row['id']);
            $transaksi_array[] = $transaksi;
        }
        return $transaksi_array;
    }

    // Update transaksi
    public function update(Transaksi $transaksi) {
        $tableName = ($transaksi instanceof Pemasukan) ? 'pemasukan' : 'pengeluaran';
        $query = "UPDATE {$tableName} SET 
                  nominal = :nominal,
                  kategori = :kategori,
                  tanggal = :tanggal,
                  keterangan = :keterangan
                  WHERE id = :id AND user_id = :user_id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $transaksi->getId(), PDO::PARAM_INT);
        $stmt->bindParam(":nominal", $transaksi->getNominal());
        $stmt->bindParam(":kategori", $transaksi->getKategori());
        $stmt->bindParam(":tanggal", $transaksi->getTanggal());
        $stmt->bindParam(":keterangan", $transaksi->getKeterangan());
        $stmt->bindParam(":user_id", $transaksi->getUserId(), PDO::PARAM_INT);
        return $stmt->execute();
    }

    // Delete transaksi
    public function delete($tipe, $id, $user_id) {
        $tableName = ($tipe === 'pemasukan') ? 'pemasukan' : 'pengeluaran';
        $query = "DELETE FROM {$tableName} WHERE id = :id AND user_id = :user_id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        $stmt->bindParam(":user_id", $user_id);
        return $stmt->execute();
    }
}
// ==================== END CLASSES ====================

// ==================== FUNGSI GLOBAL ====================
function getAllTransactions($user_id, $start_date = null, $end_date = null) {
    global $conn; // koneksi PDO

    $query = "
        SELECT id, nominal, kategori, tanggal, keterangan, 'pemasukan' AS tipe
        FROM pemasukan
        WHERE user_id = :user_id
    ";

    if ($start_date && $end_date) {
        $query .= " AND tanggal BETWEEN :start_date AND :end_date";
    }

    $query .= " UNION ALL
        SELECT id, nominal, kategori, tanggal, keterangan, 'pengeluaran' AS tipe
        FROM pengeluaran
        WHERE user_id = :user_id
    ";

    if ($start_date && $end_date) {
        $query .= " AND tanggal BETWEEN :start_date AND :end_date";
    }

    $query .= " ORDER BY tanggal DESC";

    $stmt = $conn->prepare($query);
    $stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);

    if ($start_date && $end_date) {
        $stmt->bindParam(':start_date', $start_date);
        $stmt->bindParam(':end_date', $end_date);
    }

    $stmt->execute();
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

?>
