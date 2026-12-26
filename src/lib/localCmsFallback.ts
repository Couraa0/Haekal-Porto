import {
  BioLinkRow,
  BioSettings,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  MessageItem,
  ProjectCategory,
  ProjectItem,
  SiteProfile,
  SkillItem,
  WebsiteLogItem,
} from '../types/database';

const STORAGE_KEY = 'porto_haekal_cms_fallback_v1';
const FALLBACK_SESSION_FLAG = 'porto_haekal_supabase_fallback_active';

export interface LocalCmsDatabase {
  site_profile: SiteProfile[];
  bio_settings: BioSettings[];
  bio_links: BioLinkRow[];
  project_categories: ProjectCategory[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  educations: EducationItem[];
  skills: SkillItem[];
  certifications: CertificationItem[];
  messages: MessageItem[];
  website_logs: WebsiteLogItem[];
}

export type CmsTableName = keyof LocalCmsDatabase;

const VALID_TABLES = new Set<string>([
  'site_profile',
  'bio_settings',
  'bio_links',
  'project_categories',
  'projects',
  'experiences',
  'educations',
  'skills',
  'certifications',
  'messages',
  'website_logs',
]);

export function isCmsTableName(name: string): name is CmsTableName {
  return VALID_TABLES.has(name);
}

export const DEFAULT_SEED_PROFILE: SiteProfile = {
  id: 1,
  navbar_brand: 'Haekal',
  seo_title: 'Haekal | Portofolio',
  availability_active: true,
  availability_text: 'Open for Opportunities — Accounting, Tax & Financial Analysis',
  full_name: 'Muhammad Haekal Syamputra',
  typing_roles: [
    'Accounting Staff',
    'Financial Analyst',
    'Tax Specialist',
    'Budgeting & Audit',
  ],
  hero_headline:
    'Menyajikan Laporan Keuangan Akurat, Kepatuhan Pajak Optimal & Analisis Finansial Berbasis Data',
  hero_description:
    'Lulusan Akuntansi berpengalaman di bidang pelaporan keuangan korporasi (PSAK/IFRS), rekonsiliasi perpajakan (Brevet A & B), audit laporan keuangan, serta pemodelan anggaran untuk mendukung keputusan bisnis yang presisi.',
  primary_cta_text: 'Lihat Studi Kasus',
  primary_cta_link: '#projects',
  secondary_cta_text: 'Hubungi Saya',
  secondary_cta_link: '#contact',
  cv_button_text: 'Download CV',
  profile_photo_url:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 680" fill="none"><defs><linearGradient id="bg" x1="0" y1="0" x2="600" y2="680" gradientUnits="userSpaceOnUse"><stop stop-color="%23ECFDF5"/><stop offset="1" stop-color="%23D1FAE5"/></linearGradient><linearGradient id="suit" x1="160" y1="420" x2="440" y2="680" gradientUnits="userSpaceOnUse"><stop stop-color="%230F172A"/><stop offset="1" stop-color="%231E293B"/></linearGradient></defs><rect width="600" height="680" rx="36" fill="url(%23bg)"/><circle cx="490" cy="110" r="130" fill="%23A7F3D0" fill-opacity="0.45"/><circle cx="90" cy="560" r="150" fill="%236EE7B7" fill-opacity="0.3"/><rect x="48" y="52" width="190" height="72" rx="16" fill="white" stroke="%23A7F3D0"/><text x="70" y="83" fill="%23059669" font-family="sans-serif" font-size="13" font-weight="700">ACCURACY RATE</text><text x="70" y="109" fill="%230F172A" font-family="sans-serif" font-size="22" font-weight="800">99.8% PSAK</text><path d="M120 680C128 532 204 468 300 468C396 468 472 532 480 680H120Z" fill="url(%23suit)"/><path d="M262 468L300 575L338 468H262Z" fill="white"/><path d="M293 492H307L314 580L300 600L286 580L293 492Z" fill="%23059669"/><rect x="266" y="388" width="68" height="96" rx="30" fill="%23F1C29B"/><circle cx="300" cy="296" r="102" fill="%23F6CBA6"/><path d="M198 286C198 214 242 174 304 174C364 174 404 214 402 282C384 246 352 232 302 232C254 232 218 250 198 286Z" fill="%230F172A"/><rect x="372" y="520" width="184" height="84" rx="16" fill="white" stroke="%23A7F3D0"/><text x="394" y="553" fill="%23475569" font-family="sans-serif" font-size="13" font-weight="600">Brevet Pajak A &amp; B</text><text x="394" y="582" fill="%23047857" font-family="sans-serif" font-size="19" font-weight="800">Verified Finance</text></svg>',
  cv_file_url: '#contact',
  metrics: [
    { value: '3+ Tahun', label: 'Pengalaman Finance & Audit' },
    { value: '120+', label: 'Laporan Keuangan Diselesaikan' },
    { value: '4 Lisensi', label: 'Sertifikasi Pajak & Akuntansi' },
    { value: '99.8%', label: 'Akurasi Rekonsiliasi & Audit' },
  ],
  about_badge: 'Profil Profesional',
  about_title: 'Dedikasi pada Integritas Angka, Kepatuhan PSAK & Efisiensi Fiskal',
  about_description:
    'Saya adalah praktisi Finance & Accounting dengan latar belakang kuat dalam siklus akuntansi penuh (full-cycle accounting), penyusunan laporan keuangan sesuai PSAK/IFRS, pengelolaan kepatuhan perpajakan korporasi, serta evaluasi pengendalian internal.\n\nTerbiasa bekerja dengan tenggat monthly/year-end closing yang ketat, saya memadukan ketelitian analitis dengan pemanfaatan ERP (SAP, Accurate, Jurnal.id) serta otomasi Excel/VBA dan Power BI agar data keuangan tidak hanya patuh aturan, tetapi juga menjadi insight strategis bagi manajemen.',
  about_highlights: [
    {
      title: 'Full-Cycle Financial Reporting (PSAK & IFRS)',
      description:
        'Pengelolaan jurnal harian, buku besar, jadwal penyusutan aset tetap, rekonsiliasi bank multi-mata uang, hingga laporan keuangan konsolidasi.',
    },
    {
      title: 'Kepatuhan & Rekonsiliasi Perpajakan',
      description:
        'Perhitungan, ekualisasi objek pajak, rekonsiliasi fiskal, dan pelaporan PPh Pasal 21, 23, 4(2), 25/29, serta PPN melalui e-Faktur, e-Bupot & Coretax.',
    },
    {
      title: 'Audit Internal, Budgeting & Cost Control',
      description:
        'Analisis varians anggaran (budget vs actual), pengujian kepatuhan SOP pengeluaran, dan identifikasi efisiensi biaya operasional.',
    },
    {
      title: 'Otomasi Spreadsheet & Sistem ERP',
      description:
        'Transformasi proses rekonsiliasi manual menggunakan Advanced Excel (Power Query, VBA Macro), SAP FICO, Accurate Online, dan Power BI.',
    },
  ],
  skills_badge: 'Kompetensi & Instrumen',
  skills_title: 'Keahlian Akuntansi & Software Keuangan',
  skills_subtitle:
    'Penguasaan standar akuntansi keuangan, regulasi perpajakan nasional, metodologi audit, serta perangkat lunak ERP dan analitik modern.',
  experience_badge: 'Rekam Jejak Karier',
  experience_title: 'Pengalaman Kerja & Riwayat Pendidikan',
  experience_subtitle:
    'Kombinasi pengalaman praktis di korporasi dan Kantor Akuntan Publik (KAP) beserta landasan akademik akuntansi.',
  projects_badge: 'Portofolio & Studi Kasus',
  projects_title: 'Studi Kasus Keuangan, Perpajakan & Audit',
  projects_subtitle:
    'Rangkaian proyek terpilih yang menunjukkan dampak nyata dalam percepatan tutup buku, kepatuhan pajak, audit, dan pemodelan bisnis.',
  certifications_badge: 'Kredensial Resmi',
  certifications_title: 'Sertifikasi Profesi & Lisensi',
  certifications_subtitle:
    'Sertifikasi resmi yang memvalidasi keahlian teknis perpajakan, sistem akuntansi terkomputerisasi, dan analisis finansial.',
  contact_badge: 'Kolaborasi & Rekrutmen',
  contact_title: 'Mari Diskusikan Kebutuhan Finance & Accounting Tim Anda',
  contact_subtitle:
    'Saya terbuka untuk peluang karier full-time di bidang Accounting, Tax, Internal Audit, maupun Financial Analysis, serta kolaborasi profesional lainnya.',
  email: 'haekal.syamputra@finance.id',
  whatsapp: '6281234567890',
  linkedin_url: 'https://linkedin.com/in/haekalsyamputra',
  linkedin_label: 'linkedin.com/in/haekalsyamputra',
  location: 'Jakarta Selatan, Indonesia',
  footer_tagline:
    'Menjaga akurasi pembukuan, kepatuhan perpajakan, dan ketajaman analisis finansial perusahaan.',
  footer_copyright: '© 2026 Muhammad Haekal Syamputra. Seluruh hak cipta dilindungi.',
  updated_at: '2026-01-01T00:00:00.000Z',
};

function createInitialSeedDatabase(): LocalCmsDatabase {
  const catAcc = 'cat-accounting-01';
  const catTax = 'cat-tax-02';
  const catAud = 'cat-audit-03';
  const catMod = 'cat-modeling-04';

  const categories: ProjectCategory[] = [
    { id: catAcc, name: 'Accounting', slug: 'accounting', sort_order: 1, created_at: '2026-01-01T00:00:00Z' },
    { id: catTax, name: 'Tax', slug: 'tax', sort_order: 2, created_at: '2026-01-01T00:01:00Z' },
    { id: catAud, name: 'Audit', slug: 'audit', sort_order: 3, created_at: '2026-01-01T00:02:00Z' },
    { id: catMod, name: 'Financial Modeling', slug: 'financial-modeling', sort_order: 4, created_at: '2026-01-01T00:03:00Z' },
  ];

  const projects: ProjectItem[] = [
    {
      id: 'proj-closing-01',
      category_id: catAcc,
      title: 'Transformasi & Otomasi Monthly Closing Laporan Keuangan Multi-Cabang',
      summary:
        'Merancang ulang alur rekonsiliasi bank, piutang usaha, dan jurnal penyesuaian akhir bulan pada 6 cabang operasional menggunakan Power Query & Accurate Online.',
      detail_content:
        'LATAR BELAKANG MASALAH:\nProses tutup buku bulanan (monthly closing) sebelumnya memakan waktu hingga H+10 hari kerja akibat format laporan kas cabang yang tidak seragam serta proses rekonsiliasi mutasi rekening koran yang masih dilakukan secara manual.\n\nMETODOLOGI & IMPLEMENTASI:\n1. Menstandarkan Chart of Accounts (CoA) dan template kertas kerja konsolidasi antar 6 cabang sesuai PSAK.\n2. Membangun pipeline otomasi rekonsiliasi bank & aging piutang di Excel Power Query yang terintegrasi dengan ekspor data Accurate Online.\n3. Menyusun checklist cut-off pendapatan, beban akrual, dan amortisasi aset tetap.\n\nDAMPAK TERUKUR:\n- Waktu penyelesaian laporan keuangan bulanan turun dari 10 hari kerja menjadi 5 hari kerja (efisiensi 50%).\n- Tingkat selisih rekonsiliasi kas & bank turun hingga 0% selama 4 kuartal berturut-turut.',
      result_metric: 'Closing Lebih Cepat 50% (H+5)',
      tools: ['Accurate Online', 'Excel Power Query', 'PSAK', 'Bank Reconciliation'],
      thumbnail_url: '',
      attachment_url: '',
      attachment_label: 'Unduh Ringkasan Kertas Kerja',
      is_featured: true,
      sort_order: 1,
      created_at: '2026-01-04T00:00:00Z',
    },
    {
      id: 'proj-tax-02',
      category_id: catTax,
      title: 'Ekualisasi PPN & Rekonsiliasi Fiskal PPh Badan Tahunan Tanpa Kurang Bayar Denda',
      summary:
        'Pelaksanaan tax review menyeluruh atas peredaran usaha di laporan laba rugi terhadap SPT Masa PPN dan pemotongan PPh 21/23/4(2) sebelum pelaporan SPT Tahunan Badan.',
      detail_content:
        'LATAR BELAKANG MASALAH:\nPerusahaan memiliki ratusan transaksi faktur pajak keluaran-masukan setiap bulan serta objek pemotongan jasa vendor yang berisiko menimbulkan selisih ekualisasi omzet dan biaya saat pemeriksaan pajak.\n\nMETODOLOGI & IMPLEMENTASI:\n1. Melakukan ekualisasi peredaran usaha pada Buku Besar Pendapatan dengan akumulasi DPP Faktur Pajak Keluaran di e-Faktur.\n2. Memetakan seluruh akun beban jasa dan sewa terhadap bukti potong PPh Pasal 23 dan PPh Final Pasal 4(2) di e-Bupot Unifikasi.\n3. Menyusun Kertas Kerja Koreksi Fiskal Positif & Negatif secara sistematis untuk perhitungan PPh Badan Pasal 29 & angsuran PPh 25.\n\nDAMPAK TERUKUR:\n- Mengidentifikasi dan mengkreditkan Faktur Pajak Masukan valid senilai Rp 185 Juta sebelum batas waktu pengkreditan.\n- Pelaporan SPT Tahunan PPh Badan selesai 3 minggu sebelum tenggat dengan nol sanksi administrasi.',
      result_metric: 'Optimalisasi Kredit PPN Rp 185 Jt',
      tools: ['e-Faktur', 'e-Bupot Unifikasi', 'Coretax DJP', 'Excel Tax Working Paper'],
      thumbnail_url: '',
      attachment_url: '',
      attachment_label: 'Lihat Struktur Kertas Kerja Pajak',
      is_featured: true,
      sort_order: 2,
      created_at: '2026-01-03T00:00:00Z',
    },
    {
      id: 'proj-audit-03',
      category_id: catAud,
      title: 'Audit Operasional Siklus Persediaan & Pengendalian Pembelian (Procure-to-Pay)',
      summary:
        'Pelaksanaan stock opname fisik, uji pisah batas (cut-off testing), dan evaluasi pengendalian internal siklus pengadaan barang dagang.',
      detail_content:
        'LATAR BELAKANG MASALAH:\nDitemukan selisih nilai persediaan antara kartu stok gudang dengan saldo buku besar persediaan sebesar 4,2% pada evaluasi tengah tahun.\n\nMETODOLOGI & IMPLEMENTASI:\n1. Melaksanakan observasi stock opname fisik dan sampling metode vouching dari Purchase Order (PO), Good Receipt Note (GRN), hingga Vendor Invoice (3-Way Matching).\n2. Menguji transaksi cut-off pembelian dan pengiriman barang 7 hari sebelum & sesudah tanggal neraca.\n3. Menyusun matriks temuan audit beserta rekomendasi perbaikan SOP otorisasi barang keluar.\n\nDAMPAK TERUKUR:\n- Menurunkan tingkat selisih stok (inventory shrinkage) dari 4,2% menjadi di bawah 0,3% pada periode audit berikutnya.\n- Mencegah potensi pembayaran ganda invoice vendor melalui penerapan kontrol otomatis 3-Way Matching di ERP.',
      result_metric: 'Shrinkage Turun ke < 0.3%',
      tools: ['SAP MM/FICO', '3-Way Matching', 'Audit Sampling', 'Internal Control'],
      thumbnail_url: '',
      attachment_url: '',
      attachment_label: 'Lihat Ringkasan Temuan Audit',
      is_featured: true,
      sort_order: 3,
      created_at: '2026-01-02T00:00:00Z',
    },
    {
      id: 'proj-model-04',
      category_id: catMod,
      title: '3-Statement Financial Model & Dashboard Proyeksi Arus Kas 5 Tahun',
      summary:
        'Penyusunan model keuangan terintegrasi (Income Statement, Balance Sheet, Cash Flow) lengkap dengan analisis sensitivitas skenario ekspansi lini bisnis baru.',
      detail_content:
        'LATAR BELAKANG MASALAH:\nManajemen membutuhkan proyeksi kelayakan finansial dan kebutuhan modal kerja (working capital) sebelum memutuskan investasi ekspansi fasilitas distribusi baru.\n\nMETODOLOGI & IMPLEMENTASI:\n1. Membangun 3-Statement Financial Model dinamis di Microsoft Excel dengan pemisahan asumsi makro, driver pendapatan, struktur COGS, OPEX, dan jadwal CAPEX.\n2. Menghitung indikator kelayakan investasi: NPV, IRR, Payback Period, serta rasio likuiditas dan DSCR pada 3 skenario (Base, Optimistic, Conservative).\n3. Menghubungkan output model ke dashboard interaktif Power BI untuk pemantauan Budget vs Actual bulanan.\n\nDAMPAK TERUKUR:\n- Membantu direksi mengamankan fasilitas pembiayaan investasi dengan proyeksi IRR 21,4% dan Payback Period 3,2 tahun.\n- Memangkas waktu penyusunan laporan manajemen bulanan hingga 70%.',
      result_metric: 'IRR Proyeksi 21.4% • 3 Skenario',
      tools: ['Excel Financial Modeling', 'Power BI', 'DCF & Sensitivity', 'Budgeting'],
      thumbnail_url: '',
      attachment_url: '',
      attachment_label: 'Lihat Struktur Model Keuangan',
      is_featured: false,
      sort_order: 4,
      created_at: '2026-01-01T00:00:00Z',
    },
  ];

  const experiences: ExperienceItem[] = [
    {
      id: 'exp-01',
      role_title: 'Accounting & Tax Staff',
      company_name: 'PT Nusantara Prima Distribusi',
      employment_type: 'Full-time',
      location: 'Jakarta Selatan',
      period: 'Feb 2024 – Sekarang',
      logo_url: '',
      description:
        '• Menyusun laporan keuangan bulanan dan tahunan (Laba Rugi, Neraca, Arus Kas, Catatan Laporan Keuangan) sesuai standar PSAK dengan ketepatan closing H+5.\n• Mengelola perhitungan, pemotongan, penyetoran, dan pelaporan SPT Masa PPh 21, PPh 23, PPh 4(2), serta PPN (rata-rata 350+ faktur pajak/bulan).\n• Melakukan rekonsiliasi bank harian, pengawasan umur piutang (AR Aging), dan verifikasi 3-way matching tagihan vendor.',
      sort_order: 1,
      created_at: '2026-01-03T00:00:00Z',
    },
    {
      id: 'exp-02',
      role_title: 'Junior External Auditor',
      company_name: 'KAP Pratama, Wijaya & Rekan',
      employment_type: 'Full-time',
      location: 'Jakarta Pusat',
      period: 'Jan 2023 – Jan 2024',
      logo_url: '',
      description:
        '• Melaksanakan prosedur audit lapangan (substantive test, test of control, analytical review, dan konfirmasi pihak ketiga) untuk 9 klien di sektor manufaktur, perdagangan, dan jasa.\n• Menyusun kertas kerja audit (Audit Working Papers) untuk akun Kas & Setara Kas, Piutang Usaha, Persediaan, Aset Tetap, dan Liabilitas Jangka Pendek.\n• Berpartisipasi dalam observasi stock opname fisik akhir tahun serta penyusunan draft laporan auditor independen.',
      sort_order: 2,
      created_at: '2026-01-02T00:00:00Z',
    },
    {
      id: 'exp-03',
      role_title: 'Finance & Budgeting Intern',
      company_name: 'PT Mitra Karya Sejahtera Tbk',
      employment_type: 'Internship',
      location: 'Jakarta Barat',
      period: 'Jun 2022 – Des 2022',
      logo_url: '',
      description:
        '• Membantu tim Corporate Finance dalam rekapitulasi realisasi anggaran departemen (Budget vs Actual) dan penyusunan dashboard pengeluaran bulanan di Excel.\n• Memverifikasi kelengkapan dokumen pengajuan reimbursement dan kas kecil (petty cash) sesuai kebijakan otorisasi perusahaan.',
      sort_order: 3,
      created_at: '2026-01-01T00:00:00Z',
    },
  ];

  const educations: EducationItem[] = [
    {
      id: 'edu-01',
      institution: 'Universitas Padjadjaran',
      degree: 'Sarjana Akuntansi (S.Ak.) — Fakultas Ekonomi dan Bisnis',
      gpa: 'IPK 3.86 / 4.00 (Cum Laude)',
      period: '2018 – 2022',
      logo_url: '',
      description:
        '• Konsentrasi Akuntansi Keuangan, Perpajakan, dan Pengauditan.\n• Skripsi: Analisis Pengaruh Perencanaan Pajak dan Pengendalian Internal terhadap Kualitas Laba pada Perusahaan Manufaktur BEI.\n• Kepala Divisi Keuangan Himpunan Mahasiswa Akuntansi & Asisten Dosen Laboratorium Akuntansi Pengantar.',
      sort_order: 1,
      created_at: '2026-01-02T00:00:00Z',
    },
    {
      id: 'edu-02',
      institution: 'Ikatan Akuntan Indonesia (IAI) — Wilayah Jakarta',
      degree: 'Program Pelatihan Intensif Brevet Pajak Terpadu A & B',
      gpa: 'Predikat Sangat Memuaskan',
      period: '2023',
      logo_url: '',
      description:
        '• Pendalaman komprehensif Ketentuan Umum dan Tata Cara Perpajakan (KUP), PPh Orang Pribadi, PPh Pasal 21/22/23/26/4(2), PPN & PPnBM, Akuntansi Perpajakan, serta PPh Badan.',
      sort_order: 2,
      created_at: '2026-01-01T00:00:00Z',
    },
  ];

  const skills: SkillItem[] = [
    { id: 'sk-01', category: 'Financial Reporting & PSAK/IFRS', name: 'Penyusunan Laporan Keuangan (PSAK / IFRS)', level_badge: 'Expert', sort_order: 1 },
    { id: 'sk-02', category: 'Financial Reporting & PSAK/IFRS', name: 'Rekonsiliasi Bank, AR/AP Aging & Fixed Assets', level_badge: 'Expert', sort_order: 2 },
    { id: 'sk-03', category: 'Financial Reporting & PSAK/IFRS', name: 'Jurnal Penyesuaian, Konsolidasi & Closing Bulanan', level_badge: 'Advanced', sort_order: 3 },
    { id: 'sk-04', category: 'Financial Reporting & PSAK/IFRS', name: 'Analisis Rasio Keuangan & Arus Kas', level_badge: 'Advanced', sort_order: 4 },
    { id: 'sk-05', category: 'Taxation & Brevet', name: 'PPh Pasal 21, 23, 25/29 & PPh Final 4(2)', level_badge: 'Certified', sort_order: 5 },
    { id: 'sk-06', category: 'Taxation & Brevet', name: 'PPN, Faktur Pajak & Ekualisasi Peredaran Usaha', level_badge: 'Certified', sort_order: 6 },
    { id: 'sk-07', category: 'Taxation & Brevet', name: 'Rekonsiliasi Fiskal & SPT Tahunan Badan', level_badge: 'Advanced', sort_order: 7 },
    { id: 'sk-08', category: 'Taxation & Brevet', name: 'e-Faktur, e-Bupot Unifikasi & Coretax DJP', level_badge: 'Expert', sort_order: 8 },
    { id: 'sk-09', category: 'Audit & Budgeting', name: 'Audit Laporan Keuangan & Kertas Kerja Audit', level_badge: 'Advanced', sort_order: 9 },
    { id: 'sk-10', category: 'Audit & Budgeting', name: 'Stock Opname, Cut-Off Test & 3-Way Matching', level_badge: 'Expert', sort_order: 10 },
    { id: 'sk-11', category: 'Audit & Budgeting', name: 'Penyusunan Anggaran (Budgeting) & Variance Analysis', level_badge: 'Advanced', sort_order: 11 },
    { id: 'sk-12', category: 'Audit & Budgeting', name: '3-Statement Financial Modeling & DCF', level_badge: 'Advanced', sort_order: 12 },
    { id: 'sk-13', category: 'Accounting Tools & ERP', name: 'Microsoft Excel (Pivot, Power Query, VBA Macro)', level_badge: 'Expert', sort_order: 13 },
    { id: 'sk-14', category: 'Accounting Tools & ERP', name: 'SAP S/4HANA (Modul FI / CO)', level_badge: 'Proficient', sort_order: 14 },
    { id: 'sk-15', category: 'Accounting Tools & ERP', name: 'Accurate 5 / Accurate Online & Mekari Jurnal.id', level_badge: 'Expert', sort_order: 15 },
    { id: 'sk-16', category: 'Accounting Tools & ERP', name: 'MYOB Accounting & Microsoft Power BI', level_badge: 'Advanced', sort_order: 16 },
  ];

  const certifications: CertificationItem[] = [
    {
      id: 'cert-01',
      name: 'Sertifikat Brevet Pajak Terpadu A & B',
      issuer: 'Ikatan Akuntan Indonesia (IAI)',
      issue_year: '2023',
      credential_id: 'IAI-BRV-2023-08419',
      credential_url: '',
      image_url:
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" fill="none"><rect width="900" height="620" rx="20" fill="%23FFFFFF"/><rect x="24" y="24" width="852" height="572" rx="14" fill="%23F4FAF7" stroke="%23059669" stroke-width="4"/><rect x="44" y="44" width="812" height="532" rx="10" stroke="%23A7F3D0" stroke-width="2"/><text x="450" y="130" text-anchor="middle" fill="%23059669" font-family="sans-serif" font-size="18" font-weight="700" letter-spacing="4">IKATAN AKUNTAN INDONESIA</text><text x="450" y="195" text-anchor="middle" fill="%230F172A" font-family="sans-serif" font-size="38" font-weight="800">SERTIFIKAT BREVET PAJAK A &amp; B</text><text x="450" y="265" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="18">Diberikan kepada:</text><text x="450" y="325" text-anchor="middle" fill="%23047857" font-family="sans-serif" font-size="32" font-weight="800">Muhammad Haekal Syamputra</text><line x1="230" y1="348" x2="670" y2="348" stroke="%23A7F3D0" stroke-width="2"/><text x="450" y="400" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="17">Telah menyelesaikan pelatihan dan ujian komprehensif Perpajakan Terpadu A &amp; B</text><text x="450" y="495" text-anchor="middle" fill="%230F172A" font-family="monospace" font-size="16" font-weight="600">Credential ID: IAI-BRV-2023-08419 • Tahun 2023</text></svg>',
      sort_order: 1,
      created_at: '2026-01-04T00:00:00Z',
    },
    {
      id: 'cert-02',
      name: 'Certified Accurate Professional (CAP)',
      issuer: 'CPSSoft / Accurate Indonesia',
      issue_year: '2024',
      credential_id: 'CAP-ID-2024-3190',
      credential_url: '',
      image_url:
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" fill="none"><rect width="900" height="620" rx="20" fill="%23FFFFFF"/><rect x="24" y="24" width="852" height="572" rx="14" fill="%23ECFDF5" stroke="%23047857" stroke-width="4"/><text x="450" y="130" text-anchor="middle" fill="%23047857" font-family="sans-serif" font-size="18" font-weight="700" letter-spacing="4">ACCURATE INDONESIA CERTIFICATION</text><text x="450" y="195" text-anchor="middle" fill="%230F172A" font-family="sans-serif" font-size="36" font-weight="800">CERTIFIED ACCURATE PROFESSIONAL</text><text x="450" y="265" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="18">Diberikan kepada:</text><text x="450" y="325" text-anchor="middle" fill="%23059669" font-family="sans-serif" font-size="32" font-weight="800">Muhammad Haekal Syamputra</text><line x1="230" y1="348" x2="670" y2="348" stroke="%23A7F3D0" stroke-width="2"/><text x="450" y="400" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="17">Kompetensi Setup Database, Siklus Pembukuan &amp; Pelaporan Keuangan Accurate</text><text x="450" y="495" text-anchor="middle" fill="%230F172A" font-family="monospace" font-size="16" font-weight="600">Credential ID: CAP-ID-2024-3190 • Tahun 2024</text></svg>',
      sort_order: 2,
      created_at: '2026-01-03T00:00:00Z',
    },
    {
      id: 'cert-03',
      name: 'Financial Modeling & Corporate Valuation',
      issuer: 'Corporate Finance Institute (CFI)',
      issue_year: '2024',
      credential_id: 'CFI-FMV-992401',
      credential_url: '',
      image_url:
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" fill="none"><rect width="900" height="620" rx="20" fill="%23FFFFFF"/><rect x="24" y="24" width="852" height="572" rx="14" fill="%23F4FAF7" stroke="%23059669" stroke-width="4"/><text x="450" y="130" text-anchor="middle" fill="%23059669" font-family="sans-serif" font-size="18" font-weight="700" letter-spacing="4">CORPORATE FINANCE INSTITUTE</text><text x="450" y="195" text-anchor="middle" fill="%230F172A" font-family="sans-serif" font-size="35" font-weight="800">FINANCIAL MODELING &amp; VALUATION</text><text x="450" y="265" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="18">Awarded to:</text><text x="450" y="325" text-anchor="middle" fill="%23047857" font-family="sans-serif" font-size="32" font-weight="800">Muhammad Haekal Syamputra</text><line x1="230" y1="348" x2="670" y2="348" stroke="%23A7F3D0" stroke-width="2"/><text x="450" y="400" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="17">3-Statement Financial Modeling, DCF Valuation &amp; Scenario Sensitivity Analysis</text><text x="450" y="495" text-anchor="middle" fill="%230F172A" font-family="monospace" font-size="16" font-weight="600">Credential ID: CFI-FMV-992401 • Year 2024</text></svg>',
      sort_order: 3,
      created_at: '2026-01-02T00:00:00Z',
    },
    {
      id: 'cert-04',
      name: 'Sertifikasi Kompetensi Teknisi Akuntansi Madya',
      issuer: 'Badan Nasional Sertifikasi Profesi (BNSP)',
      issue_year: '2022',
      credential_id: 'BNSP-AKT-2022-55104',
      credential_url: '',
      image_url:
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" fill="none"><rect width="900" height="620" rx="20" fill="%23FFFFFF"/><rect x="24" y="24" width="852" height="572" rx="14" fill="%23ECFDF5" stroke="%23047857" stroke-width="4"/><text x="450" y="130" text-anchor="middle" fill="%23047857" font-family="sans-serif" font-size="18" font-weight="700" letter-spacing="4">BADAN NASIONAL SERTIFIKASI PROFESI</text><text x="450" y="195" text-anchor="middle" fill="%230F172A" font-family="sans-serif" font-size="35" font-weight="800">TEKNISI AKUNTANSI MADYA</text><text x="450" y="265" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="18">Dinyatakan Kompeten:</text><text x="450" y="325" text-anchor="middle" fill="%23059669" font-family="sans-serif" font-size="32" font-weight="800">Muhammad Haekal Syamputra</text><line x1="230" y1="348" x2="670" y2="348" stroke="%23A7F3D0" stroke-width="2"/><text x="450" y="400" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="17">Penyusunan Laporan Keuangan, Pengelolaan Buku Besar &amp; Kepatuhan Pajak</text><text x="450" y="495" text-anchor="middle" fill="%230F172A" font-family="monospace" font-size="16" font-weight="600">Credential ID: BNSP-AKT-2022-55104 • Tahun 2022</text></svg>',
      sort_order: 4,
      created_at: '2026-01-01T00:00:00Z',
    },
  ];

  const bio_settings: BioSettings[] = [
    {
      id: 1,
      seo_title: 'Haekal | Official Link Hub',
      hub_badge_text: 'Official Link Hub',
      id_badge_code: 'ID · FIN-2026',
      status_active: true,
      status_text: 'Open to Work / Opportunities',
      location_override: 'Jakarta Selatan, Indonesia',
      main_card_badge: 'MAIN WEBSITE',
      main_card_title: 'Portofolio Finance & Accounting',
      main_card_description: 'Studi kasus laporan keuangan, pajak & audit',
      main_card_url: '/',
      links_section_title: 'Official Links',
      links_section_badge: 'Tap / Swipe to Open',
      highlights_section_title: 'Featured Highlights',
      highlights_section_badge: 'Swipe / Arrow',
      vcard_full_name: 'Muhammad Haekal Syamputra',
      vcard_title: 'Finance & Accounting Specialist',
      vcard_org: 'Corporate Finance, Accounting & Tax',
      vcard_email: 'haekal.syamputra@finance.id',
      vcard_phone: '+6281234567890',
      vcard_url: '',
      vcard_note: 'Finance, Accounting, Tax (Brevet A & B) & Audit Professional',
      show_qr_button: true,
      show_vcard_button: true,
      show_cv_button: true,
      show_featured_highlights: true,
    },
  ];

  const bio_links: BioLinkRow[] = [
    {
      id: 'bio-link-01',
      title: 'LinkedIn Profesional',
      subtitle: 'linkedin.com/in/haekalsyamputra',
      url: 'https://linkedin.com/in/haekalsyamputra',
      icon_key: 'linkedin',
      accent_color: 'blue',
      use_profile_cv: false,
      is_active: true,
      sort_order: 1,
      created_at: '2026-01-01T00:00:00Z',
    },
    {
      id: 'bio-link-02',
      title: 'Email Resmi',
      subtitle: 'haekal.syamputra@finance.id',
      url: 'mailto:haekal.syamputra@finance.id',
      icon_key: 'mail',
      accent_color: 'emerald',
      use_profile_cv: false,
      is_active: true,
      sort_order: 2,
      created_at: '2026-01-01T00:01:00Z',
    },
    {
      id: 'bio-link-03',
      title: 'WhatsApp Langsung',
      subtitle: '+62 812-3456-7890 • Fast Response',
      url: 'https://wa.me/6281234567890',
      icon_key: 'whatsapp',
      accent_color: 'forest',
      use_profile_cv: false,
      is_active: true,
      sort_order: 3,
      created_at: '2026-01-01T00:02:00Z',
    },
    {
      id: 'bio-link-04',
      title: 'Download CV (PDF)',
      subtitle: 'Resume terbaru Finance, Tax & Audit',
      url: '/#contact',
      icon_key: 'file-text',
      accent_color: 'teal',
      use_profile_cv: true,
      is_active: true,
      sort_order: 4,
      created_at: '2026-01-01T00:03:00Z',
    },
    {
      id: 'bio-link-05',
      title: 'Studi Kasus & Kertas Kerja',
      subtitle: 'Eksplorasi proyek PSAK, Pajak & Modeling',
      url: '/#projects',
      icon_key: 'calculator',
      accent_color: 'amber',
      use_profile_cv: false,
      is_active: true,
      sort_order: 5,
      created_at: '2026-01-01T00:04:00Z',
    },
  ];

  const messages: MessageItem[] = [
    {
      id: 'msg-sample-01',
      sender_name: 'Rina Kusuma — HR Recruitment PT Sentosa Finansial',
      sender_email: 'recruitment@sentosafinansial.co.id',
      subject: 'Undangan Diskusi Posisi Senior Accounting & Tax Specialist',
      message:
        'Halo Haekal, kami telah meninjau portofolio dan studi kasus rekonsiliasi pajak Anda. Apakah Anda bersedia menjadwalkan sesi wawancara daring minggu ini?',
      is_read: false,
      created_at: '2026-02-10T09:15:00Z',
    },
  ];

  return {
    site_profile: [DEFAULT_SEED_PROFILE],
    bio_settings,
    bio_links,
    project_categories: categories,
    projects,
    experiences,
    educations,
    skills,
    certifications,
    messages,
    website_logs: [],
  };
}

export function loadLocalCmsDb(): LocalCmsDatabase {
  if (typeof window === 'undefined') return createInitialSeedDatabase();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeedDatabase();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<LocalCmsDatabase>;
    const seed = createInitialSeedDatabase();
    return {
      site_profile:
        Array.isArray(parsed.site_profile) && parsed.site_profile.length > 0
          ? parsed.site_profile
          : seed.site_profile,
      bio_settings:
        Array.isArray(parsed.bio_settings) && parsed.bio_settings.length > 0
          ? parsed.bio_settings
          : seed.bio_settings,
      bio_links: Array.isArray(parsed.bio_links) ? parsed.bio_links : seed.bio_links,
      project_categories: Array.isArray(parsed.project_categories)
        ? parsed.project_categories
        : seed.project_categories,
      projects: Array.isArray(parsed.projects) ? parsed.projects : seed.projects,
      experiences: Array.isArray(parsed.experiences) ? parsed.experiences : seed.experiences,
      educations: Array.isArray(parsed.educations) ? parsed.educations : seed.educations,
      skills: Array.isArray(parsed.skills) ? parsed.skills : seed.skills,
      certifications: Array.isArray(parsed.certifications)
        ? parsed.certifications
        : seed.certifications,
      messages: Array.isArray(parsed.messages) ? parsed.messages : seed.messages,
      website_logs: Array.isArray(parsed.website_logs)
        ? parsed.website_logs
        : seed.website_logs,
    };
  } catch {
    return createInitialSeedDatabase();
  }
}

