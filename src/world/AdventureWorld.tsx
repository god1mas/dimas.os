import { emit } from '../core/events';
import { lazy, Suspense, useEffect } from 'react';
import type { AppId } from '../App';
import type { SceneId } from './WorldMap';
import { sceneNames } from './WorldMap';
const Developer = lazy(() => import('../AdventureRoom'));
const Outdoor = lazy(() => import('./OutdoorScene'));

export default function AdventureWorld({ scene, visit, open, active }: { scene: SceneId; visit: (id: SceneId) => void; open: (id: AppId) => void; active: boolean }) {
  useEffect(() => { if (active) emit('scene:entered', scene); }, [scene, active]);
  return <div className="world-shell"><nav className="world-toolbar" aria-label="Navigasi dunia"><button className="retro-button" onClick={() => open('world-map')}>Peta dunia</button><strong>{sceneNames[scene]}</strong>{scene !== 'developer' && <button className="retro-button" onClick={() => visit('developer')}>Kembali ke ruang</button>}</nav><Suspense fallback={<p className="v2-panel" role="status">Menyiapkan lokasi…</p>}>{scene === 'developer' ? <Developer open={open} active={active} /> : <Outdoor key={scene} sceneId={scene} open={open} active={active} />}</Suspense></div>;
}
