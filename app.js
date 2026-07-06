/* ==========================================
   JumpRope Pro — App Logic
   ==========================================
   Uses localStorage for persistence.
   Admin password: "jumprope2026"
   ========================================== */

const ADMIN_PASSWORD = 'jumprope2026';
const STORAGE_KEY = 'jumpropePro_registrants';

// ==========================================
// Navigation
// ==========================================

document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        const page = link.dataset.page;

        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(`page-${page}`).classList.add('active');
    });
});

// ==========================================
// Registration Form
// ==========================================

const form = document.getElementById('registrationForm');

form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validateForm()) return;

    const registrant = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2, 4),
        firstName: getValue('firstName'),
        lastName: getValue('lastName'),
        email: getValue('email'),
        phone: getValue('phone'),
        city: getValue('city'),
        payment: document.querySelector('input[name="payment"]:checked').value,
        date: new Date().toISOString()
    };

    const data = getRegistrants();
    data.push(registrant);
    saveRegistrants(data);

    form.reset();
    clearErrors();
    showModal();
});

function getValue(id) {
    return document.getElementById(id).value.trim();
}

// ==========================================
// Validation
// ==========================================

function validateForm() {
    let valid = true;
    clearErrors();

    const firstName = getValue('firstName');
    const lastName = getValue('lastName');
    const email = getValue('email');
    const phone = getValue('phone');
    const city = getValue('city');

    if (!firstName) {
        showError('firstName', 'First name is required');
        valid = false;
    }

    if (!lastName) {
        showError('lastName', 'Last name is required');
        valid = false;
    }

    if (!email) {
        showError('email', 'Email is required');
        valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError('email', 'Please enter a valid email address');
        valid = false;
    }

    if (!phone) {
        showError('phone', 'Phone number is required');
        valid = false;
    } else if (!/^[\d\s\-\+\(\)]{7,20}$/.test(phone)) {
        showError('phone', 'Please enter a valid phone number');
        valid = false;
    }

    if (!city) {
        showError('city', 'City is required');
        valid = false;
    }

    return valid;
}

function showError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const errorEl = document.getElementById(`error-${fieldId}`);
    input.classList.add('invalid');
    errorEl.textContent = message;
}

function clearErrors() {
    document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');
    document.querySelectorAll('input.invalid').forEach(el => el.classList.remove('invalid'));
}

// ==========================================
// Modal
// ==========================================

function showModal() {
    document.getElementById('successModal').classList.add('show');
}

function closeModal() {
    document.getElementById('successModal').classList.remove('show');
}

// ==========================================
// Data Storage (localStorage)
// ==========================================

function getRegistrants() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

function saveRegistrants(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ==========================================
// Admin Login
// ==========================================

document.getElementById('adminLoginForm').addEventListener('submit', e => {
    e.preventDefault();
    const pwd = document.getElementById('adminPassword').value;

    if (pwd === ADMIN_PASSWORD) {
        document.getElementById('adminLogin').style.display = 'none';
        document.getElementById('adminDashboard').style.display = 'block';
        renderDashboard();
    } else {
        document.getElementById('error-adminPassword').textContent = 'Incorrect password';
    }
});

function adminLogout() {
    document.getElementById('adminLogin').style.display = 'block';
    document.getElementById('adminDashboard').style.display = 'none';
    document.getElementById('adminPassword').value = '';
    document.getElementById('error-adminPassword').textContent = '';
}

// ==========================================
// Admin Dashboard
// ==========================================

function renderDashboard() {
    const data = getRegistrants();
    const tbody = document.getElementById('registrantsBody');
    const emptyState = document.getElementById('emptyState');

    // Stats
    document.getElementById('totalCount').textContent = data.length;
    document.getElementById('statTotal').textContent = data.length;
    document.getElementById('statCredit').textContent = data.filter(r => r.payment === 'credit-card').length;
    document.getElementById('statPaypal').textContent = data.filter(r => r.payment === 'paypal').length;
    document.getElementById('statBank').textContent = data.filter(r => r.payment === 'bank-transfer').length;
    document.getElementById('statCash').textContent = data.filter(r => r.payment === 'cash').length;

    if (data.length === 0) {
        emptyState.style.display = 'block';
        document.getElementById('registrantsTable').querySelector('thead').style.display = 'none';
        tbody.innerHTML = '';
        return;
    }

    emptyState.style.display = 'none';
    document.getElementById('registrantsTable').querySelector('thead').style.display = '';

    tbody.innerHTML = data.map((r, i) => {
        const date = new Date(r.date).toLocaleDateString('en-GB', {
            day: '2-digit', month: 'short', year: 'numeric'
        });
        const paymentLabels = {
            'credit-card': '💳 Credit',
            'paypal': '🅿️ PayPal',
            'bank-transfer': '🏦 Bank',
            'cash': '💵 Cash'
        };
        return `<tr data-id="${r.id}">
            <td>${i + 1}</td>
            <td>${escapeHtml(r.firstName)}</td>
            <td>${escapeHtml(r.lastName)}</td>
            <td>${escapeHtml(r.email)}</td>
            <td>${escapeHtml(r.phone)}</td>
            <td>${escapeHtml(r.city)}</td>
            <td>${paymentLabels[r.payment] || r.payment}</td>
            <td>${date}</td>
            <td><button class="btn-delete" onclick="deleteRegistrant('${r.id}')">✕</button></td>
        </tr>`;
    }).join('');
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ==========================================
// Search / Filter
// ==========================================

function filterTable() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const rows = document.querySelectorAll('#registrantsBody tr');

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(query) ? '' : 'none';
    });
}

// ==========================================
// Delete Registrant
// ==========================================

function deleteRegistrant(id) {
    if (!confirm('Remove this registrant?')) return;
    let data = getRegistrants();
    data = data.filter(r => r.id !== id);
    saveRegistrants(data);
    renderDashboard();
}

// ==========================================
// Clear All Data
// ==========================================

function clearAllData() {
    if (!confirm('Are you sure you want to delete ALL registrations? This cannot be undone.')) return;
    saveRegistrants([]);
    renderDashboard();
}

// ==========================================
// Export CSV
// ==========================================

function exportCSV() {
    const data = getRegistrants();
    if (data.length === 0) {
        alert('No registrations to export.');
        return;
    }

    const headers = ['#', 'First Name', 'Last Name', 'Email', 'Phone', 'City', 'Payment Method', 'Registration Date'];
    const paymentLabels = {
        'credit-card': 'Credit Card',
        'paypal': 'PayPal',
        'bank-transfer': 'Bank Transfer',
        'cash': 'Cash'
    };

    const rows = data.map((r, i) => {
        const date = new Date(r.date).toLocaleDateString('en-GB');
        return [
            i + 1,
            csvEscape(r.firstName),
            csvEscape(r.lastName),
            csvEscape(r.email),
            csvEscape(r.phone),
            csvEscape(r.city),
            paymentLabels[r.payment] || r.payment,
            date
        ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jumprope_registrants_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

function csvEscape(value) {
    if (typeof value !== 'string') return value;
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
        return '"' + value.replace(/"/g, '""') + '"';
    }
    return value;
}
