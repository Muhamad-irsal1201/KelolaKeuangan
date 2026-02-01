// Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        window.location.href = 'index.html';
        return;
    }
    
   // Display username (desktop & mobile)
const usernameDesktop = document.getElementById('usernameDisplay');
const usernameMobile  = document.getElementById('usernameMobile');

if (usernameDesktop) {
    usernameDesktop.textContent = user.username;
}

if (usernameMobile) {
    usernameMobile.textContent = user.username;
}

    
    // Set default dates
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    
    document.getElementById('startDate').valueAsDate = firstDay;
    document.getElementById('endDate').valueAsDate = lastDay;
    
    // Set default date for transaction forms
    const todayStr = today.toISOString().split('T')[0];
    document.getElementById('pemasukanTanggal').value = todayStr;
    document.getElementById('pengeluaranTanggal').value = todayStr;
    document.getElementById('editTanggal').value = todayStr;
    
    // Initialize
    loadSummary();
    loadRecentTransactions();
    loadDashboardChart();
    loadPemasukan();
    loadPengeluaran();
    loadReport();
    load3DCharts();
    
    // Menu Navigation
   document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', function(e) {
        e.preventDefault();

        // Active menu
        document.querySelectorAll('.menu-item').forEach(i => {
            i.classList.remove('active');
        });
        this.classList.add('active');

        // Switch section
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });

        const target = this.getAttribute('data-target');
        document.getElementById(`${target}Section`).classList.add('active');

        // ✅ AUTO CLOSE SIDEBAR (MOBILE ONLY)
        if (window.innerWidth <= 768) {
            document.querySelector('.sidebar').classList.remove('active');
        }
    });
});

    
    // Filter Button
    document.getElementById('filterBtn').addEventListener('click', function() {
        loadSummary();
        loadRecentTransactions();
        loadDashboardChart();
        loadPemasukan();
        loadPengeluaran();
        loadReport();
    });
    
    // Reset Filter Button
    document.getElementById('resetFilterBtn').addEventListener('click', function() {
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        
        document.getElementById('startDate').valueAsDate = firstDay;
        document.getElementById('endDate').valueAsDate = lastDay;
        
        loadSummary();
        loadRecentTransactions();
        loadDashboardChart();
        loadPemasukan();
        loadPengeluaran();
        loadReport();
    });
    
    // Logout Button
    document.getElementById('logoutBtn').addEventListener('click', function() {
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    });
    
    // Pemasukan Form - UBAH INI
    document.getElementById('pemasukanForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const nominal = document.getElementById('pemasukanNominal').value;
        const kategori = document.getElementById('pemasukanKategori').value;
        const tanggal = document.getElementById('pemasukanTanggal').value;
        const keterangan = document.getElementById('pemasukanKeterangan').value;
        
        if (!nominal || !kategori || !tanggal) {
            alert('Harap isi semua field yang wajib diisi');
            return;
        }
        
        const pemasukan = {
            nominal: parseFloat(nominal),
            kategori: kategori,
            tanggal: tanggal,
            keterangan: keterangan,
            user_id: user.id
        };
        
        addPemasukan(pemasukan);
    });
    
    // Pengeluaran Form - UBAH INI
    document.getElementById('pengeluaranForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const nominal = document.getElementById('pengeluaranNominal').value;
        const kategori = document.getElementById('pengeluaranKategori').value;
        const tanggal = document.getElementById('pengeluaranTanggal').value;
        const keterangan = document.getElementById('pengeluaranKeterangan').value;
        
        if (!nominal || !kategori || !tanggal) {
            alert('Harap isi semua field yang wajib diisi');
            return;
        }
        
        const pengeluaran = {
            nominal: parseFloat(nominal),
            kategori: kategori,
            tanggal: tanggal,
            keterangan: keterangan,
            user_id: user.id
        };
        
        addPengeluaran(pengeluaran);
    });
    
    // Report Filter
    document.getElementById('reportTypeFilter').addEventListener('change', loadReport);
    document.getElementById('reportCategoryFilter').addEventListener('change', loadReport);
    
    // Chart Year Select
    document.getElementById('chartYear').addEventListener('change', load3DCharts);
    
    // Modal close buttons
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', function() {
            document.getElementById('editModal').classList.remove('active');
        });
    });
    
    // Close modal when clicking outside
    document.getElementById('editModal').addEventListener('click', function(e) {
        if (e.target === this) {
            this.classList.remove('active');
        }
    });
    
    // Print Report Button
    document.getElementById('printReportBtn').addEventListener('click', function() {
        window.print();
    });
    
    // Export Report Button
    document.getElementById('exportReportBtn').addEventListener('click', function() {
        exportReportToCSV();
    });
});

