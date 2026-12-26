-- ============================================================================
-- FINANCE & ACCOUNTING PORTFOLIO + BIO LINK HUB + ADMIN CMS
-- SUPABASE SCHEMA, RLS POLICIES, STORAGE & SEED DATA
-- Jalankan seluruh isi file ini di Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. TABEL: site_profile (Singleton Row: id = 1)
-- ----------------------------------------------------------------------------
create table if not exists public.site_profile (
  id integer primary key default 1 check (id = 1),
  navbar_brand text not null default 'Haekal',
  seo_title text not null default 'Haekal | Portofolio',

  -- Hero Section
  availability_active boolean not null default true,
  availability_text text not null default 'Open for Opportunities — Finance, Accounting & Tax',
  full_name text not null default 'Muhammad Haekal Syamputra',
  typing_roles text[] not null default array['Accounting Staff', 'Financial Analyst', 'Tax Specialist', 'Budgeting & Audit'],
  hero_headline text not null default 'Menyajikan Laporan Keuangan Akurat, Kepatuhan Pajak Optimal & Analisis Finansial Berbasis Data',
  hero_description text not null default 'Profesional Akuntansi & Keuangan yang berfokus pada penyusunan laporan keuangan sesuai PSAK/IFRS, manajemen perpajakan korporasi, pengendalian internal, serta pemodelan finansial untuk mendukung pertumbuhan bisnis yang sehat.',
  primary_cta_text text not null default 'Lihat Studi Kasus',
  primary_cta_link text not null default '#projects',
  secondary_cta_text text not null default 'Hubungi Saya',
  secondary_cta_link text not null default '#contact',
  cv_button_text text not null default 'Download CV',
  profile_photo_url text not null default '',
  cv_file_url text not null default '',
  metrics jsonb not null default '[]'::jsonb,

  -- About Section
  about_badge text not null default 'Profil Profesional',
  about_title text not null default 'Dedikasi pada Integritas Angka, Kepatuhan PSAK & Efisiensi Fiskal',
  about_description text not null default '',
  about_highlights jsonb not null default '[]'::jsonb,

  -- Dynamic Section Headers
  skills_badge text not null default 'Kompetensi & Instrumen',
  skills_title text not null default 'Keahlian Akuntansi & Software Keuangan',
  skills_subtitle text not null default 'Penguasaan standar pelaporan keuangan, regulasi perpajakan Indonesia, serta ekosistem ERP dan otomasi spreadsheet modern.',

  experience_badge text not null default 'Rekam Jejak Karier',
  experience_title text not null default 'Pengalaman Kerja & Riwayat Pendidikan',
  experience_subtitle text not null default 'Perjalanan profesional di bidang akuntansi korporasi, audit eksternal KAP, serta fondasi akademik akuntansi.',

  projects_badge text not null default 'Portofolio & Studi Kasus',
  projects_title text not null default 'Studi Kasus Keuangan, Pajak & Audit',
  projects_subtitle text not null default 'Dokumentasi proyek nyata dalam optimalisasi closing laporan keuangan, efisiensi kepatuhan pajak, audit internal, dan financial modeling.',

  certifications_badge text not null default 'Kredensial Resmi',
  certifications_title text not null default 'Sertifikasi Profesi & Lisensi',
  certifications_subtitle text not null default 'Validasi kompetensi resmi di bidang perpajakan, software akuntansi, dan analisis keuangan korporat.',

  -- Contact & Footer
  contact_badge text not null default 'Kolaborasi & Rekrutmen',
  contact_title text not null default 'Mari Diskusikan Kebutuhan Finance & Accounting Tim Anda',
  contact_subtitle text not null default 'Terbuka untuk peluang karier full-time, diskusi proyek konsultasi pembukuan, penyusunan laporan keuangan, maupun kepatuhan pajak perusahaan.',
  email text not null default 'haekal.syamputra@finance.id',
  whatsapp text not null default '6281234567890',
  linkedin_url text not null default 'https://linkedin.com/in/haekalsyamputra',
  linkedin_label text not null default 'linkedin.com/in/haekalsyamputra',
  location text not null default 'Jakarta Selatan, Indonesia',
  footer_tagline text not null default 'Integritas pelaporan keuangan, kepatuhan perpajakan terukur, dan analisis bisnis strategis.',
  footer_copyright text not null default '© 2026 Muhammad Haekal Syamputra. Seluruh hak cipta dilindungi.',
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. TABEL: project_categories
-- ----------------------------------------------------------------------------
create table if not exists public.project_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. TABEL: projects (Case Studies Keuangan)
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.project_categories(id) on delete set null,
  title text not null,
  summary text not null,
  detail_content text not null default '',
  result_metric text not null default '',
  tools text[] not null default '{}',
  thumbnail_url text not null default '',
  attachment_url text not null default '',
  attachment_label text not null default 'Lihat Lampiran Studi Kasus',
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. TABEL: experiences (Pengalaman Kerja / Magang)
-- ----------------------------------------------------------------------------
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  role_title text not null,
  company_name text not null,
  employment_type text not null default 'Full-time',
  location text not null default '',
  period text not null,
  logo_url text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. TABEL: educations (Pendidikan)
-- ----------------------------------------------------------------------------
create table if not exists public.educations (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  degree text not null,
  gpa text not null default '',
  period text not null,
  logo_url text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. TABEL: skills (Skills & Accounting Software Tools)
-- ----------------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  name text not null,
  level_badge text not null default 'Advanced',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. TABEL: certifications (Sertifikasi & Lisensi Profesi)
-- ----------------------------------------------------------------------------
create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  issuer text not null,
  issue_year text not null,
  credential_id text not null default '',
  credential_url text not null default '',
  image_url text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 8. TABEL: messages (Kotak Masuk Pesan Pengunjung)
-- ----------------------------------------------------------------------------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  sender_email text not null,
  sender_phone text not null default '',
  subject text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Migrasi aman untuk database lama agar kolom sender_phone tersedia
alter table public.messages
  add column if not exists sender_phone text not null default '';

-- ----------------------------------------------------------------------------
-- 9. TABEL: bio_settings (Singleton Row: id = 1 — Pengaturan Bio Link Hub /bio)
-- ----------------------------------------------------------------------------
create table if not exists public.bio_settings (
  id integer primary key default 1 check (id = 1),
  seo_title text not null default 'Haekal | Official Link Hub',
  hub_badge_text text not null default 'Official Link Hub',
  id_badge_code text not null default 'ID · FIN-2026',
  status_active boolean not null default true,
  status_text text not null default 'Open to Work / Opportunities',
  location_override text not null default 'Jakarta, Indonesia',

  -- Main Website Featured Banner Card
  main_card_badge text not null default 'MAIN WEBSITE',
  main_card_title text not null default 'Portofolio Finance & Accounting',
  main_card_description text not null default 'Studi kasus laporan keuangan, pajak & audit',
  main_card_url text not null default '/',

  -- Section Headers
  links_section_title text not null default 'Official Links',
  links_section_badge text not null default 'Tap / Swipe to Open',
  highlights_section_title text not null default 'Featured Highlights',
  highlights_section_badge text not null default 'Swipe / Arrow',

  -- vCard (.vcf) Contact Information
  vcard_full_name text not null default 'Muhammad Haekal Syamputra',
  vcard_title text not null default 'Finance & Accounting Specialist',
  vcard_org text not null default 'Corporate Finance, Accounting & Tax',
  vcard_email text not null default 'haekal.syamputra@finance.id',
  vcard_phone text not null default '+6281234567890',
  vcard_url text not null default '',
  vcard_note text not null default 'Finance, Accounting, Tax (Brevet A & B) & Audit Professional',

  -- Visibility Toggles
  show_qr_button boolean not null default true,
  show_vcard_button boolean not null default true,
  show_cv_button boolean not null default true,
  show_featured_highlights boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 10. TABEL: bio_links (Daftar Kartu Link di Halaman /bio)
-- ----------------------------------------------------------------------------
create table if not exists public.bio_links (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null,
  url text not null default '',
  icon_key text not null default 'globe',
  accent_color text not null default 'emerald',
  use_profile_cv boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- SCHEMA GRANTS & ROW LEVEL SECURITY (RLS) POLICIES
-- Mengizinkan role `anon` & `authenticated` agar terhindar dari 401 Unauthorized
-- termasuk saat menggunakan login Admin sementara (hardcoded auth).
-- ============================================================================

grant usage on schema public to anon, authenticated;
grant all privileges on all tables in schema public to anon, authenticated;
grant all privileges on all sequences in schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on sequences to anon, authenticated;

alter table public.site_profile enable row level security;
alter table public.project_categories enable row level security;
alter table public.projects enable row level security;
alter table public.experiences enable row level security;
alter table public.educations enable row level security;
alter table public.skills enable row level security;
alter table public.certifications enable row level security;
alter table public.messages enable row level security;
alter table public.bio_settings enable row level security;
alter table public.bio_links enable row level security;

-- 1) site_profile policies
drop policy if exists "Public can read site_profile" on public.site_profile;
create policy "Public can read site_profile"
  on public.site_profile for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated can insert site_profile" on public.site_profile;
create policy "Authenticated can insert site_profile"
  on public.site_profile for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated can update site_profile" on public.site_profile;
create policy "Authenticated can update site_profile"
  on public.site_profile for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can delete site_profile" on public.site_profile;
create policy "Authenticated can delete site_profile"
  on public.site_profile for delete
  to anon, authenticated
  using (true);

-- 2) project_categories policies
drop policy if exists "Public can read project_categories" on public.project_categories;
create policy "Public can read project_categories"
  on public.project_categories for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated can insert project_categories" on public.project_categories;
create policy "Authenticated can insert project_categories"
  on public.project_categories for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated can update project_categories" on public.project_categories;
create policy "Authenticated can update project_categories"
  on public.project_categories for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can delete project_categories" on public.project_categories;
create policy "Authenticated can delete project_categories"
  on public.project_categories for delete
  to anon, authenticated
  using (true);

-- 3) projects policies
drop policy if exists "Public can read projects" on public.projects;
create policy "Public can read projects"
  on public.projects for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated can insert projects" on public.projects;
create policy "Authenticated can insert projects"
  on public.projects for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated can update projects" on public.projects;
create policy "Authenticated can update projects"
  on public.projects for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can delete projects" on public.projects;
create policy "Authenticated can delete projects"
  on public.projects for delete
  to anon, authenticated
  using (true);

-- 4) experiences policies
drop policy if exists "Public can read experiences" on public.experiences;
create policy "Public can read experiences"
  on public.experiences for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated can insert experiences" on public.experiences;
