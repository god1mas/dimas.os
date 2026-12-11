import { emit } from '../core/events';
import { lazy, Suspense, useEffect } from 'react';
import type { AppId } from '../App';
import type { SceneId } from './WorldMap';
import { sceneNames } from './WorldMap';
import { useLocale } from '../i18n';
const Developer = lazy(() => import('../AdventureRoom'));
const Outdoor = lazy(() => import('./OutdoorScene'));

export default function AdventureWorld({ scene, visit, open, active }: { scene: SceneId; visit: (id: SceneId) => void; open: (id: AppId) => void; active: boolean }) {
  const { text } = useLocale();
  useEffect(() => { if (active) emit('scene:entered', scene); }, [scene, active]);
  const name = scene === 'developer' ? text('Developer Room', sceneNames[scene]) : scene === 'bawean' ? text('Bawean Coast', sceneNames[scene]) : text('UNESA Campus', sceneNames[scene]);
  return <div className="world-shell"><nav className="world-toolbar" aria-label={text('World navigation', 'Navigasi dunia')}><button className="retro-button" onClick={() => open('world-map')}>{text('World map', 'Peta dunia')}</button><strong>{name}</strong>{scene !== 'developer' && <button className="retro-button" onClick={() => visit('developer')}>{text('Back to room', 'Kembali ke ruang')}</button>}</nav><Suspense fallback={<p className="v2-panel" role="status">{text('Preparing location…', 'Menyiapkan lokasi…')}</p>}>{scene === 'developer' ? <Developer open={open} active={active} /> : <Outdoor key={scene} sceneId={scene} open={open} active={active} />}</Suspense></div>;
}
