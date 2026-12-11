import type { Localized } from './projects';

export type Experience = { id: string; title: Localized; organization: Localized; period?: Localized; description: Localized };
export const experience: Experience[] = [
  {
    id: 'bawean', title: { en: 'Personal Background — Bawean, Gresik', id: 'Latar Belakang — Bawean, Gresik' },
    organization: { en: 'Bawean Island', id: 'Pulau Bawean' },
    description: { en: 'I come from Bawean Island, Gresik Regency, and later continued my university education in Surabaya.', id: 'Saya berasal dari Pulau Bawean, Kabupaten Gresik, dan kemudian melanjutkan pendidikan tinggi di Surabaya.' },
  },
  {
    id: 'unesa', title: { en: 'Bachelor of Informatics Engineering', id: 'S1 Teknik Informatika' },
    organization: { en: 'Universitas Negeri Surabaya', id: 'Universitas Negeri Surabaya' },
    period: { en: '2024 – Present', id: '2024 – Sekarang' },
    description: { en: 'Studying programming, data structures, software development, and databases, and applying them in academic projects.', id: 'Mempelajari pemrograman, struktur data, pengembangan perangkat lunak, dan basis data serta menerapkannya dalam proyek akademik.' },
  },
  {
    id: 'basic-programming-ta', title: { en: 'Basic Programming Laboratory Teaching Assistant', id: 'Asisten Praktikum Pemrograman Dasar' },
    organization: { en: 'Universitas Negeri Surabaya', id: 'Universitas Negeri Surabaya' },
    period: { en: 'September – December 2025', id: 'September – Desember 2025' },
    description: { en: 'Helped students understand programming fundamentals, guided practical sessions, and supported programming exercises.', id: 'Membantu mahasiswa memahami dasar pemrograman, mendampingi praktikum, dan memberi arahan dalam latihan pemrograman.' },
  },
  {
    id: 'data-structures-ta', title: { en: 'Data Structures Laboratory Teaching Assistant', id: 'Asisten Praktikum Struktur Data' },
    organization: { en: 'Universitas Negeri Surabaya', id: 'Universitas Negeri Surabaya' },
    period: { en: 'February – May 2026', id: 'Februari – Mei 2026' },
    description: { en: 'Guided students through data structures and their implementation, practical sessions, and programming problems.', id: 'Mendampingi mahasiswa memahami struktur data dan implementasinya, membantu praktikum, serta memberi arahan untuk permasalahan pemrograman.' },
  },
  {
    id: 'infinite-learning', title: { en: 'Independent Study — Hustler, Nutriva', id: 'Studi Independen — Hustler, Nutriva' },
    organization: { en: 'Infinite Learning Indonesia', id: 'Infinite Learning Indonesia' },
    period: { en: '2026', id: '2026' },
    description: { en: 'Worked with a multidisciplinary team on product strategy, business model, user research, usability testing, and product validation.', id: 'Bekerja dengan tim multidisiplin dalam strategi produk, model bisnis, riset pengguna, usability testing, dan validasi produk.' },
  },
  {
    id: 'imbas', title: { en: 'Head of Religious Affairs Department', id: 'Ketua Departemen Keagamaan' },
    organization: { en: 'Ikatan Mahasiswa Bawean Surabaya (IMBAS)', id: 'Ikatan Mahasiswa Bawean Surabaya (IMBAS)' },
    period: { en: '2026', id: '2026' },
    description: { en: 'Coordinated department members, planned programs, supported religious activities, and maintained internal communication.', id: 'Mengoordinasikan anggota departemen, merencanakan program, melaksanakan kegiatan keagamaan, dan menjaga komunikasi internal.' },
  },
  {
    id: 'bawean-menfess', title: { en: 'Founder — Bawean Menfess', id: 'Founder — Bawean Menfess' },
    organization: { en: 'Bawean Menfess', id: 'Bawean Menfess' },
    description: { en: 'Built a digital community for Bawean residents, developed an anonymous sharing platform, and managed the Instagram community.', id: 'Membangun komunitas digital masyarakat Bawean, mengembangkan platform berbagi anonim, dan mengelola komunitas Instagram.' },
  },
];