// Function to load summary data - VERSI DEBUG
async function loadSummary() {
    console.log('=== LOADING SUMMARY DATA ===');
    
    // 1. Cek user login
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        console.error('❌ User tidak login');
        return;
    }
    
    console.log('✅ User ID:', user.id);
    
    // 2. Buat URL
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    let url = `api/config/summary.php?user_id=${user.id}`;
    if (startDate && endDate) {
        url += `&start_date=${startDate}&end_date=${endDate}`;
    }
    
    // Tambahkan timestamp untuk hindari cache
    url += `&_=${Date.now()}`;
    
    console.log('📡 URL:', url);
    
    try {
        // 3. Fetch data
        const response = await fetch(url);
        console.log('📊 Response Status:', response.status, response.statusText);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // 4. Cek content type
        const contentType = response.headers.get('content-type');
        console.log('📄 Content-Type:', contentType);
        
        // 5. Baca response sebagai text dulu
        const rawResponse = await response.text();
        console.log('📝 Raw Response:', rawResponse);
        
        // 6. Parse JSON
        let data;
        try {
            data = JSON.parse(rawResponse);
            console.log('✅ Parsed JSON:', data);
        } catch (parseError) {
            console.error('❌ JSON Parse Error:', parseError.message);
            console.error('Raw response that failed to parse:', rawResponse);
            throw new Error('Response bukan format JSON yang valid');
        }
        
        // 7. Proses data
        if (data.success) {
            console.log('💰 Summary Data:', {
                pemasukan: data.total_pemasukan,
                pengeluaran: data.total_pengeluaran,
                saldo: data.saldo
            });
            
            // Format numbers as Indonesian Rupiah
            const formatter = new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0
            });
            
            // Update UI
            document.getElementById('totalPemasukan').textContent = formatter.format(data.total_pemasukan);
            document.getElementById('totalPengeluaran').textContent = formatter.format(data.total_pengeluaran);
            document.getElementById('saldo').textContent = formatter.format(data.saldo);
            
            // Add color coding for saldo
            const saldoElement = document.getElementById('saldo');
            saldoElement.className = '';
            if (data.saldo > 0) {
                saldoElement.classList.add('text-success');
                console.log('🟢 Saldo positif');
            } else if (data.saldo < 0) {
                saldoElement.classList.add('text-danger');
                console.log('🔴 Saldo negatif');
            } else {
                console.log('⚪ Saldo nol');
            }
            
            console.log('✅ Summary cards updated successfully');
            
        } else {
            console.error('❌ API Error:', data.message);
            // Set default values
            setDefaultSummaryValues();
        }
        
    } catch (error) {
        console.error('❌ Error loading summary:', error);
        console.error('Error stack:', error.stack);
        
        // Set default values on error
        setDefaultSummaryValues();
    }
}

// Helper function untuk set default values
function setDefaultSummaryValues() {
    document.getElementById('totalPemasukan').textContent = 'Rp 0';
    document.getElementById('totalPengeluaran').textContent = 'Rp 0';
    document.getElementById('saldo').textContent = 'Rp 0';
}

// Test function untuk dijalankan di console
async function testSummary() {
    console.clear();
    console.log('=== TEST SUMMARY FUNCTION ===');
    await loadSummary();
}
// Function to load recent transactions
async function loadRecentTransactions() {
    const user = JSON.parse(localStorage.getItem('user'));
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    let url = `api/transaksi.php?user_id=${user.id}`;
    if (startDate && endDate) {
        url += `&start_date=${startDate}&end_date=${endDate}`;
    }
    
    try {
        const response = await fetch(url);
        const transaksi = await response.json();
        
        const tbody = document.querySelector('#recentTransactionsTable tbody');
        tbody.innerHTML = '';
        
        // Take only 5 most recent transactions
        const recentTransactions = transaksi.slice(0, 5);
        
        recentTransactions.forEach(t => {
            const row = document.createElement('tr');
            
            // Format date
            const date = new Date(t.tanggal);
            const formattedDate = date.toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
            
            // Format nominal
            const formatter = new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0
            });
            
            row.innerHTML = `
                <td>${formattedDate}</td>
                <td>${t.kategori}</td>
                <td class="${t.tipe === 'pemasukan' ? 'text-success' : 'text-danger'}">
                    ${formatter.format(t.nominal)}
                </td>
                <td>
                    <span class="badge ${t.tipe === 'pemasukan' ? 'badge-success' : 'badge-danger'}">
                        ${t.tipe === 'pemasukan' ? 'Pemasukan' : 'Pengeluaran'}
                    </span>
                </td>
            `;
            
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Error loading recent transactions:', error);
    }
}