create policy "Authenticated can insert experiences"
  on public.experiences for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated can update experiences" on public.experiences;
create policy "Authenticated can update experiences"
  on public.experiences for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can delete experiences" on public.experiences;
create policy "Authenticated can delete experiences"
  on public.experiences for delete
  to anon, authenticated
  using (true);

-- 5) educations policies
drop policy if exists "Public can read educations" on public.educations;
create policy "Public can read educations"
  on public.educations for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated can insert educations" on public.educations;
create policy "Authenticated can insert educations"
  on public.educations for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated can update educations" on public.educations;
create policy "Authenticated can update educations"
  on public.educations for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can delete educations" on public.educations;
create policy "Authenticated can delete educations"
  on public.educations for delete
  to anon, authenticated
  using (true);

-- 6) skills policies
drop policy if exists "Public can read skills" on public.skills;
create policy "Public can read skills"
  on public.skills for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated can insert skills" on public.skills;
create policy "Authenticated can insert skills"
  on public.skills for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated can update skills" on public.skills;
create policy "Authenticated can update skills"
  on public.skills for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can delete skills" on public.skills;
create policy "Authenticated can delete skills"
  on public.skills for delete
  to anon, authenticated
  using (true);

-- 7) certifications policies
drop policy if exists "Public can read certifications" on public.certifications;
create policy "Public can read certifications"
  on public.certifications for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated can insert certifications" on public.certifications;
create policy "Authenticated can insert certifications"
  on public.certifications for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated can update certifications" on public.certifications;
create policy "Authenticated can update certifications"
  on public.certifications for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can delete certifications" on public.certifications;
create policy "Authenticated can delete certifications"
  on public.certifications for delete
  to anon, authenticated
  using (true);

-- 8) messages policies
drop policy if exists "Public can submit messages" on public.messages;
create policy "Public can submit messages"
  on public.messages for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated can read messages" on public.messages;
create policy "Authenticated can read messages"
  on public.messages for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated can update messages" on public.messages;
create policy "Authenticated can update messages"
  on public.messages for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can delete messages" on public.messages;
create policy "Authenticated can delete messages"
  on public.messages for delete
  to anon, authenticated
  using (true);

-- 9) bio_settings policies
drop policy if exists "Public can read bio_settings" on public.bio_settings;
create policy "Public can read bio_settings"
  on public.bio_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated can insert bio_settings" on public.bio_settings;
create policy "Authenticated can insert bio_settings"
  on public.bio_settings for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated can update bio_settings" on public.bio_settings;
create policy "Authenticated can update bio_settings"
  on public.bio_settings for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can delete bio_settings" on public.bio_settings;
create policy "Authenticated can delete bio_settings"
  on public.bio_settings for delete
  to anon, authenticated
  using (true);

-- 10) bio_links policies
drop policy if exists "Public can read bio_links" on public.bio_links;
create policy "Public can read bio_links"
  on public.bio_links for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated can insert bio_links" on public.bio_links;
