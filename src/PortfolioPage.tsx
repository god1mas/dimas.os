import { profile } from './data/profile';
import { experience } from './data/experience';
import { cv } from './data/cv';
import { pick, useLocale } from './i18n';
import type { AppId } from './App';
import PortfolioSidebar from './PortfolioSidebar';
import CertificateGallery from './CertificateGallery';

type PageId = 'about' | 'skills' | 'journey' | 'achievements' | 'contact';
const photo = '/assets/profile/dimas-abdus-syukur.webp';

export default function PortfolioPage({ id, open }: { id: PageId; open: (id: AppId) => void }) {
  const { language, text } = useLocale();
  const headings = {
    about: [text('PROFILE / 01', 'PROFIL / 01'), text('About me', 'Tentang saya'), text('Meet the person behind DIMAS.OS.', 'Kenali orang di balik layar DIMAS.OS.')],
    skills: [text('TECHNOLOGY / 03', 'TEKNOLOGI / 03'), text('Skills', 'Keahlian'), text('Skills supported by documented work and experience.', 'Keahlian yang didukung karya dan pengalaman terdokumentasi.')],
    journey: [text('JOURNEY / 04', 'PERJALANAN / 04'), text('Journey & experience', 'Perjalanan & pengalaman'), text('Education, roles, and contributions.', 'Pendidikan, peran, dan kontribusi.')],
    achievements: [text('COLLECTION / 05', 'KOLEKSI / 05'), text('Achievements', 'Pencapaian'), text('Work and documents that can be explored.', 'Karya dan dokumen yang dapat ditelusuri.')],
    contact: [text('CONNECTIONS / 06', 'KONEKSI / 06'), text('Get in touch', 'Mari terhubung'), text('Choose the most convenient way to reach me.', 'Pilih cara yang paling nyaman untuk menghubungi saya.')],
  } satisfies Record<PageId, string[]>;
  const heading = headings[id];
  return <div className="explorer portfolio-page">
    <PortfolioSidebar active={id} open={open} />
    <main className="explorer-main"><div className="explorer-heading"><small>{heading[0]}</small><h1>{heading[1]}</h1><p>{heading[2]}</p></div>
      {id === 'about' && <div className="about-layout"><div className="about-portrait"><img src={photo} width="1254" height="1254" alt={text('Portrait of Dimas Abdus Syukur', 'Foto Dimas Abdus Syukur')} /><strong>DIMAS ABDUS SYUKUR</strong></div><div className="about-copy"><h2>{text('Hello, I’m Dimas!', 'Halo, saya Dimas!')}</h2><p>{language === 'en' ? profile.introductionEn : profile.introduction}</p><p>{text('My public work spans web, mobile, IoT, data, and interactive projects.', 'Arsip karya publik saya mencakup web, mobile, IoT, data, dan proyek interaktif.')}</p><div className="button-row"><button className="retro-button" onClick={() => open('projects')}>{text('View projects →', 'Lihat proyek →')}</button><button className="retro-button" onClick={() => open('cv')}>{text('View CV', 'Lihat CV')}</button></div></div></div>}
      {id === 'skills' && <><div className="info-card-grid skills-grid"><div><small>01 / WEB</small><h2>{text('Web Development', 'Pengembangan web')}</h2><p>React, Next.js, TypeScript, HTML, CSS</p></div><div><small>02 / SERVER</small><h2>{text('Backend & storage', 'Backend & penyimpanan')}</h2><p>Flask, FastAPI, SQLite, MongoDB</p></div><div><small>03 / MOBILE & IOT</small><h2>{text('Mobile & devices', 'Mobile & perangkat')}</h2><p>Flutter, Dart, MQTT, Arduino, Capacitor</p></div><div><small>04 / DATA</small><h2>{text('Data & AI', 'Data & AI')}</h2><p>Python, Apache Spark, HDFS, Scikit-learn, SHAP, LIME</p></div><div><small>05 / AI</small><h2>AI-Assisted Development & Productivity</h2><p>{text('Leveraging AI tools and agents to accelerate software development, research, problem-solving, documentation, and structured workflows while maintaining human oversight and output verification.', 'Memanfaatkan alat dan agen AI untuk mempercepat pengembangan, riset, pemecahan masalah, dokumentasi, dan alur kerja terstruktur dengan pengawasan manusia serta verifikasi hasil.')}</p><p>Prompt Engineering · Context Engineering · AI-Assisted Coding · AI Agent Orchestration · AI-Assisted Debugging · Research and Documentation · Workflow Planning and Task Decomposition · AI Output Verification and Quality Assurance · Human-in-the-loop Development</p><p>ChatGPT · OpenAI Codex · Claude · Gemini</p></div></div><p className="content-note">{text('This list does not imply proficiency scores or certifications.', 'Daftar ini tidak menunjukkan persentase kemahiran atau sertifikasi.')}</p></>}
      {id === 'journey' && <div className="timeline">{experience.map(item => <div key={item.id}><small>{item.period ? pick(item.period, language) : text('EXPERIENCE', 'PENGALAMAN')}</small><h2>{pick(item.title, language)}</h2><strong>{pick(item.organization, language)}</strong><p>{pick(item.description, language)}</p></div>)}</div>}
      {id === 'achievements' && <><div className="achievement-grid"><div><img src="/assets/icons/pencapaian.svg" alt="" /><h2>{text('Work archive', 'Arsip karya')}</h2><p>{text('Explore projects with public documentation in the file explorer.', 'Jelajahi proyek dengan dokumentasi publik di file explorer.')}</p><button className="retro-button" onClick={() => open('projects')}>{text('View projects', 'Lihat proyek')}</button></div></div><CertificateGallery /></>}
      {id === 'contact' && <div className="contact-layout"><div className="contact-profile"><img src={photo} width="1254" height="1254" loading="lazy" alt={text('Portrait of Dimas Abdus Syukur', 'Foto Dimas Abdus Syukur')} /><strong>DIMAS ABDUS SYUKUR</strong><p>{text('Thanks for visiting!', 'Terima kasih sudah mampir!')}</p></div><div className="contact-list"><div><strong>GitHub</strong><small>github.com/god1mas</small><a className="retro-button" href={profile.github} target="_blank" rel="noopener noreferrer">{text('Open GitHub ↗', 'Buka GitHub ↗')}</a></div><div><strong>Email</strong><small>{profile.email}</small><a className="retro-button" href={`mailto:${profile.email}`}>{text('Send email ↗', 'Kirim email ↗')}</a></div><div><strong>LinkedIn</strong><small>linkedin.com/in/dimas-abdus-syukur-b14720316</small><a className="retro-button" href={profile.linkedin} target="_blank" rel="noopener noreferrer">{text('Open LinkedIn ↗', 'Buka LinkedIn ↗')}</a></div><div><strong>CV / Resume</strong><small>PDF · {cv.pages} {text('pages', 'halaman')}</small><button className="retro-button" onClick={() => open('cv')}>{text('View CV', 'Lihat CV')}</button></div></div></div>}
    </main>
  </div>;
}
