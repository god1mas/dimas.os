# Audit sumber, pemetaan layar, dan QA

## Inventaris sebelum implementasi

| Sumber | Isi | Keputusan |
|---|---|---|
| `DIMAS.OS-F01-F18.zip` | 47 entri: 18 PNG layar, 18 SVG layar, 3 preview, 6 berkas ilustrasi (3 SVG + 3 PNG), README, HANDOFF | Semua nama dan ukuran diaudit; seluruh 18 PNG ditinjau. Ilustrasi ruang, karakter, dan potret SVG dipakai. PNG layar hanya referensi, bukan elemen aplikasi. |
| `DIMAS.OS-Icons.zip` | 74 entri: README, preview, 9 keluarga × 8 berkas (ikon dan folder, masing-masing SVG + PNG 64/128/256) | 18 SVG ikon/folder dipakai; “Penghargaan” adalah alias visual “Pencapaian”. PNG tidak dibundel. |
| Figma | Halaman overview, fondasi, komponen, desktop, petualangan, portofolio, mobile, prototipe, handoff | Struktur Figma lebih baru daripada PNG ZIP pada desktop: shortcut GitHub dan panel akses cepat. Figma diikuti untuk tata letak itu; ilustrasi ZIP dipakai untuk ruang. |
| GitHub `god1mas` | Repository publik dan README masing-masing proyek | Hanya delapan proyek ber-README yang masuk sebagai data terverifikasi. Status dan batasan ditulis mengikuti README, bukan mockup. |

Token dari handoff: desktop `#087B78`, bilah judul `#000080`, jendela `#C0C0C0`, ruang `#202D35`/`#35494A`, aksen `#F4CA72`, kertas `#F5F3E8`, tinta `#242C2E`. Target sumber: desktop 1440×900, mobile 390×844. Scene logis 400×206 dengan 10 titik hotspot dari `HANDOFF.md`.

Validasi aset: 39 SVG sumber/hasil yang diperiksa dapat diparse sebagai XML; aset yang dibundel di `public/assets` berjumlah 81.046 byte. Tidak ada screenshot mockup yang disajikan sebagai screenshot proyek.

## Pemetaan layar ke implementasi

| Layar | Komponen/alur |
|---|---|
| F01 | `Boot` di `App.tsx`; waktu singkat dan tombol lewati |
| F02 | `App` desktop, ikon SVG, akses cepat, taskbar |
| F03 | Menu Mulai yang dapat diakses dengan keyboard |
| F04 | Jendela Selamat Datang dengan pilihan petualangan/proyek |
| F05–F07 | `AdventureRoom`: scene, hotspot, gerak karakter, dialog |
| F08 | Jendela Bantuan; langkah dan navigasi alternatif |
| F09 | `PortfolioPage` profil, potret ilustrasi, status CV |
| F10–F11 | `ProjectExplorer`: folder kategori, daftar, detail, README dan repo |
| F12 | `PortfolioPage` kelompok teknologi dari README |
| F13 | `PortfolioPage` perjalanan, studi, dan pengalaman praktikum berdasarkan keterangan langsung dari pemilik |
| F14 | `PortfolioPage` karya terdokumentasi dan status dokumen asli |
| F15 | `PortfolioPage` GitHub, email, dan LinkedIn aktif; CV berstatus menunggu berkas |
| F16 | Beranda aplikasi mobile dengan akses langsung |
| F17 | Scene mobile, daftar 10 objek dengan target sentuh |
| F18 | Detail proyek tersusun vertikal dan dapat digulir |

Struktur: `src/App.tsx` mengelola boot dan jendela; `src/AdventureRoom.tsx` mengelola scene; `src/ProjectExplorer.tsx` mengelola navigasi proyek; `src/PortfolioPage.tsx` dan `src/PortfolioSidebar.tsx` mengelola layar konten; `src/data/projects.ts` menyimpan data; `src/styles.css` memuat token dan responsivitas; `public/assets` berisi SVG yang diperlukan. ZIP hasil ekstraksi berada di `.source/` dan diabaikan Git.

## Keputusan konten

- [Sungairujing Marketplace](https://github.com/god1mas/sungairujing-marketplace/blob/main/README.md): README publik menyatakan fondasi selesai dan fitur marketplace belum diimplementasikan. Handoff Figma menyebut fase lebih jauh, tetapi tanpa sumber status publik yang berhasil dibaca, antarmuka mengikuti README.
- [KelasKu](https://github.com/god1mas/PresensiKu/blob/main/README.md): fitur kelas dan penilaian mengikuti README; uji perangkat tetap disebut tertunda.
- [EcoHome](https://github.com/god1mas/ecohome/blob/main/README.md), [BasketInsight](https://github.com/god1mas/market-basket-analysis/blob/main/README.md), [EduPredict](https://github.com/god1mas/edupredict/blob/main/README.md): konteks akademik, simulasi, dan batasan inferensi tetap ditampilkan.
- [Gesture Pong Arena](https://github.com/god1mas/gesture-pong-arena/blob/main/README.md): atribusi proyek open source asal ditampilkan. URL demo dalam README tidak dapat diakses oleh pemeriksaan web saat audit; tombol demo tidak disajikan.
- [DonatnyaRakyat](https://github.com/god1mas/donatnya-rakyat/blob/main/README.md): checkout produksi disebut diblokir sesuai README.
- [Finger Vein Attendance](https://github.com/god1mas/finger-vein-attendance/blob/main/README.md): disebut sebagai proyek akademik pengolahan citra klasik.
- Nutriva dan Struktiva hanya konsep desain. Repository, implementasi, dan demo tidak diklaim.

## Gate fase

| Fase | Hasil | Bukti |
|---|---|---|
| 1. Audit | PASS | Inventaris kedua ZIP, README/HANDOFF, 18 PNG, struktur/screenshot Figma, README GitHub. Build/typecheck tidak berlaku sebelum aplikasi dibuat. |
| 2. Fondasi | PASS | `npm run typecheck` dan `npm run build`. |
| 3. Retro OS | PASS | Typecheck/build; boot, desktop, menu, jendela, taskbar. |
| 4. Petualangan | PASS | Typecheck/build; 10 objek, gerak, dialog, lampu/jendela. |
| 5. Explorer | PASS | Typecheck/build; kategori, detail, sumber, placeholder. |
| 6. Mobile | PASS | Typecheck/build; 390×844 dan alur utama. |
| 7. Aksesibilitas & QA | PASS | Typecheck/build; smoke browser Chromium pada 1440×900 dan 390×844, reduced motion, fokus jendela/dialog, gambar termuat, tanpa overflow horizontal dan tombol demo tak terverifikasi. |

Pemeriksaan browser berjalan pada perangkat ini memakai Playwright dari instalasi lokal lain; dependensinya tidak ditambahkan ke aplikasi. Screenshot QA sementara berada di `.qa/` dan diabaikan Git.

## Revisi konten dan hover

Kontak email dan LinkedIn, semester, pengalaman asisten praktikum, serta studi independen Nutriva berasal dari keterangan langsung Dimas. Nutriva tetap ditandai sebagai konsep karena dokumentasi implementasinya belum tersedia. Hover ikon desktop diperkecil menjadi 105×72 piksel; smoke browser pada 1440×900 dan 390×844 memeriksa Perjalanan, tautan kontak, fokus, explorer, ruang petualangan, dan overflow. Typecheck dan build: PASS.
