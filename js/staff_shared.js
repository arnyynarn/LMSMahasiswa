/* ============================================================
   Portal Akademik & Smart LMS - Universitas Pelita Bangsa
   Shared Core Architecture & UI Components (Role: Staff BAAK & Keuangan)
   ============================================================ */

// ============================================================
// AUTH & SESSION STATE (STAFF)
// ============================================================
function checkStaffAuth() {
  const isLoggedIn = localStorage.getItem('upb_logged_in');
  const token = localStorage.getItem('upb_session_token') || '';
  const expires = Number(localStorage.getItem('upb_session_expires') || 0);
  if (isLoggedIn !== 'true' || !token.startsWith('upb_v2_') || Date.now() >= expires) {
    localStorage.removeItem('upb_logged_in');
    localStorage.removeItem('upb_session_token');
    localStorage.removeItem('upb_session_expires');
    window.location.href = 'login.html';
    return false;
  }
  const role = localStorage.getItem('upb_user_role');
  if (role !== 'staff') {
    window.location.replace(role === 'dosen' ? 'dosen_dashboard.html' : 'dashboard.html');
    return false;
  }
  return true;
}

function getStaffData() {
  const nip = localStorage.getItem('upb_user_nim') || '1992041001';
  const name = localStorage.getItem('upb_user_name') || 'Rina Marlina, S.Kom';
  const suffix = nip.replace(/\W/g, '').slice(-4).padStart(4, '0').toUpperCase();
  const cleanName = name.split(',')[0].trim();
  const initials = cleanName
    .split(' ')
    .filter(Boolean)
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'ST';

  return {
    name,
    shortName: cleanName.split(' ')[0] || 'Staff',
    nip,
    unit: localStorage.getItem('upb_user_prodi') || 'Biro Administrasi Akademik (BAAK)',
    jabatan: localStorage.getItem('upb_user_kelas') || 'Staff Layanan Akademik',
    semester: localStorage.getItem('upb_user_semester') || 'Genap 2025/2026',
    wallet: localStorage.getItem('upb_wallet_addr') || `0x3122...${suffix}`,
    authMethod: localStorage.getItem('upb_auth_method') || 'UPB ID',
    initials
  };
}

function logout() {
  localStorage.removeItem('upb_logged_in');
  localStorage.removeItem('upb_session_token');
  localStorage.removeItem('upb_session_expires');
  localStorage.removeItem('upb_user_role');
  localStorage.removeItem('upb_user_name');
  localStorage.removeItem('upb_user_nim');
  localStorage.removeItem('upb_user_prodi');
  localStorage.removeItem('upb_user_kelas');
  localStorage.removeItem('upb_user_semester');
  localStorage.removeItem('upb_wallet_addr');
  localStorage.removeItem('upb_auth_method');
  showGlobalToast('info', 'Keluar Akun', 'Sesi Staff Anda telah berakhir. Mengalihkan...');
  setTimeout(() => {
    window.location.href = 'login.html';
  }, 800);
}

// ============================================================
// GLOBAL TOAST NOTIFICATIONS
// ============================================================
function showGlobalToast(type, title, message) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'fixed bottom-6 right-6 z-[100] bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center space-x-3 transition-all duration-300 max-w-sm border border-slate-700/50 hidden';
    toast.style.cssText = 'transform: translateY(10px); opacity: 0;';
    toast.innerHTML = `
      <div id="global-toast-icon" class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"></div>
      <div class="flex flex-col min-w-0 pr-2">
        <span id="global-toast-title" class="text-xs font-extrabold text-white truncate"></span>
        <span id="global-toast-message" class="text-[11px] text-slate-300 leading-snug"></span>
      </div>
      <button onclick="document.getElementById('global-toast').classList.add('hidden')" class="text-slate-400 hover:text-white ml-2 text-xs flex-shrink-0">✕</button>
    `;
    document.body.appendChild(toast);
  }

  const iconEl = document.getElementById('global-toast-icon');
  const titleEl = document.getElementById('global-toast-title');
  const msgEl = document.getElementById('global-toast-message');

  titleEl.textContent = title;
  msgEl.textContent = message;

  const configs = {
    success: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', icon: 'check_circle' },
    info: { bg: 'bg-indigo-500/20', text: 'text-indigo-400', icon: 'info' },
    warning: { bg: 'bg-amber-500/20', text: 'text-amber-400', icon: 'warning' },
    error: { bg: 'bg-rose-500/20', text: 'text-rose-400', icon: 'error' }
  };
  const c = configs[type] || configs.info;
  iconEl.className = `w-10 h-10 rounded-xl ${c.bg} ${c.text} flex items-center justify-center flex-shrink-0`;
  iconEl.innerHTML = `<span class="material-symbols-outlined" style="font-size:22px">${c.icon}</span>`;

  toast.classList.remove('hidden');
  requestAnimationFrame(() => {
    toast.style.transform = 'translateY(0)';
    toast.style.opacity = '1';
  });

  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.style.transform = 'translateY(10px)';
    toast.style.opacity = '0';
    setTimeout(() => toast.classList.add('hidden'), 300);
  }, 4000);
}

