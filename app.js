// app.js - SPA Router and controller for Shonan Procurement System

// Global state
let currentSession = null;
let currentView = 'dashboard';
let currentCategoryChart = null;

// Temporary price comparison bids memory
let activePRCompareItems = [];
let comparisonBids = {}; // item_id -> { supplierId -> bidData }
let allocatedItems = []; // items compiled for PO generation

// Initialize Lucide icons helper
function initIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Modal helper functions
window.openModal = function(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.add('show');
  }
};

window.closeModal = function(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.remove('show');
  }
};

// Access Control Rules
const ROLE_ACCESS = {
  dashboard: ['officer', 'chief', 'manager', 'production', 'executive'],
  pr: ['officer', 'chief', 'manager', 'production'],
  comparison: ['officer'],
  po: ['officer', 'chief', 'manager'],
  supplier: ['officer', 'chief', 'manager'],
  receiving: ['officer', 'chief', 'manager', 'production', 'executive'],
  claims: ['officer', 'chief', 'manager', 'production', 'executive']
};

function hasAccess(view, role) {
  if (!ROLE_ACCESS[view]) return true;
  return ROLE_ACCESS[view].includes(role);
}

// Show Warning Modal
function showAuthWarning() {
  openModal('modal-auth-warning');
}

// Client Side Image Compression
function compressImage(file, callback) {
  const reader = new FileReader();
  reader.readAsDataURL(file);
  reader.onload = function(event) {
    const img = new Image();
    img.src = event.target.result;
    img.onload = function() {
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 600;
      const MAX_HEIGHT = 450;
      let width = img.width;
      let height = img.height;

      // Maintain aspect ratio
      if (width > height) {
        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }
      } else {
        if (height > MAX_HEIGHT) {
          width *= MAX_HEIGHT / height;
          height = MAX_HEIGHT;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      // Compress (Quality: 0.6)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
      const originalSize = (file.size / 1024).toFixed(1);
      
      // Calculate compressed size approximately
      const head = 'data:image/jpeg;base64,'.length;
      const compressedSize = ((dataUrl.length - head) * 3 / 4 / 1024).toFixed(1);

      console.log(`Image compressed: Original: ${originalSize}KB, Compressed: ${compressedSize}KB`);
      callback(dataUrl, originalSize, compressedSize);
    };
  };
}

// Router System
function navigate(viewName) {
  if (!currentSession) {
    showView('login');
    return;
  }

  // Access Control Check
  if (!hasAccess(viewName, currentSession.role)) {
    showAuthWarning();
    return;
  }

  window.location.hash = `#/${viewName}`;
}

function showView(viewName) {
  // Hide all sections
  document.querySelectorAll('.spa-view').forEach(section => {
    section.style.display = 'none';
  });
  
  const loginView = document.getElementById('login-view');
  const appLayout = document.getElementById('app-layout');
  
  if (viewName === 'login') {
    loginView.style.display = 'flex';
    appLayout.style.display = 'none';
    currentView = 'login';
    return;
  } else {
    loginView.style.display = 'none';
    appLayout.style.display = 'flex';
  }

  // Show active view
  const targetView = document.getElementById(`${viewName}-view`);
  if (targetView) {
    targetView.style.display = 'block';
  }

  // Update navigation items state
  document.querySelectorAll('.sidebar-menu .menu-item').forEach(item => {
    if (item.getAttribute('data-view') === viewName) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Set Page Title
  const titles = {
    dashboard: 'แดชบอร์ดภาพรวมจัดซื้อ (Interactive Dashboard)',
    pr: 'การจัดการใบขอซื้อสินค้า (PR Module)',
    comparison: 'ระบบคัดเลือกคู่ค้าเปรียบเทียบราคา (Price Comparison)',
    po: 'การออกเอกสารใบสั่งซื้อและอนุมัติ (PO Module)',
    supplier: 'ฐานข้อมูลซัพพลายเออร์ (Supplier Database)',
    receiving: 'การตรวจรับสินค้าและจัดกลุ่มคลังดิจิทัล (Paperless Receiving)',
    claims: 'ประวัติและติดตามการเคลมสินค้า (Claims System)'
  };
  
  document.getElementById('current-page-title').textContent = titles[viewName] || 'ระบบจัดซื้อ';
  currentView = viewName;

  // Initialize view data
  loadViewData(viewName);
  initIcons();
}

// Run View Initialization
function loadViewData(view) {
  switch (view) {
    case 'dashboard':
      renderDashboard();
      break;
    case 'pr':
      renderPRList();
      break;
    case 'comparison':
      renderComparisonView();
      break;
    case 'po':
      renderPOList();
      break;
    case 'supplier':
      renderSupplierList();
      break;
    case 'receiving':
      renderReceivingView();
      break;
    case 'claims':
      renderClaimsList();
      break;
  }
}

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  // Theme check
  const savedTheme = localStorage.getItem('shonan-theme') || 'light';
  document.body.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  // Check login session
  const savedSession = sessionStorage.getItem('shonan-session');
  if (savedSession) {
    currentSession = JSON.parse(savedSession);
    updateUserProfileDisplay();
    
    // Hash Routing
    const hash = window.location.hash.replace('#/', '');
    if (hash && ROLE_ACCESS[hash]) {
      showView(hash);
    } else {
      navigate('dashboard');
    }
  } else {
    showView('login');
  }

  // Event Listeners Setup
  setupEventListeners();
  initIcons();
});

// Hashchange Event Listener for SPA Routing
window.addEventListener('hashchange', () => {
  if (!currentSession) {
    showView('login');
    return;
  }
  const hash = window.location.hash.replace('#/', '');
  if (hash && ROLE_ACCESS[hash]) {
    if (hasAccess(hash, currentSession.role)) {
      showView(hash);
    } else {
      showAuthWarning();
      // Revert hash back to current active view
      window.location.hash = `#/${currentView}`;
    }
  }
});

// Setup All Interactive Listeners
function setupEventListeners() {
  // Theme toggle
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const currentTheme = document.body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', newTheme);
    localStorage.setItem('shonan-theme', newTheme);
    updateThemeIcon(newTheme);
  });

  // Hamburger Menu toggle (Mobile responsive)
  document.getElementById('hamburger-menu-btn').addEventListener('click', () => {
    document.getElementById('sidebar-nav').classList.add('active');
    document.getElementById('sidebar-backdrop').classList.add('show');
  });

  document.getElementById('sidebar-backdrop').addEventListener('click', () => {
    document.getElementById('sidebar-nav').classList.remove('active');
    document.getElementById('sidebar-backdrop').classList.remove('show');
  });

  // Sidebar Menu clicks
  document.querySelectorAll('.sidebar-menu .menu-item').forEach(item => {
    item.addEventListener('click', () => {
      const view = item.getAttribute('data-view');
      navigate(view);
      
      // Close sidebar on mobile after clicking
      document.getElementById('sidebar-nav').classList.remove('active');
      document.getElementById('sidebar-backdrop').classList.remove('show');
    });
  });

  // Authentication Logic
  document.getElementById('login-submit-btn').addEventListener('click', handleLogin);
  document.getElementById('logout-btn').addEventListener('click', handleLogout);
  
  // Force change password
  document.getElementById('force-password-form').addEventListener('submit', handleForcePasswordChange);

  // Forgot password triggers
  document.getElementById('forgot-password-link').addEventListener('click', (e) => {
    e.preventDefault();
    openModal('modal-forgot-password');
    document.getElementById('forgot-step-empid').style.display = 'block';
    document.getElementById('forgot-step-otp').style.display = 'none';
  });

  document.getElementById('forgot-request-otp-btn').addEventListener('click', handleRequestOTP);
  document.getElementById('forgot-reset-form').addEventListener('submit', handleVerifyOTPAndReset);

  // Dashboard filters
  document.getElementById('db-year-filter').addEventListener('change', renderDashboard);
  document.getElementById('db-month-filter').addEventListener('change', renderDashboard);

  // PR Form actions
  document.getElementById('create-pr-btn').addEventListener('click', showNewPRForm);
  document.getElementById('pr-add-item-btn').addEventListener('click', appendPRItemRow);
  document.getElementById('pr-form-cancel-btn').addEventListener('click', cancelPRForm);
  document.getElementById('pr-actual-form').addEventListener('submit', submitPRForm);
  document.getElementById('pr-print-back-btn').addEventListener('click', () => {
    document.getElementById('pr-print-section').style.display = 'none';
    document.getElementById('pr-list-card').style.display = 'block';
  });

  // Price comparison
  document.getElementById('compare-pull-items-btn').addEventListener('click', handleComparisonPullPR);
  document.getElementById('save-item-comparison-btn').addEventListener('click', saveActiveItemComparison);
  document.getElementById('generate-po-from-comparison-btn').addEventListener('click', handleGenerateSmartPO);

  // PO View actions
  document.getElementById('po-detail-back-btn').addEventListener('click', () => {
    document.getElementById('po-detail-section').style.display = 'none';
    document.getElementById('po-list-card').style.display = 'block';
  });
  document.getElementById('po-approve-chief-btn').addEventListener('click', () => handleApprovePO('chief'));
  document.getElementById('po-approve-manager-btn').addEventListener('click', () => handleApprovePO('manager'));
  document.getElementById('po-approve-director-btn').addEventListener('click', () => handleApprovePO('director'));

  // Supplier CRUD manual form
  document.getElementById('create-supplier-btn').addEventListener('click', () => {
    document.getElementById('supplier-modal-title').textContent = 'เพิ่มซัพพลายเออร์ใหม่';
    document.getElementById('supplier-actual-form').reset();
    document.getElementById('sup-form-id').value = '';
    openModal('modal-supplier-form');
  });

  document.getElementById('supplier-actual-form').addEventListener('submit', handleSaveSupplier);
  
  // Supplier Import / Export
  document.getElementById('supplier-export-xlsx-btn').addEventListener('click', handleExportSuppliersXLSX);
  document.getElementById('supplier-export-csv-btn').addEventListener('click', handleExportSuppliersCSV);
  document.getElementById('supplier-import-file').addEventListener('change', handleImportSuppliers);

  // Warehouse receiving submit
  document.getElementById('receiving-actual-form').addEventListener('submit', handleReceivePOSubmit);
  document.getElementById('qr-simulate-scan-btn').addEventListener('click', handleQRScanSimulate);

  // Claim photo file compression and preview
  document.getElementById('claim-photo-input').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
      compressImage(file, (dataUrl, origSize, compSize) => {
        document.getElementById('claim-photo-preview').src = dataUrl;
        document.getElementById('claim-photo-preview-container').style.display = 'block';
        document.getElementById('compression-info').textContent = `บีบอัดภาพสำเร็จ: ${origSize}KB -> ${compSize}KB`;
        // Save base64 on window object temporarily
        window.activeClaimCompressedImage = dataUrl;
      });
    }
  });

  document.getElementById('claim-actual-form').addEventListener('submit', handleClaimSubmit);
}

