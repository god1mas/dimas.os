# DIMAS.OS / 2.0 — QA Release Candidate

## Lingkungan dan gate

React 19, Vite 7, TypeScript 5; Windows lokal. Chromium headless dan Playwright dari instalasi existing, tanpa tambahan dependency atau browser. Pemeriksaan akhir menggunakan build produksi melalui Vite preview pada localhost:4173.

| Pemeriksaan | Cakupan |
|---|---|
| Typecheck | tsc --noEmit |
| Build | tsc -b dan vite build, lazy chunks |
| Model tests | schema, corrupt input, validasi, deduplikasi, reward threshold, Snake/Pong/TTT, batas jam, tujuan dialog |
| Browser fitur | semua 13 fitur, dialog, scene, persistence, terminal, audio, game, recruiter |
| Regresi | fitur v1, hover, kontak/perjalanan, explorer, CV/placeholder, seluruh hotspot, routing, keyboard/touch/focus |
| Visual | aplikasi dan tiga dunia pada 1440×900, 1366×768, 390×844, 360×800 |

Status final gate dicatat pada bagian X10 di [V2-PROGRESS](V2-PROGRESS.md).

## Bukti perilaku

- Empat suasana dan delapan varian background/lampu; mode otomatis diuji pada batas 06, 15, 18 dan tengah malam.
- Tiga dunia dapat dikunjungi dan kembali ke ruang. Semua 10 hotspot developer serta tujuh hotspot luar ruang diuji.
- Dialog about/back/hobby, label draf, fokus awal, Tab berputar di dialog, Escape dan pemulihan fokus.
- Misi memakai event unik; tiga kunjungan dunia tersimpan setelah reload. Reward game dan skor TTT tersimpan setelah kemenangan.
- Terminal menangani input HTML sebagai teks, command asing, history/draft, alias clear, seluruh navigasi aplikasi, tautan GitHub, rahasia dan keluar.
- Preferensi tema/wallpaper/reduced motion bertahan setelah reload. Tidak ada pemanggilan audio play sebelum pengguna memulainya.
- Audio OGG sengaja digagalkan melalui routing QA, MP3 nyata tetap dapat diputar. Loop, seek, previous, pause diperiksa pada instance audio aktif.
- Snake berjalan, makan/tumbukan/reversal pada model; keyboard, tombol sentuh dan jeda browser. Pong bergerak, berhenti ketika app lain aktif; model paddle/akhir lima poin. TTT menang/seri pada model, kemenangan melalui klik browser.
- Detail dari Mode Rekruter dan Pohon Keahlian membuka proyek yang benar. Tidak ada tombol demo atau repository untuk placeholder.
- Penyimpanan ditolak melalui SecurityError/QuotaExceededError: aplikasi tetap bekerja dalam memori. JSON rusak fallback; reset memerlukan konfirmasi dan tidak menghapus kunci v1.
- Gambar terlihat dimuat; seluruh aset runtime diperiksa HTTP 200. Tidak ada page error tidak tertangani atau overflow halaman/konten pada alur yang diuji.
- Screenshot diperoleh dari browser nyata. Review visual mencakup ruangan, peta, recruiter, explorer, kontak, catatan, skill tree, settings, musik, terminal, misi/reward, dan arkade.

## Temuan dan perbaikan

1. Test mengakses konten sebelum lazy import selesai: locator menunggu konten siap.
2. Fokus tidak kembali saat jendela ditutup: simpan pembuka, pulihkan jika masih terlihat, fallback ke jendela aktif/menu.
3. Taskbar menyusut menjadi ikon kecil saat banyak app terbuka: lebar dipertahankan, scroll horizontal disengaja hanya pada taskbar.
4. Toast menahan klik tombol di mobile: pointer events hanya pada tombol tutup toast.
5. Pengamat audio QA semula membaca instance yang telah dibersihkan oleh StrictMode: pilih instance aktif. Aplikasi juga membersihkan pesan gagal ketika playback berhasil.
6. Snapshot awal menangkap layar loading atau posisi scroll bawah: capture menunggu lazy content/gambar dan mengatur posisi scroll ruang.

## Ukuran

Byte menggunakan satuan desimal. node_modules tidak berubah.

| Item | Baseline X00 | RC |
|---|---:|---:|
| Source | 56.643 | 166.104 |
| public/assets | 81.046 | 902.326 |
| dist seluruhnya | 357.395 | 1.258.490 |
| node_modules | 59.843.400 | 59.843.400 |
| Free disk saat pengukuran | 9.154.789.376 | 7.968.735.232 |

Entry JS 264.771 byte / 82.435 byte gzip; aplikasi/scene lain berupa lazy chunks. CSS 43,61 kB raw / 9,73 kB gzip. Runtime 82 berkas. Tidak ada ZIP, preview kit, atau source extraction di dist. Pengukuran free disk mencakup aktivitas seluruh perangkat; selisihnya bukan ukuran aplikasi. Screenshot dokumentasi dan data Git terpisah dari dist.

## Screenshot aktual

| Tampilan | Desktop | Mobile |
|---|---|---|
| Desktop | [1440](screenshots/desktop-1440.png) | [390](screenshots/desktop-390.png) |
| Mode Rekruter | [1440](screenshots/recruiter-1440.png) | [390](screenshots/recruiter-390.png) |
| Ruang Developer | [1440](screenshots/room-1440.png) | [390](screenshots/room-390.png) |
| Peta dunia | [1440](screenshots/world-map-1440.png) | — |
| Pesisir Bawean | [1440](screenshots/bawean-1440.png) | — |
| Kampus UNESA | [1440](screenshots/unesa-1440.png) | — |
| Terminal | [1440](screenshots/terminal-1440.png) | — |
| Arkade | [1440](screenshots/arcade-1440.png) | — |
| Explorer | — | [390](screenshots/projects-390.png) |
| Pohon Keahlian | — | [390](screenshots/skill-tree-390.png) |
| Catatan | — | [390](screenshots/journal-390.png) |
| Pengaturan | — | [390](screenshots/settings-390.png) |
| Musik | — | [390](screenshots/music-390.png) |

Semua capture empat viewport dapat dihasilkan ulang dengan `node scripts/qa-visual.cjs` ke .qa/v2/visual.

## Batas cakupan dan konten

- QA dilakukan di Chromium headless dengan emulasi viewport/touch/reduced motion, belum pengujian perangkat fisik, Safari/Firefox, atau audit pembaca layar penuh.
- Tidak ada klaim FPS atau skor Lighthouse; pemeriksaan performa mencakup ukuran build, lazy loading, dan berhentinya loop ketika tidak aktif.
- Audio fallback/error sengaja memakai kegagalan request; pesan network tersebut diharapkan pada skenario ini.
- CV/sertifikat/screenshot asli belum ada. Nutriva/Struktiva tetap placeholder; hobi dan dua catatan personal kit masih draf.
- Tidak ada backend, sinkronisasi lintas perangkat, atau deployment. Musik adalah berkas sintetis dari kit. Ilustrasi lokasi tidak mewakili bangunan/geografi sebenarnya.
