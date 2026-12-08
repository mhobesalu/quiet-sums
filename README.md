# Quiet Sums

A calm sum-grid number puzzle by Silvergrove Studio (Sild Growth OÜ).
Fill the grid with 1–9 so every row, column and coloured group adds up to its sum.
No timer, no streaks, no ads. Puzzles are generated on the device (seeded, unique, solvable by logic).

- `app.html` + `gen.js` → `python3 build.py` → `index.html` (website / home-screen PWA, also the source for the store apps) and `artifact.html` (single-file private copy).
- Website = free demo: puzzles 1–10 per level, "Get the full app" for the rest. Set `APP_STORE_URL` / `PLAY_URL` in `app.html` when the apps are live.
- `native/` = Capacitor 8 iOS + Android app (bundle `ee.silgrowth.quietsums`, one-time unlock `ee.silgrowth.quietsums.allpuzzles` on iOS, `allpuzzles` on Google Play). Icons: `python3 native/assets/make-icons.py`.
- Workflows: iOS build check, iOS release to TestFlight, Android build check, Android release, App Store listing upload (fastlane, never submits unless ticked).
- Support + privacy: https://sildpartners.com/apps/quiet-sums/
- Font: Figtree (SIL Open Font License), embedded.