create policy "Authenticated can insert bio_links"
  on public.bio_links for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated can update bio_links" on public.bio_links;
create policy "Authenticated can update bio_links"
  on public.bio_links for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated can delete bio_links" on public.bio_links;
create policy "Authenticated can delete bio_links"
  on public.bio_links for delete
  to anon, authenticated
  using (true);

-- ============================================================================
-- SUPABASE STORAGE BUCKET: portfolio-assets (Public Read & CMS Write)
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('portfolio-assets', 'portfolio-assets', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read access for portfolio-assets" on storage.objects;
create policy "Public read access for portfolio-assets"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio-assets');

drop policy if exists "Authenticated upload to portfolio-assets" on storage.objects;
create policy "Authenticated upload to portfolio-assets"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'portfolio-assets');

drop policy if exists "Authenticated update in portfolio-assets" on storage.objects;
create policy "Authenticated update in portfolio-assets"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'portfolio-assets')
  with check (bucket_id = 'portfolio-assets');

drop policy if exists "Authenticated delete from portfolio-assets" on storage.objects;
create policy "Authenticated delete from portfolio-assets"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'portfolio-assets');

-- ============================================================================
-- SEED DATA AWAL — MUHAMMAD HAEKAL SYAMPUTRA (FINANCE & ACCOUNTING)
-- ============================================================================

insert into public.site_profile (
  id,
  navbar_brand,
  seo_title,
  availability_active,
  availability_text,
  full_name,
  typing_roles,
  hero_headline,
  hero_description,
  primary_cta_text,
  primary_cta_link,
  secondary_cta_text,
  secondary_cta_link,
  cv_button_text,
  profile_photo_url,
  cv_file_url,
  metrics,
  about_badge,
  about_title,
  about_description,
  about_highlights,
  skills_badge,
  skills_title,
  skills_subtitle,
  experience_badge,
  experience_title,
  experience_subtitle,
  projects_badge,
  projects_title,
  projects_subtitle,
  certifications_badge,
  certifications_title,
  certifications_subtitle,
  contact_badge,
  contact_title,
  contact_subtitle,
  email,
  whatsapp,
  linkedin_url,
  linkedin_label,
  location,
  footer_tagline,
  footer_copyright
) values (
  1,
  'Haekal',
  'Haekal | Portofolio',
  true,
  'Open for Opportunities — Accounting, Tax & Financial Analysis',
  'Muhammad Haekal Syamputra',
  array['Accounting Staff', 'Financial Analyst', 'Tax Specialist', 'Budgeting & Audit'],
  'Menyajikan Laporan Keuangan Akurat, Kepatuhan Pajak Optimal & Analisis Finansial Berbasis Data',
  'Lulusan Akuntansi berpengalaman di bidang pelaporan keuangan korporasi (PSAK/IFRS), rekonsiliasi perpajakan (Brevet A & B), audit laporan keuangan, serta pemodelan anggaran untuk mendukung keputusan bisnis yang presisi.',
  'Lihat Studi Kasus',
  '#projects',
  'Hubungi Saya',
  '#contact',
  'Download CV',
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 680" fill="none"><defs><linearGradient id="bg" x1="0" y1="0" x2="600" y2="680" gradientUnits="userSpaceOnUse"><stop stop-color="%23ECFDF5"/><stop offset="1" stop-color="%23D1FAE5"/></linearGradient><linearGradient id="suit" x1="160" y1="420" x2="440" y2="680" gradientUnits="userSpaceOnUse"><stop stop-color="%230F172A"/><stop offset="1" stop-color="%231E293B"/></linearGradient></defs><rect width="600" height="680" rx="36" fill="url(%23bg)"/><circle cx="490" cy="110" r="130" fill="%23A7F3D0" fill-opacity="0.45"/><circle cx="90" cy="560" r="150" fill="%236EE7B7" fill-opacity="0.3"/><rect x="48" y="52" width="190" height="72" rx="16" fill="white" stroke="%23A7F3D0"/><text x="70" y="83" fill="%23059669" font-family="sans-serif" font-size="13" font-weight="700">ACCURACY RATE</text><text x="70" y="109" fill="%230F172A" font-family="sans-serif" font-size="22" font-weight="800">99.8% PSAK</text><path d="M120 680C128 532 204 468 300 468C396 468 472 532 480 680H120Z" fill="url(%23suit)"/><path d="M262 468L300 575L338 468H262Z" fill="white"/><path d="M293 492H307L314 580L300 600L286 580L293 492Z" fill="%23059669"/><rect x="266" y="388" width="68" height="96" rx="30" fill="%23F1C29B"/><circle cx="300" cy="296" r="102" fill="%23F6CBA6"/><path d="M198 286C198 214 242 174 304 174C364 174 404 214 402 282C384 246 352 232 302 232C254 232 218 250 198 286Z" fill="%230F172A"/><rect x="372" y="520" width="184" height="84" rx="16" fill="white" stroke="%23A7F3D0"/><text x="394" y="553" fill="%23475569" font-family="sans-serif" font-size="13" font-weight="600">Brevet Pajak A &amp; B</text><text x="394" y="582" fill="%23047857" font-family="sans-serif" font-size="19" font-weight="800">Verified Finance</text></svg>',
  '#contact',
  '[
    {"value": "3+ Tahun", "label": "Pengalaman Finance & Audit"},
    {"value": "120+", "label": "Laporan Keuangan Diselesaikan"},
    {"value": "4 Lisensi", "label": "Sertifikasi Pajak & Akuntansi"},
    {"value": "99.8%", "label": "Akurasi Rekonsiliasi & Audit"}
  ]'::jsonb,
  'Profil Profesional',
  'Dedikasi pada Integritas Angka, Kepatuhan PSAK & Efisiensi Fiskal',
  E'Saya adalah praktisi Finance & Accounting dengan latar belakang kuat dalam siklus akuntansi penuh (full-cycle accounting), penyusunan laporan keuangan sesuai PSAK/IFRS, pengelolaan kepatuhan perpajakan korporasi, serta evaluasi pengendalian internal.\n\nTerbiasa bekerja dengan tenggat monthly/year-end closing yang ketat, saya memadukan ketelitian analitis dengan pemanfaatan ERP (SAP, Accurate, Jurnal.id) serta otomasi Excel/VBA dan Power BI agar data keuangan tidak hanya patuh aturan, tetapi juga menjadi insight strategis bagi manajemen.',
  '[
    {
      "title": "Full-Cycle Financial Reporting (PSAK & IFRS)",
      "description": "Pengelolaan jurnal harian, buku besar, jadwal penyusutan aset tetap, rekonsiliasi bank multi-mata uang, hingga laporan keuangan konsolidasi."
    },
    {
      "title": "Kepatuhan & Rekonsiliasi Perpajakan",
      "description": "Perhitungan, ekualisasi objek pajak, rekonsiliasi fiskal, dan pelaporan PPh Pasal 21, 23, 4(2), 25/29, serta PPN melalui e-Faktur, e-Bupot & Coretax."
    },
    {
      "title": "Audit Internal, Budgeting & Cost Control",
      "description": "Analisis varians anggaran (budget vs actual), pengujian kepatuhan SOP pengeluaran, dan identifikasi efisiensi biaya operasional."
    },
    {
      "title": "Otomasi Spreadsheet & Sistem ERP",
      "description": "Transformasi proses rekonsiliasi manual menggunakan Advanced Excel (Power Query, VBA Macro), SAP FICO, Accurate Online, dan Power BI."
    }
  ]'::jsonb,
  'Kompetensi & Instrumen',
  'Keahlian Akuntansi & Software Keuangan',
  'Penguasaan standar akuntansi keuangan, regulasi perpajakan nasional, metodologi audit, serta perangkat lunak ERP dan analitik modern.',
  'Rekam Jejak Karier',
  'Pengalaman Kerja & Riwayat Pendidikan',
  'Kombinasi pengalaman praktis di korporasi dan Kantor Akuntan Publik (KAP) beserta landasan akademik akuntansi.',
  'Portofolio & Studi Kasus',
  'Studi Kasus Keuangan, Perpajakan & Audit',
  'Rangkaian proyek terpilih yang menunjukkan dampak nyata dalam percepatan tutup buku, kepatuhan pajak, audit, dan pemodelan bisnis.',
  'Kredensial Resmi',
  'Sertifikasi Profesi & Lisensi',
  'Sertifikasi resmi yang memvalidasi keahlian teknis perpajakan, sistem akuntansi terkomputerisasi, dan analisis finansial.',
  'Kolaborasi & Rekrutmen',
  'Mari Diskusikan Kebutuhan Finance & Accounting Tim Anda',
  'Saya terbuka untuk peluang karier full-time di bidang Accounting, Tax, Internal Audit, maupun Financial Analysis, serta kolaborasi profesional lainnya.',
  'haekal.syamputra@finance.id',
  '6281234567890',
  'https://linkedin.com/in/haekalsyamputra',
  'linkedin.com/in/haekalsyamputra',
  'Jakarta Selatan, Indonesia',
  'Menjaga akurasi pembukuan, kepatuhan perpajakan, dan ketajaman analisis finansial perusahaan.',
  '© 2026 Muhammad Haekal Syamputra. Seluruh hak cipta dilindungi.'
) on conflict (id) do update set
  navbar_brand = excluded.navbar_brand,
  seo_title = excluded.seo_title,
  full_name = excluded.full_name,
  email = excluded.email,
  linkedin_url = excluded.linkedin_url,
  linkedin_label = excluded.linkedin_label,
  footer_copyright = excluded.footer_copyright;

