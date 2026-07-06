/* ==========================================
   JumpTLV — App Logic
   ==========================================
   localStorage persistence.
   Admin password: "jumprope2026"
   Video carousel + all registration logic
   ========================================== */

const ADMIN_PASSWORD = 'jumprope2026';
const STORAGE_KEY = 'jumpropePro_registrants';

// ==========================================
// Floating Particles (Hero)
// ==========================================
(function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    const symbols = ['🪢', '⚡', '🏃', '💪', '🔥', '⭐', '🤸', '🎯'];
    for (let i = 0; i < 14; i++) {
        const el = document.createElement('div');
        el.textContent = symbols[i % symbols.length];
        el.style.cssText = `
            position:absolute;
            font-size:${12 + Math.random() * 16}px;
            opacity:${0.06 + Math.random() * 0.1};
            left:${Math.random() * 100}%;
            top:${Math.random() * 100}%;
            animation: float ${4 + Math.random() * 6}s ease-in-out infinite ${Math.random() * 4}s;
            pointer-events:none;
        `;
        container.appendChild(el);
    }
    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0%, 100% { transform: translateY(0) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(10deg); }
        }
    `;
    document.head.appendChild(style);
})();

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
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});

// ==========================================
// Video Cards → Featured Player
// ==========================================
document.querySelectorAll('.video-card').forEach(card => {
    card.addEventListener('click', () => {
        const videoId = card.dataset.videoId;
        const title = card.dataset.title;
        const desc = card.dataset.desc;
        const tag = card.dataset.tag;

        const iframe = document.getElementById('featuredVideo');
        iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;

        document.getElementById('featuredTitle').textContent = title;
        document.getElementById('featuredDesc').textContent = desc;

        const tagEl = document.querySelector('.video-tag');
        if (tagEl) tagEl.textContent = tag;

        // Scroll to featured video
        document.querySelector('.video-featured').scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Highlight active card
        document.querySelectorAll('.video-card').forEach(c => c.style.borderColor = '');
        card.style.borderColor = 'rgba(255,107,53,0.6)';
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

    if (!firstName) { showError('firstName', 'First name is required'); valid = false; }
    if (!lastName) { showError('lastName', 'Last name is required'); valid = false; }

    if (!email) {
        showError('email', 'Email is required'); valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError('email', 'Please enter a valid email'); valid = false;
    }

    if (!phone) {
        showError('phone', 'Phone number is required'); valid = false;
    } else if (!/^[\d\s\-\+\(\)]{7,20}$/.test(phone)) {
        showError('phone', 'Please enter a valid phone number'); valid = false;
    }

    if (!city) { showError('city', 'City is required'); valid = false; }
    return valid;
}

function showError(fieldId, message) {
    document.getElementById(fieldId).classList.add('invalid');
    document.getElementById(`error-${fieldId}`).textContent = message;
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

document.getElementById('successModal').addEventListener('click', function (e) {
    if (e.target === this) closeModal();
});

// ==========================================
// Data Storage
// ==========================================
function getRegistrants() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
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
// Dashboard
// ==========================================
function renderDashboard() {
    const data = getRegistrants();
    const tbody = document.getElementById('registrantsBody');
    const emptyState = document.getElementById('emptyState');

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

    const paymentLabels = {
        'credit-card': 'Credit Card', 'paypal': 'PayPal',
        'bank-transfer': 'Bank Transfer', 'cash': 'Cash'
    };

    tbody.innerHTML = data.map((r, i) => {
        const date = new Date(r.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        return `<tr data-id="${r.id}">
            <td>${i + 1}</td><td>${esc(r.firstName)}</td><td>${esc(r.lastName)}</td>
            <td>${esc(r.email)}</td><td>${esc(r.phone)}</td><td>${esc(r.city)}</td>
            <td>${paymentLabels[r.payment] || r.payment}</td><td>${date}</td>
            <td><button class="btn-delete" onclick="deleteRegistrant('${r.id}')">✕</button></td>
        </tr>`;
    }).join('');
}

function esc(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
}

// ==========================================
// Search / Delete / Clear
// ==========================================
function filterTable() {
    const q = document.getElementById('searchInput').value.toLowerCase();
    document.querySelectorAll('#registrantsBody tr').forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
}

function deleteRegistrant(id) {
    if (!confirm('Remove this registrant?')) return;
    saveRegistrants(getRegistrants().filter(r => r.id !== id));
    renderDashboard();
}

function clearAllData() {
    if (!confirm('Delete ALL registrations? This cannot be undone.')) return;
    saveRegistrants([]);
    renderDashboard();
}

// ==========================================
// CSV Export
// ==========================================
function exportCSV() {
    const data = getRegistrants();
    if (data.length === 0) { alert('No registrations to export.'); return; }

    const headers = ['#', 'First Name', 'Last Name', 'Email', 'Phone', 'City', 'Payment Method', 'Registration Date'];
    const paymentLabels = {
        'credit-card': 'Credit Card', 'paypal': 'PayPal',
        'bank-transfer': 'Bank Transfer', 'cash': 'Cash'
    };

    const rows = data.map((r, i) => {
        const date = new Date(r.date).toLocaleDateString('en-GB');
        return [i + 1, csvEsc(r.firstName), csvEsc(r.lastName), csvEsc(r.email),
            csvEsc(r.phone), csvEsc(r.city), paymentLabels[r.payment] || r.payment, date].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jumptlv_registrants_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

function csvEsc(val) {
    if (typeof val !== 'string') return val;
    if (val.includes(',') || val.includes('"') || val.includes('\n'))
        return '"' + val.replace(/"/g, '""') + '"';
    return val;
}

// ==========================================
// Scroll reveal animation
// ==========================================
(function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.feature-card, .video-card, .about-highlight-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(el);
    });
})();
