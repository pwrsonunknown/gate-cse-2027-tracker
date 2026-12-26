# Archived Mobile & Multi-Sync Files

These files were separated out of the active **GATE CSE 2027 Desktop Tracker** (`g4gate`) so mobile / Wi-Fi / P2P / cloud relay sync cannot interfere with the desktop study clock, routine sync, or local storage during GATE prep.

You can safely modify, debug, and re-wire them after the GATE exam.

## Moved Files

- `src/components/MobileSyncView.jsx` — `#mobile` / `/mobile` tablet companion view & wake-lock WebWorker UI
- `src/components/WiFiSyncModal.jsx` — QR / IP Wi-Fi mobile timer sync modal
- `src/components/MultiSyncHub.jsx` — WebRTC PeerJS / Wi-Fi LAN / USB / Cloud Relay hub tab (`multi_sync`)
- `src/utils/multiSyncManager.js` — PeerJS + LAN + Cloud Relay sync orchestrator
- `src/utils/wifiSync.js` — LAN `/api/wifi-sync/*` client helper
- `src/utils/backgroundTimerWorker.js` — WebWorker background ticker used by `MobileSyncView.jsx`
- `electron/wifi-sync-server-reference.cjs` — Snapshot of the detached Electron Wi-Fi HTTP/SSE routes (`/api/wifi-sync/*`), `mergeAppData()`, `getWifiSyncInfo()`, and `preload.cjs` IPC bindings (`getWifiSyncInfo`, `onWifiDataMerged`)

## Re-Enabling Later (Post-GATE)

1. Move the `src/components/*` and `src/utils/*` files back into `src/`.
2. Restore the `MobileSyncView`, `WiFiSyncModal`, `MultiSyncHub` imports, `isMobileMode`, `showWifiModal`, `multi_sync` tab, and `onWifiDataMerged` listener in `src/App.jsx`, plus the header/timer buttons in `src/components/Header.jsx` and `src/components/TimerSuite.jsx`.
3. Restore the routes & `0.0.0.0` HTTP bind from `electron/wifi-sync-server-reference.cjs` into `electron/main.cjs` and `electron/preload.cjs`.
4. Note: `scripts/package-win.mjs` excludes `archive-mobile-sync/` from packaged desktop builds.
