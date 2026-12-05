import { useEffect, useRef, useState } from 'react';
import type { AppId } from '../App';
import scenes from '../data/v2/scenes.json';
import dialogues from '../data/v2/dialogues.json';
import { usePageActivity, useSystemMotion } from '../hooks/environment';
import type { SceneId } from './WorldMap';
type Hotspot = typeof scenes.scenes[number]['hotspots'][number];

export default function OutdoorScene({ sceneId, open, active }: { sceneId: Exclude<SceneId, 'developer'>; open: (id: AppId) => void; active: boolean }) {
  const scene = scenes.scenes.find(item => item.id === sceneId)!;
  const [position, setPosition] = useState(scene.spawn);
  const [moving, setMoving] = useState(false);
  const [dialog, setDialog] = useState<string | null>(null);
  const [markers, setMarkers] = useState(false);
  const activeScene = usePageActivity(active);
  const reduced = useSystemMotion();
  const timer = useRef<number | undefined>(undefined);
  const trigger = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closeDialog = () => { setDialog(null); trigger.current?.focus(); };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (!activeScene) { clearTimeout(timer.current); setMoving(false); } }, [activeScene]);
  useEffect(() => {
    if (!dialog) return;
    panel.current?.querySelector('button')?.focus();
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setDialog(null); trigger.current?.focus(); } };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [dialog]);
  function interact(hotspot: Hotspot) {
    trigger.current = document.activeElement as HTMLElement;
    clearTimeout(timer.current);
    const [x, y, w, h] = scene.walkBounds;
    setPosition([Math.max(x, Math.min(x + w, hotspot.approach[0])), Math.max(y, Math.min(y + h, hotspot.approach[1]))]);
    setMoving(!reduced);
    const finish = () => { setMoving(false); setDialog(hotspot.action.slice(7)); };
    if (reduced) finish(); else timer.current = window.setTimeout(finish, 380);
  }
  const node = dialog ? dialogues.nodes[dialog as keyof typeof dialogues.nodes] : null;
  return <div className={`adventure outdoor-scene${!activeScene || reduced ? ' scene-paused' : ''}`}>
    <div className="room-scene"><img className="scene-image" src={scene.background.replace('assets/', '/assets/v2/')} alt={`Ilustrasi pixel art ${scene.name}`} /><img className={`world-character${moving ? ' walking' : ' idle'}`} src={`/assets/v2/characters/${moving ? 'walk-01' : 'idle'}.png`} alt="" style={{ left: `${position[0] / 4}%`, top: `${position[1] / 206 * 100}%` }} />{scene.hotspots.map((hotspot, index) => <button key={hotspot.id} className={`hotspot${markers ? ' markers-on' : ''}`} style={{ left: `${(hotspot.rect[0] + hotspot.rect[2] / 2) / 4}%`, top: `${(hotspot.rect[1] + hotspot.rect[3] / 2) / 206 * 100}%` }} aria-label={`Interaksi: ${hotspot.label}`} onClick={() => interact(hotspot)}><span>{index + 1}</span></button>)}</div>
    {node && <div className="world-dialog" role="dialog" aria-label="Dialog lokasi" ref={panel}><small>DIMAS / CERITA DALAM PETUALANGAN</small><p>{node.text}</p><div className="button-row"><button className="retro-button" onClick={closeDialog}>Tutup dialog</button><button className="retro-button" onClick={() => open('journey')}>Lihat perjalanan</button></div></div>}
    <div className="object-navigation"><h2>JELAJAHI LOKASI</h2><div>{scene.hotspots.map(hotspot => <button key={hotspot.id} onClick={() => interact(hotspot)}>{hotspot.label}</button>)}</div></div><button className="retro-button" onClick={() => setMarkers(!markers)} aria-pressed={markers}>{markers ? 'Sembunyikan objek' : 'Tampilkan objek'}</button><p className="scene-caption">Ilustrasi lokasi untuk petualangan, bukan replika tempat sebenarnya.</p>
  </div>;
}