export function saveLocalCmsDb(db: LocalCmsDatabase): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore quota errors
  }
}

export function isLocalFallbackActive(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(FALLBACK_SESSION_FLAG) === '1';
  } catch {
    return false;
  }
}

export function setLocalFallbackActive(active: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (active) {
      window.sessionStorage.setItem(FALLBACK_SESSION_FLAG, '1');
    } else {
      window.sessionStorage.removeItem(FALLBACK_SESSION_FLAG);
    }
  } catch {
    // Ignore storage errors
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `loc-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function matchesFilters(row: Record<string, unknown>, searchParams: URLSearchParams): boolean {
  for (const [key, rawVal] of searchParams.entries()) {
    if (
      key === 'select' ||
      key === 'order' ||
      key === 'limit' ||
      key === 'offset' ||
      key === 'on_conflict' ||
      key === 'columns'
    ) {
      continue;
    }

    if (rawVal.startsWith('eq.')) {
      const target = rawVal.slice(3);
      const cell = row[key];
      if (typeof cell === 'boolean') {
        if (String(cell) !== target) return false;
      } else if (typeof cell === 'number') {
        if (cell !== Number(target)) return false;
      } else {
        if (String(cell ?? '') !== target) return false;
      }
    }
  }
  return true;
}

function applyOrdering(
  rows: Record<string, unknown>[],
  orderParam: string | null
): Record<string, unknown>[] {
  if (!orderParam) return rows;
  const clauses = orderParam
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [col, dir] = part.split('.');
      return { col, asc: dir !== 'desc' };
    });

  return [...rows].sort((a, b) => {
    for (const { col, asc } of clauses) {
      const av = a[col];
      const bv = b[col];
      if (av === bv) continue;
      if (typeof av === 'number' && typeof bv === 'number') {
        return asc ? av - bv : bv - av;
      }
      const as = String(av ?? '');
      const bs = String(bv ?? '');
      const cmp = as.localeCompare(bs);
      if (cmp !== 0) return asc ? cmp : -cmp;
    }
    return 0;
  });
}

/**
 * Emulates a PostgREST `/rest/v1/<table>` HTTP response against `localStorage`
 * whenever Supabase returns 401/403/404 or is unreachable.
 */
export function handleLocalPostgrestRequest(
  url: URL,
  method: string,
  headers: Headers,
  bodyText: string | null
): Response {
  const match = url.pathname.match(/\/rest\/v1\/([a-zA-Z0-9_]+)/);
  const tableName = match?.[1] ?? '';

  if (!isCmsTableName(tableName)) {
    return new Response(JSON.stringify([]), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }

  const db = loadLocalCmsDb();
  const tableRows = (db[tableName] as unknown as Record<string, unknown>[]) ?? [];
  const upperMethod = method.toUpperCase();

  // 1) GET or HEAD
  if (upperMethod === 'GET' || upperMethod === 'HEAD') {
    let matched = tableRows.filter((r) => matchesFilters(r, url.searchParams));
    matched = applyOrdering(matched, url.searchParams.get('order'));

    const totalMatched = matched.length;
    const limitParam = url.searchParams.get('limit');
    if (limitParam && !Number.isNaN(Number(limitParam))) {
      matched = matched.slice(0, Number(limitParam));
    }

    // Join project_categories(*) when querying projects
    const selectParam = url.searchParams.get('select') || '';
    if (tableName === 'projects' && selectParam.includes('project_categories')) {
      const catMap = new Map(db.project_categories.map((c) => [c.id, c]));
      matched = matched.map((proj) => ({
        ...proj,
        project_categories: proj.category_id
          ? catMap.get(String(proj.category_id)) ?? null
          : null,
      }));
    }

    const resHeaders: Record<string, string> = {
      'content-type': 'application/json',
      'content-range': `0-${Math.max(0, matched.length - 1)}/${totalMatched}`,
    };

    if (upperMethod === 'HEAD') {
      return new Response('', { status: 200, headers: resHeaders });
    }

    const accept = headers.get('accept') || '';
    if (accept.includes('application/vnd.pgrst.object+json')) {
      const singlePayload = matched.length > 0 ? matched[0] : null;
      return new Response(JSON.stringify(singlePayload), {
        status: 200,
        headers: resHeaders,
      });
    }

    return new Response(JSON.stringify(matched), {
      status: 200,
      headers: resHeaders,
    });
  }

  // 2) POST (Insert or Upsert)
  if (upperMethod === 'POST') {
    const parsed = bodyText ? JSON.parse(bodyText) : {};
    const incomingList: Record<string, unknown>[] = Array.isArray(parsed)
      ? parsed
      : [parsed];
    const prefer = headers.get('prefer') || '';
    const isUpsert =
      prefer.includes('resolution=merge-duplicates') ||
      tableName === 'site_profile' ||
      tableName === 'bio_settings';

    const nextTable = [...tableRows];
    const resultRows: Record<string, unknown>[] = [];

    for (const item of incomingList) {
      const nowIso = new Date().toISOString();
      const rowId =
        item.id ??
        (tableName === 'site_profile' || tableName === 'bio_settings' ? 1 : generateId());

      const normalizedRow: Record<string, unknown> = {
        created_at: nowIso,
        ...(tableName === 'messages' ? { is_read: false } : {}),
        ...item,
        id: rowId,
      };

      const existingIdx = nextTable.findIndex((r) => String(r.id) === String(rowId));
      if (isUpsert && existingIdx >= 0) {
        nextTable[existingIdx] = { ...nextTable[existingIdx], ...normalizedRow };
        resultRows.push(nextTable[existingIdx]);
      } else {
        nextTable.push(normalizedRow);
        resultRows.push(normalizedRow);
      }
    }

    (db as unknown as Record<string, unknown[]>)[tableName] = nextTable;
    saveLocalCmsDb(db);

    return new Response(JSON.stringify(resultRows), {
      status: 201,
      headers: { 'content-type': 'application/json' },
    });
  }

  // 3) PATCH (Update)
  if (upperMethod === 'PATCH') {
    const patchObj = (bodyText ? JSON.parse(bodyText) : {}) as Record<string, unknown>;
    const updatedRows: Record<string, unknown>[] = [];

    const nextTable = tableRows.map((row) => {
      if (!matchesFilters(row, url.searchParams)) return row;
      const merged = { ...row, ...patchObj };
      updatedRows.push(merged);
      return merged;
    });

    (db as unknown as Record<string, unknown[]>)[tableName] = nextTable;
    saveLocalCmsDb(db);

    return new Response(JSON.stringify(updatedRows), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }

  // 4) DELETE
  if (upperMethod === 'DELETE') {
    const deletedRows: Record<string, unknown>[] = [];
    const nextTable = tableRows.filter((row) => {
      if (matchesFilters(row, url.searchParams)) {
        deletedRows.push(row);
        return false;
      }
      return true;
    });

    (db as unknown as Record<string, unknown[]>)[tableName] = nextTable;
    saveLocalCmsDb(db);

    return new Response(JSON.stringify(deletedRows), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }

  return new Response(JSON.stringify([]), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
}

/**
 * Quick SQL snippet to grant `anon` & `authenticated` permissions on Supabase
 * so hardcoded Admin login (`admin` / `supermimin05`) can read & write without 401 errors.
 */
export const SUPABASE_FIX_401_SQL = `-- Jalankan di Supabase Dashboard -> SQL Editor -> New Query
grant usage on schema public to anon, authenticated;
grant all privileges on all tables in schema public to anon, authenticated;
grant all privileges on all sequences in schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on sequences to anon, authenticated;

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'site_profile',
    'project_categories',
    'projects',
    'experiences',
    'educations',
    'skills',
    'certifications',
    'messages',
    'bio_settings',
    'bio_links'
  ]
  loop
    if to_regclass('public.' || tbl) is not null then
      execute format('alter table public.%I enable row level security;', tbl);
      execute format('drop policy if exists "Allow full access for CMS" on public.%I;', tbl);
      execute format(
        'create policy "Allow full access for CMS" on public.%I for all to anon, authenticated using (true) with check (true);',
        tbl
      );
    end if;
  end loop;
end $$;`;
