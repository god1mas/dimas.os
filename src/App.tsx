import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { SceneId } from './world/WorldMap';
const AdventureWorld = lazy(() => import('./world/AdventureWorld'));
import { emit } from './core/events';
import { useOS } from './core/OSContext';
import type { CSSProperties } from 'react';
const Recruiter = lazy(() => import('./apps/Recruiter'));
const SkillTree = lazy(() => import('./apps/SkillTree'));
const Notes = lazy(() => import('./apps/Notes'));
const Arcade = lazy(() => import('./games/Arcade'));
const Settings = lazy(() => import('./apps/Settings'));
const Music = lazy(() => import('./apps/Music'));
const Terminal = lazy(() => import('./apps/Terminal'));
const Rewards = lazy(() => import('./apps/Rewards'));
const WorldMap = lazy(() => import('./world/WorldMap'));

import ProjectExplorer from './ProjectExplorer';
import PortfolioPage from './PortfolioPage';
import AppErrorBoundary from './AppErrorBoundary';
import CVViewer from './apps/CVViewer';
import SystemTray from './SystemTray';
import { useLocale } from './i18n';
import { clampBounds, initialBounds, modeBounds, readLayout, resetLayout, resizeBounds, saveLayout, workArea, MOBILE_BREAKPOINT } from './windowManager';
import type { Bounds, ManagedWindow, WindowMode } from './windowManager';

export type AppId = 'welcome' | 'adventure' | 'projects' | 'about' | 'skills' | 'journey' | 'achievements' | 'contact' | 'cv' | 'help' | 'world-map' | 'missions' | 'visitor-achievements' | 'terminal' | 'settings' | 'music' | 'arcade' | 'recruiter' | 'skill-tree' | 'journal';
type WindowState = ManagedWindow<AppId>;
const github = 'https://github.com/god1mas';
const labels: Record<AppId, string> = {
  welcome: 'Selamat Datang', adventure: 'Petualangan', projects: 'Proyek Saya',
  about: 'Tentang Saya', skills: 'Keahlian', journey: 'Perjalanan', achievements: 'Pencapaian',
  contact: 'Kontak', cv: 'CV', help: 'Bantuan', 'world-map': 'Peta Dunia', recruiter: 'Mode Rekruter', 'skill-tree': 'Pohon Keahlian', journal: 'Catatan Developer', arcade: 'Arkade Retro', settings: 'Pengaturan', music: 'Pemutar Musik', terminal: 'Terminal', missions: 'Jurnal Misi', 'visitor-achievements': 'Pencapaian Penjelajah',
};
const labelsEn: Record<AppId, string> = {
  welcome: 'Welcome', adventure: 'Adventure', projects: 'My Projects', about: 'About Me', skills: 'Skills', journey: 'Journey', achievements: 'Achievements', contact: 'Contact', cv: 'CV', help: 'Help', 'world-map': 'World Map', recruiter: 'Recruiter Mode', 'skill-tree': 'Skill Tree', journal: 'Developer Notes', arcade: 'Retro Arcade', settings: 'Settings', music: 'Music Player', terminal: 'Terminal', missions: 'Mission Journal', 'visitor-achievements': 'Explorer Achievements',
};
const label = (id: AppId, language: 'en' | 'id') => language === 'en' ? labelsEn[id] : labels[id];
const iconNames: Partial<Record<AppId, string>> = {
  cv: 'tentang-saya', help: 'komputer-saya', recruiter: 'v2/recruiter', 'skill-tree': 'v2/skill-tree', journal: 'v2/catatan', arcade: 'v2/mini-game', settings: 'v2/pengaturan', music: 'v2/musik', terminal: 'v2/terminal', missions: 'v2/misi', 'visitor-achievements': 'v2/piala-pengunjung', 'world-map': 'v2/peta', adventure: 'petualangan', projects: 'proyek-saya', about: 'tentang-saya',
  skills: 'keahlian', journey: 'perjalanan', achievements: 'pencapaian', contact: 'kontak',
};
const menuGroups: { label: string; apps: AppId[] }[] = [
  { label: 'Portofolio', apps: ['recruiter', 'about', 'projects', 'skill-tree', 'skills', 'journey', 'achievements', 'contact'] },
  { label: 'Petualangan', apps: ['adventure', 'world-map', 'missions', 'visitor-achievements'] },
  { label: 'Ruang santai', apps: ['arcade', 'music', 'journal'] },
  { label: 'Sistem & bantuan', apps: ['settings', 'terminal', 'cv', 'help'] },
];
const desktopApps: AppId[] = ['achievements', 'adventure', 'contact', 'projects', 'skills', 'journey'];
function makeWindow(id: AppId, layout: Record<string, Bounds>): WindowState {
  const bounds = clampBounds(layout[id] ?? initialBounds(id, workArea()), workArea());
  layout[id] ??= bounds;
  return { id, bounds, normalBounds: bounds, mode: 'normal', minimized: false };
}

