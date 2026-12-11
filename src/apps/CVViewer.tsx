import { useEffect, useState } from 'react';
import { cv, cvSize } from '../data/cv';
import { useLocale } from '../i18n';

type FileState = 'checking' | 'available' | 'error';

export default function CVViewer({ mobile }: { mobile: boolean }) {
  const { text } = useLocale();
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
    <header className="cv-heading"><div><small>{text('DOCUMENT / RESUME', 'DOKUMEN / RESUME')}</small><h1>Curriculum Vitae</h1><p>{cv.name}</p></div><img src="/assets/icons/tentang-saya.svg" width="44" height="44" alt="" /></header>
    <p className="cv-file-info">PDF · {cv.pages} {text('pages', 'halaman')} · {cvSize}</p>
    {fileState === 'checking' && <p className="cv-message" role="status">{text('Checking CV file…', 'Memeriksa berkas CV…')}</p>}
    {fileState === 'error' && <div className="cv-message" role="alert"><strong>{text('CV could not be loaded.', 'CV tidak dapat dimuat.')}</strong><p>{text('Check your connection and try again.', 'Periksa koneksi, lalu coba lagi.')}</p><button className="retro-button" onClick={() => setAttempt(value => value + 1)}>{text('Try again', 'Coba lagi')}</button></div>}
    {fileState === 'available' && <>
      <div className="cv-actions"><a className="retro-button" href={cv.url} download={cv.filename}>{text('Download CV', 'Unduh CV')}</a><a className="retro-button" href={cv.url} target="_blank" rel="noopener noreferrer">{text('Open PDF in New Tab ↗', 'Buka PDF di Tab Baru ↗')}</a></div>
      {canEmbed ? <div className="cv-preview"><object data={cv.url} type="application/pdf" aria-label={text('CV PDF preview', 'Pratinjau PDF CV')}><p>{text('PDF preview is not supported by this browser. Use Open PDF in New Tab or Download CV.', 'Pratinjau PDF tidak didukung browser ini. Gunakan Buka PDF di Tab Baru atau Unduh CV.')}</p></object></div> : <div className="cv-message cv-fallback" role="status"><strong>{text('Preview is unavailable in this window.', 'Pratinjau tidak tersedia di jendela ini.')}</strong><p>{text('Open the PDF in a new tab or download the original file.', 'Buka PDF di tab baru atau unduh berkas aslinya.')}</p></div>}
    </>}
  </section>;
}