// ============================================================
// SIDEBAR & MOBILE DRAWER NAVIGATION (STAFF)
// ============================================================
function generateStaffSidebar(activePage) {
  const user = getStaffData();
  const navItems = [
    {
      id: 'dashboard',
      href: 'staff_dashboard.html',
      icon: `<svg class="w-6 h-6 stroke-[1.8]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
      title: 'Dashboard Staff'
    },
    {
      id: 'keuangan',
      href: 'staff_keuangan.html',
      icon: `<svg class="w-6 h-6 stroke-[1.8]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
      title: 'Keuangan & Verifikasi UKT',
      badge: 'UKT'
    },
    {
      id: 'akademik',
      href: 'staff_akademik.html',
      icon: `<svg class="w-6 h-6 stroke-[1.8]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
      title: 'Layanan BAAK & Civitas',
      badge: 'BAAK'
    }
  ];

  let navHTML = '';
  navItems.forEach(item => {
    const isActive = item.id === activePage;
    if (isActive) {
      navHTML += `<a aria-current="page" class="relative bg-white text-indigo-600 rounded-2xl p-2.5 shadow-md flex items-center justify-center transition-transform hover:scale-105" href="${item.href}" title="${item.title}">${item.icon}`;
      if (item.badge) {
        navHTML += `<span class="absolute -top-1.5 -right-1.5 text-[8px] bg-emerald-400 text-emerald-950 font-extrabold px-1.5 py-0.5 rounded-full border border-indigo-600">${item.badge}</span>`;
      }
      navHTML += `</a>`;
    } else {
      navHTML += `<a class="text-indigo-200 hover:text-white transition-colors p-2 rounded-xl hover:bg-white/10 relative" href="${item.href}" title="${item.title}">${item.icon}`;
      if (item.badge) {
        navHTML += `<span class="absolute -top-1 -right-1 text-[8px] bg-emerald-400 text-emerald-950 font-extrabold px-1 py-0.5 rounded-full border border-indigo-600">${item.badge}</span>`;
      }
      navHTML += `</a>`;
    }
  });

  return `
    <aside class="w-20 md:w-24 bg-[#0B1E7A] flex-col items-center py-7 justify-between relative shrink-0 z-20 hidden md:flex h-full" data-purpose="dock-navigation">
      <div class="flex flex-col items-center space-y-6 w-full">
        <a class="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg hover:scale-105 transition-all p-1.5" href="staff_dashboard.html" title="Portal Staff UPB">
          <img src="assets/img/logo-upb.png" alt="Logo Universitas Pelita Bangsa" class="w-full h-full object-contain" />
        </a>
        <span class="font-mono-w3 text-[10px] font-bold text-emerald-300 tracking-wider">STAFF</span>
        <nav class="flex flex-col items-center space-y-5 pt-1">
          ${navHTML}
        </nav>
      </div>
      <div class="flex flex-col items-center space-y-3">
        <button onclick="logout()" class="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center text-indigo-200 hover:text-white transition-all" title="Keluar / Logout" aria-label="Keluar dari akun">
          <svg class="w-5 h-5 stroke-[2]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" stroke-linecap="round" stroke-linejoin="round"></path></svg>
        </button>
        <button type="button" id="sidebar-profile-btn" class="w-10 h-10 rounded-full ring-2 ring-emerald-300/60 bg-indigo-800 flex items-center justify-center text-white font-bold text-xs cursor-pointer hover:ring-emerald-300 transition-all" title="${user.name} (NIP: ${user.nip})" aria-label="Info Profil Staff">
          ${user.initials}
        </button>
      </div>
    </aside>

    <!-- Mobile Off-Canvas Drawer Backdrop -->
    <div id="mobile-sidebar-backdrop" onclick="closeMobileSidebar()" class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 opacity-0 pointer-events-none transition-opacity duration-300 md:hidden"></div>

    <!-- Mobile Off-Canvas Drawer -->
    <aside id="mobile-sidebar-drawer" class="fixed top-0 left-0 bottom-0 w-72 max-w-[85vw] bg-white z-50 transform -translate-x-full transition-transform duration-300 ease-in-out shadow-2xl flex flex-col justify-between md:hidden">
      <div class="p-5 border-b border-slate-100 flex items-center justify-between bg-[#0B1E7A] text-white">
        <div class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-white rounded-xl flex items-center justify-center p-1.5 shadow-sm shrink-0">
            <img src="assets/img/logo-upb.png" alt="Logo Universitas Pelita Bangsa" class="w-full h-full object-contain" />
          </div>
          <div>
            <div class="font-extrabold text-sm leading-tight tracking-tight">Portal Staff UPB</div>
            <div class="font-mono-w3 text-[10px] text-emerald-300">NIP: ${user.nip}</div>
          </div>
        </div>
        <button onclick="closeMobileSidebar()" class="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition active:scale-95" aria-label="Tutup Menu">
          <svg class="w-5 h-5 stroke-[2]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" stroke-linecap="round" stroke-linejoin="round"></path></svg>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-4 space-y-2 custom-scroll">
        <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">Menu Staff</p>
        ${navItems.map(item => {
          const isActive = item.id === activePage;
          return `
            <a href="${item.href}" class="flex items-center justify-between px-3.5 py-3 rounded-xl transition-all ${isActive ? 'bg-indigo-50 text-indigo-600 font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'}">
              <div class="flex items-center space-x-3">
                <span class="${isActive ? 'text-indigo-600' : 'text-slate-400'}">${item.icon.replace(/w-6 h-6/g, 'w-5 h-5')}</span>
                <span class="text-xs">${item.title}</span>
              </div>
              ${item.badge ? `<span class="text-[9px] bg-emerald-100 text-emerald-900 font-extrabold px-2 py-0.5 rounded-full border border-emerald-300">${item.badge}</span>` : ''}
            </a>
          `;
        }).join('')}
      </div>

      <div class="p-4 border-t border-slate-100 bg-slate-50 flex flex-col gap-3">
        <div class="flex items-center space-x-3 p-2.5 rounded-xl bg-white border border-slate-200/60 shadow-xs">
          <div class="w-9 h-9 rounded-xl bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
            ${user.initials}
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-xs font-bold text-slate-800 truncate">${user.name}</p>
            <p class="text-[10px] text-slate-400 truncate">${user.nip} • ${user.unit}</p>
          </div>
        </div>
        <button onclick="logout()" class="w-full py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold flex items-center justify-center space-x-2 transition active:scale-95">
          <svg class="w-4 h-4 stroke-[2]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" stroke-linecap="round" stroke-linejoin="round"></path></svg>
          <span>Keluar / Logout</span>
        </button>
      </div>
    </aside>`;
}

function openMobileSidebar() {
  const backdrop = document.getElementById('mobile-sidebar-backdrop');
  const drawer = document.getElementById('mobile-sidebar-drawer');
  if (backdrop && drawer) {
    backdrop.classList.remove('opacity-0', 'pointer-events-none');
    backdrop.classList.add('opacity-100');
    drawer.classList.remove('-translate-x-full');
    drawer.classList.add('translate-x-0');
    document.body.style.overflow = 'hidden';
  }
}

function closeMobileSidebar() {
  const backdrop = document.getElementById('mobile-sidebar-backdrop');
  const drawer = document.getElementById('mobile-sidebar-drawer');
  if (backdrop && drawer) {
    backdrop.classList.add('opacity-0', 'pointer-events-none');
    backdrop.classList.remove('opacity-100');
    drawer.classList.add('-translate-x-full');
    drawer.classList.remove('translate-x-0');
    document.body.style.overflow = '';
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMobileSidebar();
});

// ============================================================
// HEADER TABS COMPONENT (STAFF)
// ============================================================
function generateStaffHeaderTabs(activePage) {
  const pageTitles = {
    dashboard: 'Dashboard Staff',
    keuangan: 'Keuangan & UKT',
    akademik: 'Layanan BAAK'
  };

  const mobileNav = `
    <div class="md:hidden flex items-center space-x-2 shrink-0">
      <button type="button" onclick="openMobileSidebar()" aria-label="Buka Menu Navigasi" class="flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-600 text-white shadow-sm shrink-0 hover:bg-indigo-700 active:scale-95 transition" title="Buka Menu">
        <svg class="w-5 h-5 stroke-[2.2]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" stroke-linecap="round" stroke-linejoin="round"></path></svg>
      </button>
      <span class="font-extrabold text-xs sm:text-sm text-slate-800 tracking-tight flex items-center gap-1.5 whitespace-nowrap">
        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
        <span>${pageTitles[activePage] || 'Portal Staff'}</span>
      </span>
    </div>
  `;

  const tabs = [
    { id: 'dashboard', href: 'staff_dashboard.html', icon: `<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M4 4h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zM4 10h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zM4 16h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4z"></path></svg>`, label: 'Dashboard' },
    { id: 'keuangan', href: 'staff_keuangan.html', icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg>`, label: 'Keuangan & UKT' },
    { id: 'akademik', href: 'staff_akademik.html', icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg>`, label: 'Layanan BAAK & Civitas' }
  ];

  const tabLinks = tabs.map(tab => {
    const isActive = tab.id === activePage;
    if (isActive) {
      return `<a class="flex items-center space-x-2 text-indigo-600 border-b-2 border-indigo-600 pb-1 font-bold whitespace-nowrap shrink-0" href="${tab.href}">${tab.icon}<span>${tab.label}</span></a>`;
    }
    return `<a class="flex items-center space-x-1.5 text-slate-500 hover:text-indigo-600 transition-colors whitespace-nowrap shrink-0" href="${tab.href}">${tab.icon}<span>${tab.label}</span></a>`;
  }).join('');

  return mobileNav + `<div class="hidden md:flex items-center space-x-7 overflow-x-auto text-xs font-semibold">${tabLinks}</div>`;
}

// ============================================================
// GLOBAL SEARCH HANDLER (STAFF)
// ============================================================
function initStaffGlobalSearch() {
  const searchInput = document.getElementById('global-search');
  if (!searchInput) return;

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const query = searchInput.value.trim();
      if (!query) {
        showGlobalToast('warning', 'Pencarian Kosong', 'Silakan ketik kata kunci pencarian terlebih dahulu.');
        return;
      }
      const lowerQ = query.toLowerCase();
      const pageKeywords = {
        'ukt': 'staff_keuangan.html', 'tagihan': 'staff_keuangan.html', 'keuangan': 'staff_keuangan.html', 'bayar': 'staff_keuangan.html',
        'baak': 'staff_akademik.html', 'legalisir': 'staff_akademik.html', 'surat': 'staff_akademik.html', 'pengumuman': 'staff_akademik.html',
        'dashboard': 'staff_dashboard.html', 'beranda': 'staff_dashboard.html'
      };
      const currentPage = window.location.pathname.split('/').pop() || 'staff_dashboard.html';
      for (const [kw, targetPage] of Object.entries(pageKeywords)) {
        if (lowerQ.includes(kw) && !currentPage.includes(targetPage.replace('.html', ''))) {
          showGlobalToast('info', 'Navigasi Pencarian', `Mengarahkan ke halaman ${kw}...`);
          setTimeout(() => { window.location.href = targetPage; }, 400);
          return;
        }
      }
      showGlobalToast('info', 'Pencarian Halaman', `Menampilkan hasil untuk: "${query}"`);
    }
  });
}

