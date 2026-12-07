export const cv = {
  url: '/assets/documents/CV-Dimas-Abdus-Syukur.pdf',
  filename: 'CV-Dimas-Abdus-Syukur.pdf',
  name: 'Dimas Abdus Syukur',
  pages: 2,
  bytes: 100678,
} as const;

export const cvSize = `${cv.bytes.toLocaleString('id-ID')} byte (${(cv.bytes / 1024).toLocaleString('id-ID', { maximumFractionDigits: 1 })} KiB)`;
