/**
 * login.js — Logika UI & autentikasi halaman login UPB
 * Mempertahankan penyimpanan sesi localStorage dan alur redirect proyek asli.
 */

/* Redirect langsung jika sesi sudah aktif */
if (localStorage.getItem('upb_logged_in') === 'true') {
  window.location.replace('dashboard.html');
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const nimInput = document.getElementById('student_id');
  const sandiInput = document.getElementById('password');
  const labelNim = document.getElementById('labelNim');
  const tabMhs = document.getElementById('tabMhs');
  const tabDosen = document.getElementById('tabDosen');
  const toggleBtn = document.getElementById('toggleSandi');
  const btnMasuk = document.getElementById('login-btn');
  const teksMasuk = document.getElementById('login-btn-text');
  const errNim = document.getElementById('errNim');
  const errSandi = document.getElementById('errSandi');
  const alertBox = document.getElementById('alert');

  let peranAktif = 'mahasiswa';

  /* ── Pindah tab peran (Mahasiswa / Dosen & staff) ───────── */
  function pilihPeran(peran) {
    peranAktif = peran;
    const isDosen = peran === 'dosen';

    tabMhs.setAttribute('aria-selected', String(!isDosen));
    tabDosen.setAttribute('aria-selected', String(isDosen));

    tabMhs.className = 'h-11 rounded-lg text-sm font-semibold transition-colors duration-150 ' +
      (isDosen ? 'text-slate-600 hover:text-slate-900' : 'bg-white shadow-sm text-navy');
    tabDosen.className = 'h-11 rounded-lg text-sm font-semibold transition-colors duration-150 ' +
      (isDosen ? 'bg-white shadow-sm text-navy' : 'text-slate-600 hover:text-slate-900');

    labelNim.textContent = isDosen ? 'NIP / NIDN' : 'NIM';
    nimInput.placeholder = isDosen ? 'Masukkan NIP atau NIDN' : 'Contoh: 312210542';
    setError(nimInput, errNim, '');
  }

  if (tabMhs) tabMhs.addEventListener('click', () => pilihPeran('mahasiswa'));
  if (tabDosen) tabDosen.addEventListener('click', () => pilihPeran('dosen'));

  /* ── Tampilkan / sembunyikan kata sandi ─────────────────── */
  if (toggleBtn && sandiInput) {
    toggleBtn.addEventListener('click', () => {
      const sedangSembunyi = sandiInput.type === 'password';
      sandiInput.type = sedangSembunyi ? 'text' : 'password';
      const ikonOn  = document.getElementById('ikonMataOn');
      const ikonOff = document.getElementById('ikonMataOff');
      if (ikonOn && ikonOff) {
        ikonOn.classList.toggle('hidden', sedangSembunyi);
        ikonOff.classList.toggle('hidden', !sedangSembunyi);
      }
      toggleBtn.setAttribute('aria-label', sedangSembunyi ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi');
    });
  }

  /* ── Helper error per kolom ─────────────────────────────── */
  function setError(input, el, pesan) {
    if (!el || !input) return;
    el.textContent = pesan || '';
    el.classList.toggle('hidden', !pesan);
    input.classList.toggle('border-red-600', Boolean(pesan));
    input.setAttribute('aria-invalid', pesan ? 'true' : 'false');
  }

  /* ── Helper alert umum ──────────────────────────────────── */
  function tampilAlert(pesan) {
    if (!alertBox) return;
    if (pesan) {
      alertBox.textContent = pesan;
      alertBox.classList.remove('hidden');
    } else {
      alertBox.textContent = '';
      alertBox.classList.add('hidden');
    }
  }

  /* ── Status loading tombol utama ────────────────────────── */
  function setLoading(aktif) {
    if (!btnMasuk || !teksMasuk) return;
    btnMasuk.disabled = aktif;
    teksMasuk.textContent = aktif ? 'Memproses...' : 'Masuk';

    const spinnerAda = btnMasuk.querySelector('.spinner');
    if (aktif && !spinnerAda) {
      const spinner = document.createElement('span');
      spinner.className = 'spinner';
      spinner.setAttribute('aria-hidden', 'true');
      btnMasuk.prepend(spinner);
    } else if (!aktif && spinnerAda) {
      spinnerAda.remove();
    }
  }

  /* Bersihkan error saat pengguna mengetik ulang */
  if (nimInput) {
    nimInput.addEventListener('input', () => setError(nimInput, errNim, ''));
  }
  if (sandiInput) {
    sandiInput.addEventListener('input', () => setError(sandiInput, errSandi, ''));
  }

  /* ── Tautan Lupa kata sandi & Aktivasi akun ─────────────── */
  const linkLupa = document.querySelector('a[href="#lupa-password"]');
  if (linkLupa) {
    linkLupa.addEventListener('click', (e) => {
      e.preventDefault();
      tampilAlert('Untuk reset kata sandi, silakan hubungi BAAK UPB (WhatsApp: +62 812-9900-8812) dengan menyertakan NIM.');
    });
  }

  const linkAktivasi = document.querySelector('a[href="#aktivasi"]');
  if (linkAktivasi) {
    linkAktivasi.addEventListener('click', (e) => {
      e.preventDefault();
      tampilAlert('Aktivasi akun mahasiswa baru dilakukan melalui loket BAAK atau email resmi kampus (@mhs.pelitabangsa.ac.id).');
    });
  }

  /* ── Submit form login (alur asli proyek) ──────────────── */
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (btnMasuk && btnMasuk.disabled) return; // Cegah kirim ganda

      tampilAlert('');

      const idPengguna = nimInput ? nimInput.value.trim() : '';
      const kataSandi = sandiInput ? sandiInput.value : '';

      const pesanId = !idPengguna ? 'Kolom ini belum diisi' : '';
      const pesanSandi = !kataSandi ? 'Kata sandi belum diisi' : '';

      setError(nimInput, errNim, pesanId);
      setError(sandiInput, errSandi, pesanSandi);

      if (pesanId) {
        nimInput.focus();
        return;
      }
      if (pesanSandi) {
        sandiInput.focus();
        return;
      }

      setLoading(true);

      // Simpan data sesi sesuai implementasi proyek LMS saat ini
      localStorage.setItem('upb_logged_in', 'true');
      localStorage.setItem('upb_user_role', peranAktif);
      localStorage.setItem('upb_user_name', peranAktif === 'dosen' ? 'Dosen UPB' : 'Arni Yuniarni');
      localStorage.setItem('upb_user_nim', idPengguna);
      localStorage.setItem('upb_user_prodi', 'S1 Teknik Informatika');
      localStorage.setItem('upb_user_kelas', 'TI.22.A4');
      localStorage.setItem('upb_user_semester', '6');

      window.location.href = 'dashboard.html';
    });
  }
});
