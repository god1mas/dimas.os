# Version control

- Remote: https://github.com/god1mas/dimas.os
- Baseline 1.0: `2b4979409a694ba37b0e270b08db1fa000dd75dc`.
- `main` dan annotated tag `v1.0.0` menunjuk baseline; keduanya telah diverifikasi melalui `git ls-remote`.
- Ekspansi hanya pada `develop/v2.0`, dibuat dari baseline dan sudah dipush.
- Setiap fase PASS mendapat commit/checkpoint. Tag `v2.0.0-rc.1` dibuat sesudah QA lengkap. `v2.0.0` dan merge ke main membutuhkan persetujuan pemilik.
- Tidak ada force push, reset hard, rewrite history, atau deployment.

Gitignore mengecualikan dependensi, build, cache, referensi, .env, dan kunci privat. Kontak publik pada UI berasal dari pemilik.

## Checkpoint ekspansi

| Phase | Commit |
|---|---|
| X00 | 5ec49d6 |
| X01 | b029658 |
| X02 | 52297f6 |
| X03 | dfcc697 |
| X04 | 1787540 |
| X05 | def64bb |
| X06 | 71d40c1 |
| X07 | a2eb442 |
| X08 | dc5c5f4 |
| X09 | c24aad6 |
| X10 | annotated tag v2.0.0-rc.1 |

SHA lengkap RC dapat dibaca dengan `git rev-parse 'v2.0.0-rc.1^{}'`. Baseline remote diverifikasi kembali sebelum RC. Draft PR memakai head develop/v2.0 dan base main; peninjauan pemilik menjadi langkah berikutnya. Semua perubahan dan screenshot ada pada branch pengembangan, bukan main.