// Function to load pemasukan data
async function loadPemasukan() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        console.error('User not logged in');
        return;
    }
    
    const tbody = document.querySelector('#pemasukanTable tbody');
    
    try {
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        
        let url = `api/pemasukan.php?user_id=${user.id}`;
        if (startDate && endDate) {
            url += `&start_date=${startDate}&end_date=${endDate}`;
        }
        
        console.log('Fetching from:', url);
        
        const response = await fetch(url);
        
        // Cek jika response bukan JSON
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            const text = await response.text();
            console.error('Non-JSON response:', text.substring(0, 200));
            throw new Error('Server mengembalikan respons bukan JSON');
        }
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || `HTTP error! status: ${response.status}`);
        }
        
        console.log('Data received:', data);
        
        tbody.innerHTML = '';
        
        if (!Array.isArray(data)) {
            console.error('Data is not array:', data);
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; color: #dc3545;">
                        <i class="fas fa-exclamation-triangle"></i> Format data tidak valid
                    </td>
                </tr>
            `;
            return;
        }
        
        if (data.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align: center; padding: 20px;">
                        <i class="fas fa-info-circle"></i> Belum ada data pemasukan
                    </td>
                </tr>
            `;
            return;
        }
        
        const formatter = new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        });
        
        data.forEach(p => {
            const row = document.createElement('tr');
            
            // Format date
            const date = new Date(p.tanggal);
            const formattedDate = date.toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
            
            row.innerHTML = `
                            <td data-label="Tanggal">${formattedDate}</td>
                <td data-label="Kategori">${p.kategori}</td>
                <td data-label="Nominal" class="text-success">${formatter.format(p.nominal)}</td>
                <td data-label="Keterangan">${p.keterangan || '-'}</td>
                <td data-label="Aksi">
                    <button class="btn-action btn-edit" onclick="editPemasukan(${p.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="deletePemasukan(${p.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            
            tbody.appendChild(row);
        });
        
    } catch (error) {
        console.error('Error loading pemasukan:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #dc3545; padding: 20px;">
                    <i class="fas fa-exclamation-triangle"></i> Error: ${error.message}
                </td>
            </tr>
        `;
    }
}

// Function to load pengeluaran data - UBAH INI
async function loadPengeluaran() {
    const user = JSON.parse(localStorage.getItem('user'));
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    let url = `api/pengeluaran.php?user_id=${user.id}`;
    if (startDate && endDate) {
        url += `&start_date=${startDate}&end_date=${endDate}`;
    }
    
    try {
        const response = await fetch(url);
        const pengeluaran = await response.json();
        
        const tbody = document.querySelector('#pengeluaranTable tbody');
        tbody.innerHTML = '';
        
        const formatter = new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        });
        
        pengeluaran.forEach(p => {
            const row = document.createElement('tr');
            
            // Format date
            const date = new Date(p.tanggal);
            const formattedDate = date.toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
            
            row.innerHTML = `
                 <td data-label="Tanggal">${formattedDate}</td>
                    <td data-label="Kategori">${p.kategori}</td>
                    <td data-label="Nominal" class="text-danger">${formatter.format(p.nominal)}</td>
                    <td data-label="Keterangan">${p.keterangan || '-'}</td>
                    <td data-label="Aksi">
                        <button class="btn-action btn-edit" onclick="editPengeluaran(${p.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-action btn-delete" onclick="deletePengeluaran(${p.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
            `;
            
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Error loading pengeluaran:', error);
        console.log('URL yang dicoba:', url);
    }
}