-- Seed Bio Settings (Singleton id = 1)
insert into public.bio_settings (
  id,
  seo_title,
  hub_badge_text,
  id_badge_code,
  status_active,
  status_text,
  location_override,
  main_card_badge,
  main_card_title,
  main_card_description,
  main_card_url,
  links_section_title,
  links_section_badge,
  highlights_section_title,
  highlights_section_badge,
  vcard_full_name,
  vcard_title,
  vcard_org,
  vcard_email,
  vcard_phone,
  vcard_url,
  vcard_note,
  show_qr_button,
  show_vcard_button,
  show_cv_button,
  show_featured_highlights
) values (
  1,
  'Haekal | Official Link Hub',
  'Official Link Hub',
  'ID · FIN-2026',
  true,
  'Open to Work / Opportunities',
  'Jakarta Selatan, Indonesia',
  'MAIN WEBSITE',
  'Portofolio Finance & Accounting',
  'Studi kasus laporan keuangan, pajak & audit',
  '/',
  'Official Links',
  'Tap / Swipe to Open',
  'Featured Highlights',
  'Swipe / Arrow',
  'Muhammad Haekal Syamputra',
  'Finance & Accounting Specialist',
  'Corporate Finance, Accounting & Tax',
  'haekal.syamputra@finance.id',
  '+6281234567890',
  '',
  'Finance, Accounting, Tax (Brevet A & B) & Audit Professional',
  true,
  true,
  true,
  true
) on conflict (id) do nothing;

-- Seed Bio Links (hanya jika tabel bio_links masih kosong)
do $$
begin
  if not exists (select 1 from public.bio_links limit 1) then
    insert into public.bio_links (title, subtitle, url, icon_key, accent_color, use_profile_cv, is_active, sort_order)
    values
    (
      'LinkedIn Profesional',
      'linkedin.com/in/haekalsyamputra',
      'https://linkedin.com/in/haekalsyamputra',
      'linkedin',
      'blue',
      false,
      true,
      1
    ),
    (
      'Email Resmi',
      'haekal.syamputra@finance.id',
      'mailto:haekal.syamputra@finance.id',
      'mail',
      'emerald',
      false,
      true,
      2
    ),
    (
      'WhatsApp Langsung',
      '+62 812-3456-7890 • Fast Response',
      'https://wa.me/6281234567890',
      'whatsapp',
      'forest',
      false,
      true,
      3
    ),
    (
      'Download CV (PDF)',
      'Resume terbaru Finance, Tax & Audit',
      '/#contact',
      'file-text',
      'teal',
      true,
      true,
      4
    ),
    (
      'Studi Kasus & Kertas Kerja',
      'Eksplorasi proyek PSAK, Pajak & Modeling',
      '/#projects',
      'calculator',
      'amber',
      false,
      true,
      5
    );
  end if;
end $$;

-- Seed Categories & Projects
do $$
declare
  cat_acc uuid;
  cat_tax uuid;
  cat_aud uuid;
  cat_mod uuid;
