// multiSyncManager.js
// Multi-Transport Auto-Synchronization Engine for GATE CSE 2027 Tracker
// Supports: WebRTC Peer-to-Peer Cloud Rooms, Local Wi-Fi/Hotspot LAN, USB Cable Direct, Cloud Relay, & QR Beam

import Peer from 'peerjs';
import { syncFullDataWithHost, getWifiHostUrl } from './wifiSync';

const ROOM_CODE_KEY = 'gate2027_sync_room_code';
const DEFAULT_ROOM_CODE = 'GATE2027';
const SYNC_HISTORY_KEY = 'gate2027_sync_history';

// Cloud Relay free fallback endpoints
const CLOUD_RELAY_BASE = 'https://dpaste.org/api/';

class MultiSyncManager {
  constructor() {
    this.peer = null;
    this.activeConn = null;
    this.isDesktop = false;
    this.roomCode = this.getSavedRoomCode();
    this.getLocalData = null;
    this.onDataMerged = null;
    this.onStatusChange = null;
    this.autoSyncTimer = null;
    this.isSyncing = false;

    this.status = {
      p2p: 'disconnected', // 'connected' | 'connecting' | 'disconnected'
      wifi: 'idle',        // 'connected' | 'probing' | 'failed' | 'idle'
      usb: 'idle',         // 'connected' | 'probing' | 'idle'
      cloudRelay: 'idle',  // 'synced' | 'syncing' | 'idle' | 'failed'
      activeMethod: null,  // 'p2p' | 'wifi' | 'usb' | 'cloud'
      lastSyncedAt: null,
      lastMessage: 'Ready to sync'
    };

    this.history = this.getSavedHistory();
  }

  getSavedRoomCode() {
    return localStorage.getItem(ROOM_CODE_KEY) || DEFAULT_ROOM_CODE;
  }

  setRoomCode(code) {
    const clean = (code || DEFAULT_ROOM_CODE).trim().toUpperCase();
    this.roomCode = clean;
    localStorage.setItem(ROOM_CODE_KEY, clean);
    this.reconnectP2P();
    return clean;
  }

  getSavedHistory() {
    try {
      return JSON.parse(localStorage.getItem(SYNC_HISTORY_KEY) || '[]');
    } catch {
      return [];
    }
  }

  addHistory(entry) {
    const item = {
      timestamp: new Date().toLocaleTimeString(),
      date: new Date().toLocaleDateString(),
      ...entry
    };
    this.history = [item, ...this.history.slice(0, 19)];
    try {
      localStorage.setItem(SYNC_HISTORY_KEY, JSON.stringify(this.history));
    } catch {}
    this.notifyStatus();
  }

  init({ isDesktop, getLocalData, onDataMerged, onStatusChange }) {
    this.isDesktop = isDesktop;
    this.getLocalData = getLocalData;
    this.onDataMerged = onDataMerged;
    this.onStatusChange = onStatusChange;

    this.startP2P();
    this.startAutoSyncInterval();
    this.notifyStatus();
  }

  notifyStatus() {
    if (this.onStatusChange) {
      this.onStatusChange({
        ...this.status,
        roomCode: this.roomCode,
        history: this.history
      });
    }
  }

