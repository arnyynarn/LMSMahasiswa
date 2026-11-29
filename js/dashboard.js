/* ============================================================
   Portal Akademik & Smart LMS - Universitas Pelita Bangsa
   Dashboard Page Logic & Real-Time Client Sync
   ============================================================ */

(function () {
  let weekOffset = 0;
  let selectedDate = new Date();
  selectedDate.setHours(0, 0, 0, 0);

  const NAMA_BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const NAMA_HARI_PENDEK = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'];

  function toMinutes(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  function formatCountdown(deadlineTs) {
    const diffMs = deadlineTs - Date.now();
    if (diffMs <= 0) return { label: 'Terlambat!', urgent: true };

    const totalMin = Math.floor(diffMs / 60000);
    const days = Math.floor(totalMin / (60 * 24));
    const hours = Math.floor((totalMin % (60 * 24)) / 60);
    const mins = totalMin % 60;

    if (days >= 1) return { label: `Deadline: ${days} hari ${hours} jam lagi`, urgent: days <= 1 };
    if (hours >= 1) return { label: `Deadline: ${hours} jam ${mins} mnt lagi`, urgent: true };
    return { label: `Deadline: ${mins} menit lagi!`, urgent: true };
  }

  /* ── 1. Render Kuliah Terdekat (Real-Time) ─────────────── */
  function renderNearestClass(state) {
    const now = new Date();
    const todayDay = now.getDay();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const todayList = (state.scheduleByDay && state.scheduleByDay[todayDay]) || [];
    let selected = null;
    let statusLabel = 'Kuliah Terdekat';
    let isLive = false;

    for (const item of todayList) {
      const startM = toMinutes(item.start);
      const endM = toMinutes(item.end);
      if (nowMinutes >= startM && nowMinutes <= endM) {
        selected = item;
        statusLabel = 'Sedang Berlangsung';
        isLive = true;
        break;
      }
      if (nowMinutes < startM) {
        selected = item;
        const waitMin = startM - nowMinutes;
        const h = Math.floor(waitMin / 60);
        const m = waitMin % 60;
        statusLabel = h > 0 ? `Mulai ${h}j ${m}m lagi` : `Mulai ${m} menit lagi`;
        break;
      }
    }

    let dayLabel = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
    if (!selected) {
      // Cari kuliah pertama di hari berikutnya
      for (let offset = 1; offset <= 7; offset++) {
        const nextDay = (todayDay + offset) % 7;
        const nextList = (state.scheduleByDay && state.scheduleByDay[nextDay]) || [];
        if (nextList.length > 0) {
          selected = nextList[0];
          statusLabel = offset === 1 ? 'Kuliah Besok' : `Kuliah ${NAMA_HARI_PENDEK[nextDay]}`;
          const nextDate = new Date(now);
          nextDate.setDate(now.getDate() + offset);
          dayLabel = nextDate.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
          break;
        }
      }
    }

    const badgeEl = document.getElementById('nearest-badge');
    const dotEl = document.getElementById('nearest-dot');
    const titleEl = document.getElementById('nearest-title');
    const metaEl = document.getElementById('nearest-meta');
    const dateEl = document.getElementById('today-date');
    const timeEl = document.getElementById('nearest-time');

    if (selected) {
      if (badgeEl) badgeEl.textContent = statusLabel;
      if (dotEl) dotEl.className = isLive ? 'w-2 h-2 rounded-full bg-rose-500 animate-ping' : 'w-2 h-2 rounded-full bg-emerald-500 animate-pulse';
      if (titleEl) titleEl.textContent = selected.title;
      if (metaEl) metaEl.textContent = `${selected.room} • Dosen: ${selected.lecturer}`;
      if (dateEl) dateEl.textContent = dayLabel;
      if (timeEl) timeEl.textContent = `${selected.start} - ${selected.end} WIB`;
    }
  }

  /* ── 2. Render Pengumuman & Pesan Dosen ────────────────── */
  function renderAnnouncements(state) {
    const msgCard = document.getElementById('advisor-msg-card');
    const clearBtn = document.getElementById('btn-clear-announcements');
    if (msgCard) {
      msgCard.classList.toggle('hidden', Boolean(state.announcementsCleared));
    }
    if (clearBtn) {
      clearBtn.textContent = state.announcementsCleared ? 'Pulihkan' : 'Bersihkan';
    }
  }

  /* ── 3. Render Tugas Berjalan (Real-Time Countdown) ────── */
  function renderActiveTask(state) {
    const container = document.getElementById('active-task-container');
    if (!container) return;

    const pendingTasks = (state.tasks || [])
      .filter(t => t.status === 'pending')
      .sort((a, b) => a.deadlineTs - b.deadlineTs);

    if (pendingTasks.length === 0) {
      container.innerHTML = `
        <div class="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200 text-center">
          <p class="text-sm font-bold text-emerald-800">Semua tugas selesai! 🎉</p>
          <p class="text-xs text-emerald-600 mt-1">Tidak ada tugas yang menunggu pengumpulan saat ini.</p>
        </div>`;
      return;
    }

    const task = pendingTasks[0];
    const cd = formatCountdown(task.deadlineTs);
    container.innerHTML = `
      <div class="flex space-x-2 text-[11px] font-semibold mb-3">
        <span class="text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">${task.kelas}</span>
        <span class="text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">${task.type}</span>
      </div>
      <div class="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100">
        <div class="flex items-center justify-between">
          <h4 class="text-sm font-extrabold text-slate-800 leading-snug">${task.title}</h4>
          <span class="${cd.urgent ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-700'} text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 ml-2">${cd.urgent ? 'Mendesak' : 'Aktif'}</span>
        </div>
        <div class="flex items-center justify-between mt-3">
          <span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">${cd.label}</span>
          <div class="flex items-center space-x-1.5">
            <span class="text-[11px] font-semibold text-slate-600">${task.lecturer}</span>
            <div class="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center">${task.initials}</div>
          </div>
        </div>
      </div>`;
  }

  /* ── 4. Render Kalender Mingguan & Jadwal Hari Terpilih ── */
  function renderCalendar(state) {
    const monthEl = document.getElementById('calendar-month');
    const daysEl = document.getElementById('calendar-days');
    const listEl = document.getElementById('calendar-schedule-list');
    if (!monthEl || !daysEl || !listEl) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Cari hari Senin pada minggu target (weekOffset)
    const dayOfWeek = today.getDay(); // 0=Min, 1=Sen, ...
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday + weekOffset * 7);

    monthEl.textContent = `${NAMA_BULAN[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;

    let daysHTML = '';
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const isSelected = d.getTime() === selectedDate.getTime();
      const isToday = d.getTime() === today.getTime();
      const dayName = NAMA_HARI_PENDEK[d.getDay()];

      daysHTML += `
        <button type="button" data-date-ts="${d.getTime()}"
          class="flex flex-col items-center py-1 rounded-xl hover:bg-slate-50 transition cursor-pointer">
          <span class="text-[9px] font-bold ${isSelected ? 'text-indigo-600' : 'text-slate-400'}">${dayName}</span>
          <span class="text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center mt-1 ${
            isSelected
              ? 'text-white bg-indigo-600 shadow-sm'
              : isToday
              ? 'text-indigo-600 bg-indigo-50'
              : 'text-slate-600'
          }">${d.getDate()}</span>
        </button>`;
    }
    daysEl.innerHTML = daysHTML;

    // Pasang klik tanggal
    daysEl.querySelectorAll('button[data-date-ts]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedDate = new Date(Number(btn.dataset.dateTs));
        renderCalendar(UPBRealtime.getState());
      });
    });

    // Render jadwal untuk hari terpilih
    const daySchedule = (state.scheduleByDay && state.scheduleByDay[selectedDate.getDay()]) || [];
    if (daySchedule.length === 0) {
      listEl.innerHTML = `<p class="text-xs text-slate-400 py-3 text-center">Tidak ada jadwal kuliah pada hari ini.</p>`;
      return;
    }

    listEl.innerHTML = daySchedule.slice(0, 2).map(item => `
      <div>
        <span class="text-[10px] font-bold text-slate-400 tracking-wider">${item.start} - ${item.end} WIB</span>
        <div class="flex items-center justify-between mt-1">
          <div class="flex items-center space-x-2">
            <span class="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs">
              <span class="material-symbols-outlined text-[15px]">${item.icon || 'school'}</span>
            </span>
            <div>
              <p class="text-xs font-bold text-slate-800">${item.title}</p>
              <p class="text-[10px] text-slate-400">${item.room}</p>
            </div>
          </div>
        </div>
      </div>`).join('');
  }

  /* ── 5. Render Presensi & Status Bimbingan PA ───────────── */
  function renderStatsAndPA(state) {
    const pctEl = document.getElementById('presensi-percent');
    const sesEl = document.getElementById('presensi-sessions');
    const circleEl = document.getElementById('presensi-circle');

    const hadir = state.presensiHadir || 54;
    const total = state.presensiTotal || 56;
    const pct = ((hadir / total) * 100).toFixed(1);
    const offset = Math.round(163 * (1 - hadir / total));

    if (pctEl) pctEl.textContent = `${pct}%`;
    if (sesEl) sesEl.textContent = `${hadir} / ${total} Sesi`;
    if (circleEl) circleEl.setAttribute('stroke-dashoffset', String(offset));

    const confirmBtn = document.getElementById('pa-confirm-btn');
    const reschedBtn = document.getElementById('pa-reschedule-btn');
    if (confirmBtn) {
      if (state.paStatus === 'confirmed') {
        confirmBtn.textContent = '✓ Terkonfirmasi';
        confirmBtn.classList.remove('bg-indigo-600', 'hover:bg-indigo-700');
        confirmBtn.classList.add('bg-emerald-600');
        confirmBtn.disabled = true;
      } else {
        confirmBtn.textContent = 'Konfirmasi Hadir';
        confirmBtn.classList.add('bg-indigo-600', 'hover:bg-indigo-700');
        confirmBtn.classList.remove('bg-emerald-600');
        confirmBtn.disabled = false;
      }
    }
    if (reschedBtn && state.paStatus === 'rescheduled') {
      reschedBtn.textContent = 'Dijadwalkan Ulang';
    }
  }

  function renderAll(state) {
    renderNearestClass(state);
    renderAnnouncements(state);
    renderActiveTask(state);
    renderCalendar(state);
    renderStatsAndPA(state);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!initPageShell('dashboard')) return;

    // Render awal dari store
    renderAll(UPBRealtime.getState());

    // Animate progress bars smoothly
    setTimeout(() => {
      document.querySelectorAll('[data-target]').forEach(bar => {
        bar.style.width = bar.dataset.target + '%';
      });
    }, 300);

    // Tombol Bersihkan / Pulihkan Pengumuman
    const clearBtn = document.getElementById('btn-clear-announcements');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        const s = UPBRealtime.getState();
        if (s.announcementsCleared) {
          UPBRealtime.restoreAnnouncements();
          showGlobalToast('info', 'Notifikasi', 'Pengumuman dipulihkan kembali.');
        } else {
          UPBRealtime.clearAnnouncements();
          showGlobalToast('success', 'Notifikasi', 'Semua pengumuman telah dibersihkan.');
        }
      });
    }

    // Navigasi minggu kalender
    const prevBtn = document.getElementById('cal-prev');
    const nextBtn = document.getElementById('cal-next');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        weekOffset--;
        selectedDate = new Date(selectedDate.getTime() - 7 * 24 * 3600 * 1000);
        renderCalendar(UPBRealtime.getState());
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        weekOffset++;
        selectedDate = new Date(selectedDate.getTime() + 7 * 24 * 3600 * 1000);
        renderCalendar(UPBRealtime.getState());
      });
    }

    // Tombol Bimbingan PA
    const confirmBtn = document.getElementById('pa-confirm-btn');
    const reschedBtn = document.getElementById('pa-reschedule-btn');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => {
        UPBRealtime.setPAStatus('confirmed');
        showGlobalToast('success', 'Konfirmasi', 'Kehadiran bimbingan PA telah dikonfirmasi.');
      });
    }
    if (reschedBtn) {
      reschedBtn.addEventListener('click', () => {
        UPBRealtime.setPAStatus('rescheduled');
        showGlobalToast('info', 'Jadwal Ulang', 'Permintaan jadwal ulang telah dikirim.');
      });
    }

    // Dengarkan perubahan real-time dari tab/halaman lain
    UPBRealtime.subscribe(renderAll);

    // Tick setiap 30 detik untuk hitung mundur deadline & kuliah terdekat secara real-time
    setInterval(() => {
      const s = UPBRealtime.getState();
      renderNearestClass(s);
      renderActiveTask(s);
    }, 30000);
  });
})();
