# Module 06 Going Offline verification

- Baseline: all 34 earlier tests passed before edits.
- Red phase: four offline-list scenarios, five connection scenarios, and one image scenario failed before implementation.
- Current suite: **46 passed, 0 failed** (npm test in this folder).
- Complete local source bundles successfully with esbuild, with platform packages external; live Expo compilation is a separate check.
- Tests cover network absent, connected but unreachable internet, unknown reachability, manual recheck success/failure, foreground refresh/listener cleanup, initial offline loading, abort/stale-response protection, retained rows/details, pagination recovery, delayed images, and previous features.
- React Test Renderer emits its known deprecation notice. Network responses, NetInfo events, and native rendering are controlled test boundaries.

Live Expo checks are pending. No physical-device or real disconnected-device test has been performed. Data is not persisted after app restart.
