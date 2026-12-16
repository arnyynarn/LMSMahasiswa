/* ============================================================
   Portal Akademik & Smart LMS - Universitas Pelita Bangsa
   Supabase Database, Realtime & Storage Bridge
   ============================================================ */

(function () {
  let _client = null;
  let _channel = null;
  let _hydrateTimer = null;
  let _isHydrating = false;

  function getConfig() {
    return window.UPB_SUPABASE_CONFIG || { url: '', anonKey: '', storageBucket: 'upb-tugas' };
  }

  function isConfigured() {
    const cfg = getConfig();
    return Boolean(
      cfg.url &&
      cfg.anonKey &&
      /^https:\/\/.+/.test(cfg.url.trim()) &&
      !cfg.url.includes('YOUR_') &&
      !cfg.anonKey.includes('YOUR_') &&
      window.supabase &&
      typeof window.supabase.createClient === 'function'
    );
  }

  function getClient() {
    if (!isConfigured()) return null;
    if (!_client) {
      const cfg = getConfig();
      _client = window.supabase.createClient(cfg.url.trim(), cfg.anonKey.trim());
    }
    return _client;
  }

  function notifyAllStores() {
    try {
      if (window.UPBRealtime && typeof window.UPBRealtime._notify === 'function') {
        window.UPBRealtime._notify(window.UPBRealtime.getState());
      }
      if (window.UPBDosenStore && Array.isArray(window.UPBDosenStore._listeners)) {
        const d = window.UPBDosenStore.getState();
        window.UPBDosenStore._listeners.forEach(fn => { try { fn(d); } catch (_) {} });
      }
      if (window.UPBStaffStore && Array.isArray(window.UPBStaffStore._listeners)) {
        const s = window.UPBStaffStore.getState();
        window.UPBStaffStore._listeners.forEach(fn => { try { fn(s); } catch (_) {} });
      }
    } catch (_) {}
  }

  // ============================================================
  // AUTHENTIKASI PENGGUNA VIA SUPABASE
  // ============================================================
  async function findUser(role, idStr) {
    const sb = getClient();
    if (!sb) return { fallback: true };
    try {
      const { data, error } = await sb
        .from('upb_users')
        .select('id, password, role, name, prodi, kelas, semester, email')
        .eq('id', idStr)
        .maybeSingle();
      if (error) return { fallback: true, error };
      if (!data) return { ok: false, notFound: true };
      if (data.role !== role) {
        return { ok: false, wrongRole: data.role };
      }
      return { ok: true, account: data };
    } catch (err) {
      return { fallback: true, error: err };
    }
  }

  async function authenticate(role, idStr, password) {
    const res = await findUser(role, idStr);
    if (res.fallback || !res.ok) return res;
    if (res.account.password !== password) {
      return { ok: false, wrongPassword: true };
    }
    return { ok: true, account: res.account };
  }

  // ============================================================
  // HYDRATE DATA DARI SUPABASE -> LOCAL STORES
  // ============================================================
  async function hydrateAll() {
    const sb = getClient();
    if (!sb || _isHydrating) return false;
    _isHydrating = true;
    try {
      const currentNim = localStorage.getItem('upb_user_nim') || '312210542';
      const [
        clsRes, asgRes, advRes, grdRes,
        payRes, srvRes, annRes, metaRes
      ] = await Promise.all([
        sb.from('upb_classes').select('*').order('day', { ascending: true }),
        sb.from('upb_assignments').select('*').order('created_at', { ascending: false }),
        sb.from('upb_advisees').select('*').order('nim', { ascending: true }),
        sb.from('upb_gradebook').select('*').order('nim', { ascending: true }),
        sb.from('upb_payments').select('*').order('created_at', { ascending: false }),
        sb.from('upb_services').select('*').order('created_at', { ascending: false }),
        sb.from('upb_announcements').select('*').order('created_at', { ascending: false }),
        sb.from('upb_student_meta').select('*').eq('nim', currentNim).maybeSingle()
      ]);

      // 1. Update UPBDosenStore state
      const rawDosen = localStorage.getItem('upb_dosen_state_v1');
      const dosenState = rawDosen ? JSON.parse(rawDosen) : {};
      if (!clsRes.error && Array.isArray(clsRes.data)) {
        dosenState.classes = clsRes.data.map(r => ({
          id: r.id,
          code: r.code,
          course: r.course,
          kelas: r.kelas,
          day: r.day,
          start: r.start_time,
          end: r.end_time,
          room: r.room,
          sks: r.sks,
          sessionOpen: r.session_open,
          token: r.token,
          students: Array.isArray(r.students) ? r.students : []
        }));
      }
      if (!asgRes.error && Array.isArray(asgRes.data)) {
        dosenState.assignments = asgRes.data.map(r => ({
          id: r.id,
          title: r.title,
          course: r.course,
          kelas: r.kelas,
          deadline: r.deadline,
          type: r.type,
          submissions: Array.isArray(r.submissions) ? r.submissions : []
        }));
      }
      if (!advRes.error && Array.isArray(advRes.data)) {
        dosenState.advisees = advRes.data.map(r => ({
          nim: r.nim,
          name: r.name,
          kelas: r.kelas,
          semester: r.semester,
          ipk: r.ipk,
          sks: r.sks,
          krsStatus: r.krs_status,
          note: r.note || ''
        }));
      }
      if (!grdRes.error && Array.isArray(grdRes.data)) {
        const gb = {};
        grdRes.data.forEach(r => {
          if (!gb[r.class_key]) gb[r.class_key] = [];
          gb[r.class_key].push({
            nim: r.nim,
            name: r.name,
            code: r.code,
            course: r.course,
            tugas: Number(r.tugas),
            uts: Number(r.uts),
            uas: Number(r.uas)
          });
        });
        dosenState.gradebook = gb;
      }
      localStorage.setItem('upb_dosen_state_v1', JSON.stringify(dosenState));

      // 2. Update UPBStaffStore state
      const rawStaff = localStorage.getItem('upb_staff_state_v1');
      const staffState = rawStaff ? JSON.parse(rawStaff) : {};
      if (!payRes.error && Array.isArray(payRes.data)) {
        staffState.payments = payRes.data.map(r => ({
          id: r.id,
          nim: r.nim,
          name: r.name,
          kelas: r.kelas,
          title: r.title,
          amount: Number(r.amount),
          method: r.method,
          date: r.date_label,
          status: r.status
        }));
      }
      if (!srvRes.error && Array.isArray(srvRes.data)) {
        staffState.services = srvRes.data.map(r => ({
          id: r.id,
          nim: r.nim,
          name: r.name,
          type: r.type,
          detail: r.detail,
          date: r.date_label,
          status: r.status
        }));
      }
      if (!annRes.error && Array.isArray(annRes.data)) {
        staffState.announcements = annRes.data.map(r => ({
          id: r.id,
          title: r.title,
          audience: r.audience,
          date: r.date_label,
          body: r.body
        }));
      }
      localStorage.setItem('upb_staff_state_v1', JSON.stringify(staffState));

      // 3. Update UPBRealtime student state
      if (window.UPBRealtime) {
        const mhsState = window.UPBRealtime.getState();
        if (!metaRes.error && metaRes.data) {
          mhsState.presensiHadir = metaRes.data.presensi_hadir;
          mhsState.presensiTotal = metaRes.data.presensi_total;
          mhsState.announcementsCleared = metaRes.data.announcements_cleared;
        }
        const advMatch = (dosenState.advisees || []).find(a => a.nim === currentNim);
        if (advMatch) {
          mhsState.paStatus = advMatch.krsStatus === 'approved' ? 'confirmed'
            : advMatch.krsStatus === 'revision' ? 'rescheduled'
            : 'pending';
        }
        if (Array.isArray(dosenState.assignments)) {
          dosenState.assignments.forEach(asg => {
            const sub = (asg.submissions || []).find(s => s.nim === currentNim);
            let targetTask = (mhsState.tasks || []).find(t =>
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
              mhsState.tasks = mhsState.tasks || [];
              mhsState.tasks.unshift(targetTask);
            }
            if (sub) {
              targetTask.status = sub.status === 'graded' ? 'graded' : 'submitted';
              if (sub.status === 'graded') {
                targetTask.score = sub.score;
                targetTask.feedback = sub.feedback || '';
              }
            }
          });
        }
        localStorage.setItem('upb_realtime_v1', JSON.stringify(mhsState));
      }

      notifyAllStores();
      return true;
    } catch (_) {
      return false;
    } finally {
      _isHydrating = false;
    }
  }

  // ============================================================
  // PUSH MUTASI KE SUPABASE
  // ============================================================
  async function pushDosenState(dosenState) {
    const sb = getClient();
    if (!sb || !dosenState) return;
    try {
      if (Array.isArray(dosenState.classes) && dosenState.classes.length) {
        await sb.from('upb_classes').upsert(
          dosenState.classes.map(c => ({
            id: c.id,
            code: c.code,
            course: c.course,
            kelas: c.kelas,
            day: c.day,
            start_time: c.start,
            end_time: c.end,
            room: c.room,
            sks: c.sks,
            session_open: Boolean(c.sessionOpen),
            token: c.token || '000000',
            students: c.students || []
          })),
          { onConflict: 'id' }
        );
      }

      if (Array.isArray(dosenState.assignments) && dosenState.assignments.length) {
        await sb.from('upb_assignments').upsert(
          dosenState.assignments.map(a => ({
            id: a.id,
            title: a.title,
            course: a.course,
            kelas: a.kelas,
            deadline: a.deadline,
            type: a.type || 'Tugas',
            submissions: a.submissions || []
          })),
          { onConflict: 'id' }
        );
      }

      if (Array.isArray(dosenState.advisees) && dosenState.advisees.length) {
        await sb.from('upb_advisees').upsert(
          dosenState.advisees.map(a => ({
            nim: a.nim,
            name: a.name,
            kelas: a.kelas,
            semester: a.semester,
            ipk: String(a.ipk),
            sks: a.sks,
            krs_status: a.krsStatus,
            note: a.note || ''
          })),
          { onConflict: 'nim' }
        );
      }

      if (dosenState.gradebook && typeof dosenState.gradebook === 'object') {
        const rows = [];
        Object.entries(dosenState.gradebook).forEach(([classKey, list]) => {
          (list || []).forEach(r => {
            rows.push({
              id: `${classKey}:${r.nim}`,
              class_key: classKey,
              nim: r.nim,
              name: r.name,
              code: r.code || '',
              course: r.course || '',
              tugas: Number(r.tugas || 0),
              uts: Number(r.uts || 0),
              uas: Number(r.uas || 0)
            });
          });
        });
        if (rows.length) {
          await sb.from('upb_gradebook').upsert(rows, { onConflict: 'id' });
        }
      }
    } catch (_) {}
  }

  async function pushStaffState(staffState) {
    const sb = getClient();
    if (!sb || !staffState) return;
    try {
      if (Array.isArray(staffState.payments) && staffState.payments.length) {
        await sb.from('upb_payments').upsert(
          staffState.payments.map(p => ({
            id: p.id,
            nim: p.nim,
            name: p.name,
            kelas: p.kelas,
            title: p.title,
            amount: Number(p.amount || 0),
            method: p.method,
            date_label: p.date,
            status: p.status
          })),
          { onConflict: 'id' }
        );
      }

      if (Array.isArray(staffState.services) && staffState.services.length) {
        await sb.from('upb_services').upsert(
          staffState.services.map(s => ({
            id: s.id,
            nim: s.nim,
            name: s.name,
            type: s.type,
            detail: s.detail,
            date_label: s.date,
            status: s.status
          })),
          { onConflict: 'id' }
        );
      }

      if (Array.isArray(staffState.announcements)) {
        const ids = staffState.announcements.map(a => a.id);
        const { data: existing } = await sb.from('upb_announcements').select('id');
        if (Array.isArray(existing)) {
          const toDelete = existing.map(r => r.id).filter(id => !ids.includes(id));
          if (toDelete.length) {
            await sb.from('upb_announcements').delete().in('id', toDelete);
          }
        }
        if (staffState.announcements.length) {
          await sb.from('upb_announcements').upsert(
            staffState.announcements.map(a => ({
              id: a.id,
              title: a.title,
              audience: a.audience,
              date_label: a.date,
              body: a.body
            })),
            { onConflict: 'id' }
          );
        }
      }
    } catch (_) {}
  }

  async function pushStudentMeta(nim, mhsState) {
    const sb = getClient();
    if (!sb || !nim || !mhsState) return;
    try {
      await sb.from('upb_student_meta').upsert({
        nim,
        presensi_hadir: Number(mhsState.presensiHadir || 54),
        presensi_total: Number(mhsState.presensiTotal || 56),
        announcements_cleared: Boolean(mhsState.announcementsCleared)
      }, { onConflict: 'nim' });
    } catch (_) {}
  }

  async function uploadTaskFile(fileObj, nim) {
    const sb = getClient();
    if (!sb || !fileObj) return null;
    try {
      const cfg = getConfig();
      const bucket = cfg.storageBucket || 'upb-tugas';
      const safeName = fileObj.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `${nim || 'mhs'}/${Date.now()}_${safeName}`;
      const { error } = await sb.storage.from(bucket).upload(path, fileObj, { upsert: true });
      if (error) return null;
      const { data } = sb.storage.from(bucket).getPublicUrl(path);
      return data?.publicUrl || null;
    } catch (_) {
      return null;
    }
  }

  // ============================================================
  // REALTIME SUBSCRIPTION (POSTGRES CHANGES)
  // ============================================================
  function scheduleHydrate() {
    clearTimeout(_hydrateTimer);
    _hydrateTimer = setTimeout(() => {
      hydrateAll();
    }, 150);
  }

  function subscribeRealtime() {
    const sb = getClient();
    if (!sb || _channel) return;
    const tables = [
      'upb_classes', 'upb_assignments', 'upb_advisees',
      'upb_gradebook', 'upb_payments', 'upb_services',
      'upb_announcements', 'upb_student_meta'
    ];
    _channel = sb.channel('upb-lms-realtime');
    tables.forEach(tbl => {
      _channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table: tbl },
        () => scheduleHydrate()
      );
    });
    _channel.subscribe();
  }

  window.UPBSupabase = {
    isConfigured,
    getClient,
    findUser,
    authenticate,
    hydrateAll,
    subscribeRealtime,
    pushDosenState,
    pushStaffState,
    pushStudentMeta,
    uploadTaskFile
  };

  document.addEventListener('DOMContentLoaded', () => {
    if (isConfigured()) {
      hydrateAll();
      subscribeRealtime();
    }
  });
})();
