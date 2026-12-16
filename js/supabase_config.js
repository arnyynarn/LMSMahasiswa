/**
 * Konfigurasi Koneksi Supabase untuk Portal Akademik & Smart LMS UPB
 *
 * Cara mengisi:
 * 1. Buka Project Supabase Anda -> Project Settings -> Data API / API Keys.
 * 2. Salin Project URL dan anon/publishable key ke bawah ini.
 * 3. Jalankan file supabase_schema.sql sekali di SQL Editor Supabase.
 *
 * Jika dibiarkan kosong, aplikasi otomatis berjalan dalam mode data dummy lokal.
 */
window.UPB_SUPABASE_CONFIG = {
  url: 'https://fgjqmrsyvyswcqvprmfu.supabase.co/rest/v1/',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZnanFtcnN5dnlzd2NxdnBybWZ1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0MzA1MjMsImV4cCI6MjExMzAwNjUyM30.8hiyuSCcaGknH_DwOd_wkPS_dE-hEtDrDDydDETxEL8',
  storageBucket: 'upb-tugas'
};