// Function to add pemasukan
async function addPemasukan(pemasukan) {
    try {
        console.log('Mengirim data pemasukan:', pemasukan);
        
        // Show loading
        const submitBtn = document.querySelector('#pemasukanForm button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Menyimpan...';
        submitBtn.disabled = true;
        
        const response = await fetch('api/pemasukan.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(pemasukan)
        });
        
        const data = await response.json();
        console.log('Response dari server:', data);
        
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // === INI BAGIAN YANG DIMAKSUD ===
        if (data.success) {
            alert('Pemasukan berhasil ditambahkan!');
            
            // Reset form
            document.getElementById('pemasukanForm').reset();
            
            // Set default date
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('pemasukanTanggal').value = today;
            
            // Reload data - PASTIKAN loadSummary() dipanggil
            await Promise.all([
                loadSummary(),           // ← INI PENTING
                loadPemasukan(),
                loadRecentTransactions(),
                loadDashboardChart(),
                loadReport(),
                load3DCharts()
            ]);
            
        } else {
            alert('Gagal menambahkan pemasukan: ' + data.message);
        }
        // === END OF BAGIAN YANG DIMAKSUD ===
        
    } catch (error) {
        console.error('Error adding pemasukan:', error);
        alert('Terjadi kesalahan saat menambahkan pemasukan');
        
        // Reset button
        const submitBtn = document.querySelector('#pemasukanForm button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-plus-circle"></i> Tambah Pemasukan';
        submitBtn.disabled = false;
    }
}

// Function to add pengeluaran - UBAH INI
async function addPengeluaran(pengeluaran) {
    try {
        const response = await fetch('api/pengeluaran.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(pengeluaran)
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Pengeluaran berhasil ditambahkan!');
            
            // Reset form
            document.getElementById('pengeluaranForm').reset();
            
            // Set default date
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('pengeluaranTanggal').value = today;
            
            // Reload data
            loadSummary();
            loadRecentTransactions();
            loadDashboardChart();
            loadPengeluaran();
            loadReport();
            load3DCharts();
        } else {
            alert('Gagal menambahkan pengeluaran: ' + data.message);
        }
    } catch (error) {
        console.error('Error adding pengeluaran:', error);
        alert('Terjadi kesalahan saat menambahkan pengeluaran');
    }
}

// Function to edit pemasukan
async function editPemasukan(id) {
    console.log('=== EDIT PEMASUKAN ID:', id, '===');
    
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        alert('User tidak login');
        return;
    }
    
    try {
        // Ambil data pemasukan dari server
        const response = await fetch(`api/pemasukan.php?user_id=${user.id}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const pemasukanList = await response.json();
        console.log('Data pemasukan dari server:', pemasukanList);
        
        // Cari pemasukan berdasarkan ID
        const pemasukan = pemasukanList.find(p => p.id == id);
        
        if (!pemasukan) {
            alert('Pemasukan tidak ditemukan!');
            return;
        }
        
        console.log('Data pemasukan yang ditemukan:', pemasukan);
        
        // Populate modal form
        document.getElementById('editId').value = pemasukan.id;
        document.getElementById('editTipe').value = 'pemasukan';
        document.getElementById('editNominal').value = pemasukan.nominal;
        document.getElementById('editTanggal').value = pemasukan.tanggal;
        document.getElementById('editKeterangan').value = pemasukan.keterangan || '';
        
        // Populate category select for pemasukan
        const categorySelect = document.getElementById('editKategori');
        categorySelect.innerHTML = '';
        
        const categories = ['Gaji', 'Bonus', 'Freelance', 'Investasi', 'Lainnya'];
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            if (category === pemasukan.kategori) {
                option.selected = true;
            }
            categorySelect.appendChild(option);
        });
        
        // Show modal
        document.getElementById('editModal').classList.add('active');
        console.log('Modal ditampilkan');
        
    } catch (error) {
        console.error('Error fetching pemasukan:', error);
        alert('Terjadi kesalahan saat mengambil data pemasukan: ' + error.message);
    }
}

// Function to edit pengeluaran
async function editPengeluaran(id) {
    console.log('=== EDIT PENGELUARAN ID:', id, '===');
    
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        alert('User tidak login');
        return;
    }
    
    try {
        // Ambil data pengeluaran dari server
        const response = await fetch(`api/pengeluaran.php?user_id=${user.id}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const pengeluaranList = await response.json();
        console.log('Data pengeluaran dari server:', pengeluaranList);
        
        // Cari pengeluaran berdasarkan ID
        const pengeluaran = pengeluaranList.find(p => p.id == id);
        
        if (!pengeluaran) {
            alert('Pengeluaran tidak ditemukan!');
            return;
        }
        
        console.log('Data pengeluaran yang ditemukan:', pengeluaran);
        
        // Populate modal form
        document.getElementById('editId').value = pengeluaran.id;
        document.getElementById('editTipe').value = 'pengeluaran';
        document.getElementById('editNominal').value = pengeluaran.nominal;
        document.getElementById('editTanggal').value = pengeluaran.tanggal;
        document.getElementById('editKeterangan').value = pengeluaran.keterangan || '';
        
        // Populate category select for pengeluaran
        const categorySelect = document.getElementById('editKategori');
        categorySelect.innerHTML = '';
        
        const categories = ['Makanan', 'Transportasi', 'Sewa Rumah', 'Hiburan', 'Kesehatan', 'Lainnya'];
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            if (category === pengeluaran.kategori) {
                option.selected = true;
            }
            categorySelect.appendChild(option);
        });
        
        // Show modal
        document.getElementById('editModal').classList.add('active');
        console.log('Modal pengeluaran ditampilkan');
        
        // Handle form submission
        document.getElementById('editForm').onsubmit = async function(e) {
            e.preventDefault();
            
            const updatedPengeluaran = {
                id: parseInt(document.getElementById('editId').value),
                nominal: parseFloat(document.getElementById('editNominal').value),
                kategori: document.getElementById('editKategori').value,
                tanggal: document.getElementById('editTanggal').value,
                keterangan: document.getElementById('editKeterangan').value,
                user_id: user.id
            };
            
            try {
                const updateResponse = await fetch('api/pengeluaran.php', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(updatedPengeluaran)
                });
                
                const updateData = await updateResponse.json();
                console.log('Response update:', updateData);
                
                if (updateData.success) {
                    alert('Pengeluaran berhasil diupdate!');
                    document.getElementById('editModal').classList.remove('active');
                    
                    // Reload data
                    loadSummary();
                    loadRecentTransactions();
                    loadDashboardChart();
                    loadPengeluaran();
                    loadReport();
                    load3DCharts();
                } else {
                    alert('Gagal mengupdate pengeluaran: ' + updateData.message);
                }
            } catch (error) {
                console.error('Error updating pengeluaran:', error);
                alert('Terjadi kesalahan saat mengupdate pengeluaran: ' + error.message);
            }
        };
        
    } catch (error) {
        console.error('Error fetching pengeluaran:', error);
        alert('Terjadi kesalahan saat mengambil data pengeluaran: ' + error.message);
    }
}


// Function to delete pemasukan - UBAH INI
async function deletePemasukan(id) {
    if (!confirm('Apakah Anda yakin ingin menghapus pemasukan ini?')) {
        return;
    }
    
    const user = JSON.parse(localStorage.getItem('user'));
    
    try {
        const response = await fetch('api/pemasukan.php', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                id: id,
                user_id: user.id
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Pemasukan berhasil dihapus!');
            
            // Reload data
            loadSummary();
            loadRecentTransactions();
            loadDashboardChart();
            loadPemasukan();
            loadReport();
            load3DCharts();
        } else {
            alert('Gagal menghapus pemasukan: ' + data.message);
        }
    } catch (error) {
        console.error('Error deleting pemasukan:', error);
        alert('Terjadi kesalahan saat menghapus pemasukan');
    }
}

