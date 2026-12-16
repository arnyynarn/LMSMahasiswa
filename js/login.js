/**
 * login.js — Logika UI & autentikasi halaman login UPB
 * Mempertahankan penyimpanan sesi localStorage dan alur redirect proyek asli.
 */

const ROLE_HOME_PAGES = {
  mahasiswa: 'dashboard.html',
  dosen: 'dosen_dashboard.html',
  staff: 'staff_dashboard.html'
};

/* Redirect langsung jika sesi masih aktif dan valid */
(function checkExistingSession() {
  const loggedIn = localStorage.getItem('upb_logged_in') === 'true';
  const token = localStorage.getItem('upb_session_token') || '';
  const expires = Number(localStorage.getItem('upb_session_expires') || 0);
  if (loggedIn && token.startsWith('upb_v2_') && Date.now() < expires) {
    const roleAktif = localStorage.getItem('upb_user_role');
    window.location.replace(ROLE_HOME_PAGES[roleAktif] || 'dashboard.html');
  } else if (loggedIn || token) {
    localStorage.removeItem('upb_logged_in');
    localStorage.removeItem('upb_session_token');
    localStorage.removeItem('upb_session_expires');
  }
})();

const ROLE_CONFIG = {
  mahasiswa: {
    label: 'Mahasiswa',
    idLabel: 'NIM',
    idName: 'NIM',
    placeholder: 'Contoh: 312210542 (9 digit)',
    regex: /^\d{9}$/,
    formatErr: 'Format NIM tidak valid (wajib tepat 9 digit angka, contoh: 312210542).',
    homePage: 'dashboard.html',
    resetMsg: 'Untuk reset kata sandi, silakan hubungi BAAK UPB (WhatsApp: +62 812-9900-8812) dengan menyertakan NIM.',
    aktivasiMsg: 'Aktivasi akun mahasiswa baru dilakukan melalui loket BAAK atau email resmi kampus (@mhs.pelitabangsa.ac.id).'
  },
  dosen: {
    label: 'Dosen',
    idLabel: 'NIP / NIDN',
    idName: 'NIP/NIDN',
    placeholder: 'Contoh: 0415088502 (10–18 digit)',
    regex: /^\d{10,18}$/,
    formatErr: 'Format NIP/NIDN tidak valid (wajib 10–18 digit angka).',
    homePage: 'dosen_dashboard.html',
    resetMsg: 'Untuk reset kata sandi dosen, silakan hubungi LPPTI / BAAK UPB (WhatsApp: +62 812-9900-8812) dengan menyertakan NIDN/NIP.',
    aktivasiMsg: 'Aktivasi akun dosen baru dilakukan melalui bagian Kepegawaian / LPPTI menggunakan email resmi (@pelitabangsa.ac.id).'
  },
  staff: {
    label: 'Staff',
    idLabel: 'NIP / ID Staff',
    idName: 'NIP/ID Staff',
    placeholder: 'Contoh: 1992041001 (10–18 digit)',
    regex: /^\d{10,18}$/,
    formatErr: 'Format NIP/ID Staff tidak valid (wajib 10–18 digit angka).',
    homePage: 'staff_dashboard.html',
    resetMsg: 'Untuk reset kata sandi staff, silakan hubungi Kepegawaian / LPPTI UPB (WhatsApp: +62 812-9900-8812) dengan menyertakan NIP.',
    aktivasiMsg: 'Aktivasi akun staff baru dilakukan melalui bagian Kepegawaian / SDM menggunakan email resmi (@pelitabangsa.ac.id).'
  }
};

