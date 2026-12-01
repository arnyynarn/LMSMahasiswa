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

    tabMhs.className = 'tab-3d';
    tabDosen.className = 'tab-3d';

    labelNim.textContent = isDosen ? 'NIP / NIDN' : 'NIM';
    nimInput.placeholder = isDosen ? 'Masukkan NIP atau NIDN' : 'Contoh: 312210542';
    setError(nimInput, errNim, '');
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
          ctx.font = '700 9px "JetBrains Mono", monospace';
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

  /* ── Helper alamat wallet Web3 deterministik dari NIM ───── */
  function deriveWallet(idStr) {
    const clean = (idStr || '312210542').replace(/\W/g, '');
    const suffix = clean.slice(-4).padStart(4, '0').toUpperCase();
    return `0x3122...${suffix}`;
  }

  function completeWeb3Login(idPengguna, labelMethod) {
    setLoading(true);
    tampilAlert('');
    localStorage.setItem('upb_logged_in', 'true');
    localStorage.setItem('upb_user_role', peranAktif);
    localStorage.setItem('upb_user_name', peranAktif === 'dosen' ? 'Dosen UPB' : 'Arni Yuniarni');
    localStorage.setItem('upb_user_nim', idPengguna);
    localStorage.setItem('upb_user_prodi', 'S1 Teknik Informatika');
    localStorage.setItem('upb_user_kelas', 'TI.22.A4');
    localStorage.setItem('upb_user_semester', '6');
    localStorage.setItem('upb_wallet_addr', deriveWallet(idPengguna));
    localStorage.setItem('upb_auth_method', labelMethod || 'UPB ID');
    window.location.href = 'dashboard.html';
  }

  /* ── Quick Connect Web3 Wallet (MetaMask / UPB Passkey DID) */
  const btnMetaMask = document.getElementById('btnWalletMetaMask');
  const btnDid = document.getElementById('btnWalletDid');
  if (btnMetaMask) {
    btnMetaMask.addEventListener('click', () => {
      const id = (nimInput && nimInput.value.trim()) || '312210542';
      completeWeb3Login(id, 'MetaMask');
    });
  }
  if (btnDid) {
    btnDid.addEventListener('click', () => {
      const id = (nimInput && nimInput.value.trim()) || '312210542';
      completeWeb3Login(id, 'UPB Passkey DID');
    });
  }

  /* ── Submit form login (alur asli proyek + Web3 wallet) ─── */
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

      completeWeb3Login(idPengguna, 'UPB ID');
    });
  }
});
