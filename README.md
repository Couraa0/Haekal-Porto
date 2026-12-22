# Haekal | Portofolio — Finance & Accounting + Bio Link Hub + Admin CMS

Aplikasi web **Portofolio Profesional (Finance, Accounting, Tax & Audit)** untuk **Muhammad Haekal Syamputra** lengkap dengan halaman **Bio Link Hub (`/bio` & subdomain `bio.*`)** serta **Dashboard Admin CMS (`/admin`)** berbasis **React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, dan Supabase**.

## Fitur Utama
1. **100% Dinamis via Admin CMS (Zero Hardcoded Content):**
   - Seluruh teks, SEO title (`Haekal | Portofolio` & `Haekal | Official Link Hub`), status ketersediaan, animasi *typing roles*, metrik statistik, foto profil, file CV PDF, pengalaman, pendidikan, skills/ERP tools, studi kasus keuangan, sertifikasi, kontak, hingga halaman **Bio Link Hub** dikelola penuh dari database Supabase melalui `/admin`.
2. **Halaman Bio Link Hub (`/bio` & Subdomain `bio.*`):**
   - Desain **Modern Corporate ID Card** bertema Hijau–Putih yang ringan dan cepat di mobile.
   - Mendukung **Save Contact (vCard `.vcf`)**, **Download CV PDF**, **QR Code Modal** multi-target (Portofolio, LinkedIn, WhatsApp, Email + Unduh PNG), kartu link **Tap / Swipe to Open** 1 baris rapi, serta **Featured Highlights Carousel** (Studi Kasus & Sertifikasi Pilihan).
   - Otomatis menampilkan Bio Link Hub saat diakses melalui subdomain `bio.*` (misal `bio.domainanda.com`).
3. **Siap Deploy ke Vercel:**
   - Dilengkapi [`vercel.json`](./vercel.json), Open Graph image [`public/og-haekal.svg`](./public/og-haekal.svg), dan [`public/robots.txt`](./public/robots.txt).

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
VITE_SUPABASE_ANON_KEY=anon-public-key-anda
```

### 3. Jalankan SQL Schema & Seeder di Supabase
1. Buka **Supabase Dashboard -> SQL Editor -> New Query**.
2. Salin seluruh isi [`supabase/schema.sql`](./supabase/schema.sql), tempelkan, lalu klik **Run**.
   - Otomatis membuat 10 tabel (`site_profile`, `project_categories`, `projects`, `experiences`, `educations`, `skills`, `certifications`, `messages`, `bio_settings`, `bio_links`), bucket Storage `portfolio-assets`, policy RLS, serta seed data **Muhammad Haekal Syamputra** bertema Finance & Accounting.

### 4. Buat Akun Admin di Supabase Auth
1. Buka **Supabase Dashboard -> Authentication -> Users**.
2. Klik **Add user -> Create new user**, masukkan **Email** & **Password**, centang **Auto Confirm User**, lalu klik **Create user**.
3. Login melalui `/login` untuk mengelola konten di `/admin` dan `/admin/bio`.

### 5. Menjalankan Server Development
```bash
npm run dev
```
- **Landing Page Portofolio:** `http://localhost:5173/`
- **Bio Link Hub:** `http://localhost:5173/bio`
- **Dashboard Admin CMS:** `http://localhost:5173/admin`

---

## Panduan Deploy ke Vercel (Termasuk Subdomain `bio.*`)

1. Push repository proyek ini ke **GitHub / GitLab / Bitbucket**.
2. Buka [Vercel Dashboard](https://vercel.com/new) -> **Import Project**.
3. Pastikan konfigurasi build Vercel terdeteksi otomatis:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Pada bagian **Environment Variables** di Vercel, tambahkan:
   - `VITE_SUPABASE_URL` = URL proyek Supabase Anda
   - `VITE_SUPABASE_ANON_KEY` = Anon public key Supabase Anda
5. Klik **Deploy**. File `vercel.json` sudah mengatur SPA rewrite sehingga rute `/bio`, `/login`, dan `/admin/*` langsung berjalan tanpa error 404.
6. *(Opsional — Setup Subdomain `bio.*`)*:
   - Buka **Project Settings -> Domains** di Vercel.
   - Tambahkan domain utama Anda (misal `haekal.my.id`) **dan** subdomain `bio.haekal.my.id` ke project Vercel yang sama.
   - Aplikasi akan otomatis mendeteksi hostname `bio.*` dan langsung menampilkan halaman **Bio Link Hub** di root subdomain tersebut!
