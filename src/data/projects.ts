export type ProjectCategory = 'Web Development' | 'Mobile Development' | 'AI & Machine Learning' | 'Internet of Things' | 'Big Data' | 'Game & Eksperimen' | 'Pengolahan Citra' | 'Konsep';
export type Project = {
  id: string; title: string; category: ProjectCategory; summary: string; features: string[];
  stack: string[]; repository?: string; website?: string; source?: string; note?: string; placeholder?: boolean;
};

const repo = (name: string) => `https://github.com/god1mas/${name}`;
export const projects: Project[] = [
  {
    id: 'sungairujing', title: 'Sungairujing Marketplace', category: 'Web Development',
    summary: 'Fondasi marketplace lokal untuk membantu warga menemukan produk UMKM Desa Sungairujing dan menghubungi merchant lewat WhatsApp.',
    features: ['Fondasi aplikasi Next.js App Router', 'Dokumentasi kebutuhan, alur pengguna, dan rencana implementasi'],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'], repository: repo('sungairujing-marketplace'),
    source: `${repo('sungairujing-marketplace')}/blob/main/README.md`,
    note: 'README publik menyatakan fondasi selesai; fitur marketplace belum diimplementasikan. Tidak ditampilkan sebagai produk siap pakai.',
  },
  {
    id: 'bawean-menfess', title: 'Bawean Menfess', category: 'Web Development',
    summary: 'Platform komunitas anonim untuk masyarakat Bawean dan perantauan yang memungkinkan pengiriman cerita, pertanyaan, dan pesan tanpa akun pengguna.',
    features: ['Pengiriman menfess anonim dan pelacakan status melalui kode atau tautan privat', 'Dashboard moderasi dengan pencarian, filter, dan riwayat audit', 'Autentikasi dan otorisasi khusus administrator', 'Validasi server-side dan rate limiting berbasis PostgreSQL', 'Antarmuka responsif desktop dan mobile'],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Supabase', 'Prisma', 'Better Auth', 'Zod', 'Vitest', 'Playwright'],
    repository: repo('bawean-menfess'), website: 'https://bawean-menfess.vercel.app',
    source: `${repo('bawean-menfess')}/blob/main/README.md`,
    note: 'Pengiriman, pelacakan, dan moderasi telah diimplementasikan menurut README serta dokumentasi D2. Deployment production Vercel berstatus READY saat audit, tetapi akses publik dan alur end-to-end production belum terverifikasi. Publikasi ke media sosial dilakukan manual, bukan melalui integrasi Instagram otomatis.',
  },
  {
    id: 'kelasku', title: 'KelasKu', category: 'Mobile Development',
    summary: 'Aplikasi Android offline untuk pengelolaan kelas oleh satu guru.',
    features: ['Presensi dan riwayat kelas', 'Penilaian serta rekap nilai', 'Ekspor laporan Excel', 'Cadangkan dan pulihkan data lokal'],
    stack: ['Flutter', 'Dart', 'SQLite'], repository: repo('PresensiKu'), source: `${repo('PresensiKu')}/blob/main/README.md`,
    note: 'README menyebut pemeriksaan pada perangkat Android masih tertunda.',
  },
  {
    id: 'ecohome', title: 'EcoHome', category: 'Internet of Things',
    summary: 'MVP akademik simulasi rumah pintar dengan telemetri dan kendali perangkat.',
    features: ['Pantau tiga ruang dan enam perangkat virtual', 'Perintah dua arah melalui MQTT', 'Estimasi energi', 'Saran Decision Tree berbasis data sintetis'],
    stack: ['React', 'TypeScript', 'FastAPI', 'MQTT', 'Scikit-learn'], repository: repo('ecohome'), source: `${repo('ecohome')}/blob/main/README.md`,
    note: 'Prototipe akademik; estimasi energi bukan pengukuran meter dan saran AI bukan validasi penggunaan nyata.',
  },
  {
    id: 'basketinsight', title: 'BasketInsight', category: 'Big Data',
    summary: 'Analisis pola pembelian pada dataset Online Retail memakai FP-Growth.',
    features: ['Preprocessing dan eksplorasi data', 'Eksplorasi frequent itemsets dan aturan asosiasi', 'Eksperimen parameter dan skala data', 'Dashboard hasil'],
    stack: ['Python', 'Apache Spark', 'HDFS', 'MongoDB', 'Flask'], repository: repo('market-basket-analysis'), source: `${repo('market-basket-analysis')}/blob/main/README.md`,
    note: 'Aturan asosiasi menunjukkan hubungan statistik, bukan sebab akibat.',
  },
  {
    id: 'edupredict', title: 'EduPredict', category: 'AI & Machine Learning',
    summary: 'Riset prediksi performa akademik dan penjelasan perilaku model.',
    features: ['Eksplorasi data dan eksperimen model', 'Penjelasan SHAP dan LIME', 'Perbandingan bobot ensemble', 'Dashboard Streamlit'],
    stack: ['Python', 'Scikit-learn', 'SHAP', 'LIME', 'Streamlit'], repository: repo('edupredict'), source: `${repo('edupredict')}/blob/main/README.md`,
    note: 'Penjelasan model tidak menunjukkan hubungan kausal. README memisahkan replikasi lokal dari hasil penelitian sumber.',
  },
  {
    id: 'gesture-pong', title: 'Gesture Pong Arena', category: 'Game & Eksperimen',
    summary: 'Pong berbasis webcam: gerakan jari mengendalikan paddle melawan AI.',
    features: ['Pelacakan tangan dengan MediaPipe Hands', 'Pilihan kesulitan dan target skor', 'Jeda, hitung mundur, dan hasil pertandingan', 'Antarmuka responsif berbasis Canvas'],
    stack: ['HTML', 'CSS', 'JavaScript', 'Canvas', 'MediaPipe Hands'], repository: repo('gesture-pong-arena'), source: `${repo('gesture-pong-arena')}/blob/main/README.md`,
    note: 'Turunan dari proyek open source Hand-Tracking Pong oleh alyhxn; README mencantumkan atribusi. Penggunaan gesture memerlukan webcam dan izin kamera.',
  },
  {
    id: 'donatnya', title: 'DonatnyaRakyat', category: 'Web Development',
    summary: 'MVP e-commerce responsif untuk katalog dan alur pesanan donat.',
    features: ['Katalog lokal', 'Keranjang persisten', 'Form checkout tervalidasi', 'Pembuatan pesanan WhatsApp dengan pembatasan'],
    stack: ['Next.js', 'React', 'TypeScript'], repository: repo('donatnya-rakyat'), source: `${repo('donatnya-rakyat')}/blob/main/README.md`,
    note: 'Checkout produksi sengaja diblokir sampai harga final dan aturan pemenuhan pesanan dipastikan.',
  },
  {
    id: 'finger-vein', title: 'Finger Vein Attendance', category: 'Pengolahan Citra',
    summary: 'Sistem absensi akademik berbasis pencocokan citra pembuluh darah jari.',
    features: ['Praproses dan segmentasi citra', 'Skeletonization dan pencocokan', 'Pendaftaran sampel mahasiswa', 'Riwayat absensi dan ekspor CSV'],
    stack: ['Python', 'Flask', 'OpenCV', 'SQLite', 'JavaScript'], repository: repo('finger-vein-attendance'), source: `${repo('finger-vein-attendance')}/blob/main/README.md`,
    note: 'Proyek mata kuliah Pengolahan Citra Digital; README menyatakan sistem tidak menggunakan deep learning.',
  },
  {
    id: 'nutriva', title: 'Nutriva', category: 'Konsep', summary: 'Konsep pendamping nutrisi dan pertumbuhan anak dari mockup desain.',
    features: [], stack: [], placeholder: true, note: 'Dimas menyebut perannya sebagai Hustler pada proyek Nutriva dalam studi independen di Infinite Learning Indonesia. Repository, fitur terimplementasi, dan dokumentasi proyek belum tersedia dalam sumber yang diaudit.',
  },
  {
    id: 'struktiva', title: 'Struktiva', category: 'Konsep', summary: 'Konsep belajar struktur data dari mockup desain.',
    features: [], stack: [], placeholder: true, note: 'Placeholder desain. Repository, fitur terimplementasi, dan dokumentasi belum tersedia dalam sumber yang diaudit.',
  },
];

export const categories: ProjectCategory[] = ['Web Development', 'Mobile Development', 'AI & Machine Learning', 'Internet of Things', 'Big Data', 'Game & Eksperimen', 'Pengolahan Citra', 'Konsep'];
