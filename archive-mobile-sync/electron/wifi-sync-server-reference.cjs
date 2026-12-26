// Reference snapshot of the detached Electron Wi-Fi / Mobile Sync code from electron/main.cjs & preload.cjs.
// Re-integrate into electron/main.cjs and electron/preload.cjs after GATE if you want LAN/mobile sync again.

// --- preload.cjs detached APIs ---
// getWifiSyncInfo: () => ipcRenderer.invoke('get-wifi-sync-info'),
// onWifiDataMerged: (callback) => ipcRenderer.on('wifi-data-merged', (_event, value) => callback(value)),

// --- main.cjs detached LAN & SSE helpers ---
function getWifiSyncInfoSnapshot(os, sseClientsCount) {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  let primaryIp = '127.0.0.1';
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        addresses.push({ interface: name, ip: iface.address });
        if (/wi-fi|wifi|wireless|wlan/i.test(name) || primaryIp === '127.0.0.1') {
          primaryIp = iface.address;
        }
      }
    }
  }
  const port = 49222;
  return { primaryIp, port, mobileUrl: `http://${primaryIp}:${port}/#mobile`, addresses, connectedClients: sseClientsCount };
}

// Detached HTTP endpoints originally mounted inside startLocalSyncServer() on 0.0.0.0:49222:
// - GET  /api/wifi-sync/info
// - GET  /api/wifi-sync/status
// - GET  /api/wifi-sync/stream   (SSE stream using sseClients & broadcastToSseClients)
// - GET  /api/wifi-sync/data
// - POST /api/wifi-sync/data     (calls mergeAppData + sends 'wifi-data-merged')
// - POST /api/wifi-sync/session
// - POST /api/wifi-sync/action
// - Static fallback serving dist/ for #mobile over LAN
// - ipcMain.handle('get-wifi-sync-info', ...)