function Icon({ name, size = 32 }: { name: string; size?: number }) {
  return <img src={name.startsWith('v2/') ? `/assets/v2/icons/${name.slice(3)}.svg` : `/assets/icons/${name}.svg`} width={size} height={size} alt="" aria-hidden="true" />;
}

function Boot({ finish, recruit }: { finish: () => void; recruit: () => void }) {
  const { text } = useLocale();
  useEffect(() => { const timer = window.setTimeout(finish, 2300); return () => window.clearTimeout(timer); }, [finish]);
  return <main className="boot" aria-label={text("DIMAS.OS boot screen", "Pembukaan DIMAS.OS")}>
    <div className="boot-stamp">DIMAS.OS / 2.1.0-rc.1 — {text('SYSTEM BOOT', 'SISTEM INISIALISASI')}</div>
    <div className="boot-monitor"><span>D:</span></div>
    <h1>DIMAS.OS</h1><strong>{text("DIGITAL ADVENTURE", "PETUALANGAN DIGITAL")}</strong><p>{text("Explore my little world.", "Jelajahi dunia kecilku.")}</p>
    <div className="boot-progress" aria-hidden="true"><span /></div>
    <p className="boot-status">{text("Loading developer room...", "Memuat ruang developer...")}</p>
    <button className="retro-button" onClick={finish} autoFocus>{text("Skip intro", "Lewati pembukaan")}</button><button className="retro-button" onClick={recruit}>{text("Go to Recruiter Mode", "Langsung ke Mode Rekruter")}</button>
  </main>;
}

