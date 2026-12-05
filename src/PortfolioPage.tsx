import type { AppId } from './App';
import PortfolioSidebar from './PortfolioSidebar';

type PageId = 'about' | 'skills' | 'journey' | 'achievements' | 'contact';
const github = 'https://github.com/god1mas';
const email = 'dimasabdussyukur@gmail.com';
const linkedin = 'https://www.linkedin.com/in/dimas-abdus-syukur-b14720316/';

const headings: Record<PageId, { eyebrow: string; title: string; subtitle: string }> = {
  about: { eyebrow: 'PROFIL / 01', title: 'Tentang saya', subtitle: 'Kenali orang di balik layar DIMAS.OS.' },
  skills: { eyebrow: 'TEKNOLOGI / 03', title: 'Keahlian', subtitle: 'Teknologi yang tercantum di arsip proyek publik.' },
  journey: { eyebrow: 'PERJALANAN / 04', title: 'Perjalanan & pengalaman', subtitle: 'Cerita singkat tentang studi, pengalaman, dan karya saya.' },
  achievements: { eyebrow: 'KOLEKSI / 05', title: 'Pencapaian', subtitle: 'Karya dan dokumen yang dapat ditelusuri.' },
  contact: { eyebrow: 'KONEKSI / 06', title: 'Mari terhubung', subtitle: 'Pilih cara yang paling nyaman untuk menghubungi saya.' },
};

export default function PortfolioPage({ id, open }: { id: PageId; open: (id: AppId) => void }) {
  const heading = headings[id];
  return <div className="explorer portfolio-page">
    <PortfolioSidebar active={id} open={open} />
    <main className="explorer-main"><div className="explorer-heading"><small>{heading.eyebrow}</small><h1>{heading.title}</h1><p>{heading.subtitle}</p></div>
      {id === 'about' && <div className="about-layout"><div className="about-portrait"><img src="/assets/scene/potret-dimas.svg" alt="Potret ilustrasi Dimas" /><strong>DIMAS ABDUS SYUKUR</strong><small>Potret ilustrasi</small></div><div className="about-copy"><h2>Halo, saya Dimas!</h2><p>Saya berasal dari Pulau Bawean, Gresik, dan sedang menempuh semester 5 S1 Teknik Informatika di Universitas Negeri Surabaya.</p><p>Arsip proyek publik saya mencakup aplikasi web, mobile, IoT, data, dan pengolahan citra.</p><div className="button-row"><button className="retro-button" onClick={() => open('projects')}>Lihat proyek →</button><button className="retro-button" onClick={() => open('cv')}>Status CV</button></div></div></div>}
      {id === 'skills' && <><div className="info-card-grid skills-grid"><div><small>01 / WEB</small><h2>Pengembangan web</h2><p>React, Next.js, TypeScript, HTML, CSS</p></div><div><small>02 / SERVER</small><h2>Backend & penyimpanan</h2><p>Flask, FastAPI, SQLite, MongoDB</p></div><div><small>03 / MOBILE & IOT</small><h2>Mobile & perangkat</h2><p>Flutter, Dart, MQTT, ESP32 simulasi</p></div><div><small>04 / DATA</small><h2>Data & AI</h2><p>Python, Apache Spark, HDFS, Scikit-learn, SHAP, LIME</p></div></div><p className="content-note">Daftar ini berdasarkan stack README proyek, tanpa tingkat kemahiran atau persentase penguasaan.</p></>}
      {id === 'journey' && <div className="timeline">
        <div><small>PERJALANAN</small><h2>Pulau Bawean, Gresik</h2><p>Perjalanan singkat saya di Pulau Bawean.</p></div>
        <div><small>PENDIDIKAN & PENGALAMAN</small><h2>Universitas Negeri Surabaya</h2><p>Saya mahasiswa semester 5 Teknik Informatika. Saya pernah menjadi Asisten Praktikum Pemrograman Dasar pada September–Desember 2025 dan Asisten Praktikum Struktur Data pada Februari–Mei 2026.</p></div>
        <div><small>STUDI INDEPENDEN</small><h2>Infinite Learning Indonesia</h2><p>Studi independen sebagai Hustler pada proyek Nutriva.</p><button className="retro-button" onClick={() => open('projects')}>Buka daftar proyek</button></div>
        <div><small>KARYA / REPOSITORY PUBLIK</small><h2>Membangun dan belajar</h2><p>Repo publik mendokumentasikan proyek web, mobile, IoT, game, dan analisis data.</p><button className="retro-button" onClick={() => open('projects')}>Jelajahi karya</button></div>
      </div>}
      {id === 'achievements' && <><div className="achievement-grid"><div><img src="/assets/icons/pencapaian.svg" alt="" /><h2>Arsip karya</h2><p>Proyek yang memiliki README publik dapat dibaca di explorer.</p><button className="retro-button" onClick={() => open('projects')}>Lihat proyek</button></div><div><img src="/assets/icons/pencapaian-folder.svg" alt="" /><h2>Sertifikat & dokumen</h2><p>Berkas asli belum diberikan. Gambar sertifikat pada desain merupakan ilustrasi.</p><span className="status-chip">Menunggu berkas</span></div></div><div className="content-note">Koleksi akan diperbarui setelah dokumen yang dapat diverifikasi tersedia.</div></>}
      {id === 'contact' && <div className="contact-layout"><div className="contact-profile"><img src="/assets/scene/potret-dimas.svg" alt="Potret ilustrasi Dimas" /><strong>DIMAS ABDUS SYUKUR</strong><p>Terima kasih sudah mampir!</p></div><div className="contact-list"><div><strong>GitHub</strong><small>github.com/god1mas</small><a className="retro-button" href={github} target="_blank" rel="noreferrer">Buka GitHub ↗</a></div><div><strong>Email</strong><small>{email}</small><a className="retro-button" href={`mailto:${email}`}>Kirim email ↗</a></div><div><strong>LinkedIn</strong><small>linkedin.com/in/dimas-abdus-syukur-b14720316</small><a className="retro-button" href={linkedin} target="_blank" rel="noreferrer">Buka LinkedIn ↗</a></div><div><strong>CV / Resume</strong><small>Berkas belum diberikan</small><button className="retro-button" onClick={() => open('cv')}>Lihat status</button></div></div></div>}
    </main>
  </div>;
}