// Function to delete pengeluaran - UBAH INI
async function deletePengeluaran(id) {
    if (!confirm('Apakah Anda yakin ingin menghapus pengeluaran ini?')) {
        return;
    }
    
    const user = JSON.parse(localStorage.getItem('user'));
    
    try {
        const response = await fetch('api/pengeluaran.php', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                id: id,
                user_id: user.id
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Pengeluaran berhasil dihapus!');
            
            // Reload data
            loadSummary();
            loadRecentTransactions();
            loadDashboardChart();
            loadPengeluaran();
            loadReport();
            load3DCharts();
        } else {
            alert('Gagal menghapus pengeluaran: ' + data.message);
        }
    } catch (error) {
        console.error('Error deleting pengeluaran:', error);
        alert('Terjadi kesalahan saat menghapus pengeluaran');
    }
}

// Function to load report data
async function loadReport() {
    const user = JSON.parse(localStorage.getItem('user'));
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const typeFilter = document.getElementById('reportTypeFilter').value;
    
    let url = `api/transaksi.php?user_id=${user.id}`;
    if (startDate && endDate) {
        url += `&start_date=${startDate}&end_date=${endDate}`;
    }
    
    try {
        const response = await fetch(url);
        const transaksi = await response.json();
        
        // Apply filters
        let filteredTransaksi = transaksi;
        
        if (typeFilter !== 'semua') {
            filteredTransaksi = filteredTransaksi.filter(t => t.tipe === typeFilter);
        }
        
        const categoryFilter = document.getElementById('reportCategoryFilter').value;
        if (categoryFilter !== 'semua') {
            filteredTransaksi = filteredTransaksi.filter(t => t.kategori === categoryFilter);
        }
        
        // Update category filter options
        updateCategoryFilter(transaksi);
        
        // Populate table
        const tbody = document.querySelector('#reportTable tbody');
        tbody.innerHTML = '';
        
        const formatter = new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        });
        
        let totalPemasukan = 0;
        let totalPengeluaran = 0;
        
        filteredTransaksi.forEach(t => {
            const row = document.createElement('tr');
            
            // Format date
            const date = new Date(t.tanggal);
            const formattedDate = date.toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
            
            // Update totals
            if (t.tipe === 'pemasukan') {
                totalPemasukan += parseFloat(t.nominal);
            } else {
                totalPengeluaran += parseFloat(t.nominal);
            }
            
            row.innerHTML = `
                <td data-label="Tanggal">${formattedDate}</td>
                    <td data-label="Tipe">
                        <span class="badge ${t.tipe === 'pemasukan' ? 'badge-success' : 'badge-danger'}">
                            ${t.tipe === 'pemasukan' ? 'Pemasukan' : 'Pengeluaran'}
                        </span>
                    </td>
                    <td data-label="Kategori">${t.kategori}</td>
                    <td data-label="Nominal" class="${t.tipe === 'pemasukan' ? 'text-success' : 'text-danger'}">
                        ${formatter.format(t.nominal)}
                    </td>
                    <td data-label="Keterangan">${t.keterangan || '-'}</td>
            `;
            
            tbody.appendChild(row);
        });
        
        // Update summary
        document.getElementById('totalTransaksi').textContent = filteredTransaksi.length;
        document.getElementById('reportTotalPemasukan').textContent = formatter.format(totalPemasukan);
        document.getElementById('reportTotalPengeluaran').textContent = formatter.format(totalPengeluaran);
        document.getElementById('reportSaldo').textContent = formatter.format(totalPemasukan - totalPengeluaran);
        
    } catch (error) {
        console.error('Error loading report:', error);
    }
}

// Function to load dashboard chart
async function loadDashboardChart() {
    const user = JSON.parse(localStorage.getItem('user'));
    const year = new Date().getFullYear();
    
    try {
        const response = await fetch(`api/config/chart.php?user_id=${user.id}&year=${year}`);
        const data = await response.json();
        
        if (data.success) {
            const ctx = document.getElementById('monthlyChart').getContext('2d');
            
            // Destroy existing chart if it exists
            if (window.dashboardChart) {
                window.dashboardChart.destroy();
            }
            
            window.dashboardChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.months,
                    datasets: [
                        {
                            label: 'Pemasukan',
                            data: data.pemasukan,
                            borderColor: '#4cc9f0',
                            backgroundColor: 'rgba(76, 201, 240, 0.1)',
                            borderWidth: 2,
                            fill: true,
                            tension: 0.4
                        },
                        {
                            label: 'Pengeluaran',
                            data: data.pengeluaran,
                            borderColor: '#f72585',
                            backgroundColor: 'rgba(247, 37, 133, 0.1)',
                            borderWidth: 2,
                            fill: true,
                            tension: 0.4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'top',
                        },
                        title: {
                            display: true,
                            text: 'Tren Pemasukan vs Pengeluaran ' + year
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return 'Rp ' + value.toLocaleString('id-ID');
                                }
                            }
                        }
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error loading dashboard chart:', error);
    }
}

