import { useState } from 'react';
import missions from '../data/v2/missions.json';
import achievements from '../data/v2/achievements.json';
import { useOS } from '../core/OSContext';
export default function Rewards({ trophies = false }: { trophies?: boolean }) {
  const { state, storageAvailable, resetProgress } = useOS();
  const [confirm, setConfirm] = useState(false);
  return <div className="v2-panel"><small>{trophies ? 'KOLEKSI / PENJELAJAH' : 'JURNAL / EKSPLORASI'}</small><h1>{trophies ? 'Pencapaian Penjelajah' : 'Misi penjelajahan'}</h1><p>{trophies ? 'Koleksi milik pengunjung, terpisah dari pencapaian Dimas.' : 'Semua misi opsional. Profil dan karya dapat dibuka kapan saja.'}</p>{!storageAvailable && <p role="status" className="content-note">Penyimpanan perangkat tidak tersedia. Progres berlaku selama sesi ini.</p>}<div className={trophies ? 'reward-grid' : 'mission-list'}>{missions.map(mission => {
    const achievement = achievements.find(item => item.id === mission.rewardAchievementId)!;
    const count = Math.min(mission.target, state.events[mission.event]?.length ?? 0);
    const complete = count >= mission.target;
    return <article key={mission.id} className={'mission-card' + (complete ? ' completed' : '')}><img src={trophies && !complete ? '/assets/v2/icons/terkunci.svg' : achievement.icon.replace('assets/', '/assets/v2/')} alt="" /><div><h2>{trophies ? achievement.title : mission.title}</h2><p>{mission.description}</p><progress value={count} max={mission.target} aria-label={mission.title} /><small>{complete ? 'Selesai' : trophies ? 'Terkunci' : 'Dalam perjalanan'} · {count}/{mission.target}</small></div></article>;
  })}</div><div className="progress-reset">{confirm ? <><p>Hapus progres, pencapaian, dan skor lokal penjelajah? Preferensi tetap disimpan.</p><button className="retro-button" onClick={() => { resetProgress(); setConfirm(false); }}>Ya, reset progres</button><button className="retro-button" onClick={() => setConfirm(false)}>Batal</button></> : <button className="retro-button" onClick={() => setConfirm(true)}>Reset progres penjelajah</button>}</div></div>;
}
