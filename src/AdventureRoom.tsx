import { useEffect, useRef, useState } from 'react';
import type { AppId } from './App';
import ambience from './data/v2/ambience.json';
import Dialogue from './world/Dialogue';
import { useOS } from './core/OSContext';
import { emit } from './core/events';
import secrets from './data/v2/easter-eggs.json';
import { localAmbience, usePageActivity } from './hooks/environment';
import { useLocale } from './i18n';
import { objectEn } from './world/labels';

type ObjectId = 'computer' | 'books' | 'map' | 'certificate' | 'notes' | 'lamp' | 'window' | 'dumbbell' | 'phone' | 'character';
type RoomObject = { id: ObjectId; label: string; x: number; y: number; description: string; app?: AppId };
const objects: RoomObject[] = [
  { id: 'computer', label: 'Komputer', x: 167, y: 91, description: 'Di komputer ini kamu bisa membuka arsip proyek.', app: 'projects' },
  { id: 'books', label: 'Rak buku', x: 342, y: 65, description: 'Rak ini menyimpan kelompok keahlian yang saya pelajari.', app: 'skill-tree' },
  { id: 'map', label: 'Peta Bawean', x: 157, y: 43, description: 'Pilih lokasi yang ingin dijelajahi.', app: 'world-map' },
  { id: 'certificate', label: 'Sertifikat', x: 220, y: 41, description: 'Dokumen pencapaian akan ditampilkan ketika berkas aslinya tersedia.', app: 'achievements' },
  { id: 'notes', label: 'Papan catatan', x: 274, y: 46, description: 'Catatan belajar dan pengembangan proyek.', app: 'journal' },
  { id: 'lamp', label: 'Lampu', x: 268, y: 86, description: 'Nyalakan atau matikan lampu meja.' },
  { id: 'window', label: 'Jendela', x: 64, y: 62, description: 'Ubah suasana di luar jendela.' },
  { id: 'dumbbell', label: 'Dumbbell', x: 340, y: 181, description: 'Sesekali saya beristirahat dan bergerak setelah lama di depan layar.' },
  { id: 'phone', label: 'Smartphone', x: 236, y: 129, description: 'Pintu menuju kanal kontak yang terverifikasi.', app: 'contact' },
  { id: 'character', label: 'Karakter Dimas', x: 176, y: 160, description: 'Halo! Selamat datang di ruang kerjaku.' },
];

