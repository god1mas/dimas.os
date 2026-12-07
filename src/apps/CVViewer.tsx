import { useEffect, useState } from 'react';
import { cv, cvSize } from '../data/cv';

type FileState = 'checking' | 'available' | 'error';

export default function CVViewer({ mobile }: { mobile: boolean }) {
  const [fileState, setFileState] = useState<FileState>('checking');
  const [attempt, setAttempt] = useState(0);
  const canEmbed = !mobile && navigator.pdfViewerEnabled !== false;

  useEffect(() => {
    const controller = new AbortController();
    setFileState('checking');
    fetch(cv.url, { method: 'HEAD', signal: controller.signal })
      .then(response => {
        if (!response.ok || !response.headers.get('content-type')?.toLowerCase().includes('application/pdf')) throw new Error('PDF tidak tersedia');
        setFileState('available');
      })
      .catch(() => { if (!controller.signal.aborted) setFileState('error'); });
    return () => controller.abort();
  }, [attempt]);

  return <section className="cv-viewer" aria-label="CV Dimas Abdus Syukur">
    <header className="cv-heading"><div><small>DOKUMEN / RESUME</small><h1>Curriculum Vitae</h1><p>{cv.name}</p></div><img src="/assets/icons/tentang-saya.svg" width="44" height="44" alt="" /></header>
    <p className="cv-file-info">PDF · {cv.pages} halaman · {cvSize}</p>
    {fileState === 'checking' && <p className="cv-message" role="status">Memeriksa berkas CV…</p>}
    {fileState === 'error' && <div className="cv-message" role="alert"><strong>CV tidak dapat dimuat.</strong><p>Periksa koneksi, lalu coba lagi.</p><button className="retro-button" onClick={() => setAttempt(value => value + 1)}>Coba lagi</button></div>}
    {fileState === 'available' && <>
      <div className="cv-actions"><a className="retro-button" href={cv.url} download={cv.filename}>Unduh CV</a><a className="retro-button" href={cv.url} target="_blank" rel="noopener noreferrer">Buka PDF di Tab Baru ↗</a></div>
      {canEmbed ? <div className="cv-preview"><object data={cv.url} type="application/pdf" aria-label="Pratinjau PDF Curriculum Vitae Dimas Abdus Syukur"><p>Pratinjau PDF tidak didukung browser ini. Gunakan tombol Buka PDF di Tab Baru atau Unduh CV.</p></object></div> : <div className="cv-message cv-fallback" role="status"><strong>Pratinjau tidak tersedia di jendela ini.</strong><p>Coba buka PDF di tab baru. Jika browser tidak menampilkannya, unduh berkas asli.</p></div>}
    </>}
  </section>;
}
