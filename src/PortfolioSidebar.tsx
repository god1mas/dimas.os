import type { AppId } from './App';
import { useLocale } from './i18n';

const items: { en: string; idLabel: string; id: AppId; icon: string }[] = [
  { en: 'About Me', idLabel: 'Tentang Saya', id: 'about', icon: 'tentang-saya' },
  { en: 'My Projects', idLabel: 'Proyek Saya', id: 'projects', icon: 'proyek-saya' },
  { en: 'Skills', idLabel: 'Keahlian', id: 'skills', icon: 'keahlian' },
  { en: 'Journey', idLabel: 'Perjalanan', id: 'journey', icon: 'perjalanan' },
  { en: 'Achievements', idLabel: 'Pencapaian', id: 'achievements', icon: 'pencapaian' },
  { en: 'Contact', idLabel: 'Kontak', id: 'contact', icon: 'kontak' },
];
export default function PortfolioSidebar({ active, open, showProjects }: { active: AppId; open: (id: AppId) => void; showProjects?: () => void }) {
  const { text } = useLocale();
  return <aside className="explorer-sidebar"><div className="explorer-brand"><strong>DIMAS.OS</strong><small>{text('PORTFOLIO / 01', 'PORTOFOLIO / 01')}</small></div><nav aria-label={text('Portfolio sections', 'Bagian portofolio')}>{items.map(item => <button key={item.id} className={item.id === active ? 'selected' : ''} onClick={() => item.id === 'projects' && showProjects ? showProjects() : open(item.id)}><img src={`/assets/icons/${item.icon}.svg`} alt="" />{text(item.en, item.idLabel)}</button>)}</nav><div className="sidebar-access"><strong>{text('QUICK ACCESS', 'AKSES CEPAT')}</strong><a href="https://github.com/god1mas" target="_blank" rel="noopener noreferrer">GitHub ↗</a><button onClick={() => open('cv')}>{text('View CV / Resume', 'Lihat CV / Resume')}</button></div></aside>;
}