function updateThemeIcon(theme) {
  const icon = document.getElementById('theme-icon');
  if (theme === 'dark') {
    icon.setAttribute('data-lucide', 'sun');
  } else {
    icon.setAttribute('data-lucide', 'moon');
  }
  initIcons();
}

function updateUserProfileDisplay() {
  if (!currentSession) return;
  document.getElementById('nav-user-name').textContent = currentSession.name;
  document.getElementById('nav-user-role').textContent = getRoleThaiName(currentSession.role);
  
  document.getElementById('header-user-name').textContent = currentSession.name;
  document.getElementById('header-user-role').textContent = `${currentSession.dept} | ${getRoleThaiName(currentSession.role)}`;
  
  // Set avatar letter
  const letters = currentSession.name.split(' ').map(n => n.substring(0, 1)).join('').substring(0, 2);
  document.getElementById('avatar-letters').textContent = letters || 'SU';
}

function getRoleThaiName(role) {
  const names = {
    officer: 'พนักงานจัดซื้อ',
    chief: 'หัวหน้าแผนกจัดซื้อ',
    manager: 'ผู้จัดการฝ่ายจัดซื้อ',
    production: 'ฝ่ายผลิต/ผู้ขอซื้อ',
    executive: 'ผู้บริหาร (MD)'
  };
  return names[role] || role;
}


// ==================== AUTHENTICATION WORKFLOWS ====================

function handleLogin() {
  const empId = document.getElementById('login-empid').value.trim();
  const pass = document.getElementById('login-password').value;

  const user = window.db.getUser(empId);
  if (!user || user.password !== pass) {
    alert('รหัสพนักงานหรือรหัสผ่านไม่ถูกต้อง');
    return;
  }

  currentSession = user;
  sessionStorage.setItem('shonan-session', JSON.stringify(user));
  
  // Check if force change password is required
  if (user.needsPasswordChange) {
    openModal('modal-force-password');
    return;
  }

  updateUserProfileDisplay();
  document.getElementById('login-form').reset();
  navigate('dashboard');
}

function handleLogout() {
  currentSession = null;
  sessionStorage.removeItem('shonan-session');
  window.location.hash = '';
  showView('login');
}

function handleForcePasswordChange() {
  const newPw = document.getElementById('force-new-pw').value;
  const confPw = document.getElementById('force-confirm-pw').value;

  if (newPw.length < 6) {
    alert('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
    return;
  }

  if (newPw !== confPw) {
    alert('รหัสผ่านและการยืนยันไม่ตรงกัน');
    return;
  }

  const success = window.db.updateUserPassword(currentSession.empId, newPw);
  if (success) {
    closeModal('modal-force-password');
    currentSession.needsPasswordChange = false;
    sessionStorage.setItem('shonan-session', JSON.stringify(currentSession));
    updateUserProfileDisplay();
    navigate('dashboard');
    alert('เปลี่ยนรหัสผ่านสำเร็จ ยินดีต้อนรับเข้าสู่ระบบ!');
  } else {
    alert('เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน');
  }
}

function handleRequestOTP() {
  const empId = document.getElementById('forgot-empid-input').value.trim();
  if (!empId) {
    alert('กรุณากรอกรหัสพนักงาน');
    return;
  }

  const res = window.db.createOTP(empId);
  if (!res) {
    alert('ไม่พบรหัสพนักงานนี้ในระบบ');
    return;
  }

  // Advance to Step 2
  document.getElementById('forgot-simulated-email').textContent = res.email;
  document.getElementById('forgot-simulated-otp').textContent = res.otp;
  document.getElementById('forgot-step-empid').style.display = 'none';
  document.getElementById('forgot-step-otp').style.display = 'block';
}

function handleVerifyOTPAndReset() {
  const empId = document.getElementById('forgot-empid-input').value.trim();
  const otp = document.getElementById('forgot-otp-input').value.trim();
  const newPw = document.getElementById('forgot-new-pw').value;

  if (newPw.length < 6) {
    alert('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
    return;
  }

  const res = window.db.verifyOTP(empId, otp, newPw);
  if (res.success) {
    closeModal('modal-forgot-password');
    document.getElementById('forgot-reset-form').reset();
    alert('รีเซ็ตรหัสผ่านใหม่สำเร็จแล้ว! กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่');
  } else {
    alert(res.msg);
  }
}


// ==================== DASHBOARD MODULE ====================

function renderDashboard() {
  const year = document.getElementById('db-year-filter').value;
  const month = document.getElementById('db-month-filter').value;

  const pos = window.db.getPOs();
  const prs = window.db.getPRs();
  
  // Filter POs
  let filteredPOs = pos.filter(po => {
    const date = new Date(po.dateCreated);
    const yMatch = date.getFullYear().toString() === year;
    const mMatch = month === 'all' ? true : date.getMonth().toString() === month;
    return yMatch && mMatch;
  });

  // Calculate statistics
  let totalPoAmount = 0;
  let totalCostDown = 0;
  let totalCreditDays = 0;
  let creditTermCount = 0;

  filteredPOs.forEach(po => {
    // sum po items
    let poSum = po.items.reduce((sum, item) => {
      // final price per item
      let discount = 0;
      if (item.discountType === 'percent') {
        discount = (item.unitPrice * (Number(item.discountVal) || 0)) / 100;
      } else if (item.discountType === 'fixed') {
        discount = (Number(item.discountVal) || 0) / item.qty;
      }
      const finalPrice = item.unitPrice - discount;
      return sum + (finalPrice * item.qty) + (Number(item.shipping) || 0);
    }, 0);

    totalPoAmount += poSum;
    totalCostDown += Number(po.costDown) || 0;
    
    // Average credit term
    po.items.forEach(i => {
      if (i.creditTerm) {
        totalCreditDays += Number(i.creditTerm);
        creditTermCount++;
      }
    });
  });

  const avgCredit = creditTermCount > 0 ? Math.round(totalCreditDays / creditTermCount) : 0;

  // Render text stats
  document.getElementById('stat-po-total').textContent = '฿' + totalPoAmount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  document.getElementById('stat-po-count').textContent = `${filteredPOs.length} ใบ`;
  document.getElementById('stat-cost-down').textContent = '฿' + totalCostDown.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  document.getElementById('stat-avg-credit').textContent = `${avgCredit} วัน`;

  // Draw Stock status bars
  // We'll mock a dynamic stock list based on total items in database
  renderStockStatus();

  // Draw Category chart (Chart.js)
  renderCategoryChart(filteredPOs);

  // Render KPI Table
  renderDashboardKPITable();
}

function renderStockStatus() {
  // Stock Levels definition: Normal, Reorder, Low, Out
  const mockStocks = [
    { name: 'เหล็กคอยล์ชุบสังกะสี SGCC', val: 85, color: '#10B981', status: 'คงเหลือปกติ' },
    { name: 'น็อตขนาด M8 x 20mm', val: 42, color: '#3B82F6', status: 'รอสั่งซื้อ' },
    { name: 'น้ำมันหล่อลื่นไฮดรอลิก', val: 18, color: '#F59E0B', status: 'ใกล้หมด' },
    { name: 'แม่พิมพ์ปั๊มตัด Die-Set', val: 100, color: '#10B981', status: 'คงเหลือปกติ' },
    { name: 'แผ่นเจียรเหล็ก 4 นิ้ว', val: 3, color: '#EF4444', status: 'สินค้าหมด' }
  ];

  const container = document.getElementById('stock-status-bars');
  container.innerHTML = '';

  mockStocks.forEach(stock => {
    const item = document.createElement('div');
    item.className = 'stock-bar-item';
    item.innerHTML = `
      <span class="stock-name" style="width: 180px; font-size: 0.8rem;">${stock.name}</span>
      <span class="badge" style="width: 90px; text-align: center; display: inline-block; background-color: ${stock.color}22; color: ${stock.color}; font-size:0.7rem;">${stock.status}</span>
      <div class="stock-progress-bg">
        <div class="stock-progress-bar" style="width: ${stock.val}%; background-color: ${stock.color};"></div>
      </div>
      <span class="stock-val">${stock.val}%</span>
    `;
    container.appendChild(item);
  });
}

function renderCategoryChart(pos) {
  let assetTotal = 0;
  let consumableTotal = 0;

  pos.forEach(po => {
    let poSum = po.items.reduce((sum, item) => {
      let discount = 0;
      if (item.discountType === 'percent') {
        discount = (item.unitPrice * (Number(item.discountVal) || 0)) / 100;
      } else if (item.discountType === 'fixed') {
        discount = (Number(item.discountVal) || 0) / item.qty;
      }
      return sum + ((item.unitPrice - discount) * item.qty);
    }, 0);

    if (po.category === 'Asset') {
      assetTotal += poSum;
    } else {
      consumableTotal += poSum;
    }
  });

  const ctx = document.getElementById('db-category-chart').getContext('2d');
  
  if (currentCategoryChart) {
    currentCategoryChart.destroy();
  }

  if (assetTotal === 0 && consumableTotal === 0) {
    // default mock values for display if empty
    assetTotal = 290000;
    consumableTotal = 43000;
  }

  currentCategoryChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['สินทรัพย์ (Asset)', 'วัสดุสิ้นเปลือง (Consumables)'],
      datasets: [{
        data: [assetTotal, consumableTotal],
        backgroundColor: ['#0B2F64', '#06B6D4'],
        borderWidth: 1,
        borderColor: 'var(--border)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: document.body.getAttribute('data-theme') === 'dark' ? '#F1F5F9' : '#0F172A',
            font: { family: 'Noto Sans Thai' }
          }
        }
      }
    }
  });
}

