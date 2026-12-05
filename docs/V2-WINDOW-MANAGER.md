# Phase 09.1 — Advanced Window Manager

Status: **PASS**. Baseline `deee4c4a6d310ae335c211324c0fd1e59f96f232` pada `develop/v2.0`. Desain retro, data, aplikasi, dan 13 fitur ekspansi dipertahankan.

## Audit dan perubahan

| Tahap | Temuan dan tindakan | Gate |
| --- | --- | --- |
| 09.1A | `WindowState` sebelumnya hanya menyimpan ID dan minimized; CSS memusatkan semua jendela. Model baru menyimpan ID, normal bounds, bounds aktif, mode, minimized, serta urutan tumpukan berdasarkan urutan array. | PASS typecheck |
| 09.1B | Title bar memakai Pointer Events dan pointer capture untuk drag; delapan handle untuk resize. Bounds di-clamp ke desktop, minimum 360×250 pada desktop. Style diperbarui langsung saat pointer bergerak; state disimpan saat selesai. | PASS uji delapan arah dan batas |
| 09.1C | Kontrol minimize/maximize/restore/close, double-click title bar, snap kiri/kanan/atas dengan preview, taskbar switching dan minimize aktif. Jendela di belakang bisa dipilih; konten tidak di-remount selama perubahan layout. | PASS uji browser |
| 09.1D | Posisi dan ukuran normal per aplikasi memakai `dimas.os.v2.window-layout` tervalidasi. Storage rusak/ditolak aman. Reset layout terpisah dari progres. Mobile memakai layout layar penuh dan kontrol 44 px. Menu title bar menyediakan move/resize melalui keyboard. Container query merapikan explorer dan portofolio saat sempit. | PASS model, keyboard, touch, viewport |
| 09.1E | Regresi fitur existing dan screenshot visual empat viewport. | PASS |

Pada desktop, area kerja berakhir di atas taskbar 48 px. Saat viewport menyempit, bounds aktif di-clamp; nilai layout tersimpan tetap dipakai ketika viewport membesar lagi. Pada mobile, ukuran dan posisi desktop tidak ditimpa. Mode snap dan maximize memulihkan normal bounds terakhir. Kontrol pointer tidak memulai drag saat tombol atau menu title bar disentuh.

## Verifikasi

- `npm run typecheck`: PASS.
- `npm run build`: PASS, output `dist` **1.269.782 byte**; JS awal 272,52 kB (gzip 84,98 kB), CSS 46,92 kB (gzip 10,43 kB).
- `npm test`: PASS, termasuk model bounds, delapan arah resize, mode, dan storage rusak/ditolak.
- `npm run test:browser`: PASS pada 1440×900, 1366×768, 390×844, 360×800; seluruh 82 aset runtime HTTP 200, regresi audio/game/scene/storage, lazy load error, dan tanpa page error.
- `npm run test:window`: PASS pada keempat viewport; drag, resize delapan arah, ukuran minimum, maximize/restore, double-click, snap kiri/kanan/atas, preview, beberapa jendela, taskbar, reload, reset, resize viewport, keyboard, touch, hotspot, dan tanpa page error.

## Screenshot aktual

| Kondisi | Bukti |
| --- | --- |
| Normal 1440×900 | [window-normal-1440.png](screenshots/window-normal-1440.png) |
| Beberapa jendela 1440×900 | [window-multi-1440.png](screenshots/window-multi-1440.png) |
| Maximized 1440×900 | [window-maximized-1440.png](screenshots/window-maximized-1440.png) |
| Snap kiri 1440×900 | [window-snap-left-1440.png](screenshots/window-snap-left-1440.png) |
| Snap kanan 1440×900 | [window-snap-right-1440.png](screenshots/window-snap-right-1440.png) |
| Resized minimum 1440×900 | [window-resized-1440.png](screenshots/window-resized-1440.png) |
| Mobile 390×844 | [window-mobile-390.png](screenshots/window-mobile-390.png) |
| Mobile 360×800 | [window-mobile-360.png](screenshots/window-mobile-360.png) |

Screenshot tambahan untuk 1366×768 dan variasi snap tersimpan lokal di `.qa/v2/`. Aset screenshot hanya untuk QA dan tidak dimuat oleh website.

## Ruang lingkup

Tidak ada dependency, aset runtime, konten portofolio, atau data pribadi baru. `main`, tag `v1.0.0`, dan tag `v2.0.0-rc.1` tidak diubah. Tidak ada merge atau deployment.
