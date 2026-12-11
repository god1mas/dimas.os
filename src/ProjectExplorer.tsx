import { emit } from './core/events';
import { useEffect, useRef, useState } from 'react';
import type { AppId } from './App';
import { categories, projects } from './data/projects';
import type { ProjectCategory, Project } from './data/projects';
import { pick, useLocale } from './i18n';
import PortfolioSidebar from './PortfolioSidebar';

function ProjectImage({ project, preview }: { project: Project; preview: () => void }) {
  const { language, text } = useLocale();
  const [failed, setFailed] = useState(false);
  const image = project.screenshot;
  if (!image || failed) return <div className="project-art" aria-label={text('Category illustration, not a project screenshot', 'Ilustrasi kategori, bukan screenshot proyek')}><div className="project-art-top">DIMAS.OS / PROJECT ARCHIVE</div><div className="project-art-center"><span>{project.title[0]}</span><strong>{project.title}</strong><small>{project.category}</small></div><div className="project-art-caption">{failed ? text('IMAGE UNAVAILABLE', 'GAMBAR TIDAK TERSEDIA') : text('CATEGORY ILLUSTRATION — NOT A SCREENSHOT', 'ILUSTRASI KATEGORI — BUKAN SCREENSHOT')}</div></div>;
  return <button className={`project-shot${image.height > image.width ? ' portrait' : ''}`} onClick={preview} aria-label={text(`Enlarge ${project.title} screenshot`, `Perbesar screenshot ${project.title}`)}><img src={image.src} width={image.width} height={image.height} loading="lazy" alt={pick(image.alt, language)} onError={() => setFailed(true)} /><span>{text('Click to enlarge', 'Klik untuk memperbesar')}</span></button>;
}