// ============================================================
// PROFILE MODAL (STAFF)
// ============================================================
function showStaffProfileModal() {
  const user = getStaffData();
  let modal = document.getElementById('staff-profile-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'staff-profile-modal';
    modal.className = 'fixed inset-0 z-[90] bg-slate-900/60 backdrop-blur-sm hidden items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative">
        <button type="button" onclick="document.getElementById('staff-profile-modal').classList.add('hidden');document.getElementById('staff-profile-modal').classList.remove('flex')" class="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold">✕</button>
        <div class="flex items-center space-x-4 mb-5">
          <div class="w-14 h-14 rounded-2xl bg-[#0B1E7A] text-emerald-300 font-extrabold text-lg flex items-center justify-center shadow-md">${user.initials}</div>
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">Staff Administrasi UPB</span>
            <h3 class="text-base font-bold text-slate-900 mt-1">${user.name}</h3>
            <p class="text-xs text-slate-500">NIP / ID Staff: <span class="font-mono font-semibold text-slate-700">${user.nip}</span></p>
          </div>
        </div>
        <div class="space-y-2.5 text-xs bg-slate-50 rounded-2xl p-4 border border-slate-100">
          <div class="flex justify-between"><span class="text-slate-500">Unit Kerja</span><span class="font-semibold text-slate-800">${user.unit}</span></div>
          <div class="flex justify-between"><span class="text-slate-500">Jabatan</span><span class="font-semibold text-slate-800">${user.jabatan}</span></div>
          <div class="flex justify-between"><span class="text-slate-500">Periode Aktif</span><span class="font-semibold text-slate-800">${user.semester}</span></div>
          <div class="flex justify-between"><span class="text-slate-500">Metode Login</span><span class="font-semibold text-indigo-700">${user.authMethod}</span></div>
          <div class="flex justify-between"><span class="text-slate-500">UPB ID Wallet</span><span class="font-mono font-semibold text-slate-700">${user.wallet}</span></div>
        </div>
        <div class="mt-5 flex justify-end gap-2">
          <button type="button" onclick="logout()" class="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition">Keluar Akun</button>
        </div>
      </div>
    `;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
    });
    document.body.appendChild(modal);
  }
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

// ============================================================
// INIT STAFF LAYOUT
// ============================================================
function initStaffLayout(activePage) {
  if (!checkStaffAuth()) return false;

  const sidebarContainer = document.getElementById('sidebar-container');
  if (sidebarContainer) {
    sidebarContainer.innerHTML = generateStaffSidebar(activePage);
  }

  const headerTabs = document.getElementById('header-tabs');
  if (headerTabs) {
    headerTabs.innerHTML = generateStaffHeaderTabs(activePage);
  }

  const profileBtn = document.getElementById('sidebar-profile-btn');
  if (profileBtn) {
    profileBtn.addEventListener('click', showStaffProfileModal);
  }

  initStaffGlobalSearch();
  initStaffProgressAnimations();
  return true;
}

function initStaffProgressAnimations() {
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const barNodes = new Set(document.querySelectorAll('[data-target]'));
  document.querySelectorAll('.rounded-full.overflow-hidden > div').forEach(el => {
    if (el.dataset.target || /width:\s*[\d.]+%/.test(el.getAttribute('style') || '')) {
      barNodes.add(el);
    }
  });
  Array.from(barNodes).forEach((bar, idx) => {
    const rawTarget = bar.dataset.target || (bar.style.width || '').replace('%', '').trim();
    const targetPct = Math.max(0, Math.min(100, parseFloat(rawTarget) || 0));
    if (prefersReduced) {
      bar.style.width = targetPct + '%';
      return;
    }
    bar.style.width = '0%';
    requestAnimationFrame(() => {
      setTimeout(() => { bar.style.width = targetPct + '%'; }, 120 + idx * 80);
    });
  });
}

// ============================================================
// STAFF PERSISTENT CLIENT STORE (localStorage + BroadcastChannel)
// ============================================================
const UPB_STAFF_STATE_KEY = 'upb_staff_state_v1';
const UPB_STAFF_SYNC = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('upb_lms_sync') : null;

function createDefaultStaffState() {
  return {
    payments: [
      { id: 'inv-01', nim: '312210542', name: 'Arni Yuniarni', kelas: 'TI.22.A4', title: 'UKT Semester 6 (Genap 2025/2026)', amount: 4500000, method: 'BRI Virtual Account', date: 'Hari ini, 09:15', status: 'verified' },
      { id: 'inv-02', nim: '312210543', name: 'Bagus Pratama', kelas: 'TI.22.A4', title: 'UKT Semester 6 (Genap 2025/2026)', amount: 4500000, method: 'BCA Virtual Account', date: 'Hari ini, 11:40', status: 'pending' },
      { id: 'inv-03', nim: '312210544', name: 'Citra Lestari', kelas: 'TI.22.A4', title: 'Biaya Praktikum & Lab AI', amount: 350000, method: 'QRIS Kampus UPB', date: 'Kemarin, 15:20', status: 'pending' },
      { id: 'inv-04', nim: '312210545', name: 'Dimas Wijaya', kelas: 'TI.22.A4', title: 'UKT Semester 6 (Cicilan 2)', amount: 2250000, method: 'Mandiri VA', date: '2 Hari Lalu', status: 'rejected' }
    ],
    services: [
      { id: 'srv-01', nim: '312210542', name: 'Arni Yuniarni', type: 'Legalisir Transkrip Nilai KHS', detail: '3 Lembar Cetak + Stempel Digital', date: 'Hari ini, 10:05', status: 'pending' },
      { id: 'srv-02', nim: '312210543', name: 'Bagus Pratama', type: 'Surat Keterangan Aktif Kuliah', detail: 'Keperluan Beasiswa Pemda', date: 'Kemarin, 14:30', status: 'pending' },
      { id: 'srv-03', nim: '312210544', name: 'Citra Lestari', type: 'Surat Pengantar Kerja Praktik', detail: 'Tujuan: PT Telkom Indonesia', date: '3 Hari Lalu', status: 'completed' }
    ],
    announcements: [
      { id: 'ann-01', title: 'Batas Akhir Pengisian & Persetujuan KRS Genap', audience: 'Mahasiswa & Dosen Wali', date: 'Hari ini', body: 'Mahasiswa wajib menyelesaikan pengisian KRS dan persetujuan PA sebelum 15 Maret 2026.' },
      { id: 'ann-02', title: 'Jadwal Verifikasi Pembayaran UKT Tahap II', audience: 'Seluruh Mahasiswa', date: 'Kemarin', body: 'Bukti transfer manual wajib diunggah agar dapat diverifikasi Biro Keuangan dalam 1x24 jam.' }
    ],
    directory: [
      { id: '312210542', name: 'Arni Yuniarni', role: 'Mahasiswa', unit: 'S1 Teknik Informatika • TI.22.A4', status: 'Aktif' },
      { id: '312210543', name: 'Bagus Pratama', role: 'Mahasiswa', unit: 'S1 Teknik Informatika • TI.22.A4', status: 'Aktif' },
      { id: '312210544', name: 'Citra Lestari', role: 'Mahasiswa', unit: 'S1 Teknik Informatika • TI.22.A4', status: 'Aktif' },
      { id: '0415088502', name: 'Dr. Hendra Saputra, M.Kom', role: 'Dosen', unit: 'Lektor Kepala • Dosen Wali', status: 'Aktif' },
      { id: '0420058801', name: 'Asep Sujana, M.Kom', role: 'Dosen', unit: 'Lektor • Pengampu Web', status: 'Aktif' },
      { id: '0408117903', name: 'Prof. Dr. Wahyudi Pratama, M.Cs.', role: 'Dosen', unit: 'Guru Besar AI', status: 'Aktif' }
    ]
  };
}

function syncStaffToStudentRealtime(staffState) {
  try {
    const raw = localStorage.getItem('upb_realtime_v1');
    if (!raw) return;
    const mhsState = JSON.parse(raw);
    if (Array.isArray(staffState.announcements) && staffState.announcements.length > 0) {
      mhsState.announcementsCleared = false;
      localStorage.setItem('upb_realtime_v1', JSON.stringify(mhsState));
      if (UPB_STAFF_SYNC) {
        UPB_STAFF_SYNC.postMessage({ type: 'state_updated', state: mhsState });
      }
    }
  } catch (_) {}
}

const UPBStaffStore = {
  _listeners: [],
  getState() {
    try {
      const raw = localStorage.getItem(UPB_STAFF_STATE_KEY);
      if (!raw) {
        const def = createDefaultStaffState();
        localStorage.setItem(UPB_STAFF_STATE_KEY, JSON.stringify(def));
        return def;
      }
      return JSON.parse(raw);
    } catch (_) {
      return createDefaultStaffState();
    }
  },
  updateState(updater) {
    const current = this.getState();
    const next = updater(current) || current;
    try {
      localStorage.setItem(UPB_STAFF_STATE_KEY, JSON.stringify(next));
    } catch (_) {}
    syncStaffToStudentRealtime(next);
    this._listeners.forEach(fn => {
      try { fn(next); } catch (_) {}
    });
    if (UPB_STAFF_SYNC) {
      UPB_STAFF_SYNC.postMessage({ type: 'staff_state_updated', state: next });
    }
    if (window.UPBSupabase && window.UPBSupabase.isConfigured()) {
      window.UPBSupabase.pushStaffState(next);
    }
    return next;
  },
  subscribe(fn) {
    if (typeof fn === 'function') this._listeners.push(fn);
  }
};

window.UPBStaffStore = UPBStaffStore;

if (UPB_STAFF_SYNC) {
  UPB_STAFF_SYNC.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'staff_state_updated') {
      const latest = UPBStaffStore.getState();
      UPBStaffStore._listeners.forEach(fn => {
        try { fn(latest); } catch (_) {}
      });
    }
  });
}

window.addEventListener('storage', (e) => {
  if (e.key === UPB_STAFF_STATE_KEY) {
    const latest = UPBStaffStore.getState();
    UPBStaffStore._listeners.forEach(fn => {
      try { fn(latest); } catch (_) {}
    });
  }
});