begin
  if not exists (select 1 from public.project_categories limit 1) then
    insert into public.project_categories (name, slug, sort_order)
    values ('Accounting', 'accounting', 1)
    returning id into cat_acc;

    insert into public.project_categories (name, slug, sort_order)
    values ('Tax', 'tax', 2)
    returning id into cat_tax;

    insert into public.project_categories (name, slug, sort_order)
    values ('Audit', 'audit', 3)
    returning id into cat_aud;

    insert into public.project_categories (name, slug, sort_order)
    values ('Financial Modeling', 'financial-modeling', 4)
    returning id into cat_mod;

    insert into public.projects (
      category_id, title, summary, detail_content, result_metric, tools, thumbnail_url, attachment_url, attachment_label, is_featured, sort_order
    ) values
    (
      cat_acc,
      'Transformasi & Otomasi Monthly Closing Laporan Keuangan Multi-Cabang',
      'Merancang ulang alur rekonsiliasi bank, piutang usaha, dan jurnal penyesuaian akhir bulan pada 6 cabang operasional menggunakan Power Query & Accurate Online.',
      E'LATAR BELAKANG MASALAH:\nProses tutup buku bulanan (monthly closing) sebelumnya memakan waktu hingga H+10 hari kerja akibat format laporan kas cabang yang tidak seragam serta proses rekonsiliasi mutasi rekening koran yang masih dilakukan secara manual.\n\nMETODOLOGI & IMPLEMENTASI:\n1. Menstandarkan Chart of Accounts (CoA) dan template kertas kerja konsolidasi antar 6 cabang sesuai PSAK.\n2. Membangun pipeline otomasi rekonsiliasi bank & aging piutang di Excel Power Query yang terintegrasi dengan ekspor data Accurate Online.\n3. Menyusun checklist cut-off pendapatan, beban akrual, dan amortisasi aset tetap.\n\nDAMPAK TERUKUR:\n- Waktu penyelesaian laporan keuangan bulanan turun dari 10 hari kerja menjadi 5 hari kerja (efisiensi 50%).\n- Tingkat selisih rekonsiliasi kas & bank turun hingga 0% selama 4 kuartal berturut-turut.',
      'Closing Lebih Cepat 50% (H+5)',
      array['Accurate Online', 'Excel Power Query', 'PSAK', 'Bank Reconciliation'],
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" fill="none"><rect width="800" height="480" fill="%23ECFDF5"/><rect x="52" y="48" width="696" height="384" rx="24" fill="white" stroke="%23A7F3D0" stroke-width="2"/><rect x="92" y="90" width="180" height="26" rx="8" fill="%23D1FAE5"/><text x="106" y="108" fill="%23047857" font-family="sans-serif" font-size="13" font-weight="700">FINANCIAL CLOSING</text><text x="92" y="154" fill="%230F172A" font-family="sans-serif" font-size="26" font-weight="800">Multi-Branch Monthly Closing</text><rect x="92" y="200" width="140" height="170" rx="14" fill="%23F8FAFC" stroke="%23E2E8F0"/><rect x="128" y="270" width="28" height="72" rx="6" fill="%2394A3B8"/><rect x="172" y="226" width="28" height="116" rx="6" fill="%23059669"/><rect x="260" y="200" width="446" height="170" rx="14" fill="%23F4FAF7" stroke="%23D1FAE5"/><path d="M296 326L376 286L456 298L546 244L664 222" stroke="%23059669" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="664" cy="222" r="9" fill="%23047857"/><text x="296" y="352" fill="%23047857" font-family="sans-serif" font-size="16" font-weight="700">Cycle Time Reduced: 10 Days → 5 Days</text></svg>',
      '',
      'Unduh Ringkasan Kertas Kerja',
      true,
      1
    ),
    (
      cat_tax,
      'Ekualisasi PPN & Rekonsiliasi Fiskal PPh Badan Tahunan Tanpa Kurang Bayar Denda',
      'Pelaksanaan tax review menyeluruh atas peredaran usaha di laporan laba rugi terhadap SPT Masa PPN dan pemotongan PPh 21/23/4(2) sebelum pelaporan SPT Tahunan Badan.',
      E'LATAR BELAKANG MASALAH:\nPerusahaan memiliki ratusan transaksi faktur pajak keluaran-masukan setiap bulan serta objek pemotongan jasa vendor yang berisiko menimbulkan selisih ekualisasi omzet dan biaya saat pemeriksaan pajak.\n\nMETODOLOGI & IMPLEMENTASI:\n1. Melakukan ekualisasi peredaran usaha pada Buku Besar Pendapatan dengan akumulasi DPP Faktur Pajak Keluaran di e-Faktur.\n2. Memetakan seluruh akun beban jasa dan sewa terhadap bukti potong PPh Pasal 23 dan PPh Final Pasal 4(2) di e-Bupot Unifikasi.\n3. Menyusun Kertas Kerja Koreksi Fiskal Positif & Negatif secara sistematis untuk perhitungan PPh Badan Pasal 29 & angsuran PPh 25.\n\nDAMPAK TERUKUR:\n- Mengidentifikasi dan mengkreditkan Faktur Pajak Masukan valid senilai Rp 185 Juta sebelum batas waktu pengkreditan.\n- Pelaporan SPT Tahunan PPh Badan selesai 3 minggu sebelum tenggat dengan nol sanksi administrasi.',
      'Optimalisasi Kredit PPN Rp 185 Jt',
      array['e-Faktur', 'e-Bupot Unifikasi', 'Coretax DJP', 'Excel Tax Working Paper'],
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" fill="none"><rect width="800" height="480" fill="%23F4FAF7"/><rect x="52" y="48" width="696" height="384" rx="24" fill="white" stroke="%23D1FAE5" stroke-width="2"/><rect x="92" y="90" width="160" height="26" rx="8" fill="%23ECFDF5"/><text x="108" y="108" fill="%23059669" font-family="sans-serif" font-size="13" font-weight="700">TAX COMPLIANCE</text><text x="92" y="154" fill="%230F172A" font-family="sans-serif" font-size="26" font-weight="800">Corporate Tax Equalization &amp; CIT</text><rect x="92" y="196" width="616" height="52" rx="12" fill="%23F8FAFC" stroke="%23E2E8F0"/><text x="116" y="228" fill="%230F172A" font-family="sans-serif" font-size="16" font-weight="600">GL Revenue vs e-Faktur Output VAT</text><text x="580" y="228" fill="%23059669" font-family="sans-serif" font-size="16" font-weight="800">100% Matched</text><rect x="92" y="264" width="616" height="52" rx="12" fill="%23F8FAFC" stroke="%23E2E8F0"/><text x="116" y="296" fill="%230F172A" font-family="sans-serif" font-size="16" font-weight="600">WHT Art. 21 / 23 / 4(2) Equalization</text><text x="580" y="296" fill="%23059669" font-family="sans-serif" font-size="16" font-weight="800">Zero Penalty</text><rect x="92" y="332" width="616" height="52" rx="12" fill="%23ECFDF5" stroke="%23A7F3D0"/><text x="116" y="364" fill="%23047857" font-family="sans-serif" font-size="16" font-weight="700">Credited Input VAT Recovered</text><text x="560" y="364" fill="%23047857" font-family="sans-serif" font-size="17" font-weight="800">IDR 185,000,000</text></svg>',
      '',
      'Lihat Struktur Kertas Kerja Pajak',
      true,
      2
    ),
    (
      cat_aud,
      'Audit Operasional Siklus Persediaan & Pengendalian Pembelian (Procure-to-Pay)',
      'Pelaksanaan stock opname fisik, uji pisah batas (cut-off testing), dan evaluasi pengendalian internal siklus pengadaan barang dagang.',
      E'LATAR BELAKANG MASALAH:\nDitemukan selisih nilai persediaan antara kartu stok gudang dengan saldo buku besar persediaan sebesar 4,2% pada evaluasi tengah tahun.\n\nMETODOLOGI & IMPLEMENTASI:\n1. Melaksanakan observasi stock opname fisik dan sampling metode vouching dari Purchase Order (PO), Good Receipt Note (GRN), hingga Vendor Invoice (3-Way Matching).\n2. Menguji transaksi cut-off pembelian dan pengiriman barang 7 hari sebelum & sesudah tanggal neraca.\n3. Menyusun matriks temuan audit beserta rekomendasi perbaikan SOP otorisasi barang keluar.\n\nDAMPAK TERUKUR:\n- Menurunkan tingkat selisih stok (inventory shrinkage) dari 4,2% menjadi di bawah 0,3% pada periode audit berikutnya.\n- Mencegah potensi pembayaran ganda invoice vendor melalui penerapan kontrol otomatis 3-Way Matching di ERP.',
      'Shrinkage Turun ke < 0.3%',
      array['SAP MM/FICO', '3-Way Matching', 'Audit Sampling', 'Internal Control'],
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" fill="none"><rect width="800" height="480" fill="%23ECFDF5"/><rect x="52" y="48" width="696" height="384" rx="24" fill="white" stroke="%23A7F3D0" stroke-width="2"/><rect x="92" y="90" width="165" height="26" rx="8" fill="%23D1FAE5"/><text x="108" y="108" fill="%23047857" font-family="sans-serif" font-size="13" font-weight="700">INTERNAL AUDIT</text><text x="92" y="154" fill="%230F172A" font-family="sans-serif" font-size="26" font-weight="800">Inventory &amp; Procure-to-Pay Audit</text><rect x="92" y="210" width="180" height="140" rx="16" fill="%23F4FAF7" stroke="%23A7F3D0"/><text x="116" y="260" fill="%23475569" font-family="sans-serif" font-size="14" font-weight="600">Purchase Order</text><text x="116" y="294" fill="%23059669" font-family="sans-serif" font-size="22" font-weight="800">Verified</text><rect x="310" y="210" width="180" height="140" rx="16" fill="%23F4FAF7" stroke="%23A7F3D0"/><text x="334" y="260" fill="%23475569" font-family="sans-serif" font-size="14" font-weight="600">Goods Receipt</text><text x="334" y="294" fill="%23059669" font-family="sans-serif" font-size="22" font-weight="800">Matched</text><rect x="528" y="210" width="180" height="140" rx="16" fill="%23059669"/><text x="552" y="260" fill="%23D1FAE5" font-family="sans-serif" font-size="14" font-weight="600">Variance Rate</text><text x="552" y="298" fill="white" font-family="sans-serif" font-size="26" font-weight="800">&lt; 0.3%</text></svg>',
      '',
      'Lihat Ringkasan Temuan Audit',
      true,
      3
    ),
    (
      cat_mod,
      '3-Statement Financial Model & Dashboard Proyeksi Arus Kas 5 Tahun',
      'Penyusunan model keuangan terintegrasi (Income Statement, Balance Sheet, Cash Flow) lengkap dengan analisis sensitivitas skenario ekspansi lini bisnis baru.',
      E'LATAR BELAKANG MASALAH:\nManajemen membutuhkan proyeksi kelayakan finansial dan kebutuhan modal kerja (working capital) sebelum memutuskan investasi ekspansi fasilitas distribusi baru.\n\nMETODOLOGI & IMPLEMENTASI:\n1. Membangun 3-Statement Financial Model dinamis di Microsoft Excel dengan pemisahan asumsi makro, driver pendapatan, struktur COGS, OPEX, dan jadwal CAPEX.\n2. Menghitung indikator kelayakan investasi: NPV, IRR, Payback Period, serta rasio likuiditas dan DSCR pada 3 skenario (Base, Optimistic, Conservative).\n3. Menghubungkan output model ke dashboard interaktif Power BI untuk pemantauan Budget vs Actual bulanan.\n\nDAMPAK TERUKUR:\n- Membantu direksi mengamankan fasilitas pembiayaan investasi dengan proyeksi IRR 21,4% dan Payback Period 3,2 tahun.\n- Memangkas waktu penyusunan laporan manajemen bulanan hingga 70%.',
      'IRR Proyeksi 21.4% • 3 Skenario',
      array['Excel Financial Modeling', 'Power BI', 'DCF & Sensitivity', 'Budgeting'],
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" fill="none"><rect width="800" height="480" fill="%23F4FAF7"/><rect x="52" y="48" width="696" height="384" rx="24" fill="white" stroke="%23D1FAE5" stroke-width="2"/><rect x="92" y="90" width="205" height="26" rx="8" fill="%23ECFDF5"/><text x="108" y="108" fill="%23059669" font-family="sans-serif" font-size="13" font-weight="700">FINANCIAL MODELING</text><text x="92" y="154" fill="%230F172A" font-family="sans-serif" font-size="26" font-weight="800">5-Year 3-Statement &amp; DCF Model</text><rect x="110" y="310" width="64" height="74" rx="8" fill="%23A7F3D0"/><rect x="206" y="282" width="64" height="102" rx="8" fill="%236EE7B7"/><rect x="302" y="248" width="64" height="136" rx="8" fill="%2334D399"/><rect x="398" y="214" width="64" height="170" rx="8" fill="%2310B981"/><rect x="494" y="182" width="64" height="202" rx="8" fill="%23059669"/><rect x="590" y="206" width="118" height="178" rx="14" fill="%230F172A"/><text x="610" y="256" fill="%23A7F3D0" font-family="sans-serif" font-size="13" font-weight="700">PROJECT IRR</text><text x="610" y="294" fill="white" font-family="sans-serif" font-size="28" font-weight="800">21.4%</text><text x="610" y="338" fill="%2394A3B8" font-family="sans-serif" font-size="12">Payback 3.2 Yrs</text></svg>',
      '',
      'Lihat Struktur Model Keuangan',
      false,
      4
    );
  end if;
