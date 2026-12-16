/* ============================================================
   Portal Akademik & Smart LMS - Universitas Pelita Bangsa
   Jadwal Perkuliahan Page Logic, Week Navigator & QR Presensi
   ============================================================ */

let currentWeekNum = 8;
const weekDates = [
  '06 - 11 Jan 2025',
  '13 - 18 Jan 2025',
  '20 - 25 Jan 2025',
  '27 Jan - 01 Feb 2025',
  '03 - 08 Feb 2025',
  '10 - 15 Feb 2025',
  '17 - 22 Feb 2025',
  '24 Feb - 01 Mar 2025',
  '03 - 08 Mar 2025',
  '10 - 15 Mar 2025',
  '17 - 22 Mar 2025',
  '24 - 29 Mar 2025',
  '31 Mar - 05 Apr 2025',
  '07 - 12 Apr 2025',
  '14 - 19 Apr 2025',
  '21 - 26 Apr 2025'
];

function openPresensiModal() {
  const modal = document.getElementById('presensi-modal');
  const modalCard = document.getElementById('modal-card');
  const feedback = document.getElementById('scan-feedback');
  if (!modal) return;

  // Inject token input & live status sesi dosen bila belum ada
  const submitBtn = document.getElementById('submit-presensi-action');
  if (submitBtn && !document.getElementById('presensi-token-wrap')) {
    const wrap = document.createElement('div');
    wrap.id = 'presensi-token-wrap';
    wrap.className = 'w-full mt-4';
    wrap.innerHTML = `
      <div id="presensi-live-session-info" class="mb-2 text-[11px] font-semibold text-center rounded-xl px-3 py-1.5"></div>
      <input id="presensi-token-input" type="text" maxlength="6" inputmode="numeric" placeholder="Masukkan 6 digit token dari dosen (opsional)" class="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono text-center tracking-widest focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"/>
    `;
    submitBtn.parentElement.insertBefore(wrap, submitBtn);
  }

  const infoEl = document.getElementById('presensi-live-session-info');
  if (infoEl && window.UPBRealtime) {
    const dosenState = window.UPBRealtime.getDosenState();
    const openCls = dosenState?.classes?.find(c => c.sessionOpen);
    if (openCls) {
      infoEl.className = 'mb-2 text-[11px] font-semibold text-center rounded-xl px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200';
      infoEl.textContent = `Sesi Terbuka: ${openCls.course} (${openCls.kelas})`;
    } else {
      infoEl.className = 'mb-2 text-[11px] font-semibold text-center rounded-xl px-3 py-1.5 bg-slate-100 text-slate-600';
      infoEl.textContent = 'Belum ada sesi token dosen aktif (simulasi mandiri tersedia)';
    }
  }

  modal.classList.remove('opacity-0', 'pointer-events-none');
  if (modalCard) {
    modalCard.classList.remove('scale-95');
    modalCard.classList.add('scale-100');
  }
  if (feedback) feedback.classList.add('hidden');
}

function closePresensiModal() {
  const modal = document.getElementById('presensi-modal');
  const modalCard = document.getElementById('modal-card');
  if (!modal) return;
  modal.classList.add('opacity-0', 'pointer-events-none');
  if (modalCard) {
    modalCard.classList.remove('scale-100');
    modalCard.classList.add('scale-95');
  }
}

// Make accessible globally to inline onclick handlers
window.openPresensiModal = openPresensiModal;
window.closePresensiModal = closePresensiModal;