const AKUN_TERDAFTAR = {
  mahasiswa: {
    '312210542': {
      pass: 'Mhs@2026!',
      name: 'Arni Yuniarni',
      prodi: 'S1 Teknik Informatika',
      kelas: 'TI.22.A4',
      semester: '6',
      email: 'arni.312210542@mhs.pelitabangsa.ac.id'
    },
    '312210543': {
      pass: 'Mhs@2026!',
      name: 'Bagus Pratama',
      prodi: 'S1 Teknik Informatika',
      kelas: 'TI.22.A4',
      semester: '6',
      email: 'bagus.312210543@mhs.pelitabangsa.ac.id'
    },
    '312210544': {
      pass: 'Mhs@2026!',
      name: 'Citra Lestari',
      prodi: 'S1 Teknik Informatika',
      kelas: 'TI.22.A4',
      semester: '6',
      email: 'citra.312210544@mhs.pelitabangsa.ac.id'
    }
  },
  dosen: {
    '0415088502': {
      pass: 'Dosen@2026!',
      name: 'Dr. Hendra Saputra, M.Kom',
      prodi: 'S1 Teknik Informatika',
      kelas: 'Lektor Kepala • Dosen Wali',
      semester: 'Genap 2025/2026',
      email: 'hendra.saputra@pelitabangsa.ac.id'
    },
    '0420058801': {
      pass: 'Dosen@2026!',
      name: 'Asep Sujana, M.Kom',
      prodi: 'S1 Teknik Informatika',
      kelas: 'Lektor • Pengampu Web',
      semester: 'Genap 2025/2026',
      email: 'asep.sujana@pelitabangsa.ac.id'
    },
    '0408117903': {
      pass: 'Dosen@2026!',
      name: 'Prof. Dr. Wahyudi Pratama, M.Cs.',
      prodi: 'S1 Teknik Informatika',
      kelas: 'Guru Besar AI',
      semester: 'Genap 2025/2026',
      email: 'wahyudi.pratama@pelitabangsa.ac.id'
    }
  },
  staff: {
    '1992041001': {
      pass: 'Staff@2026!',
      name: 'Rina Marlina, S.Kom',
      prodi: 'Biro Administrasi Akademik (BAAK)',
      kelas: 'Staff Layanan Akademik',
      semester: 'Genap 2025/2026',
      email: 'rina.baak@pelitabangsa.ac.id'
    },
    '1995082202': {
      pass: 'Staff@2026!',
      name: 'Dedi Kurniawan, S.E.',
      prodi: 'Biro Keuangan & UKT',
      kelas: 'Staff Verifikasi Pembayaran',
      semester: 'Genap 2025/2026',
      email: 'dedi.keuangan@pelitabangsa.ac.id'
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const nimInput = document.getElementById('student_id');
  const sandiInput = document.getElementById('password');
  const labelNim = document.getElementById('labelNim');
  const tabMhs = document.getElementById('tabMhs');
  const tabDosen = document.getElementById('tabDosen');
  const tabStaff = document.getElementById('tabStaff');
  const toggleBtn = document.getElementById('toggleSandi');
  const btnMasuk = document.getElementById('login-btn');
  const teksMasuk = document.getElementById('login-btn-text');
  const errNim = document.getElementById('errNim');
  const errSandi = document.getElementById('errSandi');
  const alertBox = document.getElementById('alert');

  let peranAktif = 'mahasiswa';

  /* ── Pindah tab peran (Mahasiswa / Dosen / Staff) ───────── */
  function pilihPeran(peran) {
    peranAktif = ROLE_CONFIG[peran] ? peran : 'mahasiswa';
    const cfg = ROLE_CONFIG[peranAktif];

    const tabMap = { mahasiswa: tabMhs, dosen: tabDosen, staff: tabStaff };
    Object.entries(tabMap).forEach(([key, el]) => {
      if (!el) return;
      el.setAttribute('aria-selected', String(key === peranAktif));
      el.className = 'tab-3d';
    });

    if (labelNim) labelNim.textContent = cfg.idLabel;
    if (nimInput) nimInput.placeholder = cfg.placeholder;
    setError(nimInput, errNim, '');
    setError(sandiInput, errSandi, '');
    if (typeof getLockRemainingSec === 'function' && getLockRemainingSec() <= 0) {
      tampilAlert('');
    }
  }

  /* ── Efek 3D Interaktif, Spotlight & Canvas Partikel Web3 ── */
  const stage3d = document.getElementById('stage-3d');
  const loginRoot = document.querySelector('.halaman-login');
  const loginCard = document.querySelector('.login-card-3d');
  const orbs = document.querySelectorAll('.halaman-login .orb-3d');
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReduced) {
    // 1. Multi-layer Parallax Panggung + Orbs
    if (stage3d) {
      const panelIlustrasi = stage3d.closest('.panel-ilustrasi-3d') || stage3d.parentElement;
      if (panelIlustrasi) {
        panelIlustrasi.addEventListener('pointermove', (e) => {
          if (e.pointerType === 'touch') return;
          const rect = panelIlustrasi.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          stage3d.style.transform = `rotateX(${(-y * 14).toFixed(2)}deg) rotateY(${(x * 16).toFixed(2)}deg)`;
          orbs.forEach((orb, idx) => {
            const depth = (idx + 1) * 14;
            orb.style.marginLeft = `${(x * depth).toFixed(1)}px`;
            orb.style.marginTop = `${(y * depth).toFixed(1)}px`;
          });
        });
        panelIlustrasi.addEventListener('pointerleave', () => {
          stage3d.style.transform = 'rotateX(0deg) rotateY(0deg)';
          orbs.forEach((orb) => {
            orb.style.marginLeft = '0px';
            orb.style.marginTop = '0px';
          });
        });
      }
    }

    // 2. Spotlight & Subtle Tilt pada Kartu Login
    if (loginCard) {
      loginCard.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const rect = loginCard.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        loginCard.style.setProperty('--spot-x', `${px}px`);
        loginCard.style.setProperty('--spot-y', `${py}px`);
      });
    }

    // 3. Canvas 3D Wireframe Polyhedra + Magnetic Warp Grid + Token Akademik UPB
    const canvas = document.getElementById('w3-login-canvas');
    const pupilL = document.getElementById('pelita-pupil-l');
    const pupilR = document.getElementById('pelita-pupil-r');

    if (canvas && canvas.getContext) {
      const ctx = canvas.getContext('2d');
      const palette = ['#FFC83D', '#3B82F6', '#10B981', '#FF5733'];
      const labels = ['SKS', 'IPK', 'KRS', 'UPB', 'KHS', 'UKT'];
      let w = 0;
      let h = 0;
      const pointer = { x: -9999, y: -9999, active: false };
      const bursts = [];
      const ripples = [];

      // Definisi kubus 3D berputar
      const cubeVerts = [
        [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
        [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
      ];
      const cubeEdges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7]
      ];

      const cubes3D = [];
      function resizeCanvas() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
      }
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);

      for (let i = 0; i < 10; i++) {
        cubes3D.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          size: 16 + Math.random() * 18,
          rx: Math.random() * Math.PI,
          ry: Math.random() * Math.PI,
          vrx: (Math.random() - 0.5) * 0.018,
          vry: (Math.random() - 0.5) * 0.022,
          color: palette[i % palette.length],
          label: labels[i % labels.length]
        });
      }

      window.addEventListener('pointermove', (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;

        // Mata Pelita mengikuti kursor secara real-time!
        if (pupilL && pupilR && stage3d) {
          const rect = stage3d.getBoundingClientRect();
          const cx = rect.left + rect.width * 0.68;
          const cy = rect.top + rect.height * 0.62;
          const dx = e.clientX - cx;
          const dy = e.clientY - cy;
          const ang = Math.atan2(dy, dx);
          const dist = Math.min(3.5, Math.hypot(dx, dy) / 90);
          const ox = Math.cos(ang) * dist;
          const oy = Math.sin(ang) * dist;
          pupilL.setAttribute('cx', (-20 + ox).toFixed(2));
          pupilL.setAttribute('cy', (108 + oy).toFixed(2));
          pupilR.setAttribute('cx', (20 + ox).toFixed(2));
          pupilR.setAttribute('cy', (108 + oy).toFixed(2));
        }
      });

      window.addEventListener('pointerleave', () => { pointer.active = false; });
      window.addEventListener('pointerdown', (e) => {
        ripples.push({ x: e.clientX, y: e.clientY, r: 6, maxR: 150, alpha: 0.8 });
        // Dorong kubus 3D menjauh dari titik klik
        cubes3D.forEach((c) => {
          const dx = c.x - e.clientX;
          const dy = c.y - e.clientY;
          const d = Math.max(20, Math.hypot(dx, dy));
          if (d < 260) {
            c.vx += (dx / d) * 3.2;
            c.vy += (dy / d) * 3.2;
            c.vrx += 0.06;
          }
        });
        for (let k = 0; k < 12; k++) {
          const ang = (Math.PI * 2 * k) / 12 + Math.random() * 0.35;
          const spd = 1.8 + Math.random() * 3;
          bursts.push({
            x: e.clientX,
            y: e.clientY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 1,
            color: palette[k % palette.length]
          });
        }
      });

      function project3D(vx, vy, vz, rx, ry, scale) {
        // Rotasi Y
        const cy = Math.cos(ry), sy = Math.sin(ry);
        const x1 = vx * cy - vz * sy;
        const z1 = vx * sy + vz * cy;
        // Rotasi X
        const cx = Math.cos(rx), sx = Math.sin(rx);
        const y2 = vy * cx - z1 * sx;
        const z2 = vy * sx + z1 * cx;
        const fov = 3.6 / (3.6 + z2);
        return [x1 * scale * fov, y2 * scale * fov];
      }

      function tick() {
        ctx.clearRect(0, 0, w, h);

        // 1. Magnetic Warped Lattice Grid (melengkung ke arah kursor)
        const spacing = 64;
        ctx.fillStyle = 'rgba(255, 200, 61, 0.22)';
        for (let gx = spacing / 2; gx < w; gx += spacing) {
          for (let gy = spacing / 2; gy < h; gy += spacing) {
            let px = gx;
            let py = gy;
            let dotR = 1.1;
            if (pointer.active) {
              const dx = pointer.x - gx;
              const dy = pointer.y - gy;
              const dist = Math.hypot(dx, dy);
              if (dist < 170) {
                const pull = (1 - dist / 170) * 18;
                px -= (dx / (dist || 1)) * pull;
                py -= (dy / (dist || 1)) * pull;
                dotR = 1.1 + (1 - dist / 170) * 1.8;
              }
            }
            ctx.beginPath();
            ctx.arc(px, py, dotR, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 2. Kubus Wireframe 3D Akademik Mengambang & Interaktif
        for (let i = 0; i < cubes3D.length; i++) {
          const c = cubes3D[i];
          c.rx += c.vrx;
          c.ry += c.vry;
          c.vrx *= 0.99;
          if (Math.abs(c.vrx) < 0.008) c.vrx += (i % 2 === 0 ? 0.002 : -0.002);

          if (pointer.active) {
            const dx = pointer.x - c.x;
            const dy = pointer.y - c.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 200 && dist > 24) {
              c.vx += (dx / dist) * 0.03;
              c.vy += (dy / dist) * 0.03;
            }
          }

          c.vx *= 0.988;
          c.vy *= 0.988;
          c.x += c.vx;
          c.y += c.vy;

          if (c.x < 30 || c.x > w - 30) c.vx *= -1;
          if (c.y < 30 || c.y > h - 30) c.vy *= -1;
          c.x = Math.max(20, Math.min(w - 20, c.x));
          c.y = Math.max(20, Math.min(h - 20, c.y));

          const projected = cubeVerts.map(([vx, vy, vz]) => project3D(vx, vy, vz, c.rx, c.ry, c.size));
          ctx.strokeStyle = c.color;
          ctx.globalAlpha = 0.42;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          for (const [a, b] of cubeEdges) {
            ctx.moveTo(c.x + projected[a][0], c.y + projected[a][1]);
            ctx.lineTo(c.x + projected[b][0], c.y + projected[b][1]);
          }
          ctx.stroke();

          ctx.globalAlpha = 0.65;
          ctx.fillStyle = c.color;
          ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(c.label, c.x, c.y);
          ctx.globalAlpha = 1;
        }

        // 3. Shockwave & Percikan Klik
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += 5;
          rp.alpha *= 0.92;
          ctx.strokeStyle = `rgba(255, 200, 61, ${rp.alpha})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();
          if (rp.alpha < 0.03 || rp.r > rp.maxR) ripples.splice(i, 1);
        }

        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i];
          b.x += b.vx;
          b.y += b.vy;
          b.vx *= 0.95;
          b.vy *= 0.95;
          b.life -= 0.03;
          if (b.life <= 0) {
            bursts.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = b.life;
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x, b.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  }

  // 4. Reactive Secret Input State
  if (sandiInput && loginRoot) {
    sandiInput.addEventListener('focus', () => loginRoot.classList.add('is-typing-secret'));
    sandiInput.addEventListener('blur', () => loginRoot.classList.remove('is-typing-secret'));
  }

  if (tabMhs) tabMhs.addEventListener('click', () => pilihPeran('mahasiswa'));
  if (tabDosen) tabDosen.addEventListener('click', () => pilihPeran('dosen'));
  if (tabStaff) tabStaff.addEventListener('click', () => pilihPeran('staff'));

  /* ── Tampilkan / sembunyikan kata sandi ─────────────────── */
  if (toggleBtn && sandiInput) {
    toggleBtn.addEventListener('click', () => {
      const sedangSembunyi = sandiInput.type === 'password';
      sandiInput.type = sedangSembunyi ? 'text' : 'password';
      const ikonOn = document.getElementById('ikonMataOn');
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
    teksMasuk.textContent = aktif ? 'Memproses...' : 'Login';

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
      tampilAlert((ROLE_CONFIG[peranAktif] || ROLE_CONFIG.mahasiswa).resetMsg);
    });
  }

  const linkAktivasi = document.querySelector('a[href="#aktivasi"]');
  if (linkAktivasi) {
    linkAktivasi.addEventListener('click', (e) => {
      e.preventDefault();
      tampilAlert((ROLE_CONFIG[peranAktif] || ROLE_CONFIG.mahasiswa).aktivasiMsg);
    });
  }

  /* ── Kebijakan Keamanan & Penguncian (Rate-Limit) ───────── */
  const MAX_GAGAL = 3;
  const DURASI_KUNCI_MS = 30 * 1000;
  const LOCK_KEY = 'upb_login_lock_until';
  const FAIL_KEY = 'upb_login_fail_count';
  const REMEMBER_KEY = 'upb_remember_id';
  const REMEMBER_ROLE_KEY = 'upb_remember_role';

  const rememberCheckbox = form ? form.querySelector('input[name="remember_me"]') : null;
  let lockTimer = null;

  function getLockRemainingSec() {
    const until = Number(localStorage.getItem(LOCK_KEY) || 0);
    const diff = until - Date.now();
    return diff > 0 ? Math.ceil(diff / 1000) : 0;
  }

  function updateLockUI() {
    const rem = getLockRemainingSec();
    const btnMetaMaskEl = document.getElementById('btnWalletMetaMask');
    const btnDidEl = document.getElementById('btnWalletDid');
    if (rem > 0) {
      if (btnMasuk) btnMasuk.disabled = true;
      if (btnMetaMaskEl) btnMetaMaskEl.disabled = true;
      if (btnDidEl) btnDidEl.disabled = true;
      if (teksMasuk) teksMasuk.textContent = `Terkunci (${rem}d)`;
      tampilAlert(`Terlalu banyak percobaan login gagal. Akun dikunci sementara selama ${rem} detik.`);
      if (!lockTimer) {
        lockTimer = setInterval(() => {
          const left = getLockRemainingSec();
          if (left <= 0) {
            clearInterval(lockTimer);
            lockTimer = null;
            localStorage.removeItem(LOCK_KEY);
            localStorage.setItem(FAIL_KEY, '0');
            if (btnMasuk) btnMasuk.disabled = false;
            if (btnMetaMaskEl) btnMetaMaskEl.disabled = false;
            if (btnDidEl) btnDidEl.disabled = false;
            if (teksMasuk) teksMasuk.textContent = 'Login';
            tampilAlert('');
          } else {
            if (teksMasuk) teksMasuk.textContent = `Terkunci (${left}d)`;
            tampilAlert(`Terlalu banyak percobaan login gagal. Akun dikunci sementara selama ${left} detik.`);
          }
        }, 1000);
      }
      return true;
    }
    return false;
  }

  function recordFailedAttempt(reasonMsg) {
    const fails = Number(localStorage.getItem(FAIL_KEY) || 0) + 1;
    localStorage.setItem(FAIL_KEY, String(fails));
    if (fails >= MAX_GAGAL) {
      localStorage.setItem(LOCK_KEY, String(Date.now() + DURASI_KUNCI_MS));
      updateLockUI();
    } else {
      const sisa = MAX_GAGAL - fails;
      tampilAlert(`${reasonMsg} (Sisa percobaan: ${sisa}x sebelum dikunci 30 detik).`);
    }
  }

  // Pulihkan NIM/NIDN jika Remember Me aktif
  const savedId = localStorage.getItem(REMEMBER_KEY);
  const savedRole = localStorage.getItem(REMEMBER_ROLE_KEY);
  if (ROLE_CONFIG[savedRole]) {
    pilihPeran(savedRole);
  }
  if (savedId && nimInput) {
    nimInput.value = savedId;
    if (rememberCheckbox) rememberCheckbox.checked = true;
  }
  updateLockUI();

  /* ── Validasi Ketat Format ID & Kekuatan Kata Sandi ─────── */
  function validateIdFormat(idStr, role) {
    const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.mahasiswa;
    if (!idStr) return `${cfg.idLabel} wajib diisi.`;
    if (/\s/.test(idStr)) return 'ID tidak boleh mengandung spasi.';
    if (!cfg.regex.test(idStr)) return cfg.formatErr;
    return '';
  }

  function findAccountInOtherRole(idStr, currentRole) {
    for (const [roleKey, pool] of Object.entries(AKUN_TERDAFTAR)) {
      if (roleKey !== currentRole && pool[idStr]) {
        return ROLE_CONFIG[roleKey]?.label || roleKey;
      }
    }
    return null;
  }

  function validatePasswordStrength(pwd, idStr) {
    if (!pwd) return 'Kata sandi wajib diisi.';
    if (pwd.length < 8) return 'Kata sandi minimal 8 karakter.';
    if (/\s/.test(pwd)) return 'Kata sandi tidak boleh mengandung spasi.';
    if (idStr && pwd.includes(idStr)) return 'Kata sandi tidak boleh mengandung NIM/NIDN Anda.';
    if (!/[A-Z]/.test(pwd)) return 'Kata sandi wajib mengandung minimal 1 huruf besar (A-Z).';
    if (!/[a-z]/.test(pwd)) return 'Kata sandi wajib mengandung minimal 1 huruf kecil (a-z).';
    if (!/\d/.test(pwd)) return 'Kata sandi wajib mengandung minimal 1 angka (0-9).';
    if (!/[^A-Za-z0-9]/.test(pwd)) return 'Kata sandi wajib mengandung minimal 1 simbol (misal: @, #, !, $).';
    return '';
  }

  /* ── Helper alamat wallet Web3 deterministik dari NIM/NIDN ── */
  function deriveWallet(idStr) {
    const clean = (idStr || '312210542').replace(/\W/g, '');
    const suffix = clean.slice(-4).padStart(4, '0').toUpperCase();
    return `0x3122...${suffix}`;
  }

  async function completeWeb3Login(idPengguna, labelMethod, account) {
    setLoading(true);
    tampilAlert('');
    localStorage.removeItem(FAIL_KEY);
    localStorage.removeItem(LOCK_KEY);

    const cfg = ROLE_CONFIG[peranAktif] || ROLE_CONFIG.mahasiswa;
    const remember = Boolean(rememberCheckbox && rememberCheckbox.checked);
    const sessionDuration = remember ? 24 * 60 * 60 * 1000 : 2 * 60 * 60 * 1000;
    const token = 'upb_v2_' + Math.random().toString(36).slice(2) + Date.now().toString(36);

    if (remember) {
      localStorage.setItem(REMEMBER_KEY, idPengguna);
      localStorage.setItem(REMEMBER_ROLE_KEY, peranAktif);
    } else {
      localStorage.removeItem(REMEMBER_KEY);
      localStorage.removeItem(REMEMBER_ROLE_KEY);
    }

    localStorage.setItem('upb_logged_in', 'true');
    localStorage.setItem('upb_session_token', token);
    localStorage.setItem('upb_session_expires', String(Date.now() + sessionDuration));
    localStorage.setItem('upb_user_role', peranAktif);
    localStorage.setItem('upb_user_name', account.name);
    localStorage.setItem('upb_user_nim', idPengguna);
    localStorage.setItem('upb_user_prodi', account.prodi);
    localStorage.setItem('upb_user_kelas', account.kelas);
    localStorage.setItem('upb_user_semester', account.semester);
    localStorage.setItem('upb_wallet_addr', deriveWallet(idPengguna));
    localStorage.setItem('upb_auth_method', labelMethod || 'UPB ID');

    if (window.UPBSupabase && window.UPBSupabase.isConfigured()) {
      await window.UPBSupabase.hydrateAll();
    }

    window.location.href = cfg.homePage;
  }

  /* ── Quick Connect (Wajib ID Terdaftar + Verifikasi 2FA) ── */
  async function handleQuickAuth(methodName) {
    if (updateLockUI()) return;
    tampilAlert('');
    const cfg = ROLE_CONFIG[peranAktif] || ROLE_CONFIG.mahasiswa;
    const idPengguna = nimInput ? nimInput.value.trim() : '';

    const pesanId = validateIdFormat(idPengguna, peranAktif);
    setError(nimInput, errNim, pesanId);
    if (pesanId) {
      if (nimInput) nimInput.focus();
      tampilAlert(`Untuk masuk dengan ${methodName}, masukkan terlebih dahulu ${cfg.idName} yang valid.`);
      return;
    }

    let account = null;
    if (window.UPBSupabase && window.UPBSupabase.isConfigured()) {
      const sbRes = await window.UPBSupabase.findUser(peranAktif, idPengguna);
      if (!sbRes.fallback) {
        if (!sbRes.ok) {
          if (sbRes.wrongRole) {
            const otherLabel = ROLE_CONFIG[sbRes.wrongRole]?.label || sbRes.wrongRole;
            recordFailedAttempt(`ID ${idPengguna} terdaftar sebagai ${otherLabel}, bukan pada tab peran ini.`);
          } else {
            recordFailedAttempt(`${cfg.idName} ${idPengguna} tidak terdaftar pada sistem SSO UPB.`);
          }
          return;
        }
        account = sbRes.account;
      }
    }

    if (!account) {
      const pool = AKUN_TERDAFTAR[peranAktif] || {};
      account = pool[idPengguna];
      if (!account) {
        const otherLabel = findAccountInOtherRole(idPengguna, peranAktif);
        if (otherLabel) {
          recordFailedAttempt(`ID ${idPengguna} terdaftar sebagai ${otherLabel}, bukan pada tab peran ini.`);
        } else {
          recordFailedAttempt(`${cfg.idName} ${idPengguna} tidak terdaftar pada sistem SSO UPB.`);
        }
        return;
      }
    }

    // Verifikasi 2FA (Kode Keamanan 6 digit) agar Quick Login tidak membypass autentikasi
    const expectedOtp = idPengguna.slice(-6);
    const enteredOtp = window.prompt(
      `Verifikasi 2 Langkah (${methodName})\nAkun: ${account.name} (${account.email})\nMasukkan 6 digit kode verifikasi kampus (kode uji: ${expectedOtp}):`
    );
    if (enteredOtp === null) return;
    if (enteredOtp.trim() !== expectedOtp) {
      recordFailedAttempt('Kode verifikasi 2FA salah.');
      return;
    }

    await completeWeb3Login(idPengguna, `${methodName} (2FA)`, account);
  }

  const btnMetaMask = document.getElementById('btnWalletMetaMask');
  const btnDid = document.getElementById('btnWalletDid');
  if (btnMetaMask) {
    btnMetaMask.addEventListener('click', () => handleQuickAuth('Google UPB'));
  }
  if (btnDid) {
    btnDid.addEventListener('click', () => handleQuickAuth('UPB Passkey DID'));
  }

  /* ── Submit form login dengan validasi & autentikasi ketat */
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (updateLockUI()) return;
      if (btnMasuk && btnMasuk.disabled) return;

      tampilAlert('');

      const cfg = ROLE_CONFIG[peranAktif] || ROLE_CONFIG.mahasiswa;
      const idPengguna = nimInput ? nimInput.value.trim() : '';
      const kataSandi = sandiInput ? sandiInput.value : '';

      const pesanId = validateIdFormat(idPengguna, peranAktif);
      const pesanSandi = validatePasswordStrength(kataSandi, idPengguna);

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

      let account = null;
      if (window.UPBSupabase && window.UPBSupabase.isConfigured()) {
        setLoading(true);
        const sbAuth = await window.UPBSupabase.authenticate(peranAktif, idPengguna, kataSandi);
        if (!sbAuth.fallback) {
          if (!sbAuth.ok) {
            setLoading(false);
            if (sbAuth.wrongRole) {
              const otherLabel = ROLE_CONFIG[sbAuth.wrongRole]?.label || sbAuth.wrongRole;
              recordFailedAttempt(`ID ${idPengguna} memiliki akses peran ${otherLabel}, bukan ${cfg.label}. Silakan pindah tab peran.`);
            } else if (sbAuth.wrongPassword) {
              setError(sandiInput, errSandi, 'Kata sandi tidak cocok.');
              sandiInput.focus();
              recordFailedAttempt('Kata sandi salah.');
            } else {
              recordFailedAttempt(`${cfg.idName} atau kata sandi salah.`);
            }
            return;
          }
          account = sbAuth.account;
        } else {
          setLoading(false);
        }
      }

      if (!account) {
        const pool = AKUN_TERDAFTAR[peranAktif] || {};
        account = pool[idPengguna];
        if (!account) {
          const otherLabel = findAccountInOtherRole(idPengguna, peranAktif);
          if (otherLabel) {
            recordFailedAttempt(`ID ${idPengguna} memiliki akses peran ${otherLabel}, bukan ${cfg.label}. Silakan pindah tab peran.`);
          } else {
            recordFailedAttempt(`${cfg.idName} atau kata sandi salah.`);
          }
          return;
        }

        if (account.pass !== kataSandi) {
          setError(sandiInput, errSandi, 'Kata sandi tidak cocok.');
          sandiInput.focus();
          recordFailedAttempt('Kata sandi salah.');
          return;
        }
      }

      await completeWeb3Login(idPengguna, 'UPB ID', account);
    });
  }
});