// Function to load 3D charts
async function load3DCharts() {
    const user = JSON.parse(localStorage.getItem('user'));
    const yearSelect = document.getElementById('chartYear');
    const selectedYear = yearSelect.value || new Date().getFullYear();
    
    // Populate year select if empty
    if (yearSelect.options.length === 0) {
        const currentYear = new Date().getFullYear();
        for (let year = currentYear; year >= currentYear - 5; year--) {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            if (year === currentYear) {
                option.selected = true;
            }
            yearSelect.appendChild(option);
        }
    }
    
    try {
        // Get summary data for pie chart
        const summaryResponse = await fetch(`api/config/summary.php?user_id=${user.id}`);
        const summaryData = await summaryResponse.json();
        
        // Get monthly data for bar chart
        const chartResponse = await fetch(`api/config/chart.php?user_id=${user.id}&year=${selectedYear}`);
        const chartData = await chartResponse.json();
        
        if (summaryData.success && chartData.success) {
            // Create 3D Pie Chart
            create3DPieChart(summaryData);
            
            // Create 3D Bar Chart
            create3DBarChart(chartData);
            
            // Create Comparison Chart
            createComparisonChart(chartData);
            
            // Update interpretation
            updateChartInterpretation(summaryData, chartData);
        }
    } catch (error) {
        console.error('Error loading 3D charts:', error);
    }
}

// Function to create 3D Pie Chart
function create3DPieChart(summaryData) {
    const ctx = document.getElementById('pie3dChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (window.pie3dChart) {
        window.pie3dChart.destroy();
    }
    
    const totalPemasukan = summaryData.total_pemasukan || 0;
    const totalPengeluaran = summaryData.total_pengeluaran || 0;
    const total = totalPemasukan + totalPengeluaran;
    
    window.pie3dChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Pemasukan', 'Pengeluaran'],
            datasets: [{
                data: [totalPemasukan, totalPengeluaran],
                backgroundColor: [
                    'rgba(76, 201, 240, 0.8)',
                    'rgba(247, 37, 133, 0.8)'
                ],
                borderColor: [
                    'rgba(76, 201, 240, 1)',
                    'rgba(247, 37, 133, 1)'
                ],
                borderWidth: 2,
                hoverOffset: 15
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    text: 'Distribusi Pemasukan vs Pengeluaran',
                    font: {
                        size: 16
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                            return `${label}: Rp ${value.toLocaleString('id-ID')} (${percentage}%)`;
                        }
                    }
                }
            },
            animation: {
                animateRotate: true,
                animateScale: true
            }
        }
    });
}

// Function to create 3D Bar Chart
function create3DBarChart(chartData) {
    const ctx = document.getElementById('bar3dChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (window.bar3dChart) {
        window.bar3dChart.destroy();
    }
    
    window.bar3dChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: chartData.months,
            datasets: [
                {
                    label: 'Pemasukan',
                    data: chartData.pemasukan,
                    backgroundColor: 'rgba(76, 201, 240, 0.7)',
                    borderColor: 'rgba(76, 201, 240, 1)',
                    borderWidth: 1
                },
                {
                    label: 'Pengeluaran',
                    data: chartData.pengeluaran,
                    backgroundColor: 'rgba(247, 37, 133, 0.7)',
                    borderColor: 'rgba(247, 37, 133, 1)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    text: `Tren Bulanan ${document.getElementById('chartYear').value}`,
                    font: {
                        size: 16
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return 'Rp ' + value.toLocaleString('id-ID');
                        }
                    }
                }
            },
            animation: {
                duration: 2000,
                easing: 'easeOutQuart'
            }
        }
    });
}

// Function to create comparison chart
function createComparisonChart(chartData) {
    const ctx = document.getElementById('comparisonChart').getContext('2d');
    
    // Destroy existing chart if it exists
    if (window.comparisonChart) {
        window.comparisonChart.destroy();
    }
    
    // Calculate profit/loss for each month
    const profitLoss = chartData.pemasukan.map((pemasukan, index) => {
        return pemasukan - chartData.pengeluaran[index];
    });
    
    window.comparisonChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: chartData.months,
            datasets: [
                {
                    label: 'Laba/Rugi',
                    data: profitLoss,
                    backgroundColor: profitLoss.map(value => 
                        value >= 0 ? 'rgba(76, 201, 240, 0.7)' : 'rgba(247, 37, 133, 0.7)'
                    ),
                    borderColor: profitLoss.map(value => 
                        value >= 0 ? 'rgba(76, 201, 240, 1)' : 'rgba(247, 37, 133, 1)'
                    ),
                    borderWidth: 1,
                    type: 'bar'
                },
                {
                    label: 'Trend Line',
                    data: profitLoss,
                    borderColor: 'rgba(255, 193, 7, 1)',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    type: 'line',
                    fill: false,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    text: 'Analisis Laba/Rugi Bulanan',
                    font: {
                        size: 16
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return 'Rp ' + value.toLocaleString('id-ID');
                        }
                    }
                }
            }
        }
    });
}

