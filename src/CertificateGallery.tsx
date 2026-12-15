import { useLocale } from './i18n';
import './certificates.css';

type Certificate = { id: string; en: string; idTitle: string; issuer: string; issued: string; file: string; pages: number; detailsEn: string; detailsId: string; expires?: string };
const base = '/assets/certificates/';
const certificates: Certificate[] = [
  { id: 'data-structures', en: 'Data Structures Laboratory Teaching Assistant', idTitle: 'Co-Asisten Praktikum Struktur Data', issuer: 'Fakultas Teknik, Universitas Negeri Surabaya', issued: '2026-09-10', file: 'data-structures.pdf', pages: 2, detailsEn: 'Even semester 2025/2026 · 17.5 hours of practicum activities.', detailsId: 'Semester genap 2025/2026 · 17,5 jam kegiatan praktikum.' },
  { id: 'gemini', en: 'Gemini Certified Student — University', idTitle: 'Siswa Tersertifikasi Gemini — Universitas', issuer: 'Google for Education', issued: '2026-09-01', expires: '2029-09-01', file: 'gemini.png', pages: 1, detailsEn: 'Foundational knowledge and skills for using Google AI in education.', detailsId: 'Pengetahuan dan kompetensi dasar penggunaan AI Google di lingkungan pendidikan.' },
  { id: 'basic-programming', en: 'Basic Programming Laboratory Teaching Assistant', idTitle: 'Co-Asisten Praktikum Pemrograman Dasar', issuer: 'Fakultas Teknik, Universitas Negeri Surabaya', issued: '2026-01-23', file: 'basic-programming.pdf', pages: 2, detailsEn: 'Odd semester 2025/2026 · 17.5 hours of practicum activities.', detailsId: 'Semester gasal 2025/2026 · 17,5 jam kegiatan praktikum.' },
  { id: 'pixcel', en: 'PIXCEL 2025 — Excel Training', idTitle: 'PIXCEL 2025 — Pelatihan Excel', issuer: 'BEM Fakultas Teknik, Universitas Negeri Surabaya', issued: '2025-06-04', file: 'pixcel.pdf', pages: 2, detailsEn: 'Participant · Boost Your Productivity · 570 minutes of training.', detailsId: 'Peserta · Boost Your Productivity · 570 menit pelatihan.' },
  { id: 'web-development', en: 'Beginner Web Developer Training', idTitle: 'Beginner Web Developer Training', issuer: 'Stechoq Academy / Stechoq Training Center', issued: '2025-02-21', file: 'web-development.pdf', pages: 1, detailsEn: 'Participant in web development training held on 20 February 2025.', detailsId: 'Peserta pelatihan pengembangan web pada 20 Februari 2025.' },
];

export default function CertificateGallery() {
  const { language, text } = useLocale();
  const date = (value: string) => new Intl.DateTimeFormat(language === 'en' ? 'en-US' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(value + 'T00:00:00Z'));
  return <section className="certificate-gallery" aria-label={text('Certificates', 'Sertifikat')}>
    <div className="certificate-heading"><h2>{text('Certificates & credentials', 'Sertifikat & kredensial')}</h2><span>{text('5 documents', '5 dokumen')}</span></div>
    <div className="certificate-grid">{certificates.map(c => {
      const title = language === 'en' ? c.en : c.idTitle;
      return <article className="certificate-card" key={c.id} data-certificate-id={c.id}>
        <a className="certificate-preview" href={base + c.file} target="_blank" rel="noopener noreferrer" aria-label={`${text('View certificate', 'Lihat sertifikat')}: ${title}`}><img src={base + c.id + '-preview.webp'} loading="lazy" decoding="async" alt={`${text('Certificate preview', 'Pratinjau sertifikat')}: ${title}`} /></a>
        <div className="certificate-details"><small>{c.file.endsWith('.pdf') ? `PDF · ${c.pages} ${text(c.pages === 1 ? 'page' : 'pages', 'halaman')}` : 'PNG'}</small><h3>{title}</h3><strong>{c.issuer}</strong><p>{language === 'en' ? c.detailsEn : c.detailsId}</p><p>{text('Issued', 'Diterbitkan')}: <time dateTime={c.issued}>{date(c.issued)}</time>{c.expires && <> · {text('Expires', 'Berlaku hingga')}: <time dateTime={c.expires}>{date(c.expires)}</time></>}</p><div className="certificate-actions"><a className="retro-button" href={base + c.file} target="_blank" rel="noopener noreferrer">{text('View certificate ↗', 'Lihat sertifikat ↗')}</a><a className="retro-button" href={base + c.file} download={c.file}>{text('Download', 'Unduh')}</a></div></div>
      </article>;
    })}</div>
    <p className="content-note">{text('Original documents supplied by the portfolio owner. Issuer verification has not been independently performed.', 'Dokumen asli disediakan pemilik portofolio. Verifikasi langsung kepada penerbit belum dilakukan.')}</p>
  </section>;
}