export default function AdventureRoom({ open, active = true }: { open: (id: AppId) => void; active?: boolean }) {
  const { discover, state, setPreferences, reduced } = useOS();
  const { text } = useLocale();
  const modeName = (value: string) => ({ otomatis: text('Auto', 'Otomatis'), pagi: text('Morning', 'Pagi'), sore: text('Afternoon', 'Sore'), malam: text('Night', 'Malam'), hujan: text('Rain', 'Hujan') } as Record<string,string>)[value] ?? value;
  const lampCount = useRef(0);
  const trigger = useRef<HTMLElement | null>(null);
  const [exercise, setExercise] = useState(false);
  const [stars, setStars] = useState(false);
  const [characterX, setCharacterX] = useState(173);
  const [showMarkers, setShowMarkers] = useState(false);
  const lampOn = state.preferences.lampOn;
  const mode = state.preferences.ambience;
  const [hour, setHour] = useState(() => new Date().getHours());
  const playing = usePageActivity(active);

  const effectiveMode = mode === 'otomatis' ? localAmbience(hour) : mode;
  const background = ambience.assets[effectiveMode][lampOn ? 'on' : 'off'].replace('assets/', '/assets/v2/');
  const [pose, setPose] = useState('idle');
  const [dialog, setDialog] = useState<RoomObject | null>(null);
  const [moving, setMoving] = useState(false);
  const [visited, setVisited] = useState<ObjectId[]>([]);
  const timer = useRef<number | null>(null);
  const closeDialog = () => { setDialog(null); trigger.current?.focus(); };
  useEffect(() => { if (!exercise) return; const timer = window.setTimeout(() => setExercise(false), 2400); return () => clearTimeout(timer); }, [exercise]);
  useEffect(() => { if (!stars) return; const timer = window.setTimeout(() => setStars(false), 2800); return () => clearTimeout(timer); }, [stars]);
  useEffect(() => {
    if (!playing) { if (timer.current !== null) clearTimeout(timer.current); setMoving(false); return; }
    setHour(new Date().getHours());
    const clock = window.setInterval(() => setHour(new Date().getHours()), 60_000);
    return () => clearInterval(clock);
  }, [playing]);
  useEffect(() => {
    if (!playing || reduced) { setPose('idle'); return; }
    let frame = 0;
    const poses = exercise ? ['exercise-01', 'exercise-02'] : moving ? ['walk-01', 'walk-02', 'walk-03', 'walk-02'] : ['idle', 'idle', 'idle', 'idle', 'blink'];
    const animation = window.setInterval(() => { frame++; setPose(poses[frame % poses.length]); }, moving ? 120 : 800);
    return () => clearInterval(animation);
  }, [playing, reduced, moving, exercise]);
  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current); }, []);
  function interact(item: RoomObject) {
    emit('hotspot:developer', item.id);
    trigger.current = document.activeElement as HTMLElement;
    if (timer.current !== null) window.clearTimeout(timer.current);
    setDialog(null);
    setVisited(current => current.includes(item.id) ? current : [...current, item.id]);
    const finish = () => {
      setMoving(false);
      if (item.id === 'lamp') { setPreferences({ lampOn: !lampOn }); lampCount.current++; if (lampCount.current === 5) { discover('lamp-ritual', text('Lamp secret unlocked!', secrets[0].reward)); setStars(true); } }
      else if (item.id === 'window') setPreferences({ ambience: mode === 'pagi' ? 'sore' : mode === 'sore' ? 'malam' : mode === 'malam' ? 'hujan' : 'pagi' });
      else if (item.id === 'character' || item.id === 'dumbbell') { setDialog(item); if (item.id === 'character') emit('profile:viewed', 'profile'); }
      else if (item.app) open(item.app);
    };
    if (reduced || item.id === 'character') { setCharacterX(item.x); finish(); return; }
    setMoving(true);
    setCharacterX(Math.max(18, Math.min(380, item.x)));
    timer.current = window.setTimeout(finish, 380);
  }

  return <div className={`adventure living-room${!playing || reduced ? ' scene-paused' : ''}`}>
    <div className="room-heading"><strong>{text('01 / DEVELOPER ROOM', '01 / RUANG DEVELOPER')}</strong><span>{text('Mode', 'Mode')} {modeName(effectiveMode)} · {text('Lamp', 'Lampu')} {lampOn ? text('on', 'menyala') : text('off', 'mati')} · {visited.length}/10 {text('objects', 'objek')}</span></div>
    <div className="ambience-controls"><label>{text('Ambience', 'Suasana')} <select aria-label={text('Ambience', 'Suasana')} value={mode} onChange={event => setPreferences({ ambience: event.target.value as typeof mode })}>{['otomatis','pagi','sore','malam','hujan'].map(value => <option key={value} value={value}>{modeName(value)}</option>)}</select></label><small>{text('Auto follows local device time.', 'Otomatis mengikuti waktu perangkat.')}</small></div>
    <div className="room-scene">
      <img className="scene-image" src={background} alt={text('Pixel art developer room with computer, bookshelf, map, lamp, and window', 'Ruang developer bergaya piksel dengan komputer, rak buku, peta, lampu, dan jendela')} />
      {effectiveMode === 'hujan' && <div className="rain-overlay" aria-hidden="true" />}
      <img className="environment-overlay monitor-overlay" src="/assets/v2/effects/monitor-glow.png" alt="" />
      {stars && <img className="environment-overlay" src="/assets/v2/effects/night-stars.png" alt="" />}
      <img className="room-character" src={`/assets/v2/characters/${pose}.png`} alt="" aria-hidden="true" style={{ left: `${characterX / 400 * 100}%` }} />
      {objects.map(item => <button key={item.id} className={`hotspot hotspot-${item.id}${showMarkers ? ' markers-on' : ''}`}
        style={{ left: `${(item.id === 'character' ? characterX : item.x) / 400 * 100}%`, top: `${item.y / 206 * 100}%` }}
        aria-label={`${text('Interact with', 'Interaksi:')} ${text(objectEn[item.id] ?? item.label, item.label)}`} title={text(objectEn[item.id] ?? item.label, item.label)} onClick={() => interact(item)}><span>{showMarkers ? objects.indexOf(item) + 1 : text(objectEn[item.id] ?? item.label, item.label)}</span></button>)}

    </div>
    {dialog && playing && <Dialogue key={dialog.id} start={dialog.id === 'character' ? 'root' : 'hobby'} close={closeDialog} open={open} exercise={() => { setExercise(true); discover('exercise', text('Time to exercise! Secret movement found.', 'Saatnya latihan! Rahasia gerakan ditemukan.')); }} />}
    <div className="mobile-room-intro"><strong>DIMAS</strong><h2>{text('What would you like to see?', 'Mau melihat apa?')}</h2><p>{text('Tap an object or use the list below.', 'Ketuk objek atau gunakan daftar di bawah.')}</p></div>
    <div className="room-footer"><div><strong>{text('GUIDE', 'PETUNJUK')}</strong><p>{text('Click an object or use the list below. The character will approach it.', 'Klik objek atau gunakan daftar di bawah. Karakter akan mendekati objek.')}</p></div><div className="room-footer-actions"><button className="retro-button" onClick={() => setShowMarkers(!showMarkers)} aria-pressed={showMarkers}>{showMarkers ? text('Hide objects', 'Sembunyikan objek') : text('Show objects', 'Tampilkan objek')}</button><button className="retro-button" onClick={() => open('help')}>{text('Help', 'Bantuan')}</button></div></div>
    <div className="object-navigation"><h2>{text('QUICK ACCESS / OBJECTS', 'AKSES CEPAT / OBJEK')}</h2><div>{objects.map(item => <button key={item.id} onClick={() => interact(item)}>{text(objectEn[item.id] ?? item.label, item.label)}</button>)}</div></div>
    <p className="sr-only" role="status">{modeName(effectiveMode)}, {text('lamp', 'lampu')} {lampOn ? text('on', 'menyala') : text('off', 'mati')}.</p>
  </div>;
}