end $$;

-- Seed Experiences
do $$
begin
  if not exists (select 1 from public.experiences limit 1) then
    insert into public.experiences (role_title, company_name, employment_type, location, period, logo_url, description, sort_order)
    values
    (
      'Accounting & Tax Staff',
      'PT Nusantara Prima Distribusi',
      'Full-time',
      'Jakarta Selatan',
      'Feb 2024 – Sekarang',
      '',
      E'• Menyusun laporan keuangan bulanan dan tahunan (Laba Rugi, Neraca, Arus Kas, Catatan Laporan Keuangan) sesuai standar PSAK dengan ketepatan closing H+5.\n• Mengelola perhitungan, pemotongan, penyetoran, dan pelaporan SPT Masa PPh 21, PPh 23, PPh 4(2), serta PPN (rata-rata 350+ faktur pajak/bulan).\n• Melakukan rekonsiliasi bank harian, pengawasan umur piutang (AR Aging), dan verifikasi 3-way matching tagihan vendor.',
      1
    ),
    (
      'Junior External Auditor',
      'KAP Pratama, Wijaya & Rekan',
      'Full-time',
      'Jakarta Pusat',
      'Jan 2023 – Jan 2024',
      '',
      E'• Melaksanakan prosedur audit lapangan (substantive test, test of control, analytical review, dan konfirmasi pihak ketiga) untuk 9 klien di sektor manufaktur, perdagangan, dan jasa.\n• Menyusun kertas kerja audit (Audit Working Papers) untuk akun Kas & Setara Kas, Piutang Usaha, Persediaan, Aset Tetap, dan Liabilitas Jangka Pendek.\n• Berpartisipasi dalam observasi stock opname fisik akhir tahun serta penyusunan draft laporan auditor independen.',
      2
    ),
    (
      'Finance & Budgeting Intern',
      'PT Mitra Karya Sejahtera Tbk',
      'Internship',
      'Jakarta Barat',
      'Jun 2022 – Des 2022',
      '',
      E'• Membantu tim Corporate Finance dalam rekapitulasi realisasi anggaran departemen (Budget vs Actual) dan penyusunan dashboard pengeluaran bulanan di Excel.\n• Memverifikasi kelengkapan dokumen pengajuan reimbursement dan kas kecil (petty cash) sesuai kebijakan otorisasi perusahaan.',
      3
    );
  end if;
