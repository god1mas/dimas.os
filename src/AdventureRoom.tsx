import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { AppId } from './App';

type ObjectId = 'computer' | 'books' | 'map' | 'certificate' | 'notes' | 'lamp' | 'window' | 'dumbbell' | 'phone' | 'character';
type RoomObject = { id: ObjectId; label: string; x: number; y: number; description: string; app?: AppId };
const objects: RoomObject[] = [
  { id: 'computer', label: 'Komputer', x: 167, y: 91, description: 'Di komputer ini kamu bisa membuka arsip proyek.', app: 'projects' },
  { id: 'books', label: 'Rak buku', x: 342, y: 65, description: 'Rak ini menyimpan kelompok keahlian yang saya pelajari.', app: 'skills' },
  { id: 'map', label: 'Peta Bawean', x: 157, y: 43, description: 'Peta ini membuka catatan perjalanan.', app: 'journey' },
  { id: 'certificate', label: 'Sertifikat', x: 220, y: 41, description: 'Dokumen pencapaian akan ditampilkan ketika berkas aslinya tersedia.', app: 'achievements' },
  { id: 'notes', label: 'Papan catatan', x: 274, y: 46, description: 'Catatan proyek terhubung ke arsip karya.', app: 'projects' },
  { id: 'lamp', label: 'Lampu', x: 268, y: 86, description: 'Nyalakan atau matikan lampu meja.' },
  { id: 'window', label: 'Jendela', x: 64, y: 62, description: 'Ubah suasana di luar jendela.' },
  { id: 'dumbbell', label: 'Dumbbell', x: 340, y: 181, description: 'Sesekali saya beristirahat dan bergerak setelah lama di depan layar.' },
  { id: 'phone', label: 'Smartphone', x: 236, y: 129, description: 'Pintu menuju kanal kontak yang terverifikasi.', app: 'contact' },
  { id: 'character', label: 'Karakter Dimas', x: 176, y: 160, description: 'Halo! Selamat datang di ruang kerjaku.' },
];

export default function AdventureRoom({ open }: { open: (id: AppId) => void }) {
  const [characterX, setCharacterX] = useState(173);
  const [showMarkers, setShowMarkers] = useState(false);
  const [lampOn, setLampOn] = useState(true);
  const [day, setDay] = useState(false);
  const [dialog, setDialog] = useState<RoomObject | null>(null);
  const [moving, setMoving] = useState(false);
  const [visited, setVisited] = useState<ObjectId[]>([]);
  const timer = useRef<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current); }, []);
  useEffect(() => {
    if (!dialog) return;
    dialogRef.current?.querySelector('button')?.focus();
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setDialog(null); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [dialog]);

  function interact(item: RoomObject) {
    if (timer.current !== null) window.clearTimeout(timer.current);
    setDialog(null);
    setVisited(current => current.includes(item.id) ? current : [...current, item.id]);
    const finish = () => {
      setMoving(false);
      if (item.id === 'lamp') setLampOn(current => !current);
      else if (item.id === 'window') setDay(current => !current);
      else if (item.id === 'character' || item.id === 'dumbbell') setDialog(item);
      else if (item.app) open(item.app);
    };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || item.id === 'character') { setCharacterX(item.x); finish(); return; }
    setMoving(true);
    setCharacterX(Math.max(18, Math.min(380, item.x)));
    timer.current = window.setTimeout(finish, 380);
  }

  return <div className="adventure">
    <div className="room-heading"><strong>01 / RUANG DEVELOPER</strong><span>{day ? 'Mode siang' : 'Mode malam'} · Lampu {lampOn ? 'menyala' : 'mati'} · {visited.length}/10 objek</span></div>
    <div className="room-scene" style={{ '--room-brightness': lampOn ? (day ? '1.25' : '1') : (day ? '.9' : '.62') } as CSSProperties}>
      <img className="scene-image" src="/assets/scene/ruang-developer.svg" alt="Ruang developer bergaya piksel dengan komputer, rak buku, peta, lampu, dan jendela" />
      <div className={`window-sky${day ? ' day' : ''}`} aria-hidden="true" />
      <img className={`room-character${moving ? ' moving' : ''}`} src="/assets/scene/karakter-idle.svg" alt="" aria-hidden="true" style={{ left: `${characterX / 400 * 100}%` }} />
      {objects.map(item => <button key={item.id} className={`hotspot hotspot-${item.id}${showMarkers ? ' markers-on' : ''}`}
        style={{ left: `${item.x / 400 * 100}%`, top: `${item.y / 206 * 100}%` }}
        aria-label={`Interaksi: ${item.label}`} title={item.label} onClick={() => interact(item)}><span>{showMarkers ? objects.indexOf(item) + 1 : item.label}</span></button>)}
      {dialog && <div className="character-dialog" role="dialog" aria-label={`Dialog ${dialog.label}`} ref={dialogRef}>
        <img src="/assets/scene/potret-dimas.svg" alt="Potret ilustrasi Dimas" />
        <div><strong>{dialog.id === 'character' ? 'DIMAS' : dialog.label.toUpperCase()}</strong><h2>{dialog.id === 'character' ? 'Halo! Selamat datang di ruang kerjaku.' : dialog.description}</h2>
          {dialog.id === 'character' && <p>Di sini aku belajar, membuat proyek, dan mencoba ide baru.</p>}
          <div className="dialog-actions">{dialog.id === 'character' && <><button className="retro-button" onClick={() => { setDialog(null); open('projects'); }}>Lihat proyekku</button><button className="retro-button" onClick={() => { setDialog(null); open('about'); }}>Kenalan lebih dekat</button></>}<button className="retro-button" onClick={() => setDialog(null)}>Tutup</button></div>
        </div>
      </div>}
    </div>
    <div className="mobile-room-intro"><strong>DIMAS</strong><h2>Mau melihat apa?</h2><p>Ketuk objek atau gunakan daftar di bawah.</p></div>
    <div className="room-footer"><div><strong>PETUNJUK</strong><p>Klik objek atau gunakan daftar di bawah. Karakter akan mendekati objek.</p></div><div className="room-footer-actions"><button className="retro-button" onClick={() => setShowMarkers(!showMarkers)} aria-pressed={showMarkers}>{showMarkers ? 'Sembunyikan objek' : 'Tampilkan objek'}</button><button className="retro-button" onClick={() => open('help')}>Bantuan</button></div></div>
    <div className="object-navigation"><h2>AKSES CEPAT / OBJEK</h2><div>{objects.map(item => <button key={item.id} onClick={() => interact(item)}>{item.label}</button>)}</div></div>
    <p className="sr-only" role="status">{day ? 'Siang' : 'Malam'}, lampu {lampOn ? 'menyala' : 'mati'}.</p>
  </div>;
}