function renderDashboardKPITable() {
  const suppliers = window.db.getSuppliers();
  const tbody = document.querySelector('#db-supplier-kpi-table tbody');
  tbody.innerHTML = '';

  suppliers.forEach(s => {
    const avg = Math.round((s.kpiPrice * 0.5) + (s.kpiDelivery * 0.2) + (s.kpiQuality * 0.3));
    let grade = 'C';
    let color = 'var(--text-muted)';
    if (avg >= 90) { grade = 'A'; color = 'var(--success)'; }
    else if (avg >= 80) { grade = 'B'; color = 'var(--info)'; }
    else if (avg >= 70) { grade = 'C'; color = 'var(--warning)'; }
    else { grade = 'D'; color = 'var(--danger)'; }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${s.code}</td>
      <td style="font-weight: 500;">${s.name}</td>
      <td>${s.kpiPrice} / 100</td>
      <td>${s.kpiDelivery} / 100</td>
      <td>${s.kpiQuality} / 100</td>
      <td style="font-weight: 700;">${avg}%</td>
      <td><span class="badge" style="background-color:${color}22; color:${color}; font-weight:700;">Grade ${grade}</span></td>
    `;
    tbody.appendChild(tr);
  });
}


// ==================== PURCHASE REQUEST (PR) MODULE ====================

function renderPRList() {
  const prs = window.db.getPRs();
  const tbody = document.querySelector('#pr-list-table tbody');
  tbody.innerHTML = '';

  prs.forEach(pr => {
    const statusBadges = {
      Pending: '<span class="badge badge-pending">รออนุมัติฝั่งผลิต</span>',
      Approved: '<span class="badge badge-approved">อนุมัติแล้ว (รอจัดซื้อ)</span>',
      Rejected: '<span class="badge badge-rejected">ปฏิเสธการสั่งซื้อ</span>',
      Processed: '<span class="badge badge-processed">ทำ PO แล้ว</span>'
    };

    let actions = '';
    
    // Actions based on state and role
    if (pr.status === 'Pending' && (currentSession.role === 'manager' || currentSession.role === 'production' || currentSession.role === 'chief')) {
      actions += `<button class="btn btn-success btn-sm btn-action-approve" onclick="approvePRFromList('${pr.prNumber}', true)">อนุมัติ</button> `;
      actions += `<button class="btn btn-danger btn-sm btn-action-reject" onclick="approvePRFromList('${pr.prNumber}', false)">ปฏิเสธ</button> `;
    }

    actions += `<button class="btn btn-secondary btn-sm" onclick="printPRDocument('${pr.prNumber}')">พิมพ์ PDF / ดูข้อมูล <i data-lucide="printer" style="width:14px;"></i></button> `;
    
    // CRUD edit for drafts/pending
    if (pr.status === 'Pending' && (pr.requestorId === currentSession.empId || currentSession.role === 'officer')) {
      actions += `<button class="btn btn-secondary btn-sm" onclick="editPRForm('${pr.prNumber}')">แก้ไข <i data-lucide="edit" style="width:14px;"></i></button> `;
      actions += `<button class="btn btn-danger btn-sm" onclick="deletePRFromDB('${pr.prNumber}')">ลบ</button>`;
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight:600;">${pr.prNumber}</td>
      <td>${new Date(pr.dateCreated).toLocaleDateString('th-TH')}</td>
      <td>${pr.requestorName}</td>
      <td>${pr.department}</td>
      <td>${pr.items.length} รายการ</td>
      <td>${statusBadges[pr.status] || pr.status}</td>
      <td>${actions}</td>
    `;
    tbody.appendChild(tr);
  });
  initIcons();
}

window.approvePRFromList = function(prNumber, isApproved) {
  const success = window.db.approvePR(prNumber, isApproved, currentSession.name);
  if (success) {
    renderPRList();
    alert(isApproved ? 'อนุมัติใบขอซื้อสำเร็จ!' : 'ปฏิเสธใบขอซื้อเรียบร้อย');
  }
};

window.deletePRFromDB = function(prNumber) {
  if (confirm(`คุณต้องการลบใบ PR เลขที่ ${prNumber} หรือไม่?`)) {
    window.db.deletePR(prNumber);
    renderPRList();
  }
};

function showNewPRForm() {
  document.getElementById('pr-list-card').style.display = 'none';
  document.getElementById('pr-form-card').style.display = 'block';
  
  // Reset Form
  document.getElementById('pr-actual-form').reset();
  document.getElementById('pr-form-number').value = '';
  document.getElementById('pr-form-title').textContent = 'สร้างใบขอซื้อใหม่ (PR)';
  
  // Prefill requestor
  document.getElementById('pr-form-requestor').value = currentSession.name;
  document.getElementById('pr-form-dept').value = currentSession.dept;

  // Clear rows and add 1 default row
  const tbody = document.getElementById('pr-items-form-body');
  tbody.innerHTML = '';
  appendPRItemRow();
}

