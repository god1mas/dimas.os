import { emit } from './core/events';
import { useEffect, useState } from 'react';
import type { AppId } from './App';
import { categories, projects } from './data/projects';
import type { ProjectCategory } from './data/projects';
import PortfolioSidebar from './PortfolioSidebar';

export default function ProjectExplorer({ open, request }: { open: (id: AppId) => void; request?: { id: string; nonce: number } | null }) {
  const [category, setCategory] = useState<ProjectCategory | 'Semua'>('Semua');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  useEffect(() => { if (request && projects.some(project => project.id === request.id)) { setSelectedId(request.id); emit('project:viewed', request.id); } }, [request]);
  const selected = projects.find(project => project.id === selectedId);
  const visible = projects.filter(project => category === 'Semua' || project.category === category);

  return <div className="explorer">
    <PortfolioSidebar active="projects" open={open} showProjects={() => setSelectedId(null)} />
    <main className="explorer-main">
      {selected ? <>
        <button className="text-back" onClick={() => setSelectedId(null)}>← Kembali ke daftar proyek</button>
        <div className="project-detail-head"><small>{selected.placeholder ? 'KONSEP / PLACEHOLDER' : 'BERKAS PROYEK'} / {selected.category.toUpperCase()}</small><h1>{selected.title}</h1><p>{selected.summary}</p></div>
        <div className="project-detail-grid"><div className="project-art" aria-label="Ilustrasi kategori, bukan tangkapan layar proyek"><div className="project-art-top">DIMAS.OS / ARSIP KARYA</div><div className="project-art-center"><span>{selected.title.slice(0, 1)}</span><strong>{selected.title}</strong><small>{selected.category}</small></div><div className="project-art-caption">ILUSTRASI KATEGORI — BUKAN SCREENSHOT PROYEK</div></div>
          <div className="project-facts"><section><h2>Ringkasan</h2><p>{selected.summary}</p></section>{selected.features.length > 0 && <section><h2>Fitur yang disebut README</h2><ul>{selected.features.map(feature => <li key={feature}>{feature}</li>)}</ul></section>}{selected.stack.length > 0 && <section><h2>Teknologi</h2><div className="tech-list">{selected.stack.map(tech => <span key={tech}>{tech}</span>)}</div></section>}</div></div>
        <div className="project-note"><strong>CATATAN SUMBER</strong><p>{selected.note ?? 'Ringkasan disusun dari README repository publik.'}</p>{selected.source && <a href={selected.source} target="_blank" rel="noreferrer">Baca README sumber ↗</a>}</div>
        <div className="detail-actions">{selected.website && <a className="retro-button" href={selected.website} target="_blank" rel="noopener noreferrer">Buka website ↗</a>}{selected.repository && <a className="retro-button" href={selected.repository} target="_blank" rel="noreferrer">Lihat repository ↗</a>}<button className="retro-button" onClick={() => setSelectedId(null)}>Proyek lainnya</button></div>
      </> : <>
        <div className="explorer-heading"><small>KARYA / 02</small><h1>Proyek saya</h1><p>Jelajahi folder, pilih berkas, lalu baca cerita di balik karya.</p></div>
        <div className="address-bar">D:\PORTOFOLIO\{category === 'Semua' ? 'PROYEK' : category.toUpperCase()}</div>
        <div className="explorer-columns"><section className="folder-column"><h2>FOLDER / KATEGORI</h2><button className={category === 'Semua' ? 'selected' : ''} onClick={() => setCategory('Semua')}><img src="/assets/icons/proyek-saya-folder.svg" alt="" />Semua proyek</button>{categories.map(item => <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}><img src="/assets/icons/proyek-saya-folder.svg" alt="" />{item}</button>)}</section>
          <section className="file-column"><h2>BERKAS / {visible.length} PROYEK</h2>{visible.map(project => <button key={project.id} className="project-file" onClick={() => { setSelectedId(project.id); emit('project:viewed', project.id); }}><img src="/assets/icons/proyek-saya-folder.svg" alt="" /><span><strong>{project.title}</strong><small>{project.placeholder ? 'PLACEHOLDER DESAIN' : project.summary}</small></span><span aria-hidden="true">›</span></button>)}</section></div>
        <p className="explorer-footnote">Nutriva dan Struktiva adalah placeholder desain. Gambar pada detail merupakan ilustrasi kategori.</p>
      </>}
    </main>
  </div>;
}
