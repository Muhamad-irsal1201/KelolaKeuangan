// Utility Functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">&times;</button>
    `;
    
    // Add styles
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            display: flex;
            align-items: center;
            justify-content: space-between;
            min-width: 300px;
            max-width: 400px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 10000;
            animation: slideIn 0.3s ease;
            transform: translateX(0);
        }
        
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        .notification-success {
            background: linear-gradient(135deg, #28a745, #218838);
            border-left: 4px solid #1e7e34;
        }
        
        .notification-error {
            background: linear-gradient(135deg, #dc3545, #c82333);
            border-left: 4px solid #bd2130;
        }
        
        .notification-info {
            background: linear-gradient(135deg, #17a2b8, #138496);
            border-left: 4px solid #117a8b;
        }
        
        .notification-warning {
            background: linear-gradient(135deg, #ffc107, #e0a800);
            border-left: 4px solid #d39e00;
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            gap: 10px;
            flex: 1;
        }
        
        .notification-close {
            background: none;
            border: none;
            color: white;
            font-size: 1.2rem;
            cursor: pointer;
            padding: 0;
            margin-left: 10px;
        }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(notification);
    
    // Add close functionality
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.style.animation = 'slideOut 0.3s ease';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (document.body.contains(notification)) {
            notification.style.animation = 'slideOut 0.3s ease';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }
    }, 5000);
}

// Form validation helper
function validateForm(formId) {
    const form = document.getElementById(formId);
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            isValid = false;
            input.style.borderColor = '#dc3545';
            
            // Add error message if not exists
            if (!input.nextElementSibling || !input.nextElementSibling.classList.contains('error-message')) {
                const error = document.createElement('div');
                error.className = 'error-message';
                error.textContent = 'Field ini wajib diisi';
                input.parentNode.insertBefore(error, input.nextSibling);
            }
        } else {
            input.style.borderColor = '#28a745';
            
            // Remove error message if exists
            if (input.nextElementSibling && input.nextElementSibling.classList.contains('error-message')) {
                input.nextElementSibling.remove();
            }
        }
    });
    
    return isValid;
}

// Loader functions
function showLoader(elementId) {
    const element = document.getElementById(elementId);
    const loader = document.createElement('div');
    loader.className = 'loader';
    loader.innerHTML = `
        <div class="loader-spinner"></div>
        <div class="loader-text">Memuat...</div>
    `;
    
    const style = document.createElement('style');
    style.textContent = `
        .loader {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 40px;
            text-align: center;
        }
        
        .loader-spinner {
            width: 40px;
            height: 40px;
            border: 4px solid #f3f3f3;
            border-top: 4px solid #4361ee;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 10px;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        .loader-text {
            color: #4361ee;
            font-weight: 600;
        }
    `;
    
    document.head.appendChild(style);
    element.innerHTML = '';
    element.appendChild(loader);
}

function hideLoader(elementId, content) {
    const element = document.getElementById(elementId);
    element.innerHTML = content;
}

// Password strength checker
function checkPasswordStrength(password) {
    let strength = 0;
    
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    return strength;
}

function updatePasswordStrength(password) {
    const strength = checkPasswordStrength(password);
    const strengthText = ['Sangat Lemah', 'Lemah', 'Sedang', 'Kuat', 'Sangat Kuat'][strength];
    const strengthColor = ['#dc3545', '#ffc107', '#ffc107', '#28a745', '#28a745'][strength];
    
    return {
        text: strengthText,
        color: strengthColor,
        strength: strength
    };
}

// Date helpers
function getFirstDayOfMonth() {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
}

function getLastDayOfMonth() {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function formatDateForInput(date) {
    return date.toISOString().split('T')[0];
}

// Export functions for use in other files
window.keuanganUtils = {
    formatCurrency,
    formatDate,
    showNotification,
    validateForm,
    showLoader,
    hideLoader,
    checkPasswordStrength,
    updatePasswordStrength,
    getFirstDayOfMonth,
    getLastDayOfMonth,
    formatDateForInput
};

// Function to show notification
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">&times;</button>
    `;
    
    // Add to body
    document.body.appendChild(notification);
    
    // Add close functionality
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.remove();
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (document.body.contains(notification)) {
            notification.remove();
        }
    }, 5000);
}

// Pastikan user sudah login sebelum load chart
function getUserFromLocalStorage() {
    try {
        const userJSON = localStorage.getItem('user');
        if (!userJSON) return null;
        const user = JSON.parse(userJSON);
        // Pastikan ada id
        if (!user || !user.id) return null;
        return user;
    } catch (error) {
        console.error('Error parsing user from localStorage:', error);
        return null;
    }
}

// Contoh penggunaan di load3DCharts
async function load3DCharts() {
    const user = getUserFromLocalStorage();

    if (!user) {
        console.warn('User belum login, redirect ke login page.');
        window.location.href = 'index.html'; // redirect ke login
        return;
    }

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
        } else {
            console.error('Gagal load chart:', summaryData.message || chartData.message);
        }
    } catch (error) {
        console.error('Error loading 3D charts:', error);
    }
}

// ===== Show/Hide Password =====
document.addEventListener('DOMContentLoaded', function() {
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', () => {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            togglePassword.classList.toggle('fa-eye-slash');
        });
    }
});