// Function to update chart interpretation
function updateChartInterpretation(summaryData, chartData) {
    const interpretation = document.getElementById('chartInterpretation');
    
    const totalPemasukan = summaryData.total_pemasukan || 0;
    const totalPengeluaran = summaryData.total_pengeluaran || 0;
    const saldo = totalPemasukan - totalPengeluaran;
    
    let interpretationText = '';
    
    // Overall interpretation
    if (saldo > 0) {
        interpretationText += `✅ <strong>Kondisi Keuangan Positif:</strong> Anda memiliki saldo positif sebesar Rp ${saldo.toLocaleString('id-ID')}. `;
        interpretationText += `Total pemasukan (Rp ${totalPemasukan.toLocaleString('id-ID')}) lebih besar dari pengeluaran (Rp ${totalPengeluaran.toLocaleString('id-ID')}). `;
    } else if (saldo < 0) {
        interpretationText += `⚠️ <strong>Perhatian:</strong> Anda memiliki defisit sebesar Rp ${Math.abs(saldo).toLocaleString('id-ID')}. `;
        interpretationText += `Total pengeluaran (Rp ${totalPengeluaran.toLocaleString('id-ID')}) melebihi pemasukan (Rp ${totalPemasukan.toLocaleString('id-ID')}). `;
    } else {
        interpretationText += `⚖️ <strong>Kondisi Seimbang:</strong> Pemasukan dan pengeluaran Anda seimbang. `;
    }
    
    // Monthly analysis
    const monthlyProfit = chartData.pemasukan.map((p, i) => p - chartData.pengeluaran[i]);
    const profitableMonths = monthlyProfit.filter(p => p > 0).length;
    const lossMonths = monthlyProfit.filter(p => p < 0).length;
    
    interpretationText += `<br><br>📊 <strong>Analisis Bulanan:</strong> Dari 12 bulan, ada ${profitableMonths} bulan dengan laba dan ${lossMonths} bulan dengan rugi. `;
    
    // Recommendation
    if (lossMonths > profitableMonths) {
        interpretationText += `<br><br>💡 <strong>Rekomendasi:</strong> Pertimbangkan untuk mengurangi pengeluaran pada bulan-bulan tertentu dan mencari sumber pemasukan tambahan.`;
    } else if (profitableMonths >= lossMonths) {
        interpretationText += `<br><br>💡 <strong>Rekomendasi:</strong> Pertahankan pola keuangan yang baik. Pertimbangkan untuk berinvestasi dengan kelebihan dana Anda.`;
    }
    
    interpretation.innerHTML = interpretationText;
}

// Function to update category filter options
function updateCategoryFilter(transaksi) {
    const categoryFilter = document.getElementById('reportCategoryFilter');
    const currentValue = categoryFilter.value;
    
    // Get unique categories
    const categories = [...new Set(transaksi.map(t => t.kategori))];
    
    // Update options
    categoryFilter.innerHTML = '<option value="semua">Semua Kategori</option>';
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
    
    // Restore previous selection if it exists
    if (categories.includes(currentValue)) {
        categoryFilter.value = currentValue;
    }
}