function appendPRItemRow(name = '', category = 'Consumables', qty = 1, unit = 'Pcs', estPrice = '') {
  const tbody = document.getElementById('pr-items-form-body');
  const rowCount = tbody.children.length;
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td>
      <input type="text" class="form-control item-name" value="${name}" placeholder="ชื่อสินค้า/พาร์ทนัมเบอร์" required>
    </td>
    <td>
      <select class="form-control item-category">
        <option value="Consumables" ${category === 'Consumables' ? 'selected' : ''}>วัสดุสิ้นเปลือง</option>
        <option value="Asset" ${category === 'Asset' ? 'selected' : ''}>สินทรัพย์ (Asset)</option>
      </select>
    </td>
    <td>
      <input type="number" class="form-control item-qty" value="${qty}" min="1" required>
    </td>
    <td>
      <input type="text" class="form-control item-unit" value="${unit}" placeholder="Pcs, Set, Box" required>
    </td>
    <td>
      <input type="number" class="form-control item-price" value="${estPrice}" placeholder="บาท" required>
    </td>
    <td>
      <button type="button" class="btn btn-danger btn-sm" onclick="this.closest('tr').remove();" style="padding: 6px;"><i data-lucide="trash-2" style="width:16px;"></i></button>
    </td>
  `;
  tbody.appendChild(tr);
  initIcons();
}

function cancelPRForm() {
  document.getElementById('pr-form-card').style.display = 'none';
  document.getElementById('pr-list-card').style.display = 'block';
}

function submitPRForm() {
  const prNumber = document.getElementById('pr-form-number').value;
  const tbody = document.getElementById('pr-items-form-body');
  
  if (tbody.children.length === 0) {
    alert('กรุณากรอกรายการสินค้าอย่างน้อย 1 รายการ');
    return;
  }

  const items = [];
  let valid = true;

  Array.from(tbody.children).forEach((row, index) => {
    const name = row.querySelector('.item-name').value.trim();
    const category = row.querySelector('.item-category').value;
    const qty = Number(row.querySelector('.item-qty').value);
    const unit = row.querySelector('.item-unit').value.trim();
    const estPrice = Number(row.querySelector('.item-price').value);

    if (!name || qty <= 0 || !unit || estPrice <= 0) {
      valid = false;
    }

    items.push({
      id: `pr-item-${index + 1}`,
      name,
      category,
      qty,
      unit,
      estUnitPrice: estPrice
    });
  });

  if (!valid) {
    alert('กรุณากรอกข้อมูลสินค้าให้ถูกต้องและครบถ้วน');
    return;
  }

  const prData = {
    requestorId: currentSession.empId,
    requestorName: currentSession.name,
    department: currentSession.dept,
    status: 'Pending', // back to pending for approval
    items
  };

  if (prNumber) {
    prData.prNumber = prNumber;
  }

  window.db.savePR(prData);
  cancelPRForm();
  renderPRList();
  alert('บันทึกใบคำขอซื้อสำเร็จ และส่งเข้าสู่ขั้นตอนอนุมัติแล้ว');
}

window.editPRForm = function(prNumber) {
  const prs = window.db.getPRs();
  const pr = prs.find(p => p.prNumber === prNumber);
  if (!pr) return;

  document.getElementById('pr-list-card').style.display = 'none';
  document.getElementById('pr-form-card').style.display = 'block';
  
  document.getElementById('pr-form-number').value = pr.prNumber;
  document.getElementById('pr-form-title').textContent = `แก้ไขใบขอซื้อ เลขที่: ${pr.prNumber}`;
  document.getElementById('pr-form-requestor').value = pr.requestorName;
  document.getElementById('pr-form-dept').value = pr.department;

  const tbody = document.getElementById('pr-items-form-body');
  tbody.innerHTML = '';
  
  pr.items.forEach(item => {
    appendPRItemRow(item.name, item.category, item.qty, item.unit, item.estUnitPrice);
  });
};

window.printPRDocument = function(prNumber) {
  const prs = window.db.getPRs();
  const pr = prs.find(p => p.prNumber === prNumber);
  if (!pr) return;

  document.getElementById('pr-list-card').style.display = 'none';
  document.getElementById('pr-print-section').style.display = 'block';

  // Render Printable PR layout
  const printSheet = document.getElementById('pr-print-sheet');
  
  let rowsHtml = '';
  let grandTotal = 0;
  pr.items.forEach((item, index) => {
    const total = item.qty * item.estUnitPrice;
    grandTotal += total;
    rowsHtml += `
      <tr>
        <td style="text-align: center;">${index + 1}</td>
        <td>${item.name}</td>
        <td style="text-align: center;">${item.category === 'Asset' ? 'สินทรัพย์' : 'สิ้นเปลือง'}</td>
        <td style="text-align: right;">${item.qty.toLocaleString()}</td>
        <td style="text-align: center;">${item.unit}</td>
        <td style="text-align: right;">฿${item.estUnitPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
        <td style="text-align: right;">฿${total.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
      </tr>
    `;
  });

  printSheet.innerHTML = `
    <table class="doc-header-table">
      <tr>
        <td class="doc-logo-box">SHONAN UNITEC</td>
        <td class="doc-title-box">ใบขอซื้อสินค้า (PURCHASE REQUEST)</td>
      </tr>
      <tr>
        <td style="font-size: 0.8rem; color: #475569;">บริษัท โชนัน ยูนิเทค (ประเทศไทย) จำกัด</td>
        <td style="text-align: right; font-weight:600; font-size: 1rem;">เลขที่: ${pr.prNumber}</td>
      </tr>
    </table>

    <table class="doc-details-table">
      <tr>
        <td style="width: 50%;"><strong>ชื่อผู้ขอซื้อ:</strong> ${pr.requestorName}</td>
        <td style="width: 50%;"><strong>วันที่ร้องขอ:</strong> ${new Date(pr.dateCreated).toLocaleDateString('th-TH')}</td>
      </tr>
      <tr>
        <td><strong>แผนก:</strong> ${pr.department}</td>
        <td><strong>สถานะ:</strong> ${pr.status === 'Approved' ? 'อนุมัติแล้ว' : pr.status === 'Pending' ? 'รออนุมัติ' : pr.status}</td>
      </tr>
    </table>

    <table class="doc-items-table">
      <thead>
        <tr>
          <th style="width: 8%;">ลำดับ</th>
          <th style="width: 40%;">รายการรายละเอียดพาร์ท</th>
          <th style="width: 15%;">หมวดบัญชี</th>
          <th style="width: 10%;">จำนวน</th>
          <th style="width: 7%;">หน่วย</th>
          <th style="width: 10%;">ประมาณการ/หน่วย</th>
          <th style="width: 10%;">ราคารวม</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
        <tr>
          <td colspan="6" style="text-align: right; font-weight: 700;">ยอดเงินรวมประมาณการ (Estimated Total)</td>
          <td style="text-align: right; font-weight: 700; background-color: #F1F5F9;">฿${grandTotal.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
        </tr>
      </tbody>
    </table>

    <div class="doc-signatures">
      <div class="doc-sig-box">
        <br><br>
        <strong>(${pr.requestorName})</strong><br>
        ผู้ขอซื้อ (Requestor)
      </div>
      <div class="doc-sig-box">
        <br><br>
        <strong>(${pr.approver || '.................................'})</strong><br>
        ผู้อนุมัติฝ่ายผลิต (Approver)
      </div>
      <div class="doc-sig-box">
        <br><br>
        <strong>(...........................................)</strong><br>
        ผู้ตรวจสอบฝ่ายจัดซื้อ (Procurement)
      </div>
    </div>
  `;
}


// ==================== PRICE COMPARISON & BIDDING ====================

function renderComparisonView() {
  const prs = window.db.getPRs();
  const select = document.getElementById('compare-pr-select');
  
  // Fill dropdown with Approved PRs
  select.innerHTML = '<option value="">-- กรุณาเลือกใบ PR --</option>';
  prs.forEach(pr => {
    if (pr.status === 'Approved') {
      const option = document.createElement('option');
      option.value = pr.prNumber;
      option.textContent = `${pr.prNumber} (${pr.requestorName} - ${pr.department})`;
      select.appendChild(option);
    }
  });

  // Render allocated summary
  renderAllocatedSummary();
}

function handleComparisonPullPR() {
  const prNumber = document.getElementById('compare-pr-select').value;
  if (!prNumber) {
    alert('กรุณาเลือกใบ PR');
    return;
  }

  const prs = window.db.getPRs();
  const pr = prs.find(p => p.prNumber === prNumber);
  if (!pr) return;

  activePRCompareItems = pr.items.map(item => ({
    ...item,
    prNumber: pr.prNumber,
    requestorName: pr.requestorName,
    department: pr.department
  }));

  // Clear memory
  comparisonBids = {};

  // Show panel
  document.getElementById('comparison-panel').style.display = 'block';

  // Render PR metadata on sidebar
  document.getElementById('comparison-pr-meta').innerHTML = `
    <strong>ผู้ขอซื้อ:</strong> ${pr.requestorName}<br>
    <strong>แผนก:</strong> ${pr.department}<br>
    <strong>วันที่:</strong> ${new Date(pr.dateCreated).toLocaleDateString('th-TH')}<br>
    <strong>จำนวน:</strong> ${pr.items.length} รายการ
  `;

  // Render items sidebar list
  const listContainer = document.getElementById('comparison-items-list-box');
  listContainer.innerHTML = '';

  activePRCompareItems.forEach((item, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn btn-secondary btn-sm item-select-btn ${index === 0 ? 'btn-primary' : ''}`;
    btn.style.textAlign = 'left';
    btn.style.width = '100%';
    btn.textContent = `${index + 1}. ${item.name} (${item.qty} ${item.unit})`;
    btn.setAttribute('data-id', item.id);
    btn.addEventListener('click', () => {
      // Toggle button style
      document.querySelectorAll('.item-select-btn').forEach(b => b.classList.remove('btn-primary'));
      btn.classList.add('btn-primary');
      
      loadItemComparisonData(item.id);
    });
    listContainer.appendChild(btn);
  });

  // Load first item comparison
  if (activePRCompareItems.length > 0) {
    loadItemComparisonData(activePRCompareItems[0].id);
  }
}

function loadItemComparisonData(itemId) {
  const item = activePRCompareItems.find(i => i.id === itemId);
  if (!item) return;

  document.getElementById('compare-active-item-title').textContent = `${item.name} (${item.qty} ${item.unit}) - ราคาประเมิน: ฿${item.estUnitPrice}`;

  const suppliers = window.db.getSuppliers();
  const container = document.getElementById('vendor-comparison-container');
  container.innerHTML = '';

  // Get or Initialize bids for this item
  if (!comparisonBids[itemId]) {
    comparisonBids[itemId] = {};
    suppliers.forEach(s => {
      // prefill defaults with supplier profiles
      comparisonBids[itemId][s.id] = {
        supplierId: s.id,
        supplierName: s.name,
        unitPrice: item.estUnitPrice * 0.95, // mock initial bid slightly lower than estimate
        discountType: 'percent',
        discountVal: 0,
        shipping: 0,
        wht: 3,
        deposit: 0,
        creditTerm: s.creditTerm,
        kpiDelivery: s.kpiDelivery
      };
    });
  }

  // Generate Vendor Cards side-by-side
  const bids = comparisonBids[itemId];

  // Calculate recommendation scores first to assign visual ribbons
  const scoredList = calculateRecommendationScores(itemId, bids);

  suppliers.forEach(s => {
    const bid = bids[s.id];
    const scoreItem = scoredList.find(x => x.supplierId === s.id);
    const scoreRank = scoreItem ? scoreItem.rank : 99;

    let recClass = '';
    if (scoreRank === 1) recClass = 'recommended-1';
    else if (scoreRank === 2) recClass = 'recommended-2';

    const card = document.createElement('div');
    card.className = `vendor-card ${recClass}`;
    card.innerHTML = `
      <div class="vendor-title">
        <span>${s.name}</span>
        <span class="vendor-kpi">KPI เครดิต: ${s.creditTerm} วัน | ส่งมอบ: ${s.kpiDelivery}%</span>
      </div>
      
      <div class="form-group">
        <label class="form-label" style="font-size:0.75rem;">ราคาเสนอต่อหน่วย (ก่อน VAT)</label>
        <input type="number" class="form-control form-control-sm val-price" value="${bid.unitPrice}" data-sid="${s.id}" style="padding: 6px 10px;">
      </div>

      <div class="grid-cols-2" style="gap:8px;">
        <div class="form-group">
          <label class="form-label" style="font-size:0.75rem;">ประเภทส่วนลด</label>
          <select class="form-control form-control-sm val-disctype" data-sid="${s.id}" style="padding: 6px;">
            <option value="percent" ${bid.discountType === 'percent' ? 'selected' : ''}>%</option>
            <option value="fixed" ${bid.discountType === 'fixed' ? 'selected' : ''}>บาท</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" style="font-size:0.75rem;">จำนวนส่วนลด</label>
          <input type="number" class="form-control form-control-sm val-discval" value="${bid.discountVal}" data-sid="${s.id}" style="padding: 6px 10px;">
        </div>
      </div>

      <div class="grid-cols-2" style="gap:8px;">
        <div class="form-group">
          <label class="form-label" style="font-size:0.75rem;">ค่าขนส่งรวม</label>
          <input type="number" class="form-control form-control-sm val-shipping" value="${bid.shipping}" data-sid="${s.id}" style="padding: 6px 10px;">
        </div>
        <div class="form-group">
          <label class="form-label" style="font-size:0.75rem;">หัก ณ ที่จ่าย (WHT)</label>
          <input type="number" class="form-control form-control-sm val-wht" value="${bid.wht}" data-sid="${s.id}" style="padding: 6px 10px;">
        </div>
      </div>

      <div class="grid-cols-2" style="gap:8px;">
        <div class="form-group">
          <label class="form-label" style="font-size:0.75rem;">มัดจำล่วงหน้า %</label>
          <input type="number" class="form-control form-control-sm val-deposit" value="${bid.deposit}" data-sid="${s.id}" style="padding: 6px 10px;">
        </div>
        <div class="form-group">
          <label class="form-label" style="font-size:0.75rem;">เครดิตเทอม (วัน)</label>
          <input type="number" class="form-control form-control-sm val-credit" value="${bid.creditTerm}" data-sid="${s.id}" style="padding: 6px 10px;">
        </div>
      </div>

      <!-- Live Calculation results -->
      <div style="margin-top: 12px; background: var(--background); padding: 12px; border-radius: 8px; font-size: 0.8rem;">
        <div class="comparison-field">
          <span class="comparison-field-label">ราคาเสนอสุทธิ/หน่วย:</span>
          <span class="comparison-field-val calc-net-unit">-</span>
        </div>
        <div class="comparison-field">
          <span class="comparison-field-label">ราคารวมทั่งสิ้น:</span>
          <span class="comparison-field-val bold calc-total">-</span>
        </div>
        <div class="comparison-field">
          <span class="comparison-field-label">คะแนนถ่วงน้ำหนัก:</span>
          <span class="comparison-field-val calc-score" style="color:var(--success); font-weight:700;">-</span>
        </div>
      </div>
    `;
    container.appendChild(card);

    // Bind real-time change listeners
    card.querySelectorAll('input, select').forEach(input => {
      input.addEventListener('input', () => {
        updateSingleBidMemory(itemId, s.id, card);
        recalculateAndRenderBids(itemId);
      });
    });
  });

  recalculateAndRenderBids(itemId);
}

function updateSingleBidMemory(itemId, supplierId, cardEl) {
  const bid = comparisonBids[itemId][supplierId];
  bid.unitPrice = Number(cardEl.querySelector('.val-price').value) || 0;
  bid.discountType = cardEl.querySelector('.val-disctype').value;
  bid.discountVal = Number(cardEl.querySelector('.val-discval').value) || 0;
  bid.shipping = Number(cardEl.querySelector('.val-shipping').value) || 0;
  bid.wht = Number(cardEl.querySelector('.val-wht').value) || 0;
  bid.deposit = Number(cardEl.querySelector('.val-deposit').value) || 0;
  bid.creditTerm = Number(cardEl.querySelector('.val-credit').value) || 0;
}

function recalculateAndRenderBids(itemId) {
  const item = activePRCompareItems.find(i => i.id === itemId);
  const qty = item.qty;
  const bids = comparisonBids[itemId];
  
  // First calculate scores
  const scoredList = calculateRecommendationScores(itemId, bids);

  // Render calculated results on DOM
  const cards = document.querySelectorAll('.vendor-card');
  const suppliers = window.db.getSuppliers();

  suppliers.forEach((s, index) => {
    const card = cards[index];
    const bid = bids[s.id];
    const scoreItem = scoredList.find(x => x.supplierId === s.id);

    // net unit price calculation
    let discAmount = 0;
    if (bid.discountType === 'percent') {
      discAmount = (bid.unitPrice * bid.discountVal) / 100;
    } else {
      discAmount = bid.discountVal / qty;
    }
    const netUnitPrice = Math.max(0, bid.unitPrice - discAmount);
    const totalAmount = (netUnitPrice * qty) + bid.shipping;

    card.querySelector('.calc-net-unit').textContent = '฿' + netUnitPrice.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});
    card.querySelector('.calc-total').textContent = '฿' + totalAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});
    
    if (scoreItem) {
      card.querySelector('.calc-score').textContent = `${scoreItem.score.toFixed(1)} คะแนน`;
    }

    // Refresh Recommendation visual cards
    card.className = 'vendor-card';
    if (scoreItem && scoreItem.rank === 1) {
      card.classList.add('recommended-1');
    } else if (scoreItem && scoreItem.rank === 2) {
      card.classList.add('recommended-2');
    }
  });
}