type Snap = 'left' | 'right' | 'maximized' | null;
const resizeDirections: Record<string, string> = { n: 'atas', ne: 'kanan atas', e: 'kanan', se: 'kanan bawah', s: 'bawah', sw: 'kiri bawah', w: 'kiri', nw: 'kiri atas' };
const resizeDirectionsEn: Record<string, string> = { n: 'top', ne: 'top right', e: 'right', se: 'bottom right', s: 'bottom', sw: 'bottom left', w: 'left', nw: 'top left' };
function WindowFrame({ item, active, mobile, order, onFocus, onClose, onMinimize, onMode, onBounds, onPreview, children }: {
  item: WindowState; active: boolean; mobile: boolean; order: number; onFocus: () => void; onClose: () => void; onMinimize: () => void;
  onMode: (mode: WindowMode) => void; onBounds: (bounds: Bounds) => void; onPreview: (mode: Snap) => void; children: React.ReactNode;
}) {
  const { language, text } = useLocale();
  const frame = useRef<HTMLElement>(null);
  const operation = useRef<{ kind: 'drag' | 'resize'; direction: string; pointer: number; x: number; y: number; origin: Bounds; latest: Bounds; snap: Snap } | null>(null);
  const bounds = item.mode === 'normal' ? item.bounds : modeBounds(item.mode, workArea());
  const setVisual = (next: Bounds) => { const el = frame.current; if (!el) return; el.style.left = `${next.x}px`; el.style.top = `${next.y}px`; el.style.width = `${next.width}px`; el.style.height = `${next.height}px`; };
  const startPointer = (event: React.PointerEvent<HTMLElement>, kind: 'drag' | 'resize', direction = '') => {
    if (mobile || event.button !== 0 || (kind === 'drag' && (event.target as HTMLElement).closest('button,.window-menu'))) return;
    onFocus();
    const area = workArea();
    const origin = kind === 'drag' && item.mode !== 'normal'
      ? clampBounds({ ...item.normalBounds, x: event.clientX - item.normalBounds.width / 2, y: Math.max(0, event.clientY - 17) }, area)
      : bounds;
    operation.current = { kind, direction, pointer: event.pointerId, x: event.clientX, y: event.clientY, origin, latest: origin, snap: null };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (kind === 'drag' && item.mode !== 'normal') setVisual(origin);
    event.preventDefault();
  };
  const movePointer = (event: React.PointerEvent<HTMLElement>) => {
    const op = operation.current; if (!op || op.pointer !== event.pointerId) return;
    const area = workArea();
    const dx = event.clientX - op.x, dy = event.clientY - op.y;
    op.latest = op.kind === 'drag'
      ? clampBounds({ ...op.origin, x: op.origin.x + dx, y: op.origin.y + dy }, area)
      : resizeBounds(op.origin, op.direction, dx, dy, area);
    setVisual(op.latest);
    if (op.kind === 'drag') {
      const snap: Snap = event.clientY <= 14 ? 'maximized' : event.clientX <= 14 ? 'left' : event.clientX >= area.width - 14 ? 'right' : null;
      if (op.snap !== snap) { op.snap = snap; onPreview(snap); }
    }
  };
  const endPointer = (event: React.PointerEvent<HTMLElement>) => {
    const op = operation.current; if (!op || op.pointer !== event.pointerId) return;
    operation.current = null; onPreview(null);
    if (op.kind === 'drag' && op.snap && event.type !== 'pointercancel') {
      setVisual(modeBounds(op.snap, workArea()));
      onMode(op.snap);
    } else onBounds(op.latest);
  };
  const nudge = (dx: number, dy: number, resize = false) => {
    if (item.mode !== 'normal') onMode('normal');
    const area = workArea();
    onBounds(resize ? resizeBounds(item.normalBounds, 'se', dx, dy, area) : clampBounds({ ...item.normalBounds, x: item.normalBounds.x + dx, y: item.normalBounds.y + dy }, area));
  };
  return <section ref={frame} className={`os-window window-${item.id}${active ? ' active' : ''}${item.minimized ? ' minimized' : ''}${item.mode !== 'normal' ? ` mode-${item.mode}` : ''}`}
    aria-label={label(item.id, language)} inert={item.minimized || (mobile && !active)} onPointerDown={onFocus}
    style={mobile ? { zIndex: order + 2 } : { left: bounds.x, top: bounds.y, width: bounds.width, height: bounds.height, zIndex: order + 2 }}>
    <header className="titlebar" onPointerDown={event => startPointer(event, 'drag')} onPointerMove={movePointer} onPointerUp={endPointer} onPointerCancel={endPointer} onDoubleClick={event => { if (!(event.target as HTMLElement).closest('button,.window-menu')) onMode(item.mode === 'maximized' ? 'normal' : 'maximized'); }}>
      <span className="titlebar-label">{iconNames[item.id] && <Icon name={iconNames[item.id]!} size={19} />}{label(item.id, language)}</span>
      <span className="window-controls"><details className="window-menu"><summary title={`${text('Window options', 'Opsi jendela')} ${label(item.id, language)}`} aria-label={`${text('Window options', 'Opsi jendela')} ${label(item.id, language)}`}>☰</summary><div className="window-menu-panel"><strong>{text('Arrange window', 'Atur jendela')}</strong><button onClick={() => onMode(item.mode === 'maximized' ? 'normal' : 'maximized')}>{item.mode === 'maximized' ? text('Restore', 'Pulihkan') : text('Maximize', 'Maksimalkan')}</button><button onClick={onMinimize}>{text('Minimize', 'Minimalkan')}</button><div><button aria-label={text('Move left', 'Geser kiri')} onClick={() => nudge(-24, 0)}>←</button><button aria-label={text('Move up', 'Geser atas')} onClick={() => nudge(0, -24)}>↑</button><button aria-label={text('Move down', 'Geser bawah')} onClick={() => nudge(0, 24)}>↓</button><button aria-label={text('Move right', 'Geser kanan')} onClick={() => nudge(24, 0)}>→</button></div><div><button onClick={() => nudge(-24, -24, true)}>{text('Shrink', 'Perkecil')}</button><button onClick={() => nudge(24, 24, true)}>{text('Enlarge', 'Perbesar')}</button></div></div></details><button title={`${text('Minimize', 'Minimalkan')} ${label(item.id, language)}`} aria-label={`${text('Minimize', 'Minimalkan')} ${label(item.id, language)}`} onClick={onMinimize}>_</button><button title={`${item.mode === 'maximized' ? text('Restore', 'Pulihkan') : text('Maximize', 'Maksimalkan')} ${label(item.id, language)}`} aria-label={`${item.mode === 'maximized' ? text('Restore', 'Pulihkan') : text('Maximize', 'Maksimalkan')} ${label(item.id, language)}`} onClick={() => onMode(item.mode === 'maximized' ? 'normal' : 'maximized')}>{item.mode === 'maximized' ? '❐' : '□'}</button><button title={`${text('Close', 'Tutup')} ${label(item.id, language)}`} aria-label={`${text('Close', 'Tutup')} ${label(item.id, language)}`} onClick={onClose}>×</button></span>
    </header><div className="window-body">{children}</div>
    {!mobile && item.mode === 'normal' && (['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'] as const).map(direction => <span key={direction} className={`resize-handle resize-${direction}`} role="separator" aria-label={`${text('Resize', 'Ubah ukuran')} ${label(item.id, language)} ${text('from', 'dari')} ${language === 'en' ? resizeDirectionsEn[direction] : resizeDirections[direction]}`} onPointerDown={event => startPointer(event, 'resize', direction)} onPointerMove={movePointer} onPointerUp={endPointer} onPointerCancel={endPointer} />)}
  </section>;
}

