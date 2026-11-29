/**
 * common.js — Fungsi bersama lintas halaman
 * Berisi: auth, toast, profil dropdown, drawer mobile, sidebar desktop, bottom nav
 */

/* ════════════════════════════════════════════════════════════
   AUTH & SESI
════════════════════════════════════════════════════════════ */

/** Ambil data user dari localStorage */
function getUserData() {
  const nama = localStorage.getItem('upb_user_name') || 'Mahasiswa';
  return {
    nama,
    nim:      localStorage.getItem('upb_user_nim')      || '-',
    prodi:    localStorage.getItem('upb_user_prodi')    || '',
    kelas:    localStorage.getItem('upb_user_kelas')    || '',
    semester: localStorage.getItem('upb_user_semester') || '',
    // Inisial: 2 huruf pertama dari setiap kata, maks 2 kata
    inisial: nama.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase(),
  };
}

/** Periksa autentikasi — redirect ke login jika belum masuk */
function periksaAuth() {
  if (localStorage.getItem('upb_logged_in') !== 'true') {
    window.location.replace('index.html');
    return false;
  }
  return true;
}

/** Keluar dan hapus sesi */
function keluarAkun() {
  localStorage.removeItem('upb_logged_in');
  localStorage.removeItem('upb_user_name');
  localStorage.removeItem('upb_user_nim');
  localStorage.removeItem('upb_user_prodi');
  localStorage.removeItem('upb_user_kelas');
  localStorage.removeItem('upb_user_semester');
  window.location.replace('index.html');
}

/* ════════════════════════════════════════════════════════════
   TOAST NOTIFIKASI
════════════════════════════════════════════════════════════ */

/**
 * Tampilkan toast ringan di pojok bawah.
 * @param {'sukses'|'info'|'peringatan'|'error'} tipe
 * @param {string} pesan
 */
function tampilToast(tipe, pesan) {
  const wadah = document.getElementById('toast-global');
  if (!wadah) return;

  // Warna per tipe
  const peta = {
    sukses:    'bg-success-500 text-white',
    info:      'bg-primary-600 text-white',
    peringatan:'bg-warning-500 text-white',
    error:     'bg-danger-500 text-white',
  };
  const kelas = peta[tipe] || peta.info;

  wadah.innerHTML = `
    <div class="flex items-center gap-3 ${kelas} px-4 py-3 rounded-2xl shadow-card text-sm font-medium">
      <span class="flex-1">${pesan}</span>
      <button onclick="document.getElementById('toast-global').classList.add('hidden')"
              class="opacity-70 hover:opacity-100 transition-opacity"
              aria-label="Tutup notifikasi">✕</button>
    </div>`;
  wadah.classList.remove('hidden');

  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => wadah.classList.add('hidden'), 4000);
}

/* ════════════════════════════════════════════════════════════
   DEFINISI MENU NAVIGASI
════════════════════════════════════════════════════════════ */

/** Daftar item navigasi utama */
const MENU_NAV = [
  {
    id: 'dashboard', label: 'Beranda', href: 'dashboard.html',
    ikon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
             <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" stroke-linecap="round" stroke-linejoin="round"/>
           </svg>`,
  },
  {
    id: 'jadwal', label: 'Kuliah', href: 'jadwal_kuliah.html',
    ikon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
             <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" stroke-linecap="round" stroke-linejoin="round"/>
           </svg>`,
  },
  {
    id: 'tugas', label: 'Tugas', href: 'tugas.html',
    ikon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
             <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" stroke-linecap="round" stroke-linejoin="round"/>
           </svg>`,
  },
  {
    id: 'nilai', label: 'Nilai', href: 'krs.html',
    ikon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
             <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" stroke-linecap="round" stroke-linejoin="round"/>
           </svg>`,
  },
  {
    id: 'profil', label: 'Profil', href: '#',
    ikon: `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
             <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke-linecap="round" stroke-linejoin="round"/>
           </svg>`,
  },
];

/* ════════════════════════════════════════════════════════════
   SIDEBAR DESKTOP
════════════════════════════════════════════════════════════ */

function renderSidebarDesktop(halamanAktif) {
  const nav = document.getElementById('sidebar-nav');
  if (!nav) return;

  nav.innerHTML = MENU_NAV.map(item => {
    const aktif = item.id === halamanAktif;
    return `
      <a href="${item.href}"
         class="w-10 h-10 rounded-2xl flex items-center justify-center transition-colors duration-150
                ${aktif
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-primary-200 hover:bg-white/15 hover:text-white'}"
         aria-label="${item.label}"
         ${aktif ? 'aria-current="page"' : ''}
         title="${item.label}">
        ${item.ikon}
      </a>`;
  }).join('');
}

/* ════════════════════════════════════════════════════════════
   BOTTOM NAVIGATION MOBILE
════════════════════════════════════════════════════════════ */

function renderBottomNav(halamanAktif) {
  const nav = document.getElementById('bottom-nav');
  if (!nav) return;

  // Hanya 5 item di bottom nav
  const itemNav = MENU_NAV.slice(0, 5);

  nav.innerHTML = `
    <div class="flex items-center justify-around h-16">
      ${itemNav.map(item => {
        const aktif = item.id === halamanAktif;
        return `
          <a href="${item.href}"
             class="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-colors duration-150
                    ${aktif ? 'text-primary-600' : 'text-neutral-400 hover:text-neutral-600'}"
             ${aktif ? 'aria-current="page"' : ''}
             aria-label="${item.label}">
            ${item.ikon}
            <span class="text-[10px] font-semibold">${item.label}</span>
          </a>`;
      }).join('')}
    </div>`;
}

