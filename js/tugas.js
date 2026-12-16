/* ============================================================
   Portal Akademik & Smart LMS - Universitas Pelita Bangsa
   Tugas & E-Learning LMS Page Logic & Upload Modal
   ============================================================ */

let activeTaskCategory = 'all';
let activeTaskSearch = '';

function applyTaskFilters() {
  const cards = document.querySelectorAll('.task-card');
  cards.forEach(card => {
    const matchesCategory = activeTaskCategory === 'all' || card.getAttribute('data-category') === activeTaskCategory;
    const matchesSearch = !activeTaskSearch || card.innerText.toLowerCase().includes(activeTaskSearch);
    card.style.display = (matchesCategory && matchesSearch) ? 'flex' : 'none';
  });
}

function syncTugasGradesFromDosen() {
  if (!window.UPBRealtime) return;
  const dosenState = window.UPBRealtime.getDosenState();
  if (!dosenState || !Array.isArray(dosenState.assignments)) return;

  const user = typeof getUserData === 'function' ? getUserData() : { nim: '312210542' };
  const nim = user.nim || '312210542';
  const taskTabBar = document.getElementById('taskTabList')?.parentElement;

  dosenState.assignments.forEach(asg => {
    const sub = (asg.submissions || []).find(s => s.nim === nim) || (asg.submissions || []).find(s => s.nim === '312210542');
    const cards = Array.from(document.querySelectorAll('.task-card'));
    const key = asg.title.toLowerCase().slice(0, 16);
    let card = cards.find(c => c.innerText.toLowerCase().includes(key));

    // Jika dosen baru saja membuat tugas baru, render kartu tugas baru di daftar mahasiswa
    if (!card && taskTabBar) {
      card = document.createElement('article');
      card.className = 'task-card bg-white rounded-3xl p-6 shadow-soft border border-indigo-200 flex flex-col gap-4 relative overflow-hidden transition hover:shadow-lg';
      card.setAttribute('data-category', sub ? (sub.status === 'graded' ? 'completed' : 'review') : 'urgent');
      card.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center space-x-2">
            <span class="text-indigo-600 bg-indigo-50 text-[11px] font-semibold px-2.5 py-1 rounded-full">${asg.kelas}</span>
            <span class="text-slate-500 bg-slate-100 text-[11px] font-semibold px-2.5 py-1 rounded-full">${asg.type || 'Tugas'}</span>
            <span class="text-amber-700 bg-amber-50 text-[11px] font-semibold px-2.5 py-1 rounded-full">Baru dari Dosen</span>
          </div>
          <span class="text-xs font-semibold text-rose-600">Deadline: ${asg.deadline}</span>
        </div>
        <div>
          <h3 class="text-base font-bold text-slate-900">${asg.title}</h3>
          <p class="text-xs text-slate-500 mt-0.5">${asg.course}</p>
        </div>
        <div class="flex items-center justify-between pt-2 border-t border-slate-100">
          <span class="text-[11px] text-slate-400">Tersinkron otomatis dari Portal Dosen</span>
          <button type="button" onclick="openUploadModal('${asg.title.replace(/'/g, "\\'")}', '${asg.course.replace(/'/g, "\\'")}')" class="px-4 py-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition">
            Unggah Berkas
          </button>
        </div>
      `;
      taskTabBar.insertAdjacentElement('afterend', card);
    }

    if (card && sub) {
      let badge = card.querySelector('.dosen-grade-badge');
      if (!badge) {
        badge = document.createElement('div');
        card.appendChild(badge);
      }
      if (sub.status === 'graded') {
        card.setAttribute('data-category', 'completed');
        badge.className = 'dosen-grade-badge mt-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center justify-between gap-2';
        badge.innerHTML = `<span>Nilai Dosen: <strong>${sub.score}/100</strong></span>${sub.feedback ? `<span class="font-normal text-emerald-700 truncate max-w-[200px]" title="${sub.feedback}">"${sub.feedback}"</span>` : ''}`;
      } else {
        card.setAttribute('data-category', 'review');
        badge.className = 'dosen-grade-badge mt-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold flex items-center justify-between gap-2';
        badge.innerHTML = `<span>Terkirim: <strong>${sub.file}</strong></span><span class="font-normal text-amber-700">Menunggu Penilaian Dosen</span>`;
      }
    }
  });
  applyTaskFilters();
}

document.addEventListener('DOMContentLoaded', () => {
  if (!initPageShell('tugas')) return;

  syncTugasGradesFromDosen();
  if (window.UPBRealtime) {
    window.UPBRealtime.subscribe(() => {
      syncTugasGradesFromDosen();
      showGlobalToast('info', 'Pembaruan LMS', 'Status atau nilai tugas baru dari dosen telah diperbarui.');
    });
  }

  // Live Task Search
  const searchInput = document.getElementById('global-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      activeTaskSearch = e.target.value.toLowerCase().trim();
      applyTaskFilters();
    });
  }
});

function openUploadModal(taskTitle, courseTitle) {
  const modalTaskTitle = document.getElementById('modalTaskTitle');
  const modalCourseTitle = document.getElementById('modalCourseTitle');
  const modal = document.getElementById('uploadModal');
  
  if (modalTaskTitle) modalTaskTitle.textContent = taskTitle || 'Unggah Berkas Tugas';
  if (modalCourseTitle) modalCourseTitle.textContent = courseTitle || 'Mata Kuliah';
  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }
}

function closeUploadModal() {
  const modal = document.getElementById('uploadModal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
  const form = document.getElementById('submissionForm');
  if (form) form.reset();
  const feedback = document.getElementById('fileFeedback');
  if (feedback) {
    feedback.classList.add('hidden');
    feedback.classList.remove('flex');
  }
}

function handleFileSelect(input) {
  if (input.files && input.files[0]) {
    const fileNameEl = document.getElementById('selectedFileName');
    if (fileNameEl) fileNameEl.textContent = input.files[0].name;
    const feedback = document.getElementById('fileFeedback');
    if (feedback) {
      feedback.classList.remove('hidden');
      feedback.classList.add('flex');
    }
  }
}

async function handleFormSubmit(e) {
  e.preventDefault();
  const btn = document.getElementById('submitBtn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Mengirim...';
  }

  const submittedTitle = (document.getElementById('modalTaskTitle') || {}).textContent || '';
  const submittedCourse = (document.getElementById('modalCourseTitle') || {}).textContent || '';
  const fileInput = document.getElementById('fileInput');
  const fileObj = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
  const repoUrl = (document.querySelector('#submissionForm input[type="url"]')?.value || '').trim();
  const studentNote = (document.querySelector('#submissionForm textarea')?.value || '').trim();
  const selectedFile = (fileObj && fileObj.name) || (repoUrl ? 'Tautan Repository' : 'Catatan Mahasiswa');

  const finalizeSubmit = (fileMeta, oversized) => {
    const payloadMeta = {
      ...(fileMeta || {}),
      repoUrl,
      studentNote
    };
    if (window.UPBRealtime) window.UPBRealtime.markTaskSubmitted(submittedTitle, selectedFile, submittedCourse, payloadMeta);
    syncTugasGradesFromDosen();
    closeUploadModal();
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Kirim Berkas Tugas';
    }
    if (oversized) {
      showGlobalToast('warning', 'Terkirim (Tanpa Pratinjau)', 'File > 2 MB terlalu besar untuk pratinjau lokal, nama berkas tetap dikirim ke dosen.');
    } else {
      showGlobalToast('success', 'Penugasan Terkirim!', 'Berkas & dokumen Anda berhasil dikirim ke Portal Dosen.');
    }
  };

  // Jika Supabase aktif, unggah file asli ke Supabase Storage
  if (fileObj && window.UPBSupabase && window.UPBSupabase.isConfigured()) {
    const user = typeof getUserData === 'function' ? getUserData() : { nim: '312210542' };
    const publicUrl = await window.UPBSupabase.uploadTaskFile(fileObj, user.nim);
    if (publicUrl) {
      finalizeSubmit({
        fileUrl: publicUrl,
        fileType: fileObj.type || 'application/octet-stream',
        fileSize: fileObj.size
      }, false);
      return;
    }
  }

  if (fileObj && fileObj.size <= 2 * 1024 * 1024) {
    const reader = new FileReader();
    reader.onload = () => {
      finalizeSubmit({
        fileData: reader.result,
        fileType: fileObj.type || 'application/octet-stream',
        fileSize: fileObj.size
      }, false);
    };
    reader.onerror = () => finalizeSubmit(null, false);
    reader.readAsDataURL(fileObj);
  } else {
    setTimeout(() => finalizeSubmit(null, Boolean(fileObj && fileObj.size > 2 * 1024 * 1024)), 400);
  }
}

function filterTasks(category, btnElement) {
  activeTaskCategory = category || 'all';
  const tabContainer = document.getElementById('taskTabList');
  if (tabContainer) {
    tabContainer.querySelectorAll('button').forEach(btn => {
      btn.classList.remove('bg-indigo-600', 'text-white', 'shadow-sm');
      btn.classList.add('text-slate-500', 'hover:bg-slate-100');
      const badge = btn.querySelector('span');
      if (badge) {
        badge.className = 'inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600';
      }
    });
  }
  if (btnElement) {
    btnElement.classList.remove('text-slate-500', 'hover:bg-slate-100');
    btnElement.classList.add('bg-indigo-600', 'text-white', 'shadow-sm');
    const activeBadge = btnElement.querySelector('span');
    if (activeBadge) {
      activeBadge.className = 'inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 rounded-full text-[10px] font-semibold bg-white/25 text-white';
    }
  }
  applyTaskFilters();
}
