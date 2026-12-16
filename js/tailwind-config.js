/**
 * tailwind-config.js
 * Token desain bersama — dipakai di SEMUA halaman via:
 *   <script src="js/tailwind-config.js"></script>
 * Letakkan SETELAH <script src="https://cdn.tailwindcss.com"></script>
 */
tailwind.config = {
  theme: {
    extend: {
      /* ── Font ─────────────────────────────────────────────── */
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif']
      },

      /* ── Warna ────────────────────────────────────────────── */
      colors: {
        // Utama: indigo
        primary: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          500: '#6366f1',
          600: '#4f46e5',  // aksen utama
          700: '#4338ca',  // hover
          800: '#3730a3',
        },
        // Netral: slate
        neutral: {
          0:   '#ffffff',
          50:  '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          400: '#94a3b8',
          500: '#64748b',
          700: '#334155',
          900: '#0f172a',
        },
        // Semantik
        success: { 50: '#f0fdf4', 100: '#dcfce7', 500: '#22c55e', 700: '#15803d' },
        danger:  { 50: '#fff1f2', 100: '#ffe4e6', 500: '#ef4444', 700: '#b91c1c' },
        warning: { 50: '#fffbeb', 100: '#fef3c7', 500: '#f59e0b', 700: '#b45309' },
        // Latar
        canvas: '#f8fafc',
      },

      /* ── Radius ───────────────────────────────────────────── */
      borderRadius: {
        xl:  '0.75rem',  // 12px — komponen kecil (badge, input)
        '2xl': '1rem',   // 16px — kartu
        '3xl': '1.5rem', // 24px — panel besar
      },

      /* ── Bayangan (1 level) ───────────────────────────────── */
      boxShadow: {
        sm:   '0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.06)',
        card: '0 2px 8px -2px rgb(79 70 229 / 0.08), 0 1px 4px -1px rgb(0 0 0 / 0.05)',
      },

      /* ── Skala teks ───────────────────────────────────────── */
      // Pakai skala bawaan Tailwind: text-sm=14px, text-base=16px,
      // text-xl=20px, text-2xl=24px, text-3xl=30px
    }
  }
};
