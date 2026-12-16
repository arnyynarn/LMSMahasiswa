-- ============================================================================
-- Portal Akademik & Smart LMS - Universitas Pelita Bangsa
-- Supabase PostgreSQL Schema, Realtime Publication, Storage Bucket & Seed Data
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

-- 1. TABEL PENGGUNA (Mahasiswa, Dosen, Staff)
CREATE TABLE IF NOT EXISTS public.upb_users (
  id TEXT PRIMARY KEY,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('mahasiswa', 'dosen', 'staff')),
  name TEXT NOT NULL,
  prodi TEXT NOT NULL,
  kelas TEXT NOT NULL,
  semester TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABEL KELAS & PRESENSI MENGAJAR
CREATE TABLE IF NOT EXISTS public.upb_classes (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  course TEXT NOT NULL,
  kelas TEXT NOT NULL,
  day INT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  room TEXT NOT NULL,
  sks INT NOT NULL DEFAULT 3,
  session_open BOOLEAN NOT NULL DEFAULT FALSE,
  token TEXT NOT NULL DEFAULT '000000',
  students JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABEL TUGAS & SUBMISI LMS
CREATE TABLE IF NOT EXISTS public.upb_assignments (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  course TEXT NOT NULL,
  kelas TEXT NOT NULL,
  deadline TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'Tugas',
  submissions JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABEL PERWALIAN KRS MAHASISWA
CREATE TABLE IF NOT EXISTS public.upb_advisees (
  nim TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  kelas TEXT NOT NULL,
  semester INT NOT NULL DEFAULT 6,
  ipk TEXT NOT NULL DEFAULT '3.50',
  sks INT NOT NULL DEFAULT 20,
  krs_status TEXT NOT NULL DEFAULT 'pending' CHECK (krs_status IN ('pending', 'approved', 'revision')),
  note TEXT DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TABEL NILAI AKHIR KHS (GRADEBOOK)
CREATE TABLE IF NOT EXISTS public.upb_gradebook (
  id TEXT PRIMARY KEY,
  class_key TEXT NOT NULL,
  nim TEXT NOT NULL,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  course TEXT NOT NULL,
  tugas NUMERIC NOT NULL DEFAULT 0,
  uts NUMERIC NOT NULL DEFAULT 0,
  uas NUMERIC NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TABEL PEMBAYARAN & TAGIHAN UKT (STAFF KEUANGAN)
CREATE TABLE IF NOT EXISTS public.upb_payments (
  id TEXT PRIMARY KEY,
  nim TEXT NOT NULL,
  name TEXT NOT NULL,
  kelas TEXT NOT NULL,
  title TEXT NOT NULL,
  amount BIGINT NOT NULL DEFAULT 0,
  method TEXT NOT NULL,
  date_label TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TABEL LAYANAN ADMINISTRASI BAAK (STAFF AKADEMIK)
CREATE TABLE IF NOT EXISTS public.upb_services (
  id TEXT PRIMARY KEY,
  nim TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  detail TEXT NOT NULL,
  date_label TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. TABEL PENGUMUMAN KAMPUS
CREATE TABLE IF NOT EXISTS public.upb_announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  audience TEXT NOT NULL,
  date_label TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. TABEL METADATA MAHASISWA (PRESENSI RINGKAS & STATUS PENGUMUMAN)
CREATE TABLE IF NOT EXISTS public.upb_student_meta (
  nim TEXT PRIMARY KEY,
  presensi_hadir INT NOT NULL DEFAULT 54,
  presensi_total INT NOT NULL DEFAULT 56,
  announcements_cleared BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) - Mode Demo Kampus (Anon Read/Write)
-- Catatan: Untuk produksi ketat, gunakan Supabase Auth + Policy per role.
-- ============================================================================
ALTER TABLE public.upb_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upb_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upb_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upb_advisees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upb_gradebook ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upb_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upb_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upb_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upb_student_meta ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'upb_users', 'upb_classes', 'upb_assignments', 'upb_advisees',
    'upb_gradebook', 'upb_payments', 'upb_services', 'upb_announcements', 'upb_student_meta'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "allow_all_%s" ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE POLICY "allow_all_%s" ON public.%I FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);', tbl, tbl);
  END LOOP;
END $$;

-- ============================================================================
-- REALTIME PUBLICATION
-- ============================================================================
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'upb_classes', 'upb_assignments', 'upb_advisees',
    'upb_gradebook', 'upb_payments', 'upb_services',
    'upb_announcements', 'upb_student_meta'
  ]
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = tbl
    ) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', tbl);
    END IF;
  END LOOP;
END $$;

-- ============================================================================
-- STORAGE BUCKET UNTUK FILE TUGAS MAHASISWA (upb-tugas)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('upb-tugas', 'upb-tugas', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "upb_tugas_public_read" ON storage.objects;
CREATE POLICY "upb_tugas_public_read" ON storage.objects
FOR SELECT TO anon, authenticated USING (bucket_id = 'upb-tugas');

DROP POLICY IF EXISTS "upb_tugas_public_insert" ON storage.objects;
CREATE POLICY "upb_tugas_public_insert" ON storage.objects
FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'upb-tugas');

DROP POLICY IF EXISTS "upb_tugas_public_update" ON storage.objects;
CREATE POLICY "upb_tugas_public_update" ON storage.objects
FOR UPDATE TO anon, authenticated USING (bucket_id = 'upb-tugas');

-- ============================================================================
-- SEED DATA DUMMY AWAL (Agar semua halaman langsung terisi lengkap)
-- ============================================================================

INSERT INTO public.upb_users (id, password, role, name, prodi, kelas, semester, email) VALUES
  ('312210542', 'Mhs@2026!', 'mahasiswa', 'Arni Yuniarni', 'S1 Teknik Informatika', 'TI.22.A4', '6', 'arni.312210542@mhs.pelitabangsa.ac.id'),
  ('312210543', 'Mhs@2026!', 'mahasiswa', 'Bagus Pratama', 'S1 Teknik Informatika', 'TI.22.A4', '6', 'bagus.312210543@mhs.pelitabangsa.ac.id'),
  ('312210544', 'Mhs@2026!', 'mahasiswa', 'Citra Lestari', 'S1 Teknik Informatika', 'TI.22.A4', '6', 'citra.312210544@mhs.pelitabangsa.ac.id'),
  ('0415088502', 'Dosen@2026!', 'dosen', 'Dr. Hendra Saputra, M.Kom', 'S1 Teknik Informatika', 'Lektor Kepala • Dosen Wali', 'Genap 2025/2026', 'hendra.saputra@pelitabangsa.ac.id'),
  ('0420058801', 'Dosen@2026!', 'dosen', 'Asep Sujana, M.Kom', 'S1 Teknik Informatika', 'Lektor • Pengampu Web', 'Genap 2025/2026', 'asep.sujana@pelitabangsa.ac.id'),
  ('0408117903', 'Dosen@2026!', 'dosen', 'Prof. Dr. Wahyudi Pratama, M.Cs.', 'S1 Teknik Informatika', 'Guru Besar AI', 'Genap 2025/2026', 'wahyudi.pratama@pelitabangsa.ac.id'),
  ('1992041001', 'Staff@2026!', 'staff', 'Rina Marlina, S.Kom', 'Biro Administrasi Akademik (BAAK)', 'Staff Layanan Akademik', 'Genap 2025/2026', 'rina.baak@pelitabangsa.ac.id'),
  ('1995082202', 'Staff@2026!', 'staff', 'Dedi Kurniawan, S.E.', 'Biro Keuangan & UKT', 'Staff Verifikasi Pembayaran', 'Genap 2025/2026', 'dedi.keuangan@pelitabangsa.ac.id')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.upb_classes (id, code, course, kelas, day, start_time, end_time, room, sks, session_open, token, students) VALUES
  ('cls-web', 'TIF304', 'Pemrograman Berbasis Web Lanjut', 'TI.22.A4', 1, '08:00', '10:30', 'Gedung B, Ruang 204', 3, false, '482910',
   '[{"nim":"312210542","name":"Arni Yuniarni","status":"Hadir"},{"nim":"312210543","name":"Bagus Pratama","status":"Hadir"},{"nim":"312210544","name":"Citra Lestari","status":"Hadir"},{"nim":"312210545","name":"Dimas Wijaya","status":"Izin"},{"nim":"312210546","name":"Eka Putri Ramadhani","status":"Hadir"},{"nim":"312210547","name":"Fajar Nugroho","status":"Alpa"}]'::jsonb),
  ('cls-ai', 'TIF308', 'Kecerdasan Buatan (AI)', 'TI.22.B2', 2, '13:00', '15:30', 'Lab AI Lt. 3', 3, false, '739104',
   '[{"nim":"312210601","name":"Gita Savitri","status":"Hadir"},{"nim":"312210602","name":"Hadi Kusuma","status":"Hadir"},{"nim":"312210603","name":"Intan Permata","status":"Sakit"},{"nim":"312210604","name":"Joko Susilo","status":"Hadir"}]'::jsonb),
  ('cls-db', 'TIF302', 'Basis Data Lanjut', 'TI.22.A4', 3, '10:00', '12:30', 'Lab Komputer 2', 3, false, '195402',
   '[{"nim":"312210542","name":"Arni Yuniarni","status":"Hadir"},{"nim":"312210543","name":"Bagus Pratama","status":"Hadir"},{"nim":"312210544","name":"Citra Lestari","status":"Hadir"},{"nim":"312210545","name":"Dimas Wijaya","status":"Hadir"}]'::jsonb),
  ('cls-bimb', 'TIF499', 'Bimbingan Skripsi & MBKM', 'Bimbingan PA', 4, '09:00', '11:30', 'Ruang Dosen Lt. 2', 2, false, '604218',
   '[{"nim":"312210542","name":"Arni Yuniarni","status":"Hadir"},{"nim":"312210511","name":"Rizky Maulana","status":"Hadir"}]'::jsonb),
  ('cls-web-jumat', 'TIF304', 'Pemrograman Berbasis Web Lanjut', 'TI.22.C1', 5, '08:00', '10:30', 'Gedung B, Ruang 204', 3, false, '812590',
   '[{"nim":"312210701","name":"Nadia Safira","status":"Hadir"},{"nim":"312210702","name":"Oki Setiawan","status":"Hadir"},{"nim":"312210703","name":"Putra Mahendra","status":"Izin"}]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.upb_assignments (id, title, course, kelas, deadline, type, submissions) VALUES
  ('asg-1', 'Implementasi REST API JWT Auth Laravel 11', 'Pemrograman Berbasis Web Lanjut', 'TI.22.A4', 'Besok, 23:59 WIB', 'Praktikum',
   '[{"nim":"312210542","name":"Arni Yuniarni","file":"jwt-auth-arni.zip","submittedAt":"Hari ini, 10:15","score":null,"feedback":"","status":"pending"},{"nim":"312210543","name":"Bagus Pratama","file":"laravel-jwt-bagus.zip","submittedAt":"Hari ini, 09:40","score":88,"feedback":"Struktur controller dan middleware rapi.","status":"graded"},{"nim":"312210544","name":"Citra Lestari","file":"api-citra.zip","submittedAt":"Kemarin, 21:10","score":null,"feedback":"","status":"pending"}]'::jsonb),
  ('asg-2', 'Analisis Algoritma A* Pathfinding', 'Kecerdasan Buatan (AI)', 'TI.22.B2', '3 Hari Lagi', 'Tugas Individu',
   '[{"nim":"312210601","name":"Gita Savitri","file":"astar-gita.pdf","submittedAt":"Hari ini, 11:05","score":null,"feedback":"","status":"pending"},{"nim":"312210602","name":"Hadi Kusuma","file":"pathfinding-hadi.pdf","submittedAt":"Kemarin, 18:20","score":92,"feedback":"Heuristik dan analisis kompleksitas sangat tepat.","status":"graded"}]'::jsonb),
  ('asg-3', 'Optimasi Query & Indexing PostgreSQL', 'Basis Data Lanjut', 'TI.22.A4', '5 Hari Lagi', 'Studi Kasus',
   '[{"nim":"312210542","name":"Arni Yuniarni","file":"optimasi-db-arni.sql","submittedAt":"Kemarin, 16:00","score":95,"feedback":"Benchmark EXPLAIN ANALYZE lengkap.","status":"graded"}]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.upb_advisees (nim, name, kelas, semester, ipk, sks, krs_status, note) VALUES
  ('312210542', 'Arni Yuniarni', 'TI.22.A4', 6, '3.85', 21, 'pending', 'Mengambil 7 mata kuliah + Kerja Praktik'),
  ('312210543', 'Bagus Pratama', 'TI.22.A4', 6, '3.62', 20, 'approved', 'KRS reguler semester 6'),
  ('312210544', 'Citra Lestari', 'TI.22.A4', 6, '3.74', 22, 'pending', 'Pengajuan tambah 1 matkul pilihan'),
  ('312210545', 'Dimas Wijaya', 'TI.22.A4', 6, '3.28', 18, 'revision', 'Perlu ganti jadwal bentrok Rabu')
ON CONFLICT (nim) DO NOTHING;

INSERT INTO public.upb_gradebook (id, class_key, nim, name, code, course, tugas, uts, uas) VALUES
  ('cls-web:312210542', 'cls-web', '312210542', 'Arni Yuniarni', 'TIF3021', 'Pemrograman Berbasis Web Lanjut', 92, 88, 90),
  ('cls-web:312210543', 'cls-web', '312210543', 'Bagus Pratama', 'TIF3021', 'Pemrograman Berbasis Web Lanjut', 85, 82, 84),
  ('cls-web:312210544', 'cls-web', '312210544', 'Citra Lestari', 'TIF3021', 'Pemrograman Berbasis Web Lanjut', 88, 86, 89),
  ('cls-web:312210545', 'cls-web', '312210545', 'Dimas Wijaya', 'TIF3021', 'Pemrograman Berbasis Web Lanjut', 78, 74, 76),
  ('cls-ai:312210601', 'cls-ai', '312210601', 'Gita Savitri', 'TIF3040', 'Kecerdasan Buatan (AI)', 90, 85, 88),
  ('cls-ai:312210602', 'cls-ai', '312210602', 'Hadi Kusuma', 'TIF3040', 'Kecerdasan Buatan (AI)', 92, 90, 91),
  ('cls-ai:312210603', 'cls-ai', '312210603', 'Intan Permata', 'TIF3040', 'Kecerdasan Buatan (AI)', 80, 78, 82),
  ('cls-db:312210542', 'cls-db', '312210542', 'Arni Yuniarni', 'TIF3086', 'Data Mining & Machine Learning', 95, 90, 92),
  ('cls-db:312210543', 'cls-db', '312210543', 'Bagus Pratama', 'TIF3086', 'Data Mining & Machine Learning', 84, 80, 85)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.upb_payments (id, nim, name, kelas, title, amount, method, date_label, status) VALUES
  ('inv-01', '312210542', 'Arni Yuniarni', 'TI.22.A4', 'UKT Semester 6 (Genap 2025/2026)', 4500000, 'BRI Virtual Account', 'Hari ini, 09:15', 'verified'),
  ('inv-02', '312210543', 'Bagus Pratama', 'TI.22.A4', 'UKT Semester 6 (Genap 2025/2026)', 4500000, 'BCA Virtual Account', 'Hari ini, 11:40', 'pending'),
  ('inv-03', '312210544', 'Citra Lestari', 'TI.22.A4', 'Biaya Praktikum & Lab AI', 350000, 'QRIS Kampus UPB', 'Kemarin, 15:20', 'pending'),
  ('inv-04', '312210545', 'Dimas Wijaya', 'TI.22.A4', 'UKT Semester 6 (Cicilan 2)', 2250000, 'Mandiri VA', '2 Hari Lalu', 'rejected')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.upb_services (id, nim, name, type, detail, date_label, status) VALUES
  ('srv-01', '312210542', 'Arni Yuniarni', 'Legalisir Transkrip Nilai KHS', '3 Lembar Cetak + Stempel Digital', 'Hari ini, 10:05', 'pending'),
  ('srv-02', '312210543', 'Bagus Pratama', 'Surat Keterangan Aktif Kuliah', 'Keperluan Beasiswa Pemda', 'Kemarin, 14:30', 'pending'),
  ('srv-03', '312210544', 'Citra Lestari', 'Surat Pengantar Kerja Praktik', 'Tujuan: PT Telkom Indonesia', '3 Hari Lalu', 'completed')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.upb_announcements (id, title, audience, date_label, body) VALUES
  ('ann-01', 'Batas Akhir Pengisian & Persetujuan KRS Genap', 'Mahasiswa & Dosen Wali', 'Hari ini', 'Mahasiswa wajib menyelesaikan pengisian KRS dan persetujuan PA sebelum 15 Maret 2026.'),
  ('ann-02', 'Jadwal Verifikasi Pembayaran UKT Tahap II', 'Seluruh Mahasiswa', 'Kemarin', 'Bukti transfer manual wajib diunggah agar dapat diverifikasi Biro Keuangan dalam 1x24 jam.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.upb_student_meta (nim, presensi_hadir, presensi_total, announcements_cleared) VALUES
  ('312210542', 54, 56, false),
  ('312210543', 53, 56, false),
  ('312210544', 55, 56, false)
ON CONFLICT (nim) DO NOTHING;