export default function App() {
  const { language, text, toggleLanguage } = useLocale();
  const { state: saved, reduced } = useOS();
  const preferences = saved.preferences;
  const returnTargets = useRef(new Map<AppId, HTMLElement>());
  const pendingFocus = useRef<HTMLElement | null>(null);
  const [layout] = useState(() => ({ current: readLayout() }));
  const [mobile, setMobile] = useState(() => window.innerWidth <= MOBILE_BREAKPOINT);
  const [viewport, setViewport] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  const [snapPreview, setSnapPreview] = useState<Snap>(null);
  const [scene, setScene] = useState<SceneId>('developer');
  const directRecruiter = new URLSearchParams(location.search).get('mode') === 'recruiter';
  const [projectRequest, setProjectRequest] = useState<{ id: string; nonce: number } | null>(null);
  const [booting, setBooting] = useState(!directRecruiter);
  const [windows, setWindows] = useState<WindowState[]>(() => directRecruiter ? [makeWindow('recruiter', layout.current)] : []);
  const [startOpen, setStartOpen] = useState(false);
  const active = [...windows].reverse().find(item => !item.minimized)?.id;
  useEffect(() => {
    const update = () => { setMobile(window.innerWidth <= MOBILE_BREAKPOINT); setViewport({ width: window.innerWidth, height: window.innerHeight }); setSnapPreview(null); };
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  useEffect(() => {
    if (mobile) return;
    const area = workArea(viewport);
    setWindows(current => current.map(item => {
      const normalBounds = clampBounds(layout.current[item.id] ?? item.normalBounds, area);
      return { ...item, normalBounds, bounds: item.mode === 'normal' ? normalBounds : modeBounds(item.mode, area) };
    }));
  }, [viewport, mobile]);
  useEffect(() => {
    document.querySelector('.task-active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const target = pendingFocus.current; pendingFocus.current = null;
    if (target?.isConnected && !target.closest('[inert]') && target.getClientRects().length) target.focus();
    else if (active) document.querySelector<HTMLButtonElement>('.os-window.active .window-controls button:last-child')?.focus();
    else if (!booting) document.querySelector<HTMLButtonElement>('.start-button')?.focus();
  }, [active, booting]);
  useEffect(() => {
    if (!startOpen) return;
    document.querySelector<HTMLButtonElement>('.start-items button')?.focus();
    const dismiss = (event: PointerEvent) => { if (!(event.target as HTMLElement).closest('.start-menu,.start-button')) setStartOpen(false); };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [startOpen]);
  useEffect(() => { const handler = (event: KeyboardEvent) => { if (event.key === 'Escape' && startOpen) { setStartOpen(false); document.querySelector<HTMLButtonElement>('.start-button')?.focus(); } }; window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler); }, [startOpen]);
  useEffect(() => { const handler = (event: KeyboardEvent) => { if (event.altKey && event.shiftKey && event.code === 'KeyL') { event.preventDefault(); toggleLanguage(); } }; window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown', handler); }, [toggleLanguage]);
  function open(id: AppId) { if (document.activeElement instanceof HTMLElement && !document.activeElement.closest('.window-' + id)) returnTargets.current.set(id, document.activeElement); emit('app:opened', id); if (id === 'about') emit('profile:viewed', 'profile'); setWindows(current => [...current.filter(item => item.id !== id), { ...(current.find(item => item.id === id) ?? makeWindow(id, layout.current)), minimized: false }]); setStartOpen(false); }
  function viewProject(id: string) { setProjectRequest(current => ({ id, nonce: (current?.nonce ?? 0) + 1 })); open('projects'); }
  function visit(id: SceneId) { setScene(id); open('adventure'); }
  function close(id: AppId) { pendingFocus.current = returnTargets.current.get(id) ?? null; returnTargets.current.delete(id); emit('app:closed', id); setWindows(current => current.filter(item => item.id !== id)); }
  function minimize(id: AppId) { pendingFocus.current = returnTargets.current.get(id) ?? null; setWindows(current => current.map(item => item.id === id ? { ...item, minimized: true } : item)); }
  function activate(id: AppId) { setWindows(current => { const item = current.find(windowItem => windowItem.id === id); return item ? [...current.filter(windowItem => windowItem.id !== id), { ...item, minimized: false }] : current; }); }
  function taskbarActivate(id: AppId) { if (active === id) minimize(id); else activate(id); }
  function setBounds(id: AppId, bounds: Bounds) {
    const next = clampBounds(bounds, workArea());
    layout.current[id] = next; saveLayout(layout.current);
    setWindows(current => current.map(item => item.id === id ? { ...item, bounds: next, normalBounds: next, mode: 'normal' } : item));
  }
  function setMode(id: AppId, mode: WindowMode) {
    const area = workArea();
    setWindows(current => current.map(item => item.id === id ? { ...item, mode, bounds: mode === 'normal' ? clampBounds(item.normalBounds, area) : modeBounds(mode, area), normalBounds: mode === 'normal' ? clampBounds(item.normalBounds, area) : item.normalBounds } : item));
    activate(id);
  }
  function resetWindowLayout() {
    resetLayout(); layout.current = Object.fromEntries(windows.map(item => [item.id, initialBounds(item.id, workArea())]));
    setWindows(current => current.map(item => { const bounds = initialBounds(item.id, workArea()); return { ...item, mode: 'normal', bounds, normalBounds: bounds }; }));
  }
  if (booting) return <Boot finish={() => setBooting(false)} recruit={() => { setBooting(false); open('recruiter'); }} />;
  return <div className={`desktop theme-${preferences.theme}${reduced ? ' motion-reduced' : ''}`} data-wallpaper={preferences.wallpaper} style={{ '--wallpaper': `url(/assets/v2/wallpapers/${preferences.wallpaper}.png)` } as CSSProperties}>
    <div className="desktop-topline"><strong>DIMAS.OS / 2.1.0-rc.1</strong><span>{text("Explore my little world.", "Jelajahi dunia kecilku.")}</span></div>
    <div className="mobile-home"><div className="mobile-hero"><div><strong>DIMAS.OS</strong><p>{text('Explore my little world.', 'Jelajahi dunia kecilku.')}</p><b>{text('Hello, I am Dimas Abdus Syukur.', 'Halo, saya Dimas Abdus Syukur.')}</b><button className="retro-button" onClick={() => open('adventure')}>{text('Start adventure →', 'Mulai petualangan →')}</button><button className="retro-button" onClick={() => open('recruiter')}>{text('Recruiter Mode →', 'Mode Rekruter →')}</button></div><img src="/assets/profile/dimas-abdus-syukur.webp" width="1254" height="1254" alt={text('Portrait of Dimas Abdus Syukur', 'Foto Dimas Abdus Syukur')} /></div><h2>{text('APPS', 'APLIKASI')}</h2><nav className="mobile-app-grid" aria-label={text('Mobile apps', 'Aplikasi mobile')}>{(['adventure', 'projects', 'about', 'skills', 'journey', 'achievements', 'contact', 'cv'] as AppId[]).map(id => <button key={id} onClick={() => open(id)}><Icon name={iconNames[id]!} /><span>{label(id, language)}</span></button>)}<a href={github} target="_blank" rel="noopener noreferrer"><Icon name="tentang-saya" /><span>GitHub ↗</span></a><button onClick={() => open('help')}><Icon name="komputer-saya" /><span>{text('Guide', 'Panduan')}</span></button></nav></div>
    <nav className="desktop-icons" aria-label={text("Desktop shortcuts", "Pintasan desktop")}>
      <button className="desktop-icon" onClick={() => open('welcome')}><Icon name="komputer-saya" /><span>{text("My Computer", "Komputer Saya")}</span></button>
      <a className="desktop-icon" href={github} target="_blank" rel="noreferrer"><Icon name="tentang-saya" /><span>GitHub ↗</span></a>
      {desktopApps.map(id => <button className="desktop-icon" key={id} onClick={() => open(id)}><Icon name={iconNames[id]!} /><span>{label(id, language)}</span></button>)}
    </nav>
    <div className="desktop-center" aria-hidden="true"><div className="wall-monitor"><span>D:</span></div></div>
    <aside className="quick-access" aria-label={text('Quick access', 'Akses cepat')}><h2>{text('QUICK ACCESS / RECRUITER', 'AKSES CEPAT / REKRUTER')}</h2><button onClick={() => open('recruiter')}>{text('Recruiter Mode →', 'Mode Rekruter →')}</button><button onClick={() => open('projects')}>{text('View projects ↗', 'Lihat proyek ↗')}</button><a href={github} target="_blank" rel="noopener noreferrer">GitHub ↗</a><button onClick={() => open('contact')}>{text('Contact ↗', 'Kontak ↗')}</button><button onClick={() => open('cv')}>{text('View CV / Resume →', 'Lihat CV / Resume →')}</button></aside>
    <div className="desktop-watermark" aria-hidden="true"><strong>DIMAS.OS</strong><small>{text("PERSONAL DESKTOP / 2.1.0-rc.1", "DESKTOP PRIBADI / 2.1.0-rc.1")}</small></div>
    <div className="window-layer">{snapPreview && !mobile && <div className={`snap-preview snap-${snapPreview}`} aria-hidden="true" />}{windows.map((item, order) => <WindowFrame key={item.id} item={item} active={active === item.id} mobile={mobile} order={order} onFocus={() => { if (active !== item.id) activate(item.id); }} onClose={() => close(item.id)} onMinimize={() => minimize(item.id)} onMode={mode => setMode(item.id, mode)} onBounds={bounds => setBounds(item.id, bounds)} onPreview={setSnapPreview}><AppErrorBoundary onClose={() => close(item.id)}><Suspense fallback={<p className="plain-panel" role="status">{text('Loading app…', 'Memuat aplikasi…')}</p>}><Placeholder id={item.id} open={open} mobile={mobile} active={active === item.id} scene={scene} visit={visit} close={() => close(item.id)} viewProject={viewProject} projectRequest={projectRequest} resetWindowLayout={resetWindowLayout} /></Suspense></AppErrorBoundary></WindowFrame>)}</div>
    {startOpen && <nav className="start-menu" aria-label={text("Start menu", "Menu Mulai")}><div className="start-brand">DIMAS.OS / 2.1.0-rc.1</div><div className="start-items">{menuGroups.map(group => <section className="start-group" key={group.label}><h2>{text(({ Portofolio: "Portfolio", Petualangan: "Adventure", "Ruang santai": "Leisure", "Sistem & bantuan": "System & help" } as Record<string,string>)[group.label] ?? group.label, group.label)}</h2>{group.apps.map(id => <button key={id} onClick={() => open(id)}><Icon name={iconNames[id]!} size={25} />{label(id, language)}</button>)}</section>)}<a href={github} target="_blank" rel="noreferrer"><Icon name="tentang-saya" size={25} />GitHub ↗</a><p>{text("Quick access is available without playing.", "Akses cepat tersedia tanpa bermain.")}</p></div></nav>}
    <footer className="taskbar"><button className={`start-button${startOpen ? ' pressed' : ''}`} onClick={() => setStartOpen(!startOpen)} aria-expanded={startOpen}><span className="start-logo">▦</span> {text('Start', 'Mulai')}</button><div className="taskbar-windows">{windows.map(item => <button key={item.id} className={active === item.id ? 'task-active' : ''} aria-label={`${item.minimized ? text('Restore', 'Pulihkan') : active === item.id ? text('Minimize', 'Minimalkan') : text('Activate', 'Aktifkan')} ${label(item.id, language)}`} onClick={() => taskbarActivate(item.id)}>{iconNames[item.id] && <Icon name={iconNames[item.id]!} size={18} />}{label(item.id, language)}</button>)}</div><span className="taskbar-version">DIMAS.OS / 2.1.0-rc.1</span><SystemTray /></footer>
  </div>;
}

function Placeholder({ id, open, mobile, active, scene, visit, close, viewProject, projectRequest, resetWindowLayout }: { id: AppId; open: (id: AppId) => void; mobile: boolean; active: boolean; scene: SceneId; visit: (id: SceneId) => void; close: () => void; viewProject: (id: string) => void; projectRequest: { id: string; nonce: number } | null; resetWindowLayout: () => void }) {
  const { language, text } = useLocale();
  if (id === 'recruiter') return <Recruiter open={open} viewProject={viewProject} />;
  if (id === 'skill-tree') return <SkillTree viewProject={viewProject} />;
  if (id === 'journal') return <Notes />;
  if (id === 'arcade') return <Arcade active={active} />;
  if (id === 'settings') return <Settings resetWindowLayout={resetWindowLayout} />;
  if (id === 'music') return <Music active={active} />;
  if (id === 'terminal') return <Terminal open={open} close={close} active={active} />;
  if (id === 'missions' || id === 'visitor-achievements') return <Rewards trophies={id === 'visitor-achievements'} />;
  if (id === 'world-map') return <WorldMap visit={visit} />;
  if (id === 'adventure') return <AdventureWorld open={open} active={active} scene={scene} visit={visit} />;
  if (id === 'projects') return <ProjectExplorer open={open} request={projectRequest} />;
  if (id === 'about' || id === 'skills' || id === 'journey' || id === 'achievements' || id === 'contact') return <PortfolioPage id={id} open={open} />;
  if (id === 'help') return <div className="plain-panel"><h1>{text('Adventure guide', 'Panduan petualangan')}</h1><p>{text('Click objects in the scene or select them from the list. The character approaches before opening a related note or app. You can toggle the lamp and window. Use Tab and Enter for keyboard navigation.', 'Ketuk objek di gambar atau pilih namanya pada daftar. Karakter akan mendekat, lalu membuka catatan atau aplikasi terkait. Lampu dan jendela dapat diubah. Semua objek bisa dipilih dengan tombol Tab dan Enter.')}</p><button className="retro-button" onClick={() => open('adventure')}>{text('Back to room', 'Kembali ke ruang')}</button></div>;
  if (id === 'welcome') return <div className="plain-panel"><small>DIMAS.OS / 2.1.0-rc.1</small><h1>{text('Welcome to DIMAS.OS', 'Selamat datang di DIMAS.OS')}</h1><p>{text('Choose your path: view projects directly or explore the developer room.', 'Pilih jalurmu: lihat karya langsung atau jelajahi ruang developer.')}</p><div className="button-row"><button className="retro-button" onClick={() => open('adventure')}>{text('Start adventure', 'Mulai petualangan')}</button><button className="retro-button" onClick={() => open('projects')}>{text('View projects', 'Lihat proyek')}</button></div></div>;
  if (id === 'cv') return <CVViewer mobile={mobile} />;
  return <div className="plain-panel"><h1>{label(id, language)}</h1><p>{text('This space is being prepared.', 'Ruang ini sedang disiapkan.')}</p></div>;
}