end $$;

-- Seed Educations
do $$
begin
  if not exists (select 1 from public.educations limit 1) then
    insert into public.educations (institution, degree, gpa, period, logo_url, description, sort_order)
    values
    (
      'Universitas Padjadjaran',
      'Sarjana Akuntansi (S.Ak.) — Fakultas Ekonomi dan Bisnis',
      'IPK 3.86 / 4.00 (Cum Laude)',
      '2018 – 2022',
      '',
      E'• Konsentrasi Akuntansi Keuangan, Perpajakan, dan Pengauditan.\n• Skripsi: Analisis Pengaruh Perencanaan Pajak dan Pengendalian Internal terhadap Kualitas Laba pada Perusahaan Manufaktur BEI.\n• Kepala Divisi Keuangan Himpunan Mahasiswa Akuntansi & Asisten Dosen Laboratorium Akuntansi Pengantar.',
      1
    ),
    (
      'Ikatan Akuntan Indonesia (IAI) — Wilayah Jakarta',
      'Program Pelatihan Intensif Brevet Pajak Terpadu A & B',
      'Predikat Sangat Memuaskan',
      '2023',
      '',
      E'• Pendalaman komprehensif Ketentuan Umum dan Tata Cara Perpajakan (KUP), PPh Orang Pribadi, PPh Pasal 21/22/23/26/4(2), PPN & PPnBM, Akuntansi Perpajakan, serta PPh Badan.',
      2
    );
  end if;
end $$;

-- Seed Skills
do $$
begin
  if not exists (select 1 from public.skills limit 1) then
    insert into public.skills (category, name, level_badge, sort_order)
    values
    ('Financial Reporting & PSAK/IFRS', 'Penyusunan Laporan Keuangan (PSAK / IFRS)', 'Expert', 1),
    ('Financial Reporting & PSAK/IFRS', 'Rekonsiliasi Bank, AR/AP Aging & Fixed Assets', 'Expert', 2),
    ('Financial Reporting & PSAK/IFRS', 'Jurnal Penyesuaian, Konsolidasi & Closing Bulanan', 'Advanced', 3),
    ('Financial Reporting & PSAK/IFRS', 'Analisis Rasio Keuangan & Arus Kas', 'Advanced', 4),

    ('Taxation & Brevet', 'PPh Pasal 21, 23, 25/29 & PPh Final 4(2)', 'Certified', 5),
    ('Taxation & Brevet', 'PPN, Faktur Pajak & Ekualisasi Peredaran Usaha', 'Certified', 6),
    ('Taxation & Brevet', 'Rekonsiliasi Fiskal & SPT Tahunan Badan', 'Advanced', 7),
    ('Taxation & Brevet', 'e-Faktur, e-Bupot Unifikasi & Coretax DJP', 'Expert', 8),

    ('Audit & Budgeting', 'Audit Laporan Keuangan & Kertas Kerja Audit', 'Advanced', 9),
    ('Audit & Budgeting', 'Stock Opname, Cut-Off Test & 3-Way Matching', 'Expert', 10),
    ('Audit & Budgeting', 'Penyusunan Anggaran (Budgeting) & Variance Analysis', 'Advanced', 11),
    ('Audit & Budgeting', '3-Statement Financial Modeling & DCF', 'Advanced', 12),

    ('Accounting Tools & ERP', 'Microsoft Excel (Pivot, Power Query, VBA Macro)', 'Expert', 13),
    ('Accounting Tools & ERP', 'SAP S/4HANA (Modul FI / CO)', 'Proficient', 14),
    ('Accounting Tools & ERP', 'Accurate 5 / Accurate Online & Mekari Jurnal.id', 'Expert', 15),
    ('Accounting Tools & ERP', 'MYOB Accounting & Microsoft Power BI', 'Advanced', 16);
  end if;
end $$;