  // =========================================================================
  // 1. WebRTC Peer-to-Peer Direct Cloud Room (Zero Setup, Bypasses Hotspot/Firewall)
  // =========================================================================
  startP2P() {
    if (this.peer) {
      try { this.peer.destroy(); } catch {}
    }

    const normalizedRoom = this.roomCode.replace(/[^A-Z0-9]/gi, '').toLowerCase();
    const hostPeerId = `gate2027-host-${normalizedRoom}`;
    const clientPeerId = `gate2027-client-${normalizedRoom}-${Math.random().toString(36).substring(2, 6)}`;

    // Desktop attempts to register as host; Tablet registers as client and connects to host
    const myId = this.isDesktop ? hostPeerId : clientPeerId;

    try {
      this.status.p2p = 'connecting';
      this.notifyStatus();

      this.peer = new Peer(myId, {
        debug: 1,
        config: {
          iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
            { urls: 'stun:stun2.l.google.com:19302' }
          ]
        }
      });

      this.peer.on('open', (id) => {
        this.status.p2p = 'ready';
        this.status.lastMessage = `PeerJS Cloud Room ready: ${this.roomCode}`;
        this.notifyStatus();

        if (!this.isDesktop) {
          // If tablet client, initiate connection to desktop host
          this.connectToPeer(hostPeerId);
        }
      });

      // Handle incoming connection (for Desktop Host or vice versa)
      this.peer.on('connection', (conn) => {
        this.setupConnectionHandlers(conn);
      });

      this.peer.on('error', (err) => {
        if (err.type === 'unavailable-id' && this.isDesktop) {
          // Host ID already taken, connect as secondary peer
          this.peer = new Peer(clientPeerId);
          this.peer.on('open', () => this.connectToPeer(hostPeerId));
        } else {
          this.status.p2p = 'disconnected';
          this.notifyStatus();
        }
      });

    } catch (e) {
      this.status.p2p = 'disconnected';
      this.notifyStatus();
    }
  }

  connectToPeer(remoteId) {
    if (!this.peer || this.peer.destroyed) return;
    try {
      const conn = this.peer.connect(remoteId, { reliable: true });
      this.setupConnectionHandlers(conn);
    } catch (e) {
      console.warn('[MultiSync] Peer connection error:', e);
    }
  }

  setupConnectionHandlers(conn) {
    this.activeConn = conn;

    conn.on('open', () => {
      this.status.p2p = 'connected';
      this.status.activeMethod = 'p2p';
      this.status.lastMessage = 'WebRTC P2P direct channel connected!';
      this.notifyStatus();

      // Send initial handshake with local data
      if (this.getLocalData) {
        const data = this.getLocalData();
        conn.send({ type: 'SYNC_FULL_DATA', payload: data, source: this.isDesktop ? 'desktop' : 'tablet' });
      }
    });

    conn.on('data', (msg) => {
      if (!msg) return;
      if (msg.type === 'SYNC_FULL_DATA' && msg.payload) {
        this.handleIncomingData(msg.payload, 'WebRTC Cloud P2P');
      } else if (msg.type === 'TIMER_TICK' && msg.payload) {
        if (this.onStatusChange) {
          this.onStatusChange({ ...this.status, liveTimer: msg.payload });
        }
      }
    });

    conn.on('close', () => {
      this.status.p2p = 'disconnected';
      if (this.status.activeMethod === 'p2p') this.status.activeMethod = null;
      this.activeConn = null;
      this.notifyStatus();
    });

    conn.on('error', () => {
      this.status.p2p = 'disconnected';
      this.notifyStatus();
    });
  }

  reconnectP2P() {
    this.startP2P();
  }

  // =========================================================================
  // 2. Direct Local Wi-Fi / Hotspot LAN Sync
  // =========================================================================
  async syncViaWifiLan() {
    this.status.wifi = 'probing';
    this.notifyStatus();

    try {
      const currentHost = getWifiHostUrl();
      if (!currentHost && !this.isDesktop) {
        this.status.wifi = 'failed';
        this.notifyStatus();
        return false;
      }

      const localData = this.getLocalData ? this.getLocalData() : null;
      const merged = await syncFullDataWithHost(localData);
      if (merged) {
        this.status.wifi = 'connected';
        this.status.activeMethod = 'wifi';
        this.handleIncomingData(merged, 'Local Wi-Fi LAN');
        return true;
      }
    } catch (e) {
      this.status.wifi = 'failed';
      this.notifyStatus();
    }
    return false;
  }

  // =========================================================================
  // 3. Direct USB Cable Sync (ADB / Localhost Port Forwarding)
  // =========================================================================
  async syncViaUsbCable() {
    this.status.usb = 'probing';
    this.notifyStatus();

    try {
      // Direct localhost probe (succeeds when tablet is plugged via USB with 'adb reverse tcp:49222 tcp:49222')
      const res = await fetch('http://127.0.0.1:49222/api/status', { signal: AbortSignal.timeout(2000) });
      const info = await res.json();

      if (info && info.status === 'ok') {
        const localData = this.getLocalData ? this.getLocalData() : null;
        const syncRes = await fetch('http://127.0.0.1:49222/api/wifi-sync/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ appData: localData }),
          signal: AbortSignal.timeout(4000)
        });
        const json = await syncRes.json();
        if (json.success && json.appData) {
          this.status.usb = 'connected';
          this.status.activeMethod = 'usb';
          this.handleIncomingData(json.appData, 'USB Cable Direct Link');
          return true;
        }
      }
    } catch (e) {
      this.status.usb = 'idle';
      this.notifyStatus();
    }
    return false;
  }

  // =========================================================================
  // 4. Cloud Room Relay (Zero-Config JSON Beam)
  // =========================================================================
  async syncViaCloudRelay() {
    this.status.cloudRelay = 'syncing';
    this.notifyStatus();

    try {
      const localData = this.getLocalData ? this.getLocalData() : null;
      if (!localData) return false;

      // Extract lightweight critical sync payload to minimize bandwidth
      const syncBundle = {
        app: 'GATE_CSE_2027',
        room: this.roomCode,
        timestamp: Date.now(),
        data: localData
      };

      const bodyData = new URLSearchParams();
      bodyData.append('content', JSON.stringify(syncBundle));
      bodyData.append('expiry_days', '7');

      const res = await fetch(CLOUD_RELAY_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: bodyData.toString(),
        signal: AbortSignal.timeout(8000)
      });

      if (res.ok) {
        const pasteUrl = (await res.text()).trim();
        const slug = pasteUrl.split('/').filter(Boolean).pop();

        // Save active beam slug in localStorage for room discovery
        localStorage.setItem(`gate2027_beam_${this.roomCode}`, slug);

        this.status.cloudRelay = 'synced';
        this.status.activeMethod = 'cloud';
        this.addHistory({
          method: 'Cloud Relay Beam',
          status: 'success',
          details: `Uploaded room sync beam #${slug}`
        });
        return slug;
      }
    } catch (e) {
      this.status.cloudRelay = 'failed';
      this.notifyStatus();
    }
    return false;
  }

  async fetchCloudRelay(slugOrUrl) {
    try {
      let url = slugOrUrl.trim();
      if (!url.startsWith('http')) {
        url = `https://dpaste.org/${url}/raw`;
      } else if (!url.endsWith('/raw')) {
        url = `${url}/raw`;
      }

      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      const bundle = await res.json();
      if (bundle && bundle.data) {
        this.handleIncomingData(bundle.data, 'Cloud Relay Beam');
        return true;
      }
    } catch (e) {
      console.warn('[MultiSync] Fetch cloud relay failed:', e);
    }
    return false;
  }

  // =========================================================================
  // Unified Data Merge Handler
  // =========================================================================
  handleIncomingData(incomingData, methodName) {
    if (!incomingData) return;

    if (this.onDataMerged) {
      this.onDataMerged(incomingData);
    }

    this.status.lastSyncedAt = new Date().toLocaleTimeString();
    this.status.lastMessage = `Successfully synced via ${methodName}`;
    this.addHistory({
      method: methodName,
      status: 'success',
      details: 'Unified study logs & syllabus progress merged'
    });
    this.notifyStatus();
  }

  // =========================================================================
  // Auto-Sync Background Scheduler
  // =========================================================================
  startAutoSyncInterval() {
    if (this.autoSyncTimer) clearInterval(this.autoSyncTimer);

    // Auto-probe every 20 seconds
    this.autoSyncTimer = setInterval(() => {
      this.performAutoSync();
    }, 20000);
  }

  async performAutoSync() {
    if (this.isSyncing) return;
    this.isSyncing = true;

    try {
      // 1. Try P2P if connection is open
      if (this.activeConn && this.activeConn.open && this.getLocalData) {
        const data = this.getLocalData();
        this.activeConn.send({ type: 'SYNC_FULL_DATA', payload: data });
        this.isSyncing = false;
        return;
      }

      // 2. Try USB Direct (Ultra fast offline)
      const usbSuccess = await this.syncViaUsbCable();
      if (usbSuccess) {
        this.isSyncing = false;
        return;
      }

      // 3. Try Local Wi-Fi LAN
      const wifiSuccess = await this.syncViaWifiLan();
      if (wifiSuccess) {
        this.isSyncing = false;
        return;
      }

      // 4. Try P2P Reconnection if disconnected
      if (this.status.p2p !== 'connected') {
        const normalizedRoom = this.roomCode.replace(/[^A-Z0-9]/gi, '').toLowerCase();
        const hostPeerId = `gate2027-host-${normalizedRoom}`;
        if (!this.isDesktop) {
          if (!this.peer || this.peer.destroyed || this.peer.disconnected) {
            this.startP2P();
          } else {
            this.connectToPeer(hostPeerId);
          }
        }
      }
    } finally {
      this.isSyncing = false;
    }
  }

  destroy() {
    if (this.autoSyncTimer) clearInterval(this.autoSyncTimer);
    if (this.peer) {
      try { this.peer.destroy(); } catch {}
    }
  }
}

export const multiSyncManager = new MultiSyncManager();
