import {
  CalendarEventItem,
  KnowledgeArticle,
  Opportunity,
  SiteSettings,
  StudentSubmission,
  StudyClub,
  Webinar,
} from '../types/database';

export const DEMO_SITE_SETTINGS: SiteSettings = {
  id: 1,
  platform_name: 'MANAJEMEN INSIGHT',
  tagline: 'Explore Knowledge. Discover Opportunities. Create Impact.',
  department_name: 'Departemen Keilmuan',
  organization_name: 'Himpunan Mahasiswa Program Studi Manajemen',
  university_name: 'Universitas Sunan Gresik',
  period: '2026/2027',
  instagram_handle: '@hmpm.usg (Placeholder)',
  instagram_url: '',
  whatsapp_number: 'Admin Keilmuan (Placeholder)',
  whatsapp_url: '',
  contact_email: 'keilmuan.hmpm@placeholder.example',
  manajemen_riset_enabled: false,
  manajemen_riset_note:
    'Program Manajemen Riset masih dalam tahap pertimbangan dan persiapan pengurus. Fitur akan diaktifkan apabila telah memperoleh persetujuan resmi.',
};

export const DEMO_OPPORTUNITIES: Opportunity[] = [
  {
    id: 'demo-opp-1',
    title: '[DEMO] Contoh Publikasi Kompetisi Bisnis & Rencana Strategis',
    slug: 'demo-contoh-publikasi-kompetisi-bisnis',
    category: 'Kompetisi dan Lomba',
    organizer: 'Penyelenggara Contoh (Input Admin)',
    description:
      'Ini adalah entri demonstrasi untuk menunjukkan tata letak publikasi informasi kompetisi. Pengurus Departemen Keilmuan dapat mengganti atau menghapus entri ini melalui Dashboard Admin dengan informasi kompetisi resmi yang terverifikasi.',
    requirements:
      '1. Mahasiswa aktif program studi Manajemen / S1 sederajat.\n2. Membentuk tim sesuai ketentuan buku panduan resmi.\n3. Mengisi tautan pendaftaran dari sumber resmi.',
    level: 'Nasional',
    open_date: null,
    deadline: null,
    official_url: null,
    registration_url: null,
    poster_url: null,
    opportunity_status: 'Pendaftaran Dibuka',
    publish_status: 'published',
    is_featured: true,
    is_demo: true,
    created_at: '2026-12-10T08:00:00.000Z',
    updated_at: '2026-12-10T08:00:00.000Z',
  },
  {
    id: 'demo-opp-2',
    title: '[DEMO] Contoh Informasi Beasiswa Pengembangan Akademik',
    slug: 'demo-contoh-informasi-beasiswa',
    category: 'Beasiswa',
    organizer: 'Lembaga Mitra (Input Admin)',
    description:
      'Placeholder struktur informasi beasiswa mahasiswa. Apabila batas pendaftaran belum ditetapkan secara resmi, sistem otomatis menyembunyikan kolom deadline agar tidak menampilkan tanggal fiktif.',
    requirements:
      '1. Surat keterangan mahasiswa aktif.\n2. Transkrip nilai terakhir.\n3. Berkas pendukung sesuai ketentuan penyelenggara.',
    level: 'Nasional',
    open_date: null,
    deadline: null,
    official_url: null,
    registration_url: null,
    poster_url: null,
    opportunity_status: 'Segera Dibuka',
    publish_status: 'published',
    is_featured: true,
    is_demo: true,
    created_at: '2026-12-11T08:00:00.000Z',
    updated_at: '2026-12-11T08:00:00.000Z',
  },
  {
    id: 'demo-opp-3',
    title: '[DEMO] Contoh Program Magang & Sertifikasi Kompetensi',
    slug: 'demo-contoh-program-magang-sertifikasi',
    category: 'Magang',
    organizer: 'Instansi Mitra (Input Admin)',
    description:
      'Contoh tampilan daftar peluang magang dan sertifikasi kompetensi manajemen. Admin dapat menambahkan poster kegiatan, tanggal pembukaan, deadline resmi, serta URL pendaftaran.',
    requirements:
      '1. Mahasiswa semester 5 ke atas.\n2. CV terbaru dan portofolio ringkas.\n3. Komitmen mengikuti program hingga selesai.',
    level: 'Regional',
    open_date: null,
    deadline: null,
    official_url: null,
    registration_url: null,
    poster_url: null,
    opportunity_status: 'Pendaftaran Dibuka',
    publish_status: 'published',
    is_featured: false,
    is_demo: true,
    created_at: '2026-12-12T08:00:00.000Z',
    updated_at: '2026-12-12T08:00:00.000Z',
  },
];