document.addEventListener('DOMContentLoaded', () => {
  if (!initPageShell('jadwal')) return;

  // Day Tab Filter Interaction
  const dayTabs = document.querySelectorAll('.day-tab-btn');
  const dayGroups = document.querySelectorAll('.day-group');

  dayTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      dayTabs.forEach(t => {
        t.classList.remove('bg-indigo-600', 'text-white', 'shadow-sm');
        t.classList.add('text-slate-600');
      });
      tab.classList.remove('text-slate-600');
      tab.classList.add('bg-indigo-600', 'text-white', 'shadow-sm');

      const selectedDay = tab.getAttribute('data-day');

      dayGroups.forEach(group => {
        const groupDay = group.getAttribute('data-day-group');
        if (selectedDay === 'all' || selectedDay === groupDay) {
          group.style.display = 'flex';
        } else {
          group.style.display = 'none';
        }
      });
    });
  });

  // Presensi QR Modal Button Listeners
  const modal = document.getElementById('presensi-modal');
  const openBannerBtn = document.getElementById('open-presensi-banner-btn');
  const closeBtn = document.getElementById('close-presensi-btn');
  const submitPresensi = document.getElementById('submit-presensi-action');
  const feedback = document.getElementById('scan-feedback');

  if (openBannerBtn) openBannerBtn.addEventListener('click', openPresensiModal);
  if (closeBtn) closeBtn.addEventListener('click', closePresensiModal);

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closePresensiModal();
    });
  }

  if (submitPresensi) {
    submitPresensi.addEventListener('click', () => {
      submitPresensi.innerHTML = '<span class="material-symbols-outlined text-[18px] animate-spin">refresh</span> Memvalidasi Token GPS...';
      submitPresensi.disabled = true;

      setTimeout(() => {
        const tokenInput = document.getElementById('presensi-token-input');
        const tokenVal = tokenInput ? tokenInput.value.trim() : '';
        const res = window.UPBRealtime
          ? window.UPBRealtime.submitStudentPresensi(tokenVal)
          : { ok: true, message: 'Kehadiran Anda pada mata kuliah ini tercatat di SIAKAD UPB!' };

        if (!res.ok) {
          submitPresensi.disabled = false;
          submitPresensi.innerHTML = '<span class="material-symbols-outlined text-[18px]">verified</span> Simulasikan Pindai Kode QR';
          showGlobalToast('error', 'Token Tidak Sesuai', res.message);
          return;
        }

        submitPresensi.innerHTML = '<span class="material-symbols-outlined text-[18px]">verified</span> Presensi Terverifikasi!';
        submitPresensi.classList.remove('bg-indigo-600');
        submitPresensi.classList.add('bg-emerald-600');
        if (feedback) {
          feedback.textContent = `✓ ${res.message}`;
          feedback.classList.remove('hidden');
        }
        showGlobalToast('success', 'Presensi Berhasil', res.message);

        setTimeout(() => {
          closePresensiModal();
          if (tokenInput) tokenInput.value = '';
          submitPresensi.disabled = false;
          submitPresensi.classList.add('bg-indigo-600');
          submitPresensi.classList.remove('bg-emerald-600');
          submitPresensi.innerHTML = '<span class="material-symbols-outlined text-[18px]">verified</span> Simulasikan Pindai Kode QR';
        }, 1600);
      }, 600);
    });
  }

  // Week Navigator Interaction
  const prevWeekBtn = document.getElementById('week-prev-btn');
  const nextWeekBtn = document.getElementById('week-next-btn');
  const weekLabel = document.getElementById('current-week-label');
  const weekRange = document.getElementById('current-week-range');

  function updateWeekDisplay() {
    if (weekLabel) weekLabel.textContent = `Minggu ke-${currentWeekNum}`;
    if (weekRange) weekRange.textContent = `(${weekDates[currentWeekNum - 1] || 'Semester Genap'})`;
    showGlobalToast('info', 'Jadwal Kuliah', `Menampilkan perkuliahan Minggu ke-${currentWeekNum}`);
  }

  if (prevWeekBtn) {
    prevWeekBtn.addEventListener('click', () => {
      if (currentWeekNum > 1) {
        currentWeekNum--;
        updateWeekDisplay();
      } else {
        showGlobalToast('warning', 'Batas Awal', 'Ini adalah minggu awal perkuliahan.');
      }
    });
  }

  if (nextWeekBtn) {
    nextWeekBtn.addEventListener('click', () => {
      if (currentWeekNum < 16) {
        currentWeekNum++;
        updateWeekDisplay();
      } else {
        showGlobalToast('warning', 'Batas Akhir', 'Ini adalah minggu terakhir perkuliahan semester ini.');
      }
    });
  }

  // Live In-Page Schedule Search (menghormati filter hari yang sedang aktif)
  const searchInput = document.getElementById('global-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      const activeTab = document.querySelector('.day-tab-btn.bg-indigo-600');
      const selectedDay = activeTab ? activeTab.getAttribute('data-day') : 'all';
      const groups = document.querySelectorAll('.day-group');

      groups.forEach(group => {
        const groupDay = group.getAttribute('data-day-group');
        const matchesDay = selectedDay === 'all' || selectedDay === groupDay;
        if (!matchesDay) {
          group.style.display = 'none';
          return;
        }

        let hasVisibleArticle = false;
        const groupArticles = group.querySelectorAll('article');
        groupArticles.forEach(art => {
          const text = art.innerText.toLowerCase();
          if (!q || text.includes(q)) {
            art.style.display = 'flex';
            hasVisibleArticle = true;
          } else {
            art.style.display = 'none';
          }
        });
        group.style.display = hasVisibleArticle ? 'flex' : 'none';
      });
    });
  }
});