/* ════════════════════════════════════════════════════════════
   DRAWER MOBILE
════════════════════════════════════════════════════════════ */

function renderDrawerNav(halamanAktif) {
  const nav = document.getElementById('drawer-nav');
  if (!nav) return;

  nav.innerHTML = MENU_NAV.map(item => {
    const aktif = item.id === halamanAktif;
    return `
      <a href="${item.href}"
         class="flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition-colors duration-150
                ${aktif
                  ? 'bg-primary-50 text-primary-600 font-semibold'
                  : 'text-neutral-600 hover:bg-neutral-50 font-medium'}"
         ${aktif ? 'aria-current="page"' : ''}
         onclick="tutupDrawer()">
        <span class="${aktif ? 'text-primary-600' : 'text-neutral-400'}">${item.ikon}</span>
        ${item.label}
      </a>`;
  }).join('');

  // Profil di footer drawer
  const user = getUserData();
  const drawerProfil = document.getElementById('drawer-profil');
  if (drawerProfil) {
    drawerProfil.innerHTML = `
      <div class="w-9 h-9 rounded-xl bg-primary-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
        ${user.inisial}
      </div>
      <div class="flex-1 min-w-0">
        <p class="text-sm font-semibold text-neutral-900 truncate">${user.nama}</p>
        <p class="text-xs text-neutral-500 truncate">${user.nim}</p>
      </div>`;
  }
}

function bukaDrawer() {
  const backdrop = document.getElementById('drawer-backdrop');
  const drawer   = document.getElementById('mobile-drawer');
  const btnHam   = document.getElementById('btn-hamburger');
  if (!drawer) return;
  backdrop.classList.remove('hidden');
  requestAnimationFrame(() => backdrop.classList.replace('opacity-0', 'opacity-100'));
  drawer.classList.remove('-translate-x-full');
  drawer.classList.add('translate-x-0');
  document.body.style.overflow = 'hidden';
  if (btnHam) btnHam.setAttribute('aria-expanded', 'true');
}

function tutupDrawer() {
  const backdrop = document.getElementById('drawer-backdrop');
  const drawer   = document.getElementById('mobile-drawer');
  const btnHam   = document.getElementById('btn-hamburger');
  if (!drawer) return;
  backdrop.classList.replace('opacity-100', 'opacity-0');
  setTimeout(() => backdrop.classList.add('hidden'), 200);
  drawer.classList.remove('translate-x-0');
  drawer.classList.add('-translate-x-full');
  document.body.style.overflow = '';
  if (btnHam) btnHam.setAttribute('aria-expanded', 'false');
}

/* ════════════════════════════════════════════════════════════
   PROFIL DROPDOWN (header)
════════════════════════════════════════════════════════════ */

function initProfilDropdown() {
  const btn      = document.getElementById('btn-profil');
  const dropdown = document.getElementById('dropdown-profil');
  if (!btn || !dropdown) return;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const terbuka = dropdown.classList.toggle('hidden');
    btn.setAttribute('aria-expanded', String(!terbuka));
  });

  // Tutup jika klik di luar
  document.addEventListener('click', () => {
    dropdown.classList.add('hidden');
    btn.setAttribute('aria-expanded', 'false');
  });

  // Tutup dengan Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      dropdown.classList.add('hidden');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ════════════════════════════════════════════════════════════
   INIT SHELL HALAMAN
   Dipanggil di tiap halaman:  initShell('dashboard');
════════════════════════════════════════════════════════════ */

/**
 * Inisialisasi shell halaman (auth, navbar, profil).
 * @param {string} halamanAktif — id menu yang aktif
 * @returns {boolean} false jika auth gagal
 */
function initShell(halamanAktif) {
  if (!periksaAuth()) return false;

  const user = getUserData();

  // Isi elemen profil header
  const avatarEl    = document.getElementById('avatar-inisial');
  const namaPendek  = document.getElementById('nama-pendek');
  const dropNama    = document.getElementById('dropdown-nama');
  const dropNim     = document.getElementById('dropdown-nim');
  if (avatarEl)   avatarEl.textContent   = user.inisial;
  if (namaPendek) namaPendek.textContent = user.nama.split(' ')[0];
  if (dropNama)   dropNama.textContent   = user.nama;
  if (dropNim)    dropNim.textContent    = `${user.nim} — ${user.prodi}`;

  // Isi judul halaman di header mobile
  const judulEl = document.getElementById('judul-halaman');
  const peta = { dashboard: 'Beranda', jadwal: 'Jadwal', tugas: 'Tugas', nilai: 'Nilai', profil: 'Profil', tagihan: 'Tagihan', krs: 'Nilai & KRS' };
  if (judulEl) judulEl.textContent = peta[halamanAktif] || 'UPB';

  // Render navigasi
  renderSidebarDesktop(halamanAktif);
  renderBottomNav(halamanAktif);
  renderDrawerNav(halamanAktif);

  // Drawer event
  const btnHam     = document.getElementById('btn-hamburger');
  const btnTutup   = document.getElementById('btn-tutup-drawer');
  const backdrop   = document.getElementById('drawer-backdrop');
  if (btnHam)   btnHam.addEventListener('click', bukaDrawer);
  if (btnTutup) btnTutup.addEventListener('click', tutupDrawer);
  if (backdrop) backdrop.addEventListener('click', tutupDrawer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') tutupDrawer(); });

  // Profil dropdown
  initProfilDropdown();

  return true;
}