// Function to export report to CSV
function exportReportToCSV() {
    const table = document.getElementById('reportTable');
    const rows = table.querySelectorAll('tr');
    
    let csv = [];
    
    // Add headers
    const headers = [];
    table.querySelectorAll('th').forEach(th => {
        headers.push(th.textContent);
    });
    csv.push(headers.join(','));
    
    // Add data
    rows.forEach(row => {
        const rowData = [];
        row.querySelectorAll('td').forEach(td => {
            // Remove currency symbols and format for CSV
            let text = td.textContent;
            text = text.replace(/[Rp\s\.]/g, '').replace(',', '.');
            rowData.push(`"${text}"`);
        });
        if (rowData.length > 0) {
            csv.push(rowData.join(','));
        }
    });
    
    // Create and download CSV file
    const csvContent = csv.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `laporan_keuangan_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Di dalam document.addEventListener('DOMContentLoaded', function() { ... })
// Tambahkan kode berikut:

    // Edit Form Submit Handler
    document.getElementById('editForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        console.log('Edit form submitted');
        
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) {
            alert('User tidak login');
            return;
        }
        
        const id = document.getElementById('editId').value;
        const tipe = document.getElementById('editTipe').value;
        const nominal = document.getElementById('editNominal').value;
        const kategori = document.getElementById('editKategori').value;
        const tanggal = document.getElementById('editTanggal').value;
        const keterangan = document.getElementById('editKeterangan').value;
        
        console.log('Edit data:', { id, tipe, nominal, kategori, tanggal, keterangan, user_id: user.id });
        
        // Validasi
        if (!nominal || !kategori || !tanggal) {
            alert('Harap isi semua field yang wajib diisi');
            return;
        }
        
        // Show loading
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Menyimpan...';
        submitBtn.disabled = true;
        
        try {
            // Kirim PUT request berdasarkan tipe
            let url;
            if (tipe === 'pemasukan') {
                url = 'api/pemasukan.php';
            } else if (tipe === 'pengeluaran') {
                url = 'api/pengeluaran.php';
            } else {
                throw new Error('Tipe transaksi tidak valid');
            }
            
            const response = await fetch(url, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: parseInt(id),
                    nominal: parseFloat(nominal),
                    kategori: kategori,
                    tanggal: tanggal,
                    keterangan: keterangan,
                    user_id: user.id
                })
            });
            
            const data = await response.json();
            console.log('Response update:', data);
            
            if (data.success) {
                // Close modal
                document.getElementById('editModal').classList.remove('active');
                
                // Show success notification
                showNotification(data.message || 'Data berhasil diupdate!', 'success');
                
                // Reload data
                if (tipe === 'pemasukan') {
                    await loadPemasukan();
                } else if (tipe === 'pengeluaran') {
                    await loadPengeluaran();
                }
                
                await Promise.all([
                    loadSummary(),
                    loadRecentTransactions(),
                    loadDashboardChart(),
                    loadReport(),
                    load3DCharts()
                ]);
                
            } else {
                alert('Gagal mengupdate data: ' + data.message);
            }
            
        } catch (error) {
            console.error('Error updating data:', error);
            alert('Terjadi kesalahan saat mengupdate data: ' + error.message);
        } finally {
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
    
    //sidebar
    const toggleBtn = document.getElementById('toggleSidebar');
const sidebar = document.querySelector('.sidebar');

toggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('active');
});

// auto close saat klik menu (mobile only)
document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('active');
        }
    });
});

//  Profil
document.addEventListener('DOMContentLoaded', () => {

    const avatarWrapper = document.querySelector('.profile-avatar');
    const avatarPreview = document.getElementById('profileAvatarPreview');
    const avatarInput   = document.getElementById('profileAvatarInput');

    const sidebarIcon = document.querySelector('.user-avatar i');
    const mobileIcon  = document.querySelector('.mobile-user i');

    const usernameDisplay = document.getElementById('usernameDisplay');
    const usernameMobile  = document.getElementById('usernameMobile');
    const profileUsername = document.getElementById('profileUsername');
    const profileForm = document.getElementById('profileForm');

    const DEFAULT_AVATAR = 'avatar-default.png';

    /* ================= LOAD ================= */
    const savedAvatar = localStorage.getItem('profileAvatar');
    const savedUsername = localStorage.getItem('profileUsername');

    if (savedAvatar) {
        setAvatar(savedAvatar);
        avatarPreview.src = savedAvatar;
    }

    if (savedUsername) {
        usernameDisplay.textContent = savedUsername;
        usernameMobile.textContent  = savedUsername;
        profileUsername.value       = savedUsername;
    } else {
        profileUsername.value = usernameDisplay.textContent;
    }

    /* ================= HOVER MENU ================= */
    const overlay = document.createElement('div');
    overlay.className = 'avatar-overlay';
    overlay.innerHTML = `
        <span class="avatar-action change">Ganti Foto</span>
        <span class="avatar-action delete">Hapus Foto</span>
    `;
    avatarWrapper.appendChild(overlay);

    overlay.querySelector('.change').onclick = () => avatarInput.click();

    overlay.querySelector('.delete').onclick = () => {
        localStorage.removeItem('profileAvatar');
        avatarPreview.src = DEFAULT_AVATAR;
        resetAvatar();
    };

    /* ================= CHANGE PHOTO ================= */
    avatarInput.addEventListener('change', () => {
        const file = avatarInput.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = e => {
            const img = e.target.result;
            localStorage.setItem('profileAvatar', img);
            avatarPreview.src = img;
            setAvatar(img);
        };
        reader.readAsDataURL(file);
    });

    /* ================= SAVE PROFILE ================= */
    profileForm.addEventListener('submit', e => {
        e.preventDefault();

        const newUsername = profileUsername.value.trim();
        if (newUsername) {
            usernameDisplay.textContent = newUsername;
            usernameMobile.textContent  = newUsername;
            localStorage.setItem('profileUsername', newUsername);
        }

        alert('Profil berhasil diperbarui');
    });

    /* ================= HELPERS ================= */
    function setAvatar(img) {
    const targets = [
        document.querySelector('.user-avatar i'),
        document.querySelector('.mobile-user i')
    ];

    targets.forEach(icon => {
        if (!icon) return;

        icon.className = '';
        icon.textContent = '';

        const isDesktop = icon.closest('.user-avatar');
        const size = isDesktop ? '56px' : '40px';

        icon.style.width = size;
        icon.style.height = size;
        icon.style.minWidth = size;
        icon.style.minHeight = size;

        icon.style.borderRadius = '50%';
        icon.style.overflow = 'hidden';

        icon.style.backgroundImage = `url('${img}')`;
        icon.style.backgroundSize = 'cover';
        icon.style.backgroundPosition = 'center';
        icon.style.backgroundRepeat = 'no-repeat';

        icon.style.display = 'inline-block';
        icon.style.flexShrink = '0';
    });
}

function resetAvatar() {
    const targets = [
        document.querySelector('.user-avatar i'),
        document.querySelector('.mobile-user i')
    ];

    targets.forEach(icon => {
        if (!icon) return;

        icon.removeAttribute('style');
        icon.className = 'fas fa-user-circle';
    });

    localStorage.removeItem('profileAvatar');
}
});

    