function calculateRecommendationScores(itemId, bids) {
  // Score formula:
  // Price Score (50%): MinPrice / ThisPrice * 100
  // Credit Term Score (20%): ThisCredit / MaxCredit * 100
  // Delivery KPI Score (30%): KPI * 100

  const item = activePRCompareItems.find(i => i.id === itemId);
  const qty = item.qty;
  const supplierIds = Object.keys(bids);

  // precalculate net prices & credit terms
  const calculated = supplierIds.map(sid => {
    const bid = bids[sid];
    let discAmount = 0;
    if (bid.discountType === 'percent') {
      discAmount = (bid.unitPrice * bid.discountVal) / 100;
    } else {
      discAmount = bid.discountVal / qty;
    }
    const netPrice = Math.max(0, bid.unitPrice - discAmount);
    const totalPrice = (netPrice * qty) + bid.shipping;

    return {
      supplierId: sid,
      totalPrice,
      creditTerm: bid.creditTerm,
      kpiDelivery: bid.kpiDelivery
    };
  });

  const minPrice = Math.min(...calculated.map(c => c.totalPrice)) || 1;
  const maxCredit = Math.max(...calculated.map(c => c.creditTerm)) || 1;

  const scored = calculated.map(c => {
    // Price Score
    const priceScore = (minPrice / c.totalPrice) * 100;
    
    // Credit Score
    const creditScore = (c.creditTerm / maxCredit) * 100;
    
    // Delivery Score (KPI Delivery already 0-100)
    const deliveryScore = c.kpiDelivery;

    // Weighted Avg
    const finalScore = (priceScore * 0.5) + (creditScore * 0.2) + (deliveryScore * 0.3);

    return {
      supplierId: c.supplierId,
      score: finalScore
    };
  });

  // Rank scores
  scored.sort((a, b) => b.score - a.score);
  return scored.map((s, idx) => ({
    ...s,
    rank: idx + 1
  }));
}

function saveActiveItemComparison() {
  // Get active item id
  const activeBtn = document.querySelector('.item-select-btn.btn-primary');
  if (!activeBtn) return;
  
  const itemId = activeBtn.getAttribute('data-id');
  const item = activePRCompareItems.find(i => i.id === itemId);
  const bids = comparisonBids[itemId];
  
  // Calculate recommended best supplier
  const scored = calculateRecommendationScores(itemId, bids);
  const bestSupplierId = scored[0].supplierId;

  // Compile final selection data
  const selectedBid = bids[bestSupplierId];
  
  // Find in allocatedItems to replace or push
  const existingIdx = allocatedItems.findIndex(ai => ai.prItemId === itemId && ai.prNumber === item.prNumber);
  
  const allocation = {
    prNumber: item.prNumber,
    prItemId: item.id,
    name: item.name,
    qty: item.qty,
    unit: item.unit,
    category: item.category,
    requestorName: item.requestorName,
    department: item.department,
    estUnitPrice: item.estUnitPrice,
    // Chosen vendor info
    supplierId: bestSupplierId,
    supplierName: selectedBid.supplierName,
    unitPrice: selectedBid.unitPrice,
    discountType: selectedBid.discountType,
    discountVal: selectedBid.discountVal,
    shipping: selectedBid.shipping,
    wht: selectedBid.wht,
    deposit: selectedBid.deposit,
    creditTerm: selectedBid.creditTerm
  };

  if (existingIdx !== -1) {
    allocatedItems[existingIdx] = allocation;
  } else {
    allocatedItems.push(allocation);
  }

  renderAllocatedSummary();
  alert(`บันทึกการคัดเลือกสินค้า ${item.name} ซัพพลายเออร์ที่เลือกคือ: ${allocation.supplierName}`);

  // Auto select next item in list if exists
  const nextBtn = activeBtn.nextElementSibling;
  if (nextBtn) {
    nextBtn.click();
  }
}

