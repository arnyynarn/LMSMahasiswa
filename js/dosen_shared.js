/* ============================================================
   Portal Akademik & Smart LMS - Universitas Pelita Bangsa
   Shared Core Architecture & UI Components (Role: Dosen & Staff)
   ============================================================ */

// ============================================================
// AUTH & SESSION STATE (DOSEN)
// ============================================================
function checkDosenAuth() {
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
  if (role !== 'dosen') {
    window.location.replace(role === 'staff' ? 'staff_dashboard.html' : 'dashboard.html');
    return false;
  }
  return true;
}

function getDosenData() {
  const nidn = localStorage.getItem('upb_user_nim') || '0415088502';
  const name = localStorage.getItem('upb_user_name') || 'Dr. Hendra Saputra, M.Kom';
  const suffix = nidn.replace(/\W/g, '').slice(-4).padStart(4, '0').toUpperCase();
  const cleanName = name.replace(/^(Dr\.|Prof\.|Ir\.)\s*/i, '').split(',')[0].trim();
  const initials = cleanName
    .split(' ')
    .filter(Boolean)
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'DS';

  return {
    name,
    shortName: cleanName.split(' ')[0] || 'Dosen',
    nidn,
    prodi: localStorage.getItem('upb_user_prodi') || 'S1 Teknik Informatika',
    jabatan: localStorage.getItem('upb_user_kelas') || 'Lektor Kepala • Dosen Wali',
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
  showGlobalToast('info', 'Keluar Akun', 'Sesi Dosen Anda telah berakhir. Mengalihkan...');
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
// SIDEBAR & MOBILE DRAWER NAVIGATION (DOSEN)
// ============================================================
function generateDosenSidebar(activePage) {
  const user = getDosenData();
  const navItems = [
    {
      id: 'dashboard',
      href: 'dosen_dashboard.html',
      icon: `<svg class="w-6 h-6 stroke-[1.8]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
      title: 'Dashboard Dosen'
    },
    {
      id: 'jadwal',
      href: 'dosen_jadwal.html',
      icon: `<svg class="w-6 h-6 stroke-[1.8]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect height="18" rx="2" ry="2" stroke-linecap="round" stroke-linejoin="round" width="18" x="3" y="4"></rect><line x1="16" x2="16" y1="2" y2="6"></line><line x1="8" x2="8" y1="2" y2="6"></line><line x1="3" x2="21" y1="10" y2="10"></line></svg>`,
      title: 'Jadwal & Presensi Kelas',
      badge: 'LIVE'
    },
    {
      id: 'tugas',
      href: 'dosen_tugas.html',
      icon: `<svg class="w-6 h-6 stroke-[1.8]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
      title: 'Tugas & Penilaian LMS',
      badge: 'KOREKSI'
    },
    {
      id: 'perwalian',
      href: 'dosen_perwalian.html',
      icon: `<svg class="w-6 h-6 stroke-[1.8]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
      title: 'Perwalian KRS & Input Nilai'
    }
  ];

  let navHTML = '';
  navItems.forEach(item => {
    const isActive = item.id === activePage;
    if (isActive) {
      navHTML += `<a aria-current="page" class="relative bg-white text-indigo-600 rounded-2xl p-2.5 shadow-md flex items-center justify-center transition-transform hover:scale-105" href="${item.href}" title="${item.title}">${item.icon}`;
      if (item.badge) {
        navHTML += `<span class="absolute -top-1.5 -right-1.5 text-[8px] bg-amber-300 text-slate-950 font-extrabold px-1.5 py-0.5 rounded-full border border-indigo-600">${item.badge}</span>`;
      }
      navHTML += `</a>`;
    } else {
      navHTML += `<a class="text-indigo-200 hover:text-white transition-colors p-2 rounded-xl hover:bg-white/10 relative" href="${item.href}" title="${item.title}">${item.icon}`;
      if (item.badge) {
        navHTML += `<span class="absolute -top-1 -right-1 text-[8px] bg-amber-300 text-slate-950 font-extrabold px-1 py-0.5 rounded-full border border-indigo-600">${item.badge}</span>`;
      }
      navHTML += `</a>`;
    }
  });

  return `
    <aside class="w-20 md:w-24 bg-[#0B1E7A] flex-col items-center py-7 justify-between relative shrink-0 z-20 hidden md:flex h-full" data-purpose="dock-navigation">
      <div class="flex flex-col items-center space-y-6 w-full">
        <a class="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg hover:scale-105 transition-all p-1.5" href="dosen_dashboard.html" title="Portal Dosen UPB">
          <img src="assets/img/logo-upb.png" alt="Logo Universitas Pelita Bangsa" class="w-full h-full object-contain" />
        </a>
        <span class="font-mono-w3 text-[10px] font-bold text-amber-300 tracking-wider">DOSEN</span>
        <nav class="flex flex-col items-center space-y-5 pt-1">
          ${navHTML}
        </nav>
      </div>
      <div class="flex flex-col items-center space-y-3">
        <button onclick="logout()" class="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center text-indigo-200 hover:text-white transition-all" title="Keluar / Logout" aria-label="Keluar dari akun">
          <svg class="w-5 h-5 stroke-[2]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" stroke-linecap="round" stroke-linejoin="round"></path></svg>
        </button>
        <button type="button" id="sidebar-profile-btn" class="w-10 h-10 rounded-full ring-2 ring-amber-300/60 bg-indigo-800 flex items-center justify-center text-white font-bold text-xs cursor-pointer hover:ring-amber-300 transition-all" title="${user.name} (NIDN: ${user.nidn})" aria-label="Info Profil Dosen">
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
            <div class="font-extrabold text-sm leading-tight tracking-tight">Portal Dosen UPB</div>
            <div class="font-mono-w3 text-[10px] text-amber-300">NIDN: ${user.nidn}</div>
          </div>
        </div>
        <button onclick="closeMobileSidebar()" class="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition active:scale-95" aria-label="Tutup Menu">
          <svg class="w-5 h-5 stroke-[2]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" stroke-linecap="round" stroke-linejoin="round"></path></svg>
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-4 space-y-2 custom-scroll">
        <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">Menu Dosen</p>
        ${navItems.map(item => {
          const isActive = item.id === activePage;
          return `
            <a href="${item.href}" class="flex items-center justify-between px-3.5 py-3 rounded-xl transition-all ${isActive ? 'bg-indigo-50 text-indigo-600 font-bold shadow-xs' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'}">
              <div class="flex items-center space-x-3">
                <span class="${isActive ? 'text-indigo-600' : 'text-slate-400'}">${item.icon.replace(/w-6 h-6/g, 'w-5 h-5')}</span>
                <span class="text-xs">${item.title}</span>
              </div>
              ${item.badge ? `<span class="text-[9px] bg-amber-100 text-amber-900 font-extrabold px-2 py-0.5 rounded-full border border-amber-300">${item.badge}</span>` : ''}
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
            <p class="text-[10px] text-slate-400 truncate">${user.nidn} • ${user.prodi}</p>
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
// HEADER TABS COMPONENT (DOSEN)
// ============================================================
function generateDosenHeaderTabs(activePage) {
  const pageTitles = {
    dashboard: 'Dashboard Dosen',
    jadwal: 'Jadwal & Presensi',
    tugas: 'Tugas & Penilaian',
    perwalian: 'Perwalian & Nilai'
  };

  const mobileNav = `
    <div class="md:hidden flex items-center space-x-2 shrink-0">
      <button type="button" onclick="openMobileSidebar()" aria-label="Buka Menu Navigasi" class="flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-600 text-white shadow-sm shrink-0 hover:bg-indigo-700 active:scale-95 transition" title="Buka Menu">
        <svg class="w-5 h-5 stroke-[2.2]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16" stroke-linecap="round" stroke-linejoin="round"></path></svg>
      </button>
      <span class="font-extrabold text-xs sm:text-sm text-slate-800 tracking-tight flex items-center gap-1.5 whitespace-nowrap">
        <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0"></span>
        <span>${pageTitles[activePage] || 'Portal Dosen'}</span>
      </span>
    </div>
  `;

  const tabs = [
    { id: 'dashboard', href: 'dosen_dashboard.html', icon: `<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M4 4h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zM4 10h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zM4 16h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4z"></path></svg>`, label: 'Dashboard' },
    { id: 'jadwal', href: 'dosen_jadwal.html', icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg>`, label: 'Jadwal & Presensi' },
    { id: 'tugas', href: 'dosen_tugas.html', icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg>`, label: 'Tugas & Penilaian' },
    { id: 'perwalian', href: 'dosen_perwalian.html', icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path></svg>`, label: 'Perwalian & Nilai' }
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
// GLOBAL SEARCH HANDLER (DOSEN)
// ============================================================
function initDosenGlobalSearch() {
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
        'jadwal': 'dosen_jadwal.html', 'presensi': 'dosen_jadwal.html', 'absen': 'dosen_jadwal.html',
        'tugas': 'dosen_tugas.html', 'koreksi': 'dosen_tugas.html', 'materi': 'dosen_tugas.html',
        'perwalian': 'dosen_perwalian.html', 'krs': 'dosen_perwalian.html', 'nilai': 'dosen_perwalian.html', 'khs': 'dosen_perwalian.html',
        'dashboard': 'dosen_dashboard.html', 'beranda': 'dosen_dashboard.html'
      };
      const currentPage = window.location.pathname.split('/').pop() || 'dosen_dashboard.html';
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
// PROFILE MODAL (DOSEN)
// ============================================================
function showDosenProfileModal() {
  const user = getDosenData();
  let modal = document.getElementById('dosen-profile-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'dosen-profile-modal';
    modal.className = 'fixed inset-0 z-[90] bg-slate-900/60 backdrop-blur-sm hidden items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative">
        <button type="button" onclick="document.getElementById('dosen-profile-modal').classList.add('hidden');document.getElementById('dosen-profile-modal').classList.remove('flex')" class="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold">✕</button>
        <div class="flex items-center space-x-4 mb-5">
          <div class="w-14 h-14 rounded-2xl bg-[#0B1E7A] text-amber-300 font-extrabold text-lg flex items-center justify-center shadow-md">${user.initials}</div>
          <div>
            <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">Dosen &amp; Staff</span>
            <h3 class="text-base font-bold text-slate-900 mt-1">${user.name}</h3>
            <p class="text-xs text-slate-500">NIDN / NIP: <span class="font-mono font-semibold text-slate-700">${user.nidn}</span></p>
          </div>
        </div>
        <div class="space-y-2.5 text-xs bg-slate-50 rounded-2xl p-4 border border-slate-100">
          <div class="flex justify-between"><span class="text-slate-500">Homebase Prodi</span><span class="font-semibold text-slate-800">${user.prodi}</span></div>
          <div class="flex justify-between"><span class="text-slate-500">Jabatan Fungsional</span><span class="font-semibold text-slate-800">${user.jabatan}</span></div>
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
// INIT DOSEN LAYOUT
// ============================================================
function initDosenLayout(activePage) {
  if (!checkDosenAuth()) return false;

  const sidebarContainer = document.getElementById('sidebar-container');
  if (sidebarContainer) {
    sidebarContainer.innerHTML = generateDosenSidebar(activePage);
  }

  const headerTabs = document.getElementById('header-tabs');
  if (headerTabs) {
    headerTabs.innerHTML = generateDosenHeaderTabs(activePage);
  }

  const profileBtn = document.getElementById('sidebar-profile-btn');
  if (profileBtn) {
    profileBtn.addEventListener('click', showDosenProfileModal);
  }

  initDosenGlobalSearch();
  initDosenProgressAnimations();
  return true;
}

function initDosenProgressAnimations() {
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
// DOSEN PERSISTENT CLIENT STORE (localStorage + BroadcastChannel)
// ============================================================
const UPB_DOSEN_STATE_KEY = 'upb_dosen_state_v1';
const UPB_DOSEN_SYNC = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('upb_lms_sync') : null;

function createDefaultDosenState() {
  return {
    classes: [
      {
        id: 'cls-web',
        code: 'TIF304',
        course: 'Pemrograman Berbasis Web Lanjut',
        kelas: 'TI.22.A4',
        day: 1,
        start: '08:00',
        end: '10:30',
        room: 'Gedung B, Ruang 204',
        sks: 3,
        sessionOpen: false,
        token: '482910',
        students: [
          { nim: '312210542', name: 'Arni Yuniarni', status: 'Hadir' },
          { nim: '312210543', name: 'Bagus Pratama', status: 'Hadir' },
          { nim: '312210544', name: 'Citra Lestari', status: 'Hadir' },
          { nim: '312210545', name: 'Dimas Wijaya', status: 'Izin' },
          { nim: '312210546', name: 'Eka Putri Ramadhani', status: 'Hadir' },
          { nim: '312210547', name: 'Fajar Nugroho', status: 'Alpa' }
        ]
      },
      {
        id: 'cls-ai',
        code: 'TIF308',
        course: 'Kecerdasan Buatan (AI)',
        kelas: 'TI.22.B2',
        day: 2,
        start: '13:00',
        end: '15:30',
        room: 'Lab AI Lt. 3',
        sks: 3,
        sessionOpen: false,
        token: '739104',
        students: [
          { nim: '312210601', name: 'Gita Savitri', status: 'Hadir' },
          { nim: '312210602', name: 'Hadi Kusuma', status: 'Hadir' },
          { nim: '312210603', name: 'Intan Permata', status: 'Sakit' },
          { nim: '312210604', name: 'Joko Susilo', status: 'Hadir' }
        ]
      },
      {
        id: 'cls-db',
        code: 'TIF302',
        course: 'Basis Data Lanjut',
        kelas: 'TI.22.A4',
        day: 3,
        start: '10:00',
        end: '12:30',
        room: 'Lab Komputer 2',
        sks: 3,
        sessionOpen: false,
        token: '195402',
        students: [
          { nim: '312210542', name: 'Arni Yuniarni', status: 'Hadir' },
          { nim: '312210543', name: 'Bagus Pratama', status: 'Hadir' },
          { nim: '312210544', name: 'Citra Lestari', status: 'Hadir' },
          { nim: '312210545', name: 'Dimas Wijaya', status: 'Hadir' }
        ]
      },
      {
        id: 'cls-bimb',
        code: 'TIF499',
        course: 'Bimbingan Skripsi & MBKM',
        kelas: 'Bimbingan PA',
        day: 4,
        start: '09:00',
        end: '11:30',
        room: 'Ruang Dosen Lt. 2',
        sks: 2,
        sessionOpen: false,
        token: '604218',
        students: [
          { nim: '312210542', name: 'Arni Yuniarni', status: 'Hadir' },
          { nim: '312210511', name: 'Rizky Maulana', status: 'Hadir' }
        ]
      },
      {
        id: 'cls-web-jumat',
        code: 'TIF304',
        course: 'Pemrograman Berbasis Web Lanjut',
        kelas: 'TI.22.C1',
        day: 5,
        start: '08:00',
        end: '10:30',
        room: 'Gedung B, Ruang 204',
        sks: 3,
        sessionOpen: false,
        token: '812590',
        students: [
          { nim: '312210701', name: 'Nadia Safira', status: 'Hadir' },
          { nim: '312210702', name: 'Oki Setiawan', status: 'Hadir' },
          { nim: '312210703', name: 'Putra Mahendra', status: 'Izin' }
        ]
      }
    ],
    assignments: [
      {
        id: 'asg-1',
        title: 'Implementasi REST API JWT Auth Laravel 11',
        course: 'Pemrograman Berbasis Web Lanjut',
        kelas: 'TI.22.A4',
        deadline: 'Besok, 23:59 WIB',
        type: 'Praktikum',
        submissions: [
          { nim: '312210542', name: 'Arni Yuniarni', file: 'jwt-auth-arni.zip', submittedAt: 'Hari ini, 10:15', score: null, feedback: '', status: 'pending' },
          { nim: '312210543', name: 'Bagus Pratama', file: 'laravel-jwt-bagus.zip', submittedAt: 'Hari ini, 09:40', score: 88, feedback: 'Struktur controller dan middleware rapi.', status: 'graded' },
          { nim: '312210544', name: 'Citra Lestari', file: 'api-citra.zip', submittedAt: 'Kemarin, 21:10', score: null, feedback: '', status: 'pending' }
        ]
      },
      {
        id: 'asg-2',
        title: 'Analisis Algoritma A* Pathfinding',
        course: 'Kecerdasan Buatan (AI)',
        kelas: 'TI.22.B2',
        deadline: '3 Hari Lagi',
        type: 'Tugas Individu',
        submissions: [
          { nim: '312210601', name: 'Gita Savitri', file: 'astar-gita.pdf', submittedAt: 'Hari ini, 11:05', score: null, feedback: '', status: 'pending' },
          { nim: '312210602', name: 'Hadi Kusuma', file: 'pathfinding-hadi.pdf', submittedAt: 'Kemarin, 18:20', score: 92, feedback: 'Heuristik dan analisis kompleksitas sangat tepat.', status: 'graded' }
        ]
      },
      {
        id: 'asg-3',
        title: 'Optimasi Query & Indexing PostgreSQL',
        course: 'Basis Data Lanjut',
        kelas: 'TI.22.A4',
        deadline: '5 Hari Lagi',
        type: 'Studi Kasus',
        submissions: [
          { nim: '312210542', name: 'Arni Yuniarni', file: 'optimasi-db-arni.sql', submittedAt: 'Kemarin, 16:00', score: 95, feedback: 'Benchmark EXPLAIN ANALYZE lengkap.', status: 'graded' }
        ]
      }
    ],
    advisees: [
      { nim: '312210542', name: 'Arni Yuniarni', kelas: 'TI.22.A4', semester: 6, ipk: '3.85', sks: 21, krsStatus: 'pending', note: 'Mengambil 7 mata kuliah + Kerja Praktik' },
      { nim: '312210543', name: 'Bagus Pratama', kelas: 'TI.22.A4', semester: 6, ipk: '3.62', sks: 20, krsStatus: 'approved', note: 'KRS reguler semester 6' },
      { nim: '312210544', name: 'Citra Lestari', kelas: 'TI.22.A4', semester: 6, ipk: '3.74', sks: 22, krsStatus: 'pending', note: 'Pengajuan tambah 1 matkul pilihan' },
      { nim: '312210545', name: 'Dimas Wijaya', kelas: 'TI.22.A4', semester: 6, ipk: '3.28', sks: 18, krsStatus: 'revision', note: 'Perlu ganti jadwal bentrok Rabu' }
    ],
    gradebook: {
      'cls-web': [
        { nim: '312210542', name: 'Arni Yuniarni', code: 'TIF3021', course: 'Pemrograman Berbasis Web Lanjut', tugas: 92, uts: 88, uas: 90 },
        { nim: '312210543', name: 'Bagus Pratama', code: 'TIF3021', course: 'Pemrograman Berbasis Web Lanjut', tugas: 85, uts: 82, uas: 84 },
        { nim: '312210544', name: 'Citra Lestari', code: 'TIF3021', course: 'Pemrograman Berbasis Web Lanjut', tugas: 88, uts: 86, uas: 89 },
        { nim: '312210545', name: 'Dimas Wijaya', code: 'TIF3021', course: 'Pemrograman Berbasis Web Lanjut', tugas: 78, uts: 74, uas: 76 }
      ],
      'cls-ai': [
        { nim: '312210601', name: 'Gita Savitri', code: 'TIF3040', course: 'Kecerdasan Buatan (AI)', tugas: 90, uts: 85, uas: 88 },
        { nim: '312210602', name: 'Hadi Kusuma', code: 'TIF3040', course: 'Kecerdasan Buatan (AI)', tugas: 92, uts: 90, uas: 91 },
        { nim: '312210603', name: 'Intan Permata', code: 'TIF3040', course: 'Kecerdasan Buatan (AI)', tugas: 80, uts: 78, uas: 82 }
      ],
      'cls-db': [
        { nim: '312210542', name: 'Arni Yuniarni', code: 'TIF3086', course: 'Data Mining & Machine Learning', tugas: 95, uts: 90, uas: 92 },
        { nim: '312210543', name: 'Bagus Pratama', code: 'TIF3086', course: 'Data Mining & Machine Learning', tugas: 84, uts: 80, uas: 85 }
      ]
    }
  };
}

function syncDosenToStudentRealtime(dosenState) {
  try {
    const raw = localStorage.getItem('upb_realtime_v1');
    if (!raw) return;
    const mhsState = JSON.parse(raw);

    // 1. Sync PA KRS status untuk mahasiswa utama (312210542)
    const arniPa = (dosenState.advisees || []).find(a => a.nim === '312210542');
    if (arniPa) {
      mhsState.paStatus = arniPa.krsStatus === 'approved' ? 'confirmed'
        : arniPa.krsStatus === 'revision' ? 'rescheduled'
        : 'pending';
    }

    // 2. Sync tugas baru & nilai tugas dari dosen ke daftar tasks mahasiswa
    if (Array.isArray(mhsState.tasks) && Array.isArray(dosenState.assignments)) {
      dosenState.assignments.forEach(asg => {
        const sub = (asg.submissions || []).find(s => s.nim === '312210542');
        let targetTask = mhsState.tasks.find(t =>
          t.title.toLowerCase().includes(asg.title.toLowerCase().slice(0, 12)) ||
          asg.title.toLowerCase().includes(t.title.toLowerCase().slice(0, 12))
        );

        if (!targetTask) {
          targetTask = {
            id: asg.id,
            title: asg.title,
            course: asg.course,
            kelas: asg.kelas,
            type: asg.type || 'Tugas',
            lecturer: 'Dr. Hendra Saputra',
            initials: 'HS',
            deadlineTs: Date.now() + 72 * 3600 * 1000,
            status: sub ? sub.status : 'pending'
          };
          mhsState.tasks.unshift(targetTask);
        }

        if (sub) {
          if (sub.status === 'graded') {
            targetTask.status = 'graded';
            targetTask.score = sub.score;
            targetTask.feedback = sub.feedback || '';
          } else {
            targetTask.status = 'submitted';
          }
        }
      });
    }

    // 3. Sync jumlah kehadiran mahasiswa dari daftar hadir dosen
    if (Array.isArray(dosenState.classes)) {
      let hadirBonus = 0;
      dosenState.classes.forEach(c => {
        const m = (c.students || []).find(s => s.nim === '312210542');
        if (m && m.status === 'Hadir') hadirBonus += 1;
      });
      mhsState.presensiHadir = Math.min(mhsState.presensiTotal || 56, 51 + hadirBonus);
    }

    localStorage.setItem('upb_realtime_v1', JSON.stringify(mhsState));
    if (UPB_DOSEN_SYNC) {
      UPB_DOSEN_SYNC.postMessage({ type: 'state_updated', state: mhsState });
    }
  } catch (_) {}
}

function mergePendingStudentSubmissions(dosenState) {
  let changed = false;
  try {
    const qRaw = localStorage.getItem('upb_pending_submissions_v1');
    if (qRaw) {
      const queue = JSON.parse(qRaw);
      if (Array.isArray(queue) && queue.length > 0) {
        queue.forEach(item => {
          const target = (item.title || '').toLowerCase();
          let asg = dosenState.assignments.find(a =>
            target.includes(a.title.toLowerCase().slice(0, 12)) ||
            a.title.toLowerCase().includes(target.slice(0, 12))
          );
          if (!asg) {
            asg = {
              id: 'asg-mhs-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
              title: item.title,
              course: item.course || 'Mata Kuliah',
              kelas: item.kelas || 'TI.22.A4',
              deadline: 'Terkumpul',
              type: 'Tugas Mahasiswa',
              submissions: []
            };
            dosenState.assignments.unshift(asg);
          }
          asg.submissions = asg.submissions || [];
          const existing = asg.submissions.find(s => s.nim === item.nim);
          if (existing) {
            if (existing.status !== 'graded') {
              existing.file = item.file || existing.file;
              if (item.fileData) {
                existing.fileData = item.fileData;
                existing.fileType = item.fileType;
                existing.fileSize = item.fileSize;
              }
              if (item.repoUrl) existing.repoUrl = item.repoUrl;
              if (item.studentNote) existing.studentNote = item.studentNote;
              existing.submittedAt = item.submittedAt || 'Baru saja';
              existing.status = 'pending';
            }
          } else {
            asg.submissions.unshift({
              nim: item.nim,
              name: item.name,
              file: item.file || 'berkas-tugas.pdf',
              fileData: item.fileData || null,
              fileType: item.fileType || null,
              fileSize: item.fileSize || null,
              repoUrl: item.repoUrl || '',
              studentNote: item.studentNote || '',
              submittedAt: item.submittedAt || 'Baru saja',
              score: null,
              feedback: '',
              status: 'pending'
            });
          }
        });
        localStorage.removeItem('upb_pending_submissions_v1');
        changed = true;
      }
    }

    // Juga cek apabila mahasiswa sudah mengirim tugas sebelumnya di upb_realtime_v1
    const mhsRaw = localStorage.getItem('upb_realtime_v1');
    if (mhsRaw) {
      const mhsState = JSON.parse(mhsRaw);
      const mhsNim = localStorage.getItem('upb_user_nim') || '312210542';
      const mhsName = (localStorage.getItem('upb_user_role') === 'mahasiswa' && localStorage.getItem('upb_user_name')) || 'Arni Yuniarni';
      (mhsState.tasks || []).forEach(t => {
        if (t.status === 'submitted') {
          let asg = dosenState.assignments.find(a =>
            t.title.toLowerCase().includes(a.title.toLowerCase().slice(0, 12)) ||
            a.title.toLowerCase().includes(t.title.toLowerCase().slice(0, 12))
          );
          if (asg) {
            asg.submissions = asg.submissions || [];
            const ex = asg.submissions.find(s => s.nim === mhsNim);
            if (!ex) {
              asg.submissions.unshift({
                nim: mhsNim,
                name: mhsName,
                file: 'tugas-terkirim.pdf',
                submittedAt: 'Baru saja',
                score: null,
                feedback: '',
                status: 'pending'
              });
              changed = true;
            }
          }
        }
      });
    }
  } catch (_) {}
  return changed;
}

const UPBDosenStore = {
  _listeners: [],
  getState() {
    try {
      const raw = localStorage.getItem(UPB_DOSEN_STATE_KEY);
      const state = raw ? JSON.parse(raw) : createDefaultDosenState();
      if (mergePendingStudentSubmissions(state) || !raw) {
        localStorage.setItem(UPB_DOSEN_STATE_KEY, JSON.stringify(state));
      }
      return state;
    } catch (_) {
      return createDefaultDosenState();
    }
  },
  updateState(updater) {
    const current = this.getState();
    const next = updater(current) || current;
    try {
      localStorage.setItem(UPB_DOSEN_STATE_KEY, JSON.stringify(next));
    } catch (_) {}
    syncDosenToStudentRealtime(next);
    this._listeners.forEach(fn => {
      try { fn(next); } catch (_) {}
    });
    if (UPB_DOSEN_SYNC) {
      UPB_DOSEN_SYNC.postMessage({ type: 'dosen_state_updated', state: next });
    }
    if (window.UPBSupabase && window.UPBSupabase.isConfigured()) {
      window.UPBSupabase.pushDosenState(next);
    }
    return next;
  },
  subscribe(fn) {
    if (typeof fn === 'function') this._listeners.push(fn);
  }
};

window.UPBDosenStore = UPBDosenStore;

if (UPB_DOSEN_SYNC) {
  UPB_DOSEN_SYNC.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'dosen_state_updated') {
      const latest = UPBDosenStore.getState();
      UPBDosenStore._listeners.forEach(fn => {
        try { fn(latest); } catch (_) {}
      });
    }
  });
}

window.addEventListener('storage', (e) => {
  if (e.key === UPB_DOSEN_STATE_KEY || e.key === 'upb_pending_submissions_v1' || e.key === 'upb_realtime_v1') {
    const latest = UPBDosenStore.getState();
    UPBDosenStore._listeners.forEach(fn => {
      try { fn(latest); } catch (_) {}
    });
  }
});
