# Module 06 Going Offline verification

Verified December 1, 2026 (America/Chicago).

## Automated checks

- Baseline: all 34 earlier tests passed before edits.
- Final suite: **46 passed, 0 failed** using npm test in verification.
- Complete final source bundles successfully with esbuild, with platform packages external. Live Expo compilation was checked separately below.
- Tests cover network absent, connected but unreachable internet, unknown reachability, manual recheck success/failure, foreground refresh/listener cleanup, initial offline loading, abort/stale-response protection, retained rows/details, pagination recovery, delayed images, and earlier API/search/swipe/animation features.
- React Test Renderer emits its known deprecation notice. Network responses, NetInfo events, and native rendering are controlled test boundaries.

## Live Expo Web

- Saved the updated project in Expo Snack SDK 54; reload retained the code. Compared all eight active JavaScript source files to the local final files by normalized source fingerprints. The nine dependency versions match as well.
- Fixed a false offline warning caused by the Web default reachability probe against the Snack runtime root. An explicit GET to the SWAPI API root returned the reachable state, and live data loaded.
- Planets loaded 10 of 60; Load more appended to 20 of 60.
- Chrome DevTools Go offline emulated a disconnected preview tab. The app immediately showed You're offline and 20 items available offline. Load more was absent; Tatooine details still opened.
- An unopened Films screen showed Waiting for internet to load this list. Check connection while offline preserved the warning and waiting state.
- Chrome DevTools Go online restored the preview network. Films loaded all six records automatically. A New Hope details showed its episode, release date, and director.
- Returning to Planets preserved all 20 loaded records. Spaceships loaded 10 of 36. The search preview displayed Millennium Falcon as entered.
- Restored the preview to online and closed developer tools after testing. The computer's network settings were not changed.

## Live Expo Android preview

- Pixel 9 Pro emulator launched the saved app in Expo Go using SDK 54.
- Planets loaded 10 of 60 and the header photograph displayed.
- Swiping Tatooine opened its item-details dialog; Close returned to the list.
- The Android drawer opened, and Films loaded all six films with metadata.

## Live Expo iPhone preview

- iPhone 16 Pro simulator launched the saved app in Expo Go using SDK 54.
- Planets loaded 10 of 60 with the header photograph.
- Bottom-tab navigation opened Films, which loaded all six films with metadata.
- Tapping A New Hope opened the item-details dialog with episode, date, and director.

## Limits

- No physical-device testing or native airplane-mode test was performed. Offline/reconnect behavior was tested in the live Web preview; native connection events and foreground refresh were covered by controlled tests.
- Lists remain available only in the running app's memory. Restarting or reloading clears them. Snack needs connectivity to launch.
- A failed Web reachability probe can reflect SWAPI service unavailability as well as loss of connectivity; the warning describes both possibilities.
- Canvas submission has not been made as part of updating and testing this app.
