# Menjalankan kedua versi

Gunakan satu checkout dan node_modules existing. Pastikan `git status --short` bersih sebelum beralih; simpan perubahan lokal terlebih dahulu tanpa reset hard.

Versi 1.0:

```powershell
git switch --detach v1.0.0
npm run dev -- --host 127.0.0.1
```

Versi 2.0 (pengembangan):

```powershell
git switch develop/v2.0
npm run dev -- --host 127.0.0.1
```

Hentikan server dengan Ctrl+C sebelum beralih versi. Jika dependensi belum ada, jalankan `npm ci` satu kali; tidak perlu menduplikasi repository. `npm run typecheck` dan `npm run build` memverifikasi versi yang aktif.

Tag 1.0 permanen. Preferensi versi 2 menggunakan namespace terpisah; jangan menghapus LocalStorage versi 1 saat beralih.
