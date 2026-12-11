import { useEffect, useRef, useState } from 'react';
import type { AppId } from '../App';
import scenes from '../data/v2/scenes.json';
import Dialogue from './Dialogue';
import { useOS } from '../core/OSContext';
import { usePageActivity } from '../hooks/environment';
import type { SceneId } from './WorldMap';
import { useLocale } from '../i18n';
import { objectEn } from './labels';
type Hotspot = typeof scenes.scenes[number]['hotspots'][number];

export default function OutdoorScene({ sceneId, open, active }: { sceneId: Exclude<SceneId, 'developer'>; open: (id: AppId) => void; active: boolean }) {
  const { text } = useLocale();
  const scene = scenes.scenes.find(item => item.id === sceneId)!;
  const [position, setPosition] = useState(scene.spawn);
  const [moving, setMoving] = useState(false);
  const [dialog, setDialog] = useState<string | null>(null);
  const [markers, setMarkers] = useState(false);
  const activeScene = usePageActivity(active);
  const { reduced } = useOS();
  const timer = useRef<number | undefined>(undefined);
  const trigger = useRef<HTMLElement | null>(null);

  const closeDialog = () => { setDialog(null); trigger.current?.focus(); };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (!activeScene) { clearTimeout(timer.current); setMoving(false); } }, [activeScene]);
  function interact(hotspot: Hotspot) {
    trigger.current = document.activeElement as HTMLElement;
    clearTimeout(timer.current);
    const [x, y, w, h] = scene.walkBounds;
    setPosition([Math.max(x, Math.min(x + w, hotspot.approach[0])), Math.max(y, Math.min(y + h, hotspot.approach[1]))]);
    setMoving(!reduced);
    const finish = () => { setMoving(false); setDialog(hotspot.action.slice(7)); };
    if (reduced) finish(); else timer.current = window.setTimeout(finish, 380);
  }

  return <div className={`adventure outdoor-scene${!activeScene || reduced ? ' scene-paused' : ''}`}>
    <div className="room-scene"><img className="scene-image" src={scene.background.replace('assets/', '/assets/v2/')} alt={text(`Pixel art illustration of ${sceneId === 'bawean' ? 'Bawean Coast' : 'UNESA Campus'}`, `Ilustrasi pixel art ${scene.name}`)} /><img className={`world-character${moving ? ' walking' : ' idle'}`} src={`/assets/v2/characters/${moving ? 'walk-01' : 'idle'}.png`} alt="" style={{ left: `${position[0] / 4}%`, top: `${position[1] / 206 * 100}%` }} />{scene.hotspots.map((hotspot, index) => <button key={hotspot.id} className={`hotspot${markers ? ' markers-on' : ''}`} style={{ left: `${(hotspot.rect[0] + hotspot.rect[2] / 2) / 4}%`, top: `${(hotspot.rect[1] + hotspot.rect[3] / 2) / 206 * 100}%` }} aria-label={`${text('Interact with', 'Interaksi:')} ${text(objectEn[hotspot.id] ?? hotspot.label, hotspot.label)}`} onClick={() => interact(hotspot)}><span>{index + 1}</span></button>)}</div>
    {dialog && activeScene && <Dialogue key={dialog} start={dialog} close={closeDialog} open={open} label={text('Location dialogue', 'Dialog lokasi')} />}
    <div className="object-navigation"><h2>{text('EXPLORE LOCATION', 'JELAJAHI LOKASI')}</h2><div>{scene.hotspots.map(hotspot => <button key={hotspot.id} onClick={() => interact(hotspot)}>{text(objectEn[hotspot.id] ?? hotspot.label, hotspot.label)}</button>)}</div></div><button className="retro-button" onClick={() => setMarkers(!markers)} aria-pressed={markers}>{markers ? text('Hide objects', 'Sembunyikan objek') : text('Show objects', 'Tampilkan objek')}</button><p className="scene-caption">{text('Adventure illustration, not a replica of the real place.', 'Ilustrasi lokasi untuk petualangan, bukan replika tempat sebenarnya.')}</p>
  </div>;
}
