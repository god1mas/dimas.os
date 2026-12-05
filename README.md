# DIMAS.OS — Petualangan Digital

Website portofolio interaktif bergaya desktop retro dan petualangan point-and-click. Dibangun dengan React, Vite, TypeScript, CSS, dan hotspot DOM; tanpa backend, database, WebGL, atau game engine.

## Menjalankan

```powershell
npm.cmd install
npm.cmd run dev
```

Buka alamat lokal yang ditampilkan Vite. Pemeriksaan produksi:

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd run preview
```

## Isi

- Boot yang dapat dilewati, desktop, menu Mulai, taskbar, dan jendela aplikasi.
- Ruang developer dengan 10 objek, gerak karakter singkat, dialog, serta mode lampu dan jendela.
- Explorer kategori, detail proyek, tautan sumber, dan ilustrasi kategori yang diberi label jelas.
- Tata letak mobile untuk desktop, petualangan, daftar proyek, dan detail.
- Navigasi objek lewat daftar, fokus keyboard, dan dukungan `prefers-reduced-motion`.

Data proyek berada di [`src/data/projects.ts`](src/data/projects.ts). Delapan entri bersumber dari README repository publik. Nutriva dan Struktiva ditandai sebagai konsep, bukan proyek terverifikasi. Tidak ada tautan demo karena ketersediaannya belum dapat dipastikan. Email, LinkedIn, dan pengalaman studi/praktikum diberikan langsung oleh Dimas. CV, sertifikat, dan screenshot proyek asli belum diberikan; antarmuka menyebut batasan itu secara jelas.

Lihat [`docs/AUDIT-QA.md`](docs/AUDIT-QA.md) untuk inventaris aset, pemetaan F01–F18, keputusan sumber, dan hasil pemeriksaan per fase.
