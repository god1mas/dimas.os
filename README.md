# DIMAS.OS / 2.0 — Petualangan Digital

**2.0.0-rc.1 · Release candidate untuk review.**

Portofolio Dimas Abdus Syukur dalam desktop retro 90-an dan petualangan point-and-click. React, Vite, TypeScript, CSS, dan DOM 2D. Seluruh aplikasi berjalan di browser, tanpa backend, database, WebGL, atau game engine.

![Desktop DIMAS.OS 2.0](docs/screenshots/desktop-1440.png)

## Menjalankan

Gunakan Node.js 20.19+ atau 22.12+ sesuai engines Vite 7 (QA memakai Node 24.19.0). Jika node_modules sudah tersedia, langsung jalankan dev server.

```powershell
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1
```

Mode Rekruter langsung: buka `http://127.0.0.1:5173/?mode=recruiter`. Boot juga menyediakan tombol untuk melewati pembukaan atau langsung membuka Mode Rekruter.

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1
```

## Fitur

1. Terminal berbasis whitelist, bantuan, riwayat, alias, dan pintasan aplikasi.
2. Rahasia lampu, terminal, dan animasi latihan.
3. Dialog bercabang dengan navigasi kembali dan Escape.
4. Jurnal misi opsional dengan progres aktivitas unik.
5. Pencapaian Penjelajah, terpisah dari pencapaian pemilik.
6. Ruang Developer: pagi/sore/malam/hujan, waktu lokal, lampu, sprite, dan efek lingkungan.
7. Pengaturan enam wallpaper, tiga tema, volume, suara, animasi, reduced motion, dan reset.
8. Mode Rekruter: profil, delapan proyek terverifikasi, keahlian, pengalaman, dan kontak.
9. Ular Pixel, Pong Retro melawan komputer, Tiga Segaris dua pemain lokal.
10. Pohon Keahlian dengan teknologi dan bukti proyek.
11. Pemutar musik: tiga trek kit, play/pause, previous/next, seek, loop, volume, dan mute.
12. Catatan Developer bergaya Notepad dengan label draf untuk narasi belum dikonfirmasi.
13. Peta dunia: Ruang Developer, Pesisir Bawean, Kampus UNESA.

Desktop, menu Mulai, jendela, taskbar, explorer berkategori, akses GitHub/CV/kontak, dan halaman versi 1.0 tetap tersedia. Pintasan baru dikelompokkan di menu Mulai.

## Kontrol dan penyimpanan

- Pilih objek langsung atau melalui daftar alternatif. Tab/Enter tersedia; Escape menutup dialog/menu.
- Snake: panah atau tombol arah. Pong: tahan panah atas/bawah atau kontrol sentuh. Spasi pada papan untuk jeda. Tiga Segaris: pilih kotak dengan klik/sentuh atau keyboard.
- Game dijeda saat jendela/tab tidak aktif, kehilangan fokus, dan dihentikan saat ditutup. Musik berlanjut saat berpindah aplikasi; tombol Jeda menghentikannya.
- Audio tidak autoplay; efek suara harus diaktifkan. Preferensi reduced motion sistem selalu dihormati.
- State lokal memakai `dimas-os:v2:state`, schema versi 2. Data rusak divalidasi/fallback; jika penyimpanan ditolak, aplikasi tetap bekerja selama sesi. Reset progres mempertahankan preferensi. Penyimpanan v1 tidak dihapus.

## Sumber konten

[`src/data/projects.ts`](src/data/projects.ts) tetap menjadi sumber utama delapan proyek dari README repository publik. Tidak ada tombol demo yang belum terbukti tersedia. Nutriva/Struktiva memiliki placeholder jelas. Email, LinkedIn, semester, peran Hustler Nutriva, dan pengalaman asisten praktikum berasal dari informasi pemilik, terpusat di [profile.ts](src/data/profile.ts).

CV, sertifikat, dan screenshot proyek asli belum diberikan. Ilustrasi kategori bukan screenshot proyek. Bawean/UNESA merupakan interpretasi pixel art; narasi hobi dan dua catatan kit berlabel draf. Tidak ada klaim tingkat kemahiran atau statistik kontribusi.

## Struktur

```text
src/
  App.tsx                  desktop, menu, jendela, lazy apps
  AdventureRoom.tsx        ruangan dan hotspot
  ProjectExplorer.tsx     kategori dan detail proyek
  PortfolioPage.tsx        profil, perjalanan, kontak
  core/                   state terversi, domain events, audio global
  apps/                   terminal, rewards, settings, music, recruiter, notes
  world/                  peta, outdoor scene, dialog JSON
  games/                  model murni, session/cleanup, tiga game DOM
  hooks/                  visibility, reduced motion, waktu lokal
  data/                   proyek, profil, data kit yang digunakan
public/assets/            SVG existing dan aset runtime terpilih
scripts/                  model tests, browser regression, capture visual
docs/                     audit, QA, version control, rollback, screenshot
```

Tidak ada dependency baru. Aset runtime 902.326 byte; dist keseluruhan 1.258.490 byte. ZIP/referensi, cache, dan bukti QA sementara tidak masuk Git atau build.

## Pengujian browser

Gunakan Playwright/Chromium yang sudah tersedia, tanpa mengunduh browser tambahan. Set `PLAYWRIGHT_MODULE` ke folder package Playwright yang ada. Contoh lingkungan pengujian:

```powershell
$env:PLAYWRIGHT_MODULE = 'C:\Project\bawean-menfess\node_modules\playwright'
$env:QA_URL = 'http://127.0.0.1:4173'
npm.cmd run test:browser
node scripts/qa-visual.cjs
```

Jalankan preview di terminal lain. QA mencakup 1440×900, 1366×768, 390×844, dan 360×800. Hasil lengkap dan batas cakupan: [V2-QA](docs/V2-QA.md). Screenshot berasal dari build aplikasi, bukan mockup kit.

## Versi dan rollback

Baseline permanen: `v1.0.0`, commit `2b4979409a694ba37b0e270b08db1fa000dd75dc`. Pengembangan berada di `develop/v2.0`; RC ditandai `v2.0.0-rc.1`. Gunakan satu checkout dan node_modules yang sama untuk berpindah versi. Instruksi: [ROLLBACK](docs/ROLLBACK.md).

Lihat [CHANGELOG](CHANGELOG.md), [progres setiap fase](docs/V2-PROGRESS.md), [version control](docs/VERSION-CONTROL.md), dan [audit awal F01–F18](docs/AUDIT-QA.md). Merge, deployment, dan tag final v2.0.0 menunggu keputusan pemilik.
