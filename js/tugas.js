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

document.addEventListener('DOMContentLoaded', () => {
  if (!initPageShell('tugas')) return;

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

function handleFormSubmit(e) {
  e.preventDefault();
  const btn = document.getElementById('submitBtn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Mengirim...';
  }

  setTimeout(() => {
    const submittedTitle = (document.getElementById('modalTaskTitle') || {}).textContent || '';
    if (window.UPBRealtime) window.UPBRealtime.markTaskSubmitted(submittedTitle);
    closeUploadModal();
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Kirim Berkas Tugas';
    }
    showGlobalToast('success', 'Penugasan Terkirim!', 'Berkas Anda berhasil tersimpan di SIAKAD UPB.');
  }, 900);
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