export const DEMO_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'demo-art-1',
    title: '[DEMO] Kerangka Analisis Kasus Bisnis untuk Mahasiswa Manajemen',
    slug: 'demo-kerangka-analisis-kasus-bisnis',
    category: 'Business and Entrepreneurship',
    excerpt:
      'Contoh artikel edukatif Departemen Keilmuan mengenai pendekatan terstruktur dalam membedah studi kasus manajemen dan strategi perusahaan.',
    content:
      'Catatan: Artikel ini adalah konten demonstrasi untuk menampilkan format publikasi editorial pada Knowledge Corner.\n\nDalam menyusun analisis kasus manajemen yang sistematis, mahasiswa perlu memisahkan gejala masalah dari akar persoalan organisasi. Pendekatan awal dimulai dengan memetakan konteks industri, posisi kompetitif perusahaan, serta kendala sumber daya internal.\n\nTahap berikutnya adalah merumuskan alternatif solusi yang terukur dari sisi pemasaran, keuangan, operasional, dan sumber daya manusia. Setiap rekomendasi harus dilengkapi proyeksi dampak serta mitigasi risiko yang realistis.\n\nAdmin Departemen Keilmuan dapat menulis, menyunting, dan menerbitkan artikel edukatif secara berkala melalui menu Knowledge Management di Admin Dashboard.',
    author_name: 'Departemen Keilmuan (Demo)',
    cover_image_url: null,
    read_time_minutes: 4,
    is_featured: true,
    publish_status: 'published',
    published_at: '2026-12-10T09:00:00.000Z',
    is_demo: true,
    created_at: '2026-12-10T09:00:00.000Z',
    updated_at: '2026-12-10T09:00:00.000Z',
  },
  {
    id: 'demo-art-2',
    title: '[DEMO] Literasi Keuangan Dasar dan Manajemen Arus Kas',
    slug: 'demo-literasi-keuangan-dasar',
    category: 'Financial Management',
    excerpt:
      'Contoh artikel pilar Manajemen Keuangan sebagai bahan literasi akademik mahasiswa Program Studi Manajemen.',
    content:
      'Konten ini merupakan placeholder editorial untuk kategori Financial Management.\n\nPemahaman mengenai arus kas operasional, margin kontribusi, dan pengendalian biaya menjadi fondasi utama dalam pengambilan keputusan manajerial. Melalui rubrik Knowledge Corner, Departemen Keilmuan dapat mempublikasikan ringkasan teori, ulasan isu ekonomi terkini, maupun panduan persiapan kompetisi.',
    author_name: 'Tim Konten Keilmuan (Demo)',
    cover_image_url: null,
    read_time_minutes: 3,
    is_featured: false,
    publish_status: 'published',
    published_at: '2026-12-11T09:00:00.000Z',
    is_demo: true,
    created_at: '2026-12-11T09:00:00.000Z',
    updated_at: '2026-12-11T09:00:00.000Z',
  },
  {
    id: 'demo-art-3',
    title: '[DEMO] Strategi Penulisan Esai & Presentasi Pitching Akademik',
    slug: 'demo-strategi-penulisan-esai-akademik',
    category: 'Academic Tips',
    excerpt:
      'Contoh panduan akademik untuk mempersiapkan delegasi mahasiswa Manajemen menghadapi kompetisi karya tulis dan business plan.',
    content:
      'Konten ini merupakan contoh rubrik Academic Tips.\n\nStruktur argumen yang tajam memadukan data empiris dengan kerangka teori manajemen yang relevan. Pengurus dapat melengkapi halaman ini dengan referensi literatur maupun tips praktis dari dosen atau mahasiswa berprestasi setelah diverifikasi.',
    author_name: 'Departemen Keilmuan (Demo)',
    cover_image_url: null,
    read_time_minutes: 5,
    is_featured: false,
    publish_status: 'published',
    published_at: '2026-12-12T09:00:00.000Z',
    is_demo: true,
    created_at: '2026-12-12T09:00:00.000Z',
    updated_at: '2026-12-12T09:00:00.000Z',
  },
];

export const DEMO_STUDY_CLUBS: StudyClub[] = [
  {
    id: 'demo-sc-1',
    title: '[DEMO] Ruang Diskusi Study Club — Tema Belum Ditetapkan',
    topic_category: 'Management',
    description:
      'Contoh struktur agenda Study Club (pelaksanaan tiga bulan sekali). Jadwal resmi, topik spesifik, serta tautan pendaftaran akan ditampilkan setelah diinput oleh pengurus Departemen Keilmuan.',
    discussion_issues:
      'Cakupan diskusi meliputi isu bisnis terkini, ekonomi, isu sosial, ilmu manajemen, perkembangan teknologi, dan studi kasus yang relevan.',
    schedule_date: null,
    location_or_platform: 'Akan diumumkan oleh pengurus',
    registration_url: null,
    status: 'upcoming',
    poster_url: null,
    documentation_urls: [],
    discussion_summary: null,
    publish_status: 'published',
    is_demo: true,
    created_at: '2026-12-10T10:00:00.000Z',
    updated_at: '2026-12-10T10:00:00.000Z',
  },
];

export const DEMO_WEBINARS: Webinar[] = [
  {
    id: 'demo-web-1',
    title: '[DEMO] Templat Informasi Webinar Keilmuan (Satu Semester Sekali)',
    theme: 'Menunggu Penetapan Tema Resmi Kepengurusan 2026/2027',
    speaker_name: 'Narasumber Belum Ditetapkan (Demo)',
    speaker_profile:
      'Profil pembicara akan diisi oleh admin apabila narasumber webinar resmi telah dikonfirmasi.',
    speaker_photo_url: null,
    poster_url: null,
    schedule_date: null,
    registration_url: null,
    status: 'upcoming',
    documentation_urls: [],
    material_url: null,
    recording_url: null,
    publish_status: 'published',
    is_demo: true,
    created_at: '2026-12-10T10:00:00.000Z',
    updated_at: '2026-12-10T10:00:00.000Z',
  },
];

export const DEMO_CALENDAR_EVENTS: CalendarEventItem[] = [];

export const DEMO_SUBMISSIONS: StudentSubmission[] = [];