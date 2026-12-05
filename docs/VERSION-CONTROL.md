# Version control

- Remote: https://github.com/god1mas/dimas.os
- Baseline 1.0: `2b4979409a694ba37b0e270b08db1fa000dd75dc`.
- `main` dan annotated tag `v1.0.0` menunjuk baseline; keduanya telah diverifikasi melalui `git ls-remote`.
- Ekspansi hanya pada `develop/v2.0`, dibuat dari baseline dan sudah dipush.
- Setiap fase PASS mendapat commit/checkpoint. Tag `v2.0.0-rc.1` dibuat sesudah QA lengkap. `v2.0.0` dan merge ke main membutuhkan persetujuan pemilik.
- Tidak ada force push, reset hard, rewrite history, atau deployment.

Gitignore mengecualikan dependensi, build, cache, referensi, .env, dan kunci privat. Kontak publik pada UI berasal dari pemilik.
