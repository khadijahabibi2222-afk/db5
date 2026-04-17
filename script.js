// ====================== CONFIG ======================
const API_BASE = '';  // Leave empty for Render.com (same origin)

// ====================== API HELPER ======================
async function apiRequest(url, method = 'GET', body = null) {
    const options = {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
    };
    if (body) options.body = JSON.stringify(body);

    try {
        const response = await fetch(API_BASE + url, options);
        if (!response.ok) throw new Error('Server error');
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        alert('خطا در ارتباط با سرور. لطفاً اینترنت خود را چک کنید.');
        return null;
    }
}

// ====================== LOGIN ======================
async function handleLogin() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    if (!username || !password) {
        alert('لطفاً نام کاربری و رمز عبور را وارد کنید');
        return;
    }

    const result = await apiRequest('/api/login', 'POST', { username, password });

    if (result && result.success) {
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('app').style.display = 'block';
        showSection('dashboard');
        loadInitialData();
    } else {
        alert('❌ نام کاربری یا رمز عبور اشتباه است\n\nadmin / 1234');
    }
}

// ====================== LOAD INITIAL DATA ======================
async function loadInitialData() {
    await Promise.all([
        loadOrphans(),
        loadFinance(),
        loadBooks()
    ]);
}

// ====================== ORPHANS ======================
let allOrphans = [];

async function loadOrphans() {
    const data = await apiRequest('/api/orphans');
    if (!data) return;
    allOrphans = data;
    renderOrphansTable(data);
}

function renderOrphansTable(orphans) {
    const tbody = document.getElementById('orphans-tbody');
    if (!tbody) return;
    
    tbody.innerHTML = orphans.map(o => `
        <tr>
            <td>${o.name || '-'}</td>
            <td>${o.fatherName || '-'}</td>
            <td>${o.age || '-'}</td>
            <td>${o.grade ? 'صنف ' + o.grade : '-'}</td>
            <td>${o.courseClass || '-'}</td>
            <td>${o.guardianPhone || '-'}</td>
            <td>
                <button onclick="editOrphan('${o._id}')" class="btn-sm">ویرایش</button>
            </td>
        </tr>
    `).join('');
}

// ====================== FINANCE ======================
async function loadFinance() {
    const data = await apiRequest('/api/finance');
    if (!data) return;
    renderFinanceTable(data);
}

function renderFinanceTable(transactions) {
    const tbody = document.getElementById('finance-tbody');
    if (!tbody) return;
    
    tbody.innerHTML = transactions.map(t => `
        <tr>
            <td>${t.date || '-'}</td>
            <td><span class="${t.type === 'income' ? 'badge-good' : 'badge-danger'}">${t.type === 'income' ? 'درآمد' : 'مصرف'}</span></td>
            <td>${t.amount ? t.amount.toLocaleString() : '-'}</td>
            <td>${t.desc || '-'}</td>
        </tr>
    `).join('');
}

async function saveFinance() {
    const type = document.getElementById('finModalType').value;
    const amount = parseFloat(document.getElementById('fin-amount').value);
    const desc = document.getElementById('fin-desc').value.trim();
    const date = document.getElementById('fin-date').value;

    if (!amount || !desc) {
        alert('مبلغ و توضیحات الزامی است');
        return;
    }

    const tx = { type, amount, desc, date: date || new Date().toISOString().split('T')[0] };
    
    await apiRequest('/api/finance', 'POST', tx);
    closeModal('finModal');
    loadFinance();
    alert('تراکنش با موفقیت ثبت شد');
}

// ====================== BOOKS ======================
async function loadBooks() {
    const data = await apiRequest('/api/books');
    if (!data) return;
    // Render books logic here
    console.log('Books loaded:', data);
}

// ====================== SECTION MANAGEMENT ======================
function showSection(section) {
    document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
    const activeSection = document.getElementById(section);
    if (activeSection) activeSection.style.display = 'block';
}

// ====================== MODALS ======================
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'flex';
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'none';
}

// ====================== UTILITIES ======================
function logout() {
    if (confirm('آیا مطمئن هستید که می‌خواهید خارج شوید؟')) {
        location.reload();
    }
}

// Keyboard support
document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && document.getElementById('loginPage').style.display !== 'none') {
        handleLogin();
    }
});

// Initialize when script loads
console.log('%c✅ Refah Yatim System - API Version Loaded Successfully', 'color:#c9a84c; font-weight:bold; font-size:14px');