export default function ProjectExplorer({ open, request }: { open: (id: AppId) => void; request?: { id: string; nonce: number } | null }) {
  const { language, text } = useLocale();
  const [category, setCategory] = useState<ProjectCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (request && projects.some(project => project.id === request.id)) { setSelectedId(request.id); emit('project:viewed', request.id); } }, [request]);
  useEffect(() => { if (previewOpen) dialog.current?.showModal(); else dialog.current?.close(); }, [previewOpen]);
  const selected = projects.find(project => project.id === selectedId);
  const visible = projects.filter(project => (category === 'all' || project.category === category) && `${project.title} ${project.summary} ${project.summaryEn} ${project.stack.join(' ')}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  const categoryName = (value: ProjectCategory) => value === 'Others' ? text('Others', 'Lainnya') : value;
  return <div className="explorer">
    <PortfolioSidebar active="projects" open={open} showProjects={() => setSelectedId(null)} />
    <main className="explorer-main">
      {selected ? <>
        <button className="text-back" onClick={() => setSelectedId(null)}>← {text('Back to projects', 'Kembali ke daftar proyek')}</button>
        <div className="project-detail-head"><small>{text('PROJECT FILE', 'BERKAS PROYEK')} / {categoryName(selected.category).toUpperCase()}</small><h1>{selected.title}</h1><p>{language === 'en' ? selected.summaryEn : selected.summary}</p><span className="status-chip">{pick(selected.status, language)}</span></div>
        <div className="project-detail-grid"><ProjectImage key={selected.id} project={selected} preview={() => setPreviewOpen(true)} />
          <div className="project-facts"><section><h2>{text('Overview', 'Ringkasan')}</h2><p>{language === 'en' ? selected.summaryEn : selected.summary}</p></section>{selected.role && <section><h2>{text('My Role', 'Peran Saya')}</h2><p>{pick(selected.role, language)}</p></section>}<section><h2>{text('Key Features', 'Fitur Utama')}</h2><ul>{(language === 'en' ? selected.featuresEn : selected.features).map(feature => <li key={feature}>{feature}</li>)}</ul></section>{selected.stack.length > 0 && <section><h2>{text('Technology Stack', 'Teknologi')}</h2><div className="tech-list">{selected.stack.map(tech => <span key={tech}>{tech}</span>)}</div></section>}{selected.impact && <section><h2>{text('Project Impact', 'Dampak Proyek')}</h2><ul>{selected.impact.map(item => <li key={item.en}>{pick(item, language)}</li>)}</ul></section>}</div></div>
        <div className="project-note"><strong>{text('SOURCE NOTES', 'CATATAN SUMBER')}</strong><p>{language === 'en' ? selected.noteEn : selected.note}</p>{selected.source && <a href={selected.source} target="_blank" rel="noopener noreferrer">{text('Read source README ↗', 'Baca README sumber ↗')}</a>}</div>
        <div className="detail-actions">{selected.website && <a className="retro-button" href={selected.website} target="_blank" rel="noopener noreferrer">{text('Live Website ↗', 'Buka Website ↗')}</a>}{selected.repository && <a className="retro-button" href={selected.repository} target="_blank" rel="noopener noreferrer">{text('View Repository ↗', 'Lihat Repository ↗')}</a>}{selected.social && <a className="retro-button" href={selected.social} target="_blank" rel="noopener noreferrer">{text('View Community ↗', 'Lihat Komunitas ↗')}</a>}<button className="retro-button" onClick={() => setSelectedId(null)}>{text('More projects', 'Proyek lainnya')}</button></div>
        {selected.screenshot && <dialog className="project-lightbox" ref={dialog} onClose={() => setPreviewOpen(false)} aria-label={text(`${selected.title} image preview`, `Pratinjau gambar ${selected.title}`)}><button className="retro-button lightbox-close" onClick={() => setPreviewOpen(false)}>{text('Close image', 'Tutup gambar')} ×</button><img src={selected.screenshot.src} width={selected.screenshot.width} height={selected.screenshot.height} alt={pick(selected.screenshot.alt, language)} /></dialog>}
      </> : <>
        <div className="explorer-heading"><small>{text('WORK / 02', 'KARYA / 02')}</small><h1>{text('My projects', 'Proyek saya')}</h1><p>{text('Browse folders and open a project file to see its documented work.', 'Jelajahi folder dan buka berkas untuk melihat karya yang terdokumentasi.')}</p></div>
        <div className="address-bar">D:\PORTFOLIO\{category === 'all' ? text('PROJECTS', 'PROYEK') : categoryName(category).toUpperCase()}</div>
        <label className="project-search">{text('Search projects', 'Cari proyek')}<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={text('Name or technology', 'Nama atau teknologi')} /></label>
        <div className="explorer-columns"><section className="folder-column"><h2>{text('FOLDERS / CATEGORIES', 'FOLDER / KATEGORI')}</h2><button className={category === 'all' ? 'selected' : ''} onClick={() => setCategory('all')}><img src="/assets/icons/proyek-saya-folder.svg" alt="" />{text('All projects', 'Semua proyek')}</button>{categories.map(item => <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}><img src="/assets/icons/proyek-saya-folder.svg" alt="" />{categoryName(item)}</button>)}</section>
          <section className="file-column"><h2>{text(`FILES / ${visible.length} PROJECTS`, `BERKAS / ${visible.length} PROYEK`)}</h2>{visible.length ? visible.map(project => <button key={project.id} className="project-file" onClick={() => { setSelectedId(project.id); emit('project:viewed', project.id); }}><img src="/assets/icons/proyek-saya-folder.svg" alt="" /><span><strong>{project.title}</strong><small>{language === 'en' ? project.summaryEn : project.summary}</small></span><span aria-hidden="true">›</span></button>) : <p role="status" className="content-note">{text('No projects match this search.', 'Tidak ada proyek yang cocok dengan pencarian.')}</p>}</section></div>
        <p className="explorer-footnote">{text('11 projects across four categories. Screenshots are supplied by the owner or captured locally; illustrations are labeled.', '11 proyek dalam empat kategori. Screenshot berasal dari pemilik atau tangkapan lokal; ilustrasi diberi label.')}</p>
      </>}
    </main>
  </div>;
}
