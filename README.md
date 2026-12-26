# Haekal | Portofolio — Finance & Accounting + Bio Link Hub + Admin CMS

Aplikasi web **Portofolio Profesional (Finance, Accounting, Tax & Audit)** untuk **Muhammad Haekal Syamputra** (`mhaekal.my.id`) lengkap dengan halaman **Bio Link Hub (`bio.mhaekal.my.id` / `/bio`)** serta **Dashboard Admin CMS (`/admin`)**.

---

## Tech Stack

### Frontend
- **React 18** + **TypeScript 5** — UI modular berbasis komponen dengan type-safety penuh.
- **Vite 6** — Bundler cepat dengan HMR dan optimasi chunk produksi.
- **Tailwind CSS 3** + **PostCSS** — Utility-first styling dengan tema *Executive Emerald Green*.
- **React Router DOM 6** — SPA routing untuk `/`, `/bio`, `/login`, `/admin/*`, dan halaman `404`.
- **Framer Motion** — Animasi halus, 3D flip ID card, swipe-to-open card links, dan modal konfirmasi.
- **Lucide React** — Ikon vektor ringan dan konsisten.
- **qrcode.react** — Generator QR Code dinamis pada Bio Hub.

### Backend, Database, Auth & Storage
- **Supabase (PostgreSQL)** — Database relasional untuk seluruh konten CMS, pesan masuk (`messages`), dan analitik/keamanan (`website_logs`).
- **Supabase Auth + Dual Login** — Autentikasi email/password via Supabase Auth (berdampingan dengan login admin lokal).
- **Supabase Storage (`portfolio-assets`)** — Penyimpanan foto profil, CV PDF, thumbnail proyek, logo, dan sertifikat.
- **Local CMS Fallback (`localStorage`)** — Fallback otomatis anti-error `401` bila Supabase belum terkonfigurasi.

### Notifikasi Email & Anti-Spam
- **EmailJS REST API** (tanpa dependensi npm tambahan) — Notifikasi pesan masuk otomatis ke email pemilik lengkap dengan template HTML ([`emailjs-template.html`](./emailjs-template.html)).
- **Honeypot & Cooldown Rate-Limit** — Perlindungan spam bot dan pembatasan kirim ulang 30 detik pada formulir kontak.

### SEO, PWA & Deployment
- **Dynamic SEO Helper** ([`src/lib/seo.ts`](./src/lib/seo.ts)) — `canonical`, Open Graph, Twitter Card, `robots`, dan JSON-LD (`WebSite` + `Person`).
- **Sitemap & Robots** — [`public/sitemap.xml`](./public/sitemap.xml), [`public/robots.txt`](./public/robots.txt), dan Open Graph banner [`public/OG-Banner.png`](./public/OG-Banner.png).
- **Lightweight PWA** — [`public/manifest.webmanifest`](./public/manifest.webmanifest), Service Worker ([`public/sw.js`](./public/sw.js)), ikon `192x192` / `512x512` / `apple-touch-icon`, dan popup install ringan.
- **Vercel** — Hosting dengan SPA rewrites & cache headers ([`vercel.json`](./vercel.json)) serta deteksi otomatis subdomain `bio.*`.

---

## Fitur Utama
1. **100% Dinamis via Admin CMS (`/admin`):**
   - Sidebar collapsible dengan sub-menu rapi untuk **Profil & Landing** (`Brand & SEO`, `Hero & CV`, `Metrik Utama`, `Tentang Saya`, `Judul Section`, `Kontak & Footer`) dan **Bio Hub Manager** (`Daftar Bio Links`, `ID Card & Tampilan`).
   - **Monitoring Database & Storage Supabase** langsung di halaman Overview (`/admin`).
   - **Website Logs & Keamanan (`/admin/logs`)** dengan KPI pengunjung, pengunjung unik, filter rentang waktu (`Hari Ini`, `7 Hari`, `30 Hari`, `Semua`), grafik 7 hari, breakdown halaman & perangkat, serta log keamanan.
   - **Kotak Masuk Pesan (`/admin/messages`)** dengan input nomor telepon opsional & tombol **Balas via WhatsApp** otomatis (aktif bila nomor diisi, disabled bila kosong).
   - **Modal Konfirmasi Custom** (tanpa `window.confirm` bawaan browser).
2. **Bio Link Hub (`/bio` & Subdomain `bio.mhaekal.my.id`):**
   - Tema emerald halftone, ID card 3D **click-anywhere to flip**, **Save Contact (vCard `.vcf`)**, **View Resume**, **QR Code Modal**, kartu link **swipe kiri/kanan untuk membuka**, dan **Featured Highlights Carousel**.
3. **Halaman 404 Khusus:**
   - Tampilan 404 bertema emerald dengan navigasi cepat ke Portofolio dan Bio Hub.

---

## Panduan Setup Lokal

### 1. Instalasi Dependensi
```bash
npm install
```

### 2. Konfigurasi `.env`
Salin `.env.example` menjadi `.env`:
```env
VITE_SUPABASE_URL=https://project-id-anda.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_atau_anon_key_anda

# Opsional — Notifikasi email pesan masuk via EmailJS
VITE_EMAILJS_SERVICE_ID=service_xxxxxxx
VITE_EMAILJS_TEMPLATE_ID=template_xxxxxxx
VITE_EMAILJS_PUBLIC_KEY=xxxxxxxxxxxxxxx
```
> **Penting:** Gunakan **`sb_publishable_*`** (atau `anon` public key), **jangan** gunakan `sb_secret_*` / `service_role` di variabel `VITE_`.

### 3. Setup Database Supabase
- **Database baru:** Jalankan seluruh isi [`supabase/schema.sql`](./supabase/schema.sql) di **Supabase Dashboard → SQL Editor → New Query**.
- **Database lama (sudah ada isi):** Jalankan [`supabase/migrations_add_logs_and_phone.sql`](./supabase/migrations_add_logs_and_phone.sql) untuk menambah tabel `website_logs` tanpa menghapus data yang ada.

### 4. Buat Akun Admin di Supabase Auth
1. Buka **Supabase Dashboard → Authentication → Users**.
2. Klik **Add user → Create new user**, isi **Email** & **Password**, centang **Auto Confirm User**.
3. Login melalui `/login` menggunakan tab **Supabase Auth** (atau tab **Admin Lokal**).

### 5. Menjalankan Server Development
```bash
npm run dev
```
- **Landing Page:** `http://localhost:5173/`
- **Bio Link Hub:** `http://localhost:5173/bio`
- **Admin CMS:** `http://localhost:5173/admin`
- **Website Logs:** `http://localhost:5173/admin/logs`

---

## Deploy ke Vercel
1. Push repository ke GitHub/GitLab/Bitbucket dan import di [Vercel](https://vercel.com/new).
2. Pastikan Build Command `npm run build` dan Output Directory `dist`.
3. Tambahkan seluruh variabel `VITE_SUPABASE_*` dan `VITE_EMAILJS_*` di **Project Settings → Environment Variables**.
4. *(Opsional)* Tambahkan domain utama (`mhaekal.my.id`) dan subdomain (`bio.mhaekal.my.id`) di **Project Settings → Domains** — aplikasi otomatis menyajikan Bio Link Hub di subdomain `bio.*`.
