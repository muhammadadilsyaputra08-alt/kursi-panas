# KURSI PANAS
Simulasi kepemimpinan desa (visual novel + manajemen + satire sosial), Android portrait 9:16, Bahasa Indonesia.
Dibangun dari PRD dengan asset terlampir (`www/assets`). Web game (ES module, tanpa bundler) dibungkus Capacitor 8.

## Build APK lewat GitHub Actions
1. Push folder ini ke repo GitHub (branch `main`).
2. Tab **Actions → Build Android APK** berjalan otomatis (atau *Run workflow*).
3. Unduh APK dari **Artifacts → kursi-panas-apk** (`kursi-panas-debug.apk`, bisa langsung di-install).
4. Tag `v*` (mis. `v1.0.0`) otomatis melampirkan APK ke GitHub Release.

APK release bertanda tangan (opsional): buat secrets `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`.

## Pengembangan lokal
```
npm install
npm run check    # quality gate: asset, data kasus, simulasi headless
npm run serve    # http://localhost:8080
```
## Struktur
- `www/js/engine.js` mesin simulasi (hari, kas desa/pribadi, proposal & RAB, pinjaman, gadai, audit, evaluasi)
- `www/js/data.js` NPC, program, 45+ kasus & peristiwa · `pages.js` / `ui.js` tampilan & kontrol · `sfx.js` suara sintetis
