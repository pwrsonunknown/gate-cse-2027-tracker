// wifiSync.js
// LAN Wi-Fi Synchronization Utility for GATE CSE Tracker
// Provides seamless two-way data & timer sync between Laptop and Tablet over local Wi-Fi (No Bluetooth required)

const STORAGE_KEY = 'gate2027_wifi_host_url';
const DEFAULT_PORT = 49222;

export function getWifiHostUrl() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return saved.trim();

  // If running on a browser accessing the host server directly
  if (typeof window !== 'undefined' && window.location && window.location.port === String(DEFAULT_PORT)) {
    return `${window.location.protocol}//${window.location.hostname}:${DEFAULT_PORT}`;
  }

  return '';
}

export function setWifiHostUrl(url) {
  if (!url) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  let clean = url.trim();
  if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
    clean = `http://${clean}`;
  }
  // If user entered IP only without port, append default port
  try {
    const parsed = new URL(clean);
    if (!parsed.port) {
      parsed.port = String(DEFAULT_PORT);
      clean = parsed.origin;
    } else {
      clean = parsed.origin;
    }
  } catch (e) {
    if (!clean.includes(':', 7)) {
      clean = `${clean}:${DEFAULT_PORT}`;
    }
  }
  // Remove trailing slashes
  clean = clean.replace(/\/+$/, '');
  localStorage.setItem(STORAGE_KEY, clean);
  return clean;
}

export function isDesktopApp() {
  return typeof window !== 'undefined' && Boolean(window.electronAPI && window.electronAPI.getWifiSyncInfo);
}

/**
 * Perform a full two-way synchronization with the host.
 * If running on Desktop, it sends data to Electron main process to merge & broadcast.
 * If running on Tablet, it POSTs data to Laptop's Wi-Fi endpoint, receives unified merged data, and returns it.
 */
export async function syncFullDataWithHost(allData) {
  // 1. If running on Desktop, push to Electron main process
  if (isDesktopApp()) {
    try {
      if (window.electronAPI.pushAppDataToElectron) {
        window.electronAPI.pushAppDataToElectron(allData);
      }
      return allData;
    } catch (e) {
      console.warn('[wifiSync] Desktop local sync error:', e);
      return allData;
    }
  }

  // 2. If running on Tablet, connect to Laptop host
  const hostUrl = getWifiHostUrl();
  if (!hostUrl) {
    throw new Error('Host Laptop IP not configured. Please tap Wi-Fi Sync and enter Laptop IP.');
  }

  const cleanUrl = hostUrl.startsWith('http') ? hostUrl : `http://${hostUrl}`;
  const response = await fetch(`${cleanUrl}/api/wifi-sync/data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ appData: allData }),
    signal: AbortSignal.timeout(8000)
  });

  if (!response.ok) {
    throw new Error(`Sync request failed with status ${response.status}`);
  }

  const resJson = await response.json();
  if (!resJson.success || !resJson.appData) {
    throw new Error(resJson.error || 'Invalid sync response from host');
  }

  return resJson.appData;
}

/**
 * Push an individual study session to the host server in real time
 */
export async function pushSessionToHost(session, todayDate) {
  const hostUrl = getWifiHostUrl();
  if (!hostUrl && !isDesktopApp()) return null;

  try {
    const cleanUrl = isDesktopApp() ? `http://127.0.0.1:${DEFAULT_PORT}` : (hostUrl.startsWith('http') ? hostUrl : `http://${hostUrl}`);
    const response = await fetch(`${cleanUrl}/api/wifi-sync/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session, todayDate }),
      signal: AbortSignal.timeout(5000)
    });
    if (response.ok) {
      return await response.json();
    }
  } catch (e) {
    console.warn('[wifiSync] Failed to push session to host:', e);
  }
  return null;
}

/**
 * Send timer action (play, pause, reset, mode switch) to Host
 */
export async function sendTimerActionToHost(actionPayload) {
  const hostUrl = getWifiHostUrl();
  if (!hostUrl && !isDesktopApp()) return;

  try {
    const cleanUrl = isDesktopApp() ? `http://127.0.0.1:${DEFAULT_PORT}` : (hostUrl.startsWith('http') ? hostUrl : `http://${hostUrl}`);
    await fetch(`${cleanUrl}/api/wifi-sync/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(actionPayload),
      signal: AbortSignal.timeout(3000)
    });
  } catch (e) {
    console.warn('[wifiSync] Failed to send timer action:', e);
  }
}

/**
 * Subscribe to the real-time Server-Sent Events stream from the host
 * Allows tablet or other clients to receive live timer ticks from the laptop
 */
export function subscribeToTimerStream(onStateUpdate) {
  const hostUrl = getWifiHostUrl();
  if (!hostUrl) return () => {};

  const cleanUrl = hostUrl.startsWith('http') ? hostUrl : `http://${hostUrl}`;
  let eventSource = null;
  let retryTimeout = null;
  let isClosed = false;

  const connect = () => {
    if (isClosed) return;
    try {
      eventSource = new EventSource(`${cleanUrl}/api/wifi-sync/stream`);

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data && onStateUpdate) {
            onStateUpdate(data);
          }
        } catch (err) {
          console.error('[wifiSync SSE] Parse error:', err);
        }
      };

      eventSource.onerror = () => {
        if (eventSource) {
          eventSource.close();
          eventSource = null;
        }
        if (!isClosed) {
          retryTimeout = setTimeout(connect, 4000);
        }
      };
    } catch (err) {
      console.warn('[wifiSync SSE] Connection error:', err);
      if (!isClosed) {
        retryTimeout = setTimeout(connect, 5000);
      }
    }
  };

  connect();

  return () => {
    isClosed = true;
    if (retryTimeout) clearTimeout(retryTimeout);
    if (eventSource) {
      eventSource.close();
      eventSource = null;
    }
  };
}
