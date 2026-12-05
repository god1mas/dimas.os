import type { AppId } from './App';

const github = 'https://github.com/god1mas';
const items: { label: string; id: AppId; icon: string }[] = [
  { label: 'Tentang Saya', id: 'about', icon: 'tentang-saya' },
  { label: 'Proyek Saya', id: 'projects', icon: 'proyek-saya' },
  { label: 'Keahlian', id: 'skills', icon: 'keahlian' },
  { label: 'Perjalanan', id: 'journey', icon: 'perjalanan' },
  { label: 'Pencapaian', id: 'achievements', icon: 'pencapaian' },
  { label: 'Kontak', id: 'contact', icon: 'kontak' },
];

export default function PortfolioSidebar({ active, open, showProjects }: { active: AppId; open: (id: AppId) => void; showProjects?: () => void }) {
  return <aside className="explorer-sidebar">
    <div className="explorer-brand"><strong>DIMAS.OS</strong><small>PORTOFOLIO / 01</small></div>
    <nav aria-label="Bagian portofolio">{items.map(item => <button key={item.id} className={item.id === active ? 'selected' : ''} onClick={() => item.id === 'projects' && showProjects ? showProjects() : open(item.id)}><img src={`/assets/icons/${item.icon}.svg`} alt="" />{item.label}</button>)}</nav>
    <div className="sidebar-access"><strong>AKSES CEPAT</strong><a href={github} target="_blank" rel="noreferrer">GitHub ↗</a><button onClick={() => open('cv')}>CV / menunggu berkas</button></div>
  </aside>;
}