function renderAllocatedSummary() {
  const tbody = document.querySelector('#allocated-items-table tbody');
  tbody.innerHTML = '';

  if (allocatedItems.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; color:var(--text-muted);">ไม่มีรายการที่คัดเลือก/ยังไม่ได้จัดสรรข้อมูล</td></tr>';
    return;
  }

  allocatedItems.forEach((ai, idx) => {
    let discAmount = 0;
    if (ai.discountType === 'percent') {
      discAmount = (ai.unitPrice * ai.discountVal) / 100;
    } else {
      discAmount = ai.discountVal / ai.qty;
    }
    const netPrice = ai.unitPrice - discAmount;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight:600;">${ai.name}</td>
      <td>${ai.category === 'Asset' ? 'สินทรัพย์' : 'สิ้นเปลือง'}</td>
      <td>${ai.qty} ${ai.unit}</td>
      <td><strong>${ai.supplierName}</strong></td>
      <td>฿${netPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
      <td>฿${ai.shipping.toLocaleString()}</td>
      <td>เครดิต ${ai.creditTerm} วัน / มัดจำ ${ai.deposit}%</td>
      <td>
        <button class="btn btn-danger btn-sm" onclick="removeAllocation(${idx})">ลบ</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.removeAllocation = function(idx) {
  allocatedItems.splice(idx, 1);
  renderAllocatedSummary();
};

function handleGenerateSmartPO() {
  if (allocatedItems.length === 0) {
    alert('กรุณาทำการเปรียบเทียบราคาและบันทึกข้อมูลจัดสรรสินค้าก่อนสร้าง PO');
    return;
  }

  if (confirm(`ระบบจะใช้ "กฎการจัดกลุ่มและคัดแยกใบ PO อัจฉริยะ (Smart PO Rules)" \nเพื่อรวบรวมรายการออกใบสั่งซื้อ PO คุณต้องการดำเนินการต่อหรือไม่?`)) {
    const generatedPOs = window.db.generateSmartPOs(allocatedItems, currentSession.name);
    
    // Clear selections
    allocatedItems = [];
    activePRCompareItems = [];
    document.getElementById('comparison-panel').style.display = 'none';
    document.getElementById('compare-pr-select').value = '';

    // Route to PO list
    navigate('po');
    alert(`ระบบออกใบสั่งซื้อสำเร็จ! สร้าง PO ย่อยทั้งหมดจำนวน ${generatedPOs.length} ใบ ตามกฎบัญชีและร้านค้าคู่ค้า`);
  }
}


// ==================== PURCHASE ORDER (PO) MODULE ====================

function renderPOList() {
  const pos = window.db.getPOs();
  const tbody = document.querySelector('#po-list-table tbody');
  tbody.innerHTML = '';

  pos.forEach(po => {
    // calculate total PO amount
    let poSum = po.items.reduce((sum, item) => {
      let discount = 0;
      if (item.discountType === 'percent') {
        discount = (item.unitPrice * (Number(item.discountVal) || 0)) / 100;
      } else if (item.discountType === 'fixed') {
        discount = (Number(item.discountVal) || 0) / item.qty;
      }
      const net = item.unitPrice - discount;
      return sum + (net * item.qty) + (Number(item.shipping) || 0);
    }, 0);

    const statusBadges = {
      Approved: '<span class="badge badge-pending">รอพิจารณาอนุมัติ</span>',
      Delivering: '<span class="badge badge-delivering">ระหว่างจัดส่ง</span>',
      Received: '<span class="badge badge-received">สโตร์รับของแล้ว</span>',
      Cancelled: '<span class="badge badge-rejected">ยกเลิกแล้ว</span>'
    };

    // Calculate Workflow status
    const wf = po.approvalWorkflow;
    let approvalText = '';
    if (wf.chief.approved) approvalText += '<span style="color:var(--success)">✔ Chief</span> ';
    else approvalText += '<span style="color:var(--text-muted)">Chief</span> ';
    
    if (wf.manager.approved) approvalText += '<span style="color:var(--success)">✔ Manager</span> ';
    else approvalText += '<span style="color:var(--text-muted)">Manager</span> ';
    
    if (wf.director.approved) approvalText += '<span style="color:var(--success)">✔ MD</span>';
    else approvalText += '<span style="color:var(--text-muted)">MD</span>';

    let actions = `<button class="btn btn-secondary btn-sm" onclick="viewPODetail('${po.poNumber}')">เปิดเอกสาร PO <i data-lucide="eye" style="width:14px;"></i></button> `;
    
    if (po.status === 'Approved') {
      actions += `<button class="btn btn-danger btn-sm" onclick="deletePOFromDB('${po.poNumber}')">ลบ</button>`;
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight:600;">${po.poNumber}</td>
      <td>${new Date(po.dateCreated).toLocaleDateString('th-TH')}</td>
      <td style="font-weight:500;">${po.supplierName}</td>
      <td>${po.category === 'Asset' ? 'สินทรัพย์' : 'สิ้นเปลือง'}</td>
      <td style="text-align:right; font-weight:600;">฿${poSum.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
      <td>${po.createdBy}</td>
      <td>${statusBadges[po.status] || po.status}</td>
      <td style="font-size:0.75rem;">${approvalText}</td>
      <td>${actions}</td>
    `;
    tbody.appendChild(tr);
  });
  initIcons();
}

window.deletePOFromDB = function(poNumber) {
  if (confirm(`คุณแน่ใจว่าต้องการลบใบสั่งซื้อ PO เลขที่ ${poNumber} หรือไม่?`)) {
    window.db.deletePO(poNumber);
    renderPOList();
  }
};

window.viewPODetail = function(poNumber) {
  const pos = window.db.getPOs();
  const po = pos.find(p => p.poNumber === poNumber);
  if (!po) return;

  document.getElementById('po-list-card').style.display = 'none';
  document.getElementById('po-detail-section').style.display = 'block';

  // Email status setup
  const emailBadge = document.getElementById('po-email-status-badge');
  const fullyApproved = po.approvalWorkflow.chief.approved && po.approvalWorkflow.manager.approved && po.approvalWorkflow.director.approved;
  
  if (fullyApproved) {
    emailBadge.className = 'badge badge-approved';
    emailBadge.innerHTML = 'ส่งเมลหาคู่ค้าสำเร็จ (Simulated Email Sent)';
  } else {
    emailBadge.className = 'badge badge-pending';
    emailBadge.innerHTML = 'รออนุมัติครบถ้วนเพื่อส่งอีเมล';
  }

  // Action Approval buttons visibility check
  const wf = po.approvalWorkflow;
  document.getElementById('po-approve-chief-btn').style.display = (currentSession.role === 'chief' && !wf.chief.approved) ? 'inline-flex' : 'none';
  document.getElementById('po-approve-manager-btn').style.display = (currentSession.role === 'manager' && !wf.manager.approved) ? 'inline-flex' : 'none';
  // Allow Director/Executive/Manager to sign off MD
  document.getElementById('po-approve-director-btn').style.display = ((currentSession.role === 'executive' || currentSession.role === 'manager') && !wf.director.approved) ? 'inline-flex' : 'none';

  // Store active PO ID on window
  window.activeViewPO = po.poNumber;

  // Render Internal Metadata Check Table (Rule 3)
  const metaBody = document.querySelector('#po-metadata-check-table tbody');
  metaBody.innerHTML = '';
  po.items.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight:600;">${item.name}</td>
      <td>${item.prNumber}</td>
      <td>${item.requestorName}</td>
      <td>${item.department}</td>
      <td>${item.qty}</td>
    `;
    metaBody.appendChild(tr);
  });

  // Render Printable document sheet
  const printSheet = document.getElementById('po-print-sheet');

  let rowsHtml = '';
  let subtotal = 0;
  let totalDiscount = 0;
  let totalShipping = 0;
  let firstItem = po.items[0] || {};
  let creditTerm = firstItem.creditTerm || 30;
  let whtPercent = firstItem.wht || 3;
  let depositPercent = firstItem.deposit || 0;

  po.items.forEach((item, index) => {
    const rowSub = item.qty * item.unitPrice;
    subtotal += rowSub;

    let itemDisc = 0;
    if (item.discountType === 'percent') {
      itemDisc = (rowSub * item.discountVal) / 100;
    } else {
      itemDisc = item.discountVal;
    }
    totalDiscount += itemDisc;
    totalShipping += Number(item.shipping) || 0;

    const rowNet = rowSub - itemDisc;

    rowsHtml += `
      <tr>
        <td style="text-align: center;">${index + 1}</td>
        <td>
          <strong>${item.name}</strong><br>
          <span style="font-size:0.75rem; color:#475569;">ดึงมาจาก: ${item.prNumber} โดย ${item.requestorName} (${item.department})</span>
        </td>
        <td style="text-align: right;">${item.qty}</td>
        <td style="text-align: center;">${item.unit}</td>
        <td style="text-align: right;">฿${item.unitPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
        <td style="text-align: right;">฿${itemDisc.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
        <td style="text-align: right;">฿${rowNet.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
      </tr>
    `;
  });

  const baseBeforeVat = subtotal - totalDiscount + totalShipping;
  const vat = baseBeforeVat * 0.07;
  const grandTotal = baseBeforeVat + vat;
  const whtAmount = baseBeforeVat * (whtPercent / 100);

  printSheet.innerHTML = `
    <table class="doc-header-table">
      <tr>
        <td class="doc-logo-box">SHONAN UNITEC</td>
        <td class="doc-title-box">ใบสั่งซื้อสินค้า (PURCHASE ORDER)</td>
      </tr>
      <tr>
        <td style="font-size: 0.8rem; color: #475569;">บริษัท โชนัน ยูนิเทค (ประเทศไทย) จำกัด<br>นิคมอุตสาหกรรมอมตะซิตี้ ชลบุรี</td>
        <td style="text-align: right; font-weight:600; font-size: 1rem;">เลขที่ PO: ${po.poNumber}</td>
      </tr>
    </table>

    <table class="doc-details-table">
      <tr>
        <td style="width: 50%;">
          <strong>สั่งซื้อถึง (Vendor):</strong><br>
          ${po.supplierName}
        </td>
        <td style="width: 50%;">
          <strong>วันที่เอกสาร:</strong> ${new Date(po.dateCreated).toLocaleDateString('th-TH')}<br>
          <strong>ผู้จัดทำ:</strong> ${po.createdBy}<br>
          <strong>ประเภทบัญชี:</strong> ${po.category === 'Asset' ? 'บัญชีสินทรัพย์ (Asset)' : 'วัสดุสิ้นเปลือง (Consumables)'}
        </td>
      </tr>
      <tr>
        <td>
          <strong>เงื่อนไขชำระเงิน (Term):</strong> เครดิต ${creditTerm} วัน<br>
          <strong>เงินมัดจำล่วงหน้า:</strong> ${depositPercent}%
        </td>
        <td>
          <strong>ภาษีหัก ณ ที่จ่าย (WHT):</strong> ${whtPercent}% (ประมาณการ ฿${whtAmount.toLocaleString(undefined, {minimumFractionDigits: 2})})
        </td>
      </tr>
    </table>

    <table class="doc-items-table">
      <thead>
        <tr>
          <th style="width: 5%;">ลำดับ</th>
          <th style="width: 45%;">รายละเอียดสินค้า / ข้อมูลผูกโยงภายใน</th>
          <th style="width: 8%;">จำนวน</th>
          <th style="width: 7%;">หน่วย</th>
          <th style="width: 12%;">ราคา/หน่วย</th>
          <th style="width: 10%;">ส่วนลด</th>
          <th style="width: 13%;">ยอดสุทธิ</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
        <tr>
          <td colspan="5" rowspan="4" style="font-size: 0.8rem; vertical-align: top; padding: 12px;">
            <strong>หมายเหตุการจัดส่ง:</strong><br>
            1. ส่งของ ณ โรงงาน โชนัน ยูนิเทค อมตะนคร ชลบุรี<br>
            2. แนบเอกสารใบส่งของและเลขที่ใบ PO ทุกครั้ง
          </td>
          <td style="text-align: right; font-weight: 600;">รวมราคาสินค้า</td>
          <td style="text-align: right;">฿${subtotal.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
        </tr>
        <tr>
          <td style="text-align: right; font-weight: 600;">รวมส่วนลด</td>
          <td style="text-align: right; color: var(--danger);">฿${totalDiscount.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
        </tr>
        <tr>
          <td style="text-align: right; font-weight: 600;">ภาษีมูลค่าเพิ่ม 7%</td>
          <td style="text-align: right;">฿${vat.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
        </tr>
        <tr>
          <td style="text-align: right; font-weight: 700; background-color: #F1F5F9;">ยอดเงินสุทธิ</td>
          <td style="text-align: right; font-weight: 700; background-color: #F1F5F9;">฿${grandTotal.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
        </tr>
      </tbody>
    </table>

    <div class="doc-signatures" style="margin-top: 30px;">
      <div class="doc-sig-box">
        ${wf.chief.approved ? `<span style="color:var(--success)">อนุมัติแล้ว</span><br><span style="font-size:0.75rem;">${wf.chief.name} (${new Date(wf.chief.date).toLocaleDateString('th-TH')})</span>` : 'รออนุมัติ'}<br>
        <strong>Chief Section</strong><br>
        ผู้ตรวจสอบแผนกจัดซื้อ
      </div>
      <div class="doc-sig-box">
        ${wf.manager.approved ? `<span style="color:var(--success)">อนุมัติแล้ว</span><br><span style="font-size:0.75rem;">${wf.manager.name} (${new Date(wf.manager.date).toLocaleDateString('th-TH')})</span>` : 'รออนุมัติ'}<br>
        <strong>Procurement Manager</strong><br>
        ผู้อนุมัติฝ่ายจัดซื้อ
      </div>
      <div class="doc-sig-box">
        ${wf.director.approved ? `<span style="color:var(--success)">อนุมัติแล้ว</span><br><span style="font-size:0.75rem;">${wf.director.name} (${new Date(wf.director.date).toLocaleDateString('th-TH')})</span>` : 'รออนุมัติ'}<br>
        <strong>Executive Director (MD)</strong><br>
        ผู้มีอำนาจลงนาม
      </div>
    </div>
  `;
}

function handleApprovePO(role) {
  const poNumber = window.activeViewPO;
  if (!poNumber) return;

  const success = window.db.approvePO(poNumber, role, currentSession.name);
  if (success) {
    viewPODetail(poNumber);
    alert('บันทึกอนุมัติสั่งซื้อ PO สำเร็จแล้ว!');
  }
}


// ==================== SUPPLIER DATABASE MODULE ====================

function renderSupplierList() {
  const suppliers = window.db.getSuppliers();
  const tbody = document.querySelector('#supplier-table tbody');
  tbody.innerHTML = '';

  suppliers.forEach(s => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${s.code}</td>
      <td style="font-weight: 500;">${s.name}</td>
      <td>${s.contact}</td>
      <td>${s.phone}</td>
      <td>${s.email}</td>
      <td>${s.creditTerm} วัน</td>
      <td>${s.kpiPrice}%</td>
      <td>${s.kpiDelivery}%</td>
      <td>${s.kpiQuality}%</td>
      <td>
        <button class="btn btn-secondary btn-sm" onclick="editSupplier('${s.id}')">แก้ไข <i data-lucide="edit-2" style="width:12px;"></i></button>
        <button class="btn btn-danger btn-sm" onclick="deleteSupplier('${s.id}')">ลบ</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  initIcons();
}

window.editSupplier = function(id) {
  const suppliers = window.db.getSuppliers();
  const s = suppliers.find(x => x.id === id);
  if (!s) return;

  document.getElementById('supplier-modal-title').textContent = 'แก้ไขข้อมูลคู่ค้า / ซัพพลายเออร์';
  document.getElementById('sup-form-id').value = s.id;
  document.getElementById('sup-form-name').value = s.name;
  document.getElementById('sup-form-contact').value = s.contact;
  document.getElementById('sup-form-phone').value = s.phone;
  document.getElementById('sup-form-email').value = s.email;
  document.getElementById('sup-form-credit').value = s.creditTerm;
  
  document.getElementById('sup-form-kpi-price').value = s.kpiPrice;
  document.getElementById('sup-form-kpi-del').value = s.kpiDelivery;
  document.getElementById('sup-form-kpi-qual').value = s.kpiQuality;

  openModal('modal-supplier-form');
};

window.deleteSupplier = function(id) {
  if (confirm('คุณแน่ใจว่าต้องการลบข้อมูลซัพพลายเออร์รายนี้ออกจากระบบ?')) {
    window.db.deleteSupplier(id);
    renderSupplierList();
  }
};

function handleSaveSupplier() {
  const id = document.getElementById('sup-form-id').value;
  const sup = {
    name: document.getElementById('sup-form-name').value.trim(),
    contact: document.getElementById('sup-form-contact').value.trim(),
    phone: document.getElementById('sup-form-phone').value.trim(),
    email: document.getElementById('sup-form-email').value.trim(),
    creditTerm: Number(document.getElementById('sup-form-credit').value) || 30,
    kpiPrice: Number(document.getElementById('sup-form-kpi-price').value) || 80,
    kpiDelivery: Number(document.getElementById('sup-form-kpi-del').value) || 80,
    kpiQuality: Number(document.getElementById('sup-form-kpi-qual').value) || 80
  };

  if (id) {
    sup.id = id;
  }

  window.db.saveSupplier(sup);
  closeModal('modal-supplier-form');
  renderSupplierList();
  alert('บันทึกข้อมูลคู่ค้าเรียบร้อยแล้ว!');
}

// Export SheetJS XLSX
function handleExportSuppliersXLSX() {
  const suppliers = window.db.getSuppliers();
  
  // Format columns for clean translation
  const data = suppliers.map(s => ({
    'รหัสคู่ค้า (Code)': s.code,
    'ชื่อบริษัท (Company Name)': s.name,
    'ชื่อผู้ติดต่อ (Contact)': s.contact,
    'เบอร์โทรศัพท์ (Phone)': s.phone,
    'อีเมลคู่ค้า (Email)': s.email,
    'เครดิตเทอม (Credit Term)': s.creditTerm,
    'คะแนนด้านราคา (KPI Price)': s.kpiPrice,
    'คะแนนการส่งมอบ (KPI Delivery)': s.kpiDelivery,
    'คะแนนคุณภาพ (KPI Quality)': s.kpiQuality
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Suppliers");
  
  // Save as XLSX file
  XLSX.writeFile(workbook, `Shonan_Suppliers_Database_${new Date().toISOString().substring(0,10)}.xlsx`);
}

// Export CSV UTF-8 with BOM for Excel Thai compatibility
function handleExportSuppliersCSV() {
  const suppliers = window.db.getSuppliers();
  
  // CSV Headers
  let csv = 'รหัสคู่ค้า,ชื่อบริษัท,ชื่อผู้ติดต่อ,เบอร์โทรศัพท์,อีเมล,เครดิตเทอม,KPI ราคา,KPI ส่งมอบ,KPI คุณภาพ\n';
  
  suppliers.forEach(s => {
    csv += `"${s.code}","${s.name.replace(/"/g, '""')}","${s.contact.replace(/"/g, '""')}","${s.phone}","${s.email}",${s.creditTerm},${s.kpiPrice},${s.kpiDelivery},${s.kpiQuality}\n`;
  });

  // Prepend BOM to force UTF-8 in Excel
  const bom = "\ufeff";
  const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
  
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `Shonan_Suppliers_Database_${new Date().toISOString().substring(0,10)}.csv`;
  link.click();
}

// Import Excel / CSV via SheetJS
function handleImportSuppliers(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  
  if (file.name.endsWith('.csv')) {
    reader.readAsText(file, 'UTF-8');
    reader.onload = function(evt) {
      const csvData = evt.target.result;
      processSupplierCSVImport(csvData);
    };
  } else {
    reader.readAsArrayBuffer(file);
    reader.onload = function(evt) {
      const data = new Uint8Array(evt.target.result);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(worksheet);
      processSupplierJsonImport(json);
    };
  }

  // clear file input
  e.target.value = '';
}

function processSupplierJsonImport(json) {
  try {
    const list = json.map(row => {
      // Find key mappings in case the user imports the exported excel structure
      const name = row['ชื่อบริษัท (Company Name)'] || row['ชื่อบริษัท'] || row['name'] || row['company'];
      if (!name) throw new Error('ไม่พบฟิลด์ชื่อบริษัทคู่ค้า');

      return {
        code: row['รหัสคู่ค้า (Code)'] || row['รหัสคู่ค้า'] || row['code'] || '',
        name: name,
        contact: row['ชื่อผู้ติดต่อ (Contact)'] || row['ชื่อผู้ติดต่อ'] || row['contact'] || '',
        phone: row['เบอร์โทรศัพท์ (Phone)'] || row['เบอร์โทรศัพท์'] || row['phone'] || '',
        email: row['อีเมลคู่ค้า (Email)'] || row['อีเมล'] || row['email'] || '',
        creditTerm: Number(row['เครดิตเทอม (Credit Term)']) || Number(row['เครดิตเทอม']) || 30,
        kpiPrice: Number(row['คะแนนด้านราคา (KPI Price)']) || Number(row['KPI ราคา']) || 80,
        kpiDelivery: Number(row['คะแนนการส่งมอบ (KPI Delivery)']) || Number(row['KPI ส่งมอบ']) || 80,
        kpiQuality: Number(row['คะแนนคุณภาพ (KPI Quality)']) || Number(row['KPI คุณภาพ']) || 80
      };
    });

    window.db.importSuppliers(list);
    renderSupplierList();
    alert(`นำเข้าซัพพลายเออร์สำเร็จทั้งหมด ${list.length} รายการ!`);
  } catch (err) {
    alert(`เกิดข้อผิดพลาดในการนำเข้าไฟล์: ${err.message}`);
  }
}

function processSupplierCSVImport(csvText) {
  try {
    const lines = csvText.split('\n');
    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    
    const list = [];
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      const cols = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
      
      if (cols.length < 2) continue;
      list.push({
        code: cols[0] || '',
        name: cols[1], // name is index 1
        contact: cols[2] || '',
        phone: cols[3] || '',
        email: cols[4] || '',
        creditTerm: Number(cols[5]) || 30,
        kpiPrice: Number(cols[6]) || 80,
        kpiDelivery: Number(cols[7]) || 80,
        kpiQuality: Number(cols[8]) || 80
      });
    }

    window.db.importSuppliers(list);
    renderSupplierList();
    alert(`นำเข้าซัพพลายเออร์จากไฟล์ CSV สำเร็จทั้งหมด ${list.length} รายการ!`);
  } catch (err) {
    alert(`เกิดข้อผิดพลาดในการนำเข้าไฟล์ CSV: ${err.message}`);
  }
}


// ==================== WAREHOUSE RECEIVING & DIGITAL SIGN-OFF ====================

function renderReceivingView() {
  const pos = window.db.getPOs();
  const listContainer = document.getElementById('receiving-po-list');
  listContainer.innerHTML = '';

  const deliveringPOs = pos.filter(po => po.status === 'Delivering');

  if (deliveringPOs.length === 0) {
    listContainer.innerHTML = '<p style="font-size:0.85rem; color:var(--text-muted); text-align:center;">ไม่มีใบ PO ค้างส่งมอบ</p>';
  } else {
    deliveringPOs.forEach(po => {
      const btn = document.createElement('button');
      btn.className = 'btn btn-secondary btn-sm';
      btn.style.width = '100%';
      btn.style.textAlign = 'left';
      btn.innerHTML = `
        <strong>${po.poNumber}</strong><br>
        <span style="font-size:0.75rem; color:var(--text-muted);">${po.supplierName} (${po.category})</span>
      `;
      btn.addEventListener('click', () => {
        // Toggle selected state
        listContainer.querySelectorAll('button').forEach(b => b.classList.remove('btn-primary'));
        btn.classList.add('btn-primary');
        loadPOForReceiving(po.poNumber);
      });
      listContainer.appendChild(btn);
    });
  }

  // Render individual delivery history tracking for production staff
  renderIndividualTrackingTable();
}

function loadPOForReceiving(poNumber) {
  const pos = window.db.getPOs();
  const po = pos.find(p => p.poNumber === poNumber);
  if (!po) return;

  document.getElementById('receiving-empty-state').style.display = 'none';
  document.getElementById('receiving-form-container').style.display = 'block';
  document.getElementById('receiving-active-po-title').textContent = `${po.poNumber} (${po.supplierName})`;
  window.activeReceivePO = po.poNumber;

  // Sorting View - Group and Color-code items by Department / Requester (Rule 2 + 3)
  const itemsContainer = document.getElementById('receiving-sorting-items-box');
  itemsContainer.innerHTML = '';

  po.items.forEach((item, index) => {
    // Map department to css colors class
    let colorClass = 'dept-prod-a';
    if (item.department.includes('ผลิต B')) colorClass = 'dept-prod-b';
    else if (item.department.includes('QC')) colorClass = 'dept-qc';
    else if (item.department.includes('ซ่อมบำรุง') || item.department.includes('จัดซื้อ')) colorClass = 'dept-maint';

    const card = document.createElement('div');
    card.className = `sorting-card ${colorClass}`;
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; font-size:0.8rem; font-weight:600;">
        <span style="color:var(--text-main);">แผนกคัดแยก: ${item.department} (${item.requestorName})</span>
        <span style="font-size:0.75rem; color:var(--text-muted);">เลขที่ขอซื้อ: ${item.prNumber}</span>
      </div>
      
      <div class="grid-cols-2" style="align-items:center;">
        <div>
          <strong style="font-size:0.95rem; color:var(--text-main);">${item.name}</strong><br>
          <span style="font-size:0.8rem; color:var(--text-muted);">สั่งซื้อ: ${item.qty} ${item.unit}</span>
        </div>
        
        <div style="display:flex; gap:8px;">
          <div style="flex:1;">
            <label class="form-label" style="font-size:0.7rem; margin-bottom:2px;">รับแล้ว</label>
            <input type="number" class="form-control form-control-sm val-rcv-qty" value="${item.qty}" min="0" max="${item.qty}" data-index="${index}" style="padding: 4px 8px;">
          </div>
          <div style="flex:1;">
            <label class="form-label" style="font-size:0.7rem; margin-bottom:2px;">เสียหาย</label>
            <input type="number" class="form-control form-control-sm val-dmg-qty" value="0" min="0" max="${item.qty}" data-index="${index}" style="padding: 4px 8px;">
          </div>
        </div>
      </div>
    `;
    itemsContainer.appendChild(card);
  });
}

function handleReceivePOSubmit() {
  const poNumber = window.activeReceivePO;
  if (!poNumber) return;

  const pos = window.db.getPOs();
  const po = pos.find(p => p.poNumber === poNumber);
  if (!po) return;

  const rcvItems = [];
  const cards = document.querySelectorAll('#receiving-sorting-items-box .sorting-card');
  let claimTriggered = false;

  let valid = true;
  cards.forEach((card, index) => {
    const poItem = po.items[index];
    const rcvQty = Number(card.querySelector('.val-rcv-qty').value) || 0;
    const dmgQty = Number(card.querySelector('.val-dmg-qty').value) || 0;

    if (rcvQty + dmgQty > poItem.qty) {
      alert(`จำนวนตรวจรับรวมต้องไม่เกินจำนวนสั่งซื้อ (${poItem.qty}) ในรายการ ${poItem.name}`);
      valid = false;
    }

    rcvItems.push({
      name: poItem.name,
      qtyOrdered: poItem.qty,
      qtyReceived: rcvQty,
      qtyDamaged: dmgQty
    });

    if (dmgQty > 0) {
      claimTriggered = true;
    }
  });

  if (!valid) return;

  const rcvLog = window.db.receivePO(poNumber, rcvItems, currentSession.name);
  
  if (rcvLog) {
    document.getElementById('receiving-form-container').style.display = 'none';
    document.getElementById('receiving-empty-state').style.display = 'block';
    
    renderReceivingView();

    let alertMsg = 'ทำการบันทึกตรวจรับสินค้าในระบบเรียบร้อยแล้ว! \nระบบได้ส่งข้อความแจ้งเตือนฝ่ายผลิตผ่านอีเมลจำลองสำเร็จ';
    if (claimTriggered) {
      alertMsg += '\n\n**แจ้งเตือนเพิ่มเติม: ตรวจพบสินค้าชำรุดเสียหาย! ระบบได้สร้างรายการแจ้งเคลมผู้ขายอัตโนมัติแล้ว กรุณาไปอัปโหลดรูปภาพที่หน้าจอกล่องรายการเคลม**';
    }
    alert(alertMsg);
  }
}

function renderIndividualTrackingTable() {
  const prs = window.db.getPRs();
  const pos = window.db.getPOs();
  const receiving = window.db.getReceivingLogs();
  
  const tbody = document.querySelector('#individual-tracking-table tbody');
  tbody.innerHTML = '';

  // Filter based on logged in user: production requesters see only their own, others see all.
  let showAll = currentSession.role !== 'production';

  // We compile lines of items linked to PRs
  prs.forEach(pr => {
    if (!showAll && pr.requestorId !== currentSession.empId) return;

    pr.items.forEach(prItem => {
      // Find PO linking this item
      const linkedPO = pos.find(po => po.items.some(pi => pi.prNumber === pr.prNumber && pi.name === prItem.name));
      const linkedPOItem = linkedPO ? linkedPO.items.find(pi => pi.prNumber === pr.prNumber && pi.name === prItem.name) : null;
      
      // Find Rcv log linking this PO
      const rcvLog = linkedPO ? receiving.find(r => r.poNumber === linkedPO.poNumber && r.items.some(ri => ri.prNumber === pr.prNumber && ri.name === prItem.name)) : null;
      const rcvItem = rcvLog ? rcvLog.items.find(ri => ri.prNumber === pr.prNumber && ri.name === prItem.name) : null;

      let poNumText = linkedPO ? linkedPO.poNumber : '-';
      let supText = linkedPO ? linkedPO.supplierName : '-';
      
      let deliveryStatus = 'อยู่ระหว่างจัดซื้อ';
      if (linkedPO) {
        if (linkedPO.status === 'Approved') deliveryStatus = 'รออนุมัติสั่งซื้อ';
        else if (linkedPO.status === 'Delivering') deliveryStatus = 'อยู่ระหว่างจัดส่ง';
        else if (linkedPO.status === 'Received') deliveryStatus = 'ได้รับสินค้าแล้ว';
      }

      let rcvQtyText = rcvItem ? rcvItem.qtyReceived : 0;
      let dmgQtyText = rcvItem ? rcvItem.qtyDamaged : 0;

      // Digital sign off button
      let signOffAction = '-';
      if (rcvLog) {
        if (rcvLog.digitalSignOff && rcvLog.digitalSignOff.signed) {
          signOffAction = `<span class="badge badge-approved" style="font-size:0.7rem;">เซ็นรับแล้ว (${rcvLog.digitalSignOff.name})</span>`;
        } else if (currentSession.role === 'production' || currentSession.role === 'officer') {
          signOffAction = `<button class="btn btn-primary btn-sm" onclick="triggerDigitalSignOffModal('${rcvLog.id}', '${pr.prNumber}')">สแกนรับของ</button>`;
        } else {
          signOffAction = '<span class="badge badge-pending">รอเซ็นรับ</span>';
        }
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight:600;">${pr.prNumber}</td>
        <td>${prItem.name}</td>
        <td>${prItem.qty} ${prItem.unit}</td>
        <td>${poNumText}</td>
        <td>${supText}</td>
        <td><span class="badge ${deliveryStatus==='ได้รับสินค้าแล้ว'?'badge-approved':'badge-delivering'}">${deliveryStatus}</span></td>
        <td style="font-weight:600; color:var(--success);">${rcvQtyText}</td>
        <td style="font-weight:600; color:var(--danger);">${dmgQtyText}</td>
        <td>${signOffAction}</td>
      `;
      tbody.appendChild(tr);
    });
  });
}

window.triggerDigitalSignOffModal = function(rcvId, prNumber) {
  // Clear old Qrcode if exists
  const box = document.getElementById('qrcode-box');
  box.innerHTML = '';

  // Generate QR code representation
  // We'll generate a simulated link inside the QR code
  const simulatedUrl = `https://shonan-unitech.co.th/digital-signoff?rcv=${rcvId}&user=${currentSession.empId}`;
  
  new QRCode(box, {
    text: simulatedUrl,
    width: 150,
    height: 150,
    colorDark : "#0A1D37",
    colorLight : "#ffffff",
    correctLevel : QRCode.CorrectLevel.H
  });

  document.getElementById('qr-modal-meta').innerHTML = `
    เลขที่รับของ: ${rcvId} <br>
    สำหรับคำขอซื้อ: ${prNumber}
  `;

  // store active RcvId on window
  window.activeSignOffRcvId = rcvId;
  openModal('modal-qr-signoff');
};

function handleQRScanSimulate() {
  const rcvId = window.activeSignOffRcvId;
  if (!rcvId) return;

  const success = window.db.signOffReceiving(rcvId, currentSession.name);
  if (success) {
    closeModal('modal-qr-signoff');
    renderReceivingView();
    alert('ฝ่ายผลิตสแกน QR Code และเซ็นดิจิทัลสำเร็จ! บันทึกปิดงานเรียบร้อย');
  }
}


// ==================== CLAIMS SYSTEM MODULE ====================

function renderClaimsList() {
  const claims = window.db.getClaims();
  const tbody = document.querySelector('#claims-table tbody');
  tbody.innerHTML = '';

  if (claims.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; color:var(--text-muted);">ไม่มีรายการเคลมสินค้าชำรุดค้างอยู่</td></tr>';
    return;
  }

  claims.forEach(c => {
    let photoHtml = '<span style="color:var(--text-muted); font-size:0.75rem;">ยังไม่ได้อัปโหลดภาพ</span>';
    if (c.photo) {
      photoHtml = `<img src="${c.photo}" style="max-width:80px; max-height:60px; border-radius:4px; border:1px solid var(--border); cursor:pointer;" onclick="viewClaimImage('${c.photo}')">`;
    }

    let actionBtn = '';
    if (!c.photo && (currentSession.role === 'officer' || currentSession.role === 'production')) {
      actionBtn = `<button class="btn btn-primary btn-sm" onclick="triggerClaimUploadModal('${c.id}', '${c.poNumber}', '${c.itemName}', ${c.qtyDamaged})">อัปโหลดภาพเคลม</button> `;
    }

    if (currentSession.role === 'officer' || currentSession.role === 'manager') {
      actionBtn += `<select class="form-control form-control-sm" style="display:inline-block; width:120px;" onchange="updateClaimState('${c.id}', this.value)">
        <option value="Pending Claim" ${c.status==='Pending Claim'?'selected':''}>รอเคลม</option>
        <option value="Supplier Actioned" ${c.status==='Supplier Actioned'?'selected':''}>คู่ค้ายอมรับ</option>
        <option value="Completed" ${c.status==='Completed'?'selected':''}>เปลี่ยนสำเร็จ</option>
      </select>`;
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-weight:600;">${c.id}</td>
      <td>${c.poNumber}</td>
      <td>${c.supplierName}</td>
      <td>${c.itemName}</td>
      <td style="font-weight:600; color:var(--danger);">${c.qtyDamaged}</td>
      <td>${new Date(c.dateCreated).toLocaleDateString('th-TH')}</td>
      <td>${photoHtml}</td>
      <td><span class="badge ${c.status==='Completed'?'badge-approved':'badge-pending'}">${c.status}</span></td>
      <td>${actionBtn}</td>
    `;
    tbody.appendChild(tr);
  });
}

window.viewClaimImage = function(base64) {
  const w = window.open();
  w.document.write(`<img src="${base64}" style="max-width:100%; border:1px solid #ddd; border-radius:8px; display:block; margin:auto;">`);
  w.document.title = 'หลักฐานรูปภาพการเคลมสินค้า';
};

window.triggerClaimUploadModal = function(claimId, poNumber, itemName, qty) {
  document.getElementById('claim-form-id').value = claimId;
  document.getElementById('claim-form-po').value = poNumber;
  document.getElementById('claim-form-item').value = itemName;
  document.getElementById('claim-form-qty').value = qty;
  
  // reset file input & preview
  document.getElementById('claim-photo-input').value = '';
  document.getElementById('claim-photo-preview-container').style.display = 'none';
  window.activeClaimCompressedImage = null;

  openModal('modal-claim-form');
};

function handleClaimSubmit() {
  const claimId = document.getElementById('claim-form-id').value;
  const compressedBase64 = window.activeClaimCompressedImage;

  if (!compressedBase64) {
    alert('กรุณาอัปโหลดรูปภาพถ่ายสินค้าชำรุดประกอบการเคลม');
    return;
  }

  const success = window.db.updateClaimPhoto(claimId, compressedBase64);
  if (success) {
    closeModal('modal-claim-form');
    renderClaimsList();
    alert('อัปโหลดหลักฐานแจ้งเคลมและย่อขนาดภาพเรียบร้อย! ระบบส่งอีเมลเคลมหาผู้ขายโดยอัตโนมัติสำเร็จ');
  }
}

window.updateClaimState = function(claimId, status) {
  const success = window.db.updateClaimStatus(claimId, status);
  if (success) {
    renderClaimsList();
    alert('อัปเดตสถานะการส่งเคลมสินค้าเรียบร้อย');
  }
};