-- Seed Certifications
do $$
begin
  if not exists (select 1 from public.certifications limit 1) then
    insert into public.certifications (name, issuer, issue_year, credential_id, credential_url, image_url, sort_order)
    values
    (
      'Sertifikat Brevet Pajak Terpadu A & B',
      'Ikatan Akuntan Indonesia (IAI)',
      '2023',
      'IAI-BRV-2023-08419',
      '',
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" fill="none"><rect width="900" height="620" rx="20" fill="%23FFFFFF"/><rect x="24" y="24" width="852" height="572" rx="14" fill="%23F4FAF7" stroke="%23059669" stroke-width="4"/><rect x="44" y="44" width="812" height="532" rx="10" stroke="%23A7F3D0" stroke-width="2"/><text x="450" y="130" text-anchor="middle" fill="%23059669" font-family="sans-serif" font-size="18" font-weight="700" letter-spacing="4">IKATAN AKUNTAN INDONESIA</text><text x="450" y="195" text-anchor="middle" fill="%230F172A" font-family="sans-serif" font-size="38" font-weight="800">SERTIFIKAT BREVET PAJAK A &amp; B</text><text x="450" y="265" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="18">Diberikan kepada:</text><text x="450" y="325" text-anchor="middle" fill="%23047857" font-family="sans-serif" font-size="32" font-weight="800">Muhammad Haekal Syamputra</text><line x1="230" y1="348" x2="670" y2="348" stroke="%23A7F3D0" stroke-width="2"/><text x="450" y="400" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="17">Telah menyelesaikan pelatihan dan ujian komprehensif Perpajakan Terpadu A &amp; B</text><text x="450" y="495" text-anchor="middle" fill="%230F172A" font-family="monospace" font-size="16" font-weight="600">Credential ID: IAI-BRV-2023-08419 • Tahun 2023</text></svg>',
      1
    ),
    (
      'Certified Accurate Professional (CAP)',
      'CPSSoft / Accurate Indonesia',
      '2024',
      'CAP-ID-2024-3190',
      '',
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" fill="none"><rect width="900" height="620" rx="20" fill="%23FFFFFF"/><rect x="24" y="24" width="852" height="572" rx="14" fill="%23ECFDF5" stroke="%23047857" stroke-width="4"/><text x="450" y="130" text-anchor="middle" fill="%23047857" font-family="sans-serif" font-size="18" font-weight="700" letter-spacing="4">ACCURATE INDONESIA CERTIFICATION</text><text x="450" y="195" text-anchor="middle" fill="%230F172A" font-family="sans-serif" font-size="36" font-weight="800">CERTIFIED ACCURATE PROFESSIONAL</text><text x="450" y="265" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="18">Diberikan kepada:</text><text x="450" y="325" text-anchor="middle" fill="%23059669" font-family="sans-serif" font-size="32" font-weight="800">Muhammad Haekal Syamputra</text><line x1="230" y1="348" x2="670" y2="348" stroke="%23A7F3D0" stroke-width="2"/><text x="450" y="400" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="17">Kompetensi Setup Database, Siklus Pembukuan &amp; Pelaporan Keuangan Accurate</text><text x="450" y="495" text-anchor="middle" fill="%230F172A" font-family="monospace" font-size="16" font-weight="600">Credential ID: CAP-ID-2024-3190 • Tahun 2024</text></svg>',
      2
    ),
    (
      'Financial Modeling & Corporate Valuation',
      'Corporate Finance Institute (CFI)',
      '2024',
      'CFI-FMV-992401',
      '',
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" fill="none"><rect width="900" height="620" rx="20" fill="%23FFFFFF"/><rect x="24" y="24" width="852" height="572" rx="14" fill="%23F4FAF7" stroke="%23059669" stroke-width="4"/><text x="450" y="130" text-anchor="middle" fill="%23059669" font-family="sans-serif" font-size="18" font-weight="700" letter-spacing="4">CORPORATE FINANCE INSTITUTE</text><text x="450" y="195" text-anchor="middle" fill="%230F172A" font-family="sans-serif" font-size="35" font-weight="800">FINANCIAL MODELING &amp; VALUATION</text><text x="450" y="265" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="18">Awarded to:</text><text x="450" y="325" text-anchor="middle" fill="%23047857" font-family="sans-serif" font-size="32" font-weight="800">Muhammad Haekal Syamputra</text><line x1="230" y1="348" x2="670" y2="348" stroke="%23A7F3D0" stroke-width="2"/><text x="450" y="400" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="17">3-Statement Financial Modeling, DCF Valuation &amp; Scenario Sensitivity Analysis</text><text x="450" y="495" text-anchor="middle" fill="%230F172A" font-family="monospace" font-size="16" font-weight="600">Credential ID: CFI-FMV-992401 • Year 2024</text></svg>',
      3
    ),
    (
      'Sertifikasi Kompetensi Teknisi Akuntansi Madya',
      'Badan Nasional Sertifikasi Profesi (BNSP)',
      '2022',
      'BNSP-AKT-2022-55104',
      '',
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" fill="none"><rect width="900" height="620" rx="20" fill="%23FFFFFF"/><rect x="24" y="24" width="852" height="572" rx="14" fill="%23ECFDF5" stroke="%23047857" stroke-width="4"/><text x="450" y="130" text-anchor="middle" fill="%23047857" font-family="sans-serif" font-size="18" font-weight="700" letter-spacing="4">BADAN NASIONAL SERTIFIKASI PROFESI</text><text x="450" y="195" text-anchor="middle" fill="%230F172A" font-family="sans-serif" font-size="35" font-weight="800">TEKNISI AKUNTANSI MADYA</text><text x="450" y="265" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="18">Dinyatakan Kompeten:</text><text x="450" y="325" text-anchor="middle" fill="%23059669" font-family="sans-serif" font-size="32" font-weight="800">Muhammad Haekal Syamputra</text><line x1="230" y1="348" x2="670" y2="348" stroke="%23A7F3D0" stroke-width="2"/><text x="450" y="400" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="17">Penyusunan Laporan Keuangan, Pengelolaan Buku Besar &amp; Kepatuhan Pajak</text><text x="450" y="495" text-anchor="middle" fill="%230F172A" font-family="monospace" font-size="16" font-weight="600">Credential ID: BNSP-AKT-2022-55104 • Tahun 2022</text></svg>',
      4
    );
  end if;
end $$;

-- Seed 1 Sample Message di Inbox Admin
do $$
begin
  if not exists (select 1 from public.messages limit 1) then
    insert into public.messages (sender_name, sender_email, subject, message, is_read)
    values (
      'Rina Kusuma — HR Recruitment PT Sentosa Finansial',
      'recruitment@sentosafinansial.co.id',
      'Undangan Diskusi Posisi Senior Accounting & Tax Specialist',
      'Halo Haekal, kami telah meninjau portofolio dan studi kasus rekonsiliasi pajak Anda. Apakah Anda bersedia menjadwalkan sesi wawancara daring minggu ini?',
      false
    );
  end if;
end $$;
-- ============================================================================
-- TABEL: website_logs (Analitik Pengunjung & Log Keamanan Admin)
-- ============================================================================
create table if not exists public.website_logs (
  id uuid primary key default gen_random_uuid(),
  event_type text not null default 'page_view',
  severity text not null default 'info',
  path text not null default '/',
  page_title text not null default '',
  visitor_id text not null default '',
  device_type text not null default 'desktop',
  referrer text not null default '',
  user_agent text not null default '',
  summary text not null default '',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_website_logs_created_at
  on public.website_logs (created_at desc);

create index if not exists idx_website_logs_event_created
  on public.website_logs (event_type, created_at desc);

grant all privileges on table public.website_logs to anon, authenticated;
alter table public.website_logs enable row level security;

drop policy if exists "Public can insert website_logs" on public.website_logs;
create policy "Public can insert website_logs"
  on public.website_logs for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admin can read website_logs" on public.website_logs;
create policy "Admin can read website_logs"
  on public.website_logs for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can delete website_logs" on public.website_logs;
create policy "Admin can delete website_logs"
  on public.website_logs for delete
  to anon, authenticated
  using (true);
