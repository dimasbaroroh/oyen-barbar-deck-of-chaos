# Oyen Barbar: Deck of Chaos 🐱🃏

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/dimasbaroroh/oyen-barbar-deck-of-chaos/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/dimasbaroroh/oyen-barbar-deck-of-chaos/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)

Entry untuk bounty [Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600) di make.fun — deadline 12 Dec 2026 23:00 WIB.

Roguelike deckbuilder orisinal: si Oyen mengamuk melawan Vacuum Jahat, Laser
Merah, dan Kardus Kekecilan di dalam rumah, lalu menantang Vacuum Raksasa di
ruang terakhir. Dibuat untuk bounty make.fun "Make the best roguelike
deckbuilder game".

## Cara main

Buka `game/index.html` di desktop Chrome (atau jalankan server statis apa pun
di folder `game/`). Tidak ada network request — semua aset lokal.

- **Klik kartu** di tangan untuk memainkannya (atau tekan `1–5`).
- **Energi** 3 per giliran; kartu berharga 0–2 energi.
- Perhatikan **intent musuh** (badge merah/biru di atas HP musuh) sebelum
  menyerang — musuh yang sedang "Mengisi Daya" akan menyerang keras giliran
  berikutnya.
- Tekan **E** untuk akhiri giliran. Musuh lalu beraksi, energimu terisi lagi.
- Menang di satu ruang → pilih **1 dari 3 kartu hadiah** untuk deck-mu.
- Peta punya **9 ruang**: pertarungan, elite, istirahat (pulih/upgrade),
  harta, dan bos di ruang ke-9. Kalahkan bos untuk menang; HP habis = kalah.

## Deck awal (12 kartu)

Cakar Barbar, Gigitan Ngeyel, Tendangan Belakang, Selimut Ajaib, Ikan Asin,
Laser Merah, Zoomies 3 Pagi, dan Purr Menenangkan. Hadiah membuka kartu baru
seperti Cakar Ganda, Mata Laser Oyen, Garuk Sofa, dan Kentut Misterius.

## Musuh

- 🌀 **Vacuum Jahat** — menyedot HP dan mengikis Block
- 🔴 **Laser Merah** — mengisi daya lalu menembak keras
- 📦 **Kardus Kekecilan** — bersembunyi di balik Block tebal
- 💨 **Gumpalan Debu**, 🎮 **Remote Hilang** (elite)
- 🌪️ **VACUUM RAKSASA** — bos terakhir

## Teknologi

- HTML/CSS/JavaScript murni, tanpa library dan tanpa aset luar
- Suara WebAudio yang digenerate saat runtime (tombol 🔊 / `M` untuk mute)
- RNG dengan seed (`?seed=...`) dan state screenshot deterministik
  (`?shot=start|map|play|end`)
- `main.ts` (Node 22) menyalin `game/` + `screenshots/` dan menulis
  `dossier.json` lewat `vendor/makefun-game.ts`

## Lisensi

MIT — lihat `LICENSE`.
