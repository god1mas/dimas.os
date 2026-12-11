import { useState } from 'react';
import missions from '../data/v2/missions.json';
import achievements from '../data/v2/achievements.json';
import { useOS } from '../core/OSContext';
import { useLocale } from '../i18n';
import { missionsEn } from '../data/v2/english';
export default function Rewards({ trophies = false }: { trophies?: boolean }) {
  const { state, storageAvailable, resetProgress } = useOS();
  const { language, text } = useLocale();
  const [confirm, setConfirm] = useState(false);
  return <div className="v2-panel"><small>{trophies ? text('COLLECTION / EXPLORER', 'KOLEKSI / PENJELAJAH') : text('JOURNAL / EXPLORATION', 'JURNAL / EKSPLORASI')}</small><h1>{trophies ? text('Explorer Achievements', 'Pencapaian Penjelajah') : text('Exploration missions', 'Misi penjelajahan')}</h1><p>{trophies ? text('Visitor achievements are separate from Dimas’s own work.', 'Koleksi milik pengunjung, terpisah dari pencapaian Dimas.') : text('All missions are optional. Profile and projects are always available.', 'Semua misi opsional. Profil dan karya dapat dibuka kapan saja.')}</p>{!storageAvailable && <p role="status" className="content-note">{text('Device storage is unavailable. Progress lasts for this session.', 'Penyimpanan perangkat tidak tersedia. Progres berlaku selama sesi ini.')}</p>}<div className={trophies ? 'reward-grid' : 'mission-list'}>{missions.map(mission => {
    const achievement = achievements.find(item => item.id === mission.rewardAchievementId)!;
    const count = Math.min(mission.target, state.events[mission.event]?.length ?? 0);
    const complete = count >= mission.target;
    return <article key={mission.id} className={'mission-card' + (complete ? ' completed' : '')}><img src={trophies && !complete ? '/assets/v2/icons/terkunci.svg' : achievement.icon.replace('assets/', '/assets/v2/')} alt="" /><div><h2>{language === 'en' ? (trophies ? missionsEn[mission.id]?.achievement : missionsEn[mission.id]?.title) : trophies ? achievement.title : mission.title}</h2><p>{language === 'en' ? missionsEn[mission.id]?.description : mission.description}</p><progress value={count} max={mission.target} aria-label={language === 'en' ? missionsEn[mission.id]?.title : mission.title} /><small>{complete ? text('Complete', 'Selesai') : trophies ? text('Locked', 'Terkunci') : text('In progress', 'Dalam perjalanan')} · {count}/{mission.target}</small></div></article>;
  })}</div><div className="progress-reset">{confirm ? <><p>{text('Reset local progress, achievements, and scores? Preferences will be retained.', 'Hapus progres, pencapaian, dan skor lokal penjelajah? Preferensi tetap disimpan.')}</p><button className="retro-button" onClick={() => { resetProgress(); setConfirm(false); }}>{text('Yes, reset progress', 'Ya, reset progres')}</button><button className="retro-button" onClick={() => setConfirm(false)}>{text('Cancel', 'Batal')}</button></> : <button className="retro-button" onClick={() => setConfirm(true)}>{text('Reset explorer progress', 'Reset progres penjelajah')}</button>}</div></div>;
}
