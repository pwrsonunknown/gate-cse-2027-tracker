import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  CheckCircle2, 
  X, 
  Copy, 
  Check, 
  Smartphone, 
  Laptop, 
  ArrowRightLeft, 
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { getWifiHostUrl, setWifiHostUrl, syncFullDataWithHost } from '../utils/wifiSync';

export default function WifiSyncModal({ isOpen, onClose, allData, onDataMerged }) {
  const isDesktop = Boolean(window.electronAPI && window.electronAPI.getWifiSyncInfo);
  
  const [hostInfo, setHostInfo] = useState(null);
  const [copied, setCopied] = useState(false);
  const [customHostIp, setCustomHostIp] = useState(() => getWifiHostUrl() || '');
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('idle'); // 'idle' | 'connected' | 'error'
  const [statusMessage, setStatusMessage] = useState('');
  const [lastSyncedTime, setLastSyncedTime] = useState(() => localStorage.getItem('gate2027_last_wifi_sync') || null);

  useEffect(() => {
    if (!isOpen) return;

    if (isDesktop) {
      window.electronAPI.getWifiSyncInfo().then(info => {
        setHostInfo(info);
      }).catch(() => {});
    } else {
      const currentHost = getWifiHostUrl();
      if (currentHost) {
        testConnection(currentHost);
      }
    }
  }, [isOpen, isDesktop]);

  const testConnection = async (hostUrl) => {
    if (!hostUrl) return;
    setIsConnecting(true);
    setStatusMessage('Connecting to Laptop on Wi-Fi...');
    try {
      const cleanUrl = hostUrl.startsWith('http') ? hostUrl : `http://${hostUrl}`;
      const res = await fetch(`${cleanUrl}/api/status`, { signal: AbortSignal.timeout(4000) });
      const data = await res.json();
      if (data && data.status === 'ok') {
        setConnectionStatus('connected');
        setStatusMessage(`Connected to ${data.app || 'Laptop Host'}!`);
        setWifiHostUrl(cleanUrl);
      } else {
        setConnectionStatus('error');
        setStatusMessage('Host reachable but invalid response.');
      }
    } catch (e) {
      setConnectionStatus('error');
      setStatusMessage('Could not reach laptop. Ensure both devices are on the same Wi-Fi.');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleManualConnect = (e) => {
    e.preventDefault();
    if (!customHostIp.trim()) return;
    testConnection(customHostIp.trim());
  };

  const handleFullSync = async () => {
    setIsConnecting(true);
    setStatusMessage('Syncing study logs, syllabus progress & goals...');
    try {
      const merged = await syncFullDataWithHost(allData);
      if (merged) {
        if (onDataMerged) onDataMerged(merged);
        setConnectionStatus('connected');
        const nowStr = new Date().toLocaleTimeString();
        setLastSyncedTime(nowStr);
        localStorage.setItem('gate2027_last_wifi_sync', nowStr);
        setStatusMessage('All study data successfully synchronized!');
      } else {
        setStatusMessage('Sync failed. Please check host connection.');
      }
    } catch (err) {
      setStatusMessage(`Sync error: ${err.message}`);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleCopyUrl = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0f172a] border border-cyan-500/40 rounded-3xl w-full max-w-lg p-6 shadow-2xl relative text-slate-100 flex flex-col gap-5">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <Wifi className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                <span>Same Wi-Fi Local Sync</span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold">
                  {isDesktop ? 'Laptop Host' : 'Tablet Client'}
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">Zero Bluetooth required • Direct LAN synchronization</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content for Desktop Host vs Tablet Client */}
        {isDesktop ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Laptop className="w-4 h-4 text-cyan-400" />
                  <span>Laptop Local IP Address</span>
                </span>
                <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Server Active
                </span>
              </div>

              <div className="flex items-center justify-between bg-black/60 border border-slate-700/80 rounded-xl px-3 py-2">
                <span className="font-mono text-cyan-300 font-bold text-sm">
                  {hostInfo?.primaryIp ? `http://${hostInfo.primaryIp}:${hostInfo.port}` : 'Detecting Wi-Fi IP...'}
                </span>
                <button
                  onClick={() => hostInfo?.primaryIp && handleCopyUrl(`http://${hostInfo.primaryIp}:${hostInfo.port}`)}
                  className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Connect your tablet or phone to the <strong>same Wi-Fi network</strong>, then open this URL in its browser (or scan from the Companion hub) to sync timers and study logs.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-slate-500 font-medium">Sync Port</div>
                <div className="text-white font-mono font-bold mt-0.5">{hostInfo?.port || 49222}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-slate-500 font-medium">Connected Devices</div>
                <div className="text-emerald-400 font-mono font-bold mt-0.5">{hostInfo?.connectedClients || 0} active</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Tablet connection controls */}
            <form onSubmit={handleManualConnect} className="space-y-3">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-purple-400" />
                <span>Laptop Server IP (on Same Wi-Fi)</span>
              </label>
              
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customHostIp}
                  onChange={(e) => setCustomHostIp(e.target.value)}
                  placeholder="e.g. 192.168.1.34:49222"
                  className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-500 outline-none focus:border-cyan-400 transition-colors"
                />
                <button
                  type="submit"
                  disabled={isConnecting}
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                >
                  {isConnecting ? 'Testing...' : 'Connect'}
                </button>
              </div>
            </form>

            {/* Connection Status Box */}
            <div className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs ${
              connectionStatus === 'connected'
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : (connectionStatus === 'error' ? 'bg-rose-950/40 border-rose-500/40 text-rose-300' : 'bg-slate-900/80 border-slate-800 text-slate-400')
            }`}>
              {connectionStatus === 'connected' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : connectionStatus === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              ) : (
                <Wifi className="w-4 h-4 text-slate-500 shrink-0" />
              )}
              <span className="font-medium flex-1">{statusMessage || 'Enter your Laptop Wi-Fi IP and click Connect'}</span>
            </div>

            {/* Action Sync Button */}
            <button
              onClick={handleFullSync}
              disabled={isConnecting}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/20 transition-all cursor-pointer disabled:opacity-50"
            >
              <ArrowRightLeft className={`w-4 h-4 ${isConnecting ? 'animate-spin' : ''}`} />
              <span>{isConnecting ? 'Synchronizing...' : 'Sync Everything with Laptop Now'}</span>
            </button>

            {lastSyncedTime && (
              <div className="text-[11px] text-center text-slate-500 font-mono">
                Last synced today at: {lastSyncedTime}
              </div>
            )}
          </div>
        )}

        {/* Footer info */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>End-to-End Local LAN Transfer</span>
          </span>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
}
