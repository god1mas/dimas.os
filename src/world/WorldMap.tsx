import scenes from '../data/v2/scenes.json';
export type SceneId = 'developer' | 'bawean' | 'unesa';
export const sceneNames: Record<SceneId, string> = { developer: 'Ruang Developer', bawean: 'Pesisir Bawean', unesa: 'Kampus UNESA' };
export default function WorldMap({ visit }: { visit: (scene: SceneId) => void }) {
  return <div className="v2-panel world-map"><small>PETA DUNIA / 03 LOKASI</small><h1>Jelajahi dunia kecilku.</h1><p>Pilih tujuan. Kamu bebas datang, singgah, dan kembali kapan saja.</p><div className="world-cards">{scenes.scenes.map(scene => <button key={scene.id} onClick={() => visit(scene.id as SceneId)}><img src={scene.background.replace('assets/', '/assets/v2/')} alt={`Ilustrasi ${scene.name}`} loading="lazy" /><span><strong>{scene.name}</strong><small>{scene.id === 'developer' ? 'Proyek, teknologi, dan ide.' : scene.id === 'bawean' ? 'Perjalanan singkat di pesisir.' : 'Pendidikan dan pengalaman.'}</small><b>Kunjungi lokasi →</b></span></button>)}</div><p className="content-note">Bawean dan UNESA di sini adalah interpretasi pixel art, bukan replika geografis atau bangunan sebenarnya.</p></div>;
}
