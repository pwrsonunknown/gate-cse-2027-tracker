import React, { useState, useEffect } from 'react';
import { 
  RefreshCw, 
  Wifi, 
  WifiOff, 
  Globe, 
  Usb, 
  QrCode, 
  Download, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Copy, 
  Check, 
  ArrowRightLeft, 
  Key, 
  Smartphone, 
  Laptop,
  Radio,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Clock
} from 'lucide-react';
import { multiSyncManager } from '../utils/multiSyncManager';
import { getWifiHostUrl, setWifiHostUrl } from '../utils/wifiSync';
import { exportBackupJSON, importBackupJSON } from '../utils/storage';

export default function MultiSyncHub({ allData, onDataMerged }) {
  const isDesktop = typeof window !== 'undefined' && Boolean(window.electronAPI && window.electronAPI.getWifiSyncInfo);
  
  const [syncStatus, setSyncStatus] = useState(() => ({
    ...multiSyncManager.status,
    roomCode: multiSyncManager.roomCode,
    history: multiSyncManager.history
  }));

  const [inputRoomCode, setInputRoomCode] = useState(multiSyncManager.roomCode);
  const [copiedCode, setCopiedCode] = useState(false);
  const [wifiHostInput, setWifiHostInput] = useState(() => getWifiHostUrl() || '');
  const [copiedHost, setCopiedHost] = useState(false);
  const [beamCodeInput, setBeamCodeInput] = useState('');
  const [generatedBeamSlug, setGeneratedBeamSlug] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState('');

  // Keep synced with multiSyncManager events
  useEffect(() => {
    multiSyncManager.init({
      isDesktop,
      getLocalData: () => allData,
      onDataMerged: (merged) => {
        if (onDataMerged) onDataMerged(merged);
      },
      onStatusChange: (status) => {
        setSyncStatus({ ...status });
      }
    });

    return () => {
      // Keep running in background
    };
  }, [allData, isDesktop]);

  const handleUpdateRoomCode = (e) => {
    e.preventDefault();
    if (!inputRoomCode.trim()) return;
    const clean = multiSyncManager.setRoomCode(inputRoomCode.trim());
    setInputRoomCode(clean);
    setMessage(`Room Code updated to "${clean}". Reconnecting WebRTC P2P...`);
    setTimeout(() => setMessage(''), 4000);
  };

  const handleCopy = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === 'code') {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } else if (type === 'host') {
      setCopiedHost(true);
      setTimeout(() => setCopiedHost(false), 2000);
    }
  };

  const handleManualAutoSync = async () => {
    setIsProcessing(true);
    setMessage('Auto-probing all channels (WebRTC P2P, USB, Wi-Fi LAN)...');
    try {
      await multiSyncManager.performAutoSync();
      setMessage('Auto-sync probe complete!');
    } catch (e) {
      setMessage(`Sync error: ${e.message}`);
    } finally {
      setIsProcessing(false);
      setTimeout(() => setMessage(''), 4000);
    }
  };

  const handleWifiSyncNow = async () => {
    setIsProcessing(true);
    setMessage('Probing local Wi-Fi LAN server on port 49222...');
    try {
      if (wifiHostInput.trim()) {
        setWifiHostUrl(wifiHostInput.trim());
      }
      const success = await multiSyncManager.syncViaWifiLan();
      if (success) {
        setMessage('Successfully synced with Laptop over Wi-Fi LAN!');
      } else {
        setMessage('Wi-Fi LAN direct probe failed. iPhone/Android hotspots block client-to-client traffic; use Cloud P2P or USB below!');
      }
    } catch (err) {
      setMessage(`Wi-Fi error: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUsbSyncNow = async () => {
    setIsProcessing(true);
    setMessage('Probing USB Cable Direct link on 127.0.0.1:49222...');
    try {
      const success = await multiSyncManager.syncViaUsbCable();
      if (success) {
        setMessage('USB Cable Direct link active! Synced successfully.');
      } else {
        setMessage('USB direct link not detected. Plug USB cable and run "adb reverse tcp:49222 tcp:49222" on laptop.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateCloudBeam = async () => {
    setIsProcessing(true);
    setMessage('Generating encrypted Cloud Relay sync beam...');
    try {
      const slug = await multiSyncManager.syncViaCloudRelay();
      if (slug) {
        setGeneratedBeamSlug(slug);
        setMessage(`Cloud Beam created! 5-letter Code: ${slug}`);
      } else {
        setMessage('Failed to create cloud beam. Check internet connection.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFetchCloudBeam = async (e) => {
    e.preventDefault();
    if (!beamCodeInput.trim()) return;
    setIsProcessing(true);
    setMessage(`Fetching Cloud Beam #${beamCodeInput.trim()}...`);
    try {
      const success = await multiSyncManager.fetchCloudRelay(beamCodeInput.trim());
      if (success) {
        setMessage('Cloud Beam imported successfully! All study logs merged.');
        setBeamCodeInput('');
      } else {
        setMessage('Invalid Beam Code or beam has expired.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestoreBackup = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importBackupJSON(file);
      if (onDataMerged) onDataMerged(imported);
      setMessage('Backup JSON successfully restored and merged!');
    } catch {
      setMessage('Failed to parse backup JSON file.');
    }
  };

  return (
    <div className="w-full space-y-6 animate-fade-in pb-12">
      
      {/* Top Banner Header */}
      <div className="p-6 rounded-3xl glass-panel bg-gradient-to-r from-blue-950/80 via-slate-900/90 to-cyan-950/80 border border-cyan-500/30 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 shadow-lg shadow-cyan-500/20">
                <RefreshCw className={`w-6 h-6 ${isProcessing ? 'animate-spin' : ''}`} />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xl lg:text-2xl font-black text-white tracking-tight">
                    Multi-Channel Auto-Sync Hub
                  </h2>
                  <span className="text-[10px] uppercase font-mono font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                    {isDesktop ? '💻 Laptop Master' : '📱 Tablet Companion'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  Seamlessly synchronizes timer ticks, syllabus progress, mistake vault & mock tests across multiple transports.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Action & Global Status */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleManualAutoSync}
              disabled={isProcessing}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/30 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <ArrowRightLeft className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
              <span>{isProcessing ? 'Probing All Channels...' : 'Auto-Sync Everything Now'}</span>
            </button>
          </div>
        </div>

        {/* Global Feedback Alert */}
        {message && (
          <div className="mt-4 p-3 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-200 text-xs flex items-center gap-2 animate-fade-in">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 animate-pulse" />
            <span className="font-medium">{message}</span>
          </div>
        )}
      </div>

      {/* Shared Room Key Bar */}
      <div className="p-4 rounded-2xl glass-panel bg-slate-900/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Key className="w-4 h-4 text-amber-400 shrink-0" />
          <div>
            <span className="text-xs font-bold text-slate-200">Shared Sync Room Code:</span>
            <span className="text-[11px] text-slate-400 ml-2">Keep identical on both devices to pair automatically</span>
          </div>
        </div>

        <form onSubmit={handleUpdateRoomCode} className="flex items-center gap-2">
          <input
            type="text"
            value={inputRoomCode}
            onChange={(e) => setInputRoomCode(e.target.value.toUpperCase())}
            placeholder="e.g. GATE2027"
            className="px-3 py-1.5 rounded-xl bg-black/60 border border-slate-700 text-xs font-mono font-bold text-cyan-300 uppercase outline-none focus:border-cyan-400 w-32 text-center"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
          >
            Update Code
          </button>
          <button
            type="button"
            onClick={() => handleCopy(syncStatus.roomCode, 'code')}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Copy Room Code"
          >
            {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </form>
      </div>

      {/* The 5 Synchronization Channels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        
        {/* Method 1: WebRTC Cloud P2P Room (Recommended) */}
        <div className="p-5 rounded-3xl glass-panel bg-slate-900/60 border border-cyan-500/30 flex flex-col justify-between space-y-4 hover:border-cyan-500/60 transition-all shadow-lg">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white">1. Cloud P2P Room</h4>
                  <p className="text-[10px] text-cyan-300 font-mono">WebRTC End-to-End Direct</p>
                </div>
              </div>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                syncStatus.p2p === 'connected' 
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
                  : (syncStatus.p2p === 'connecting' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-slate-800 text-slate-400 border-slate-700')
              }`}>
                {syncStatus.p2p === 'connected' ? '● Connected' : (syncStatus.p2p === 'connecting' ? 'Connecting...' : 'Ready')}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              <strong>Best for mobile hotspots & cellular data.</strong> Connects directly over WebRTC peer-to-peer, bypassing router client isolation and Windows firewall blocks.
            </p>

            <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-1 text-[11px] font-mono text-slate-400">
              <div className="flex justify-between">
                <span>Room Key:</span>
                <span className="text-cyan-300 font-bold">{syncStatus.roomCode}</span>
              </div>
              <div className="flex justify-between">
                <span>Direct Data Channel:</span>
                <span className={syncStatus.p2p === 'connected' ? 'text-emerald-400' : 'text-slate-500'}>
                  {syncStatus.p2p === 'connected' ? 'Active' : 'Standby'}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => multiSyncManager.reconnectP2P()}
            disabled={isProcessing}
            className="w-full py-2.5 rounded-xl bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-300 border border-cyan-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Reconnect WebRTC Peer</span>
          </button>
        </div>

        {/* Method 2: Local Wi-Fi / Hotspot LAN */}
        <div className="p-5 rounded-3xl glass-panel bg-slate-900/60 border border-blue-500/30 flex flex-col justify-between space-y-4 hover:border-blue-500/60 transition-all shadow-lg">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400">
                  <Wifi className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white">2. Local Wi-Fi LAN</h4>
                  <p className="text-[10px] text-blue-300 font-mono">LAN HTTP / Port 49222</p>
                </div>
              </div>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                syncStatus.wifi === 'connected' 
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
                  : (syncStatus.wifi === 'probing' ? 'bg-blue-500/20 text-blue-300 border-blue-500/40' : 'bg-slate-800 text-slate-400 border-slate-700')
              }`}>
                {syncStatus.wifi === 'connected' ? '● LAN Active' : 'Offline / Standby'}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Direct offline synchronization over home Wi-Fi routers. (<em>Note: iPhone/cellular hotspots enforce AP Client Isolation which blocks local ports</em>).
            </p>

            <div className="space-y-2">
              <label className="text-[11px] font-bold text-slate-400">Laptop Server LAN Address:</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={wifiHostInput}
                  onChange={(e) => setWifiHostInput(e.target.value)}
                  placeholder="e.g. 172.20.10.2:49222"
                  className="flex-1 px-3 py-1.5 rounded-xl bg-black/60 border border-slate-700 text-xs font-mono text-white placeholder-slate-500 outline-none"
                />
                <button
                  onClick={() => handleCopy(wifiHostInput, 'host')}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
                  title="Copy IP"
                >
                  {copiedHost ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={handleWifiSyncNow}
            disabled={isProcessing}
            className="w-full py-2.5 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 border border-blue-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Wifi className="w-3.5 h-3.5" />
            <span>Probe Wi-Fi LAN Now</span>
          </button>
        </div>

        {/* Method 3: USB Cable Direct Link */}
        <div className="p-5 rounded-3xl glass-panel bg-slate-900/60 border border-purple-500/30 flex flex-col justify-between space-y-4 hover:border-purple-500/60 transition-all shadow-lg">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
                  <Usb className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white">3. USB Cable Link</h4>
                  <p className="text-[10px] text-purple-300 font-mono">100% Offline / Ultra Fast</p>
                </div>
              </div>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                syncStatus.usb === 'connected' 
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}>
                {syncStatus.usb === 'connected' ? '● USB Connected' : 'USB Standby'}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Connect tablet to laptop via USB cable. Run <code className="bg-black/60 px-1 py-0.5 rounded text-purple-300 font-mono text-[10px]">adb reverse tcp:49222 tcp:49222</code> on laptop or enable USB Tethering.
            </p>

            <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 space-y-1 text-[11px] font-mono text-slate-400">
              <div className="flex justify-between">
                <span>Localhost Reverse:</span>
                <span className="text-purple-300">127.0.0.1:49222</span>
              </div>
              <div className="flex justify-between">
                <span>Transfer Latency:</span>
                <span className="text-emerald-400">&lt; 5 ms (Zero packet loss)</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleUsbSyncNow}
            disabled={isProcessing}
            className="w-full py-2.5 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 text-purple-300 border border-purple-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Usb className="w-3.5 h-3.5" />
            <span>Probe USB Cable Link</span>
          </button>
        </div>

        {/* Method 4: Cloud Beam Relay */}
        <div className="p-5 rounded-3xl glass-panel bg-slate-900/60 border border-indigo-500/30 flex flex-col justify-between space-y-4 hover:border-indigo-500/60 transition-all shadow-lg">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
                  <ExternalLink className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white">4. Cloud Relay Beam</h4>
                  <p className="text-[10px] text-indigo-300 font-mono">5-Letter Code Sync</p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                Zero Setup
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Upload your full study progress into a secure 7-day cloud beam and download it on your tablet using a short 5-letter code.
            </p>

            {generatedBeamSlug && (
              <div className="p-2.5 rounded-xl bg-indigo-950/60 border border-indigo-500/40 flex items-center justify-between text-xs">
                <span className="text-indigo-200">Active Beam Code:</span>
                <span className="font-mono font-black text-cyan-300 text-sm tracking-wider">{generatedBeamSlug}</span>
              </div>
            )}

            <form onSubmit={handleFetchCloudBeam} className="flex gap-2">
              <input
                type="text"
                value={beamCodeInput}
                onChange={(e) => setBeamCodeInput(e.target.value.trim())}
                placeholder="Enter 5-letter code"
                className="flex-1 px-3 py-1.5 rounded-xl bg-black/60 border border-slate-700 text-xs font-mono text-white placeholder-slate-500 outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Pull
              </button>
            </form>
          </div>

          <button
            onClick={handleCreateCloudBeam}
            disabled={isProcessing}
            className="w-full py-2.5 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Generate & Push Cloud Beam</span>
          </button>
        </div>

        {/* Method 5: Offline JSON File Backup & Restore */}
        <div className="p-5 rounded-3xl glass-panel bg-slate-900/60 border border-emerald-500/30 flex flex-col justify-between space-y-4 hover:border-emerald-500/60 transition-all shadow-lg">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white">5. File Backup / Share</h4>
                  <p className="text-[10px] text-emerald-300 font-mono">QuickShare / Drive / SD</p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                100% Offline
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Export study logs, syllabus ticks, and mistake notes as a single JSON file and transfer via QuickShare, USB drive, or cloud storage.
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => exportBackupJSON(allData)}
                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>

              <label className="py-2.5 px-3 rounded-xl glass-pill hover:bg-white/15 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all border border-white/10">
                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                <span>Import JSON</span>
                <input type="file" accept=".json" onChange={handleRestoreBackup} className="hidden" />
              </label>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 text-center">
            Standard format compatible across Windows, Android & Web
          </div>
        </div>

        {/* Method 6: Bluetooth / Direct Wireless Hotspot Guide */}
        <div className="p-5 rounded-3xl glass-panel bg-slate-900/60 border border-amber-500/30 flex flex-col justify-between space-y-4 hover:border-amber-500/60 transition-all shadow-lg">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white">6. Laptop Wi-Fi Hotspot</h4>
                  <p className="text-[10px] text-amber-300 font-mono">No External Router Needed</p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
                Ad-hoc LAN
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              If your phone hotspot blocks local ports: turn on <strong>Windows Mobile Hotspot</strong> on your laptop. Connect your tablet to the laptop's hotspot directly. Then LAN sync works without AP isolation!
            </p>

            <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-[11px] text-slate-400">
              Laptop default IP becomes: <span className="font-mono text-amber-300">192.168.137.1:49222</span>
            </div>
          </div>

          <button
            onClick={() => {
              setWifiHostInput('192.168.137.1:49222');
              setWifiHostUrl('192.168.137.1:49222');
              handleWifiSyncNow();
            }}
            className="w-full py-2.5 rounded-xl bg-amber-600/30 hover:bg-amber-600/50 text-amber-300 border border-amber-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <span>Test Laptop Hotspot IP (192.168.137.1)</span>
          </button>
        </div>

      </div>

      {/* Sync History & Activity Feed */}
      <div className="p-5 rounded-3xl glass-panel bg-slate-900/60 border border-white/10 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <h3 className="font-bold text-xs text-white uppercase tracking-wider">Recent Synchronization Activity</h3>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            Auto-Sync active every 20s
          </span>
        </div>

        {syncStatus.history && syncStatus.history.length > 0 ? (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-2">
            {syncStatus.history.map((item, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-black/30 border border-white/5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-bold text-white">{item.method}</span>
                    <span className="text-slate-400 ml-2 text-[11px]">{item.details}</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-slate-500 shrink-0">{item.timestamp}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-slate-500">
            No sync operations logged yet. Tap "Auto-Sync Everything Now" or connect WebRTC P2P to begin.
          </div>
        )}
      </div>

    </div>
  );
}
