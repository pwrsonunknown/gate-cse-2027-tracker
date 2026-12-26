import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Wifi, 
  WifiOff, 
  Clock, 
  Flame, 
  Target, 
  Maximize2, 
  Minimize2, 
  CheckCircle2, 
  Zap, 
  Smartphone, 
  BookOpen, 
  Tag, 
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { GATE_CSE_SYLLABUS } from '../data/syllabus';
import PauseReasonModal from './PauseReasonModal';

import { createBackgroundTimerWorker, requestWakeLock } from '../utils/backgroundTimerWorker';

export default function MobileSyncView() {
  const [syncState, setSyncState] = useState({
    isRunning: false,
    isPomoRunning: false,
    isStopwatchRunning: false,
    timerMode: 'pomodoro',
    runningMode: 'pomodoro',
    pomoPhase: 'work',
    secondsLeft: 1500,
    stopwatchSeconds: 0,
    formattedDisplay: '25:00',
    activeTopic: 'GATE CSE Focus',
    todaySeconds: 0,
    targetHours: 6,
    streakDays: 0,
    timestamp: Date.now()
  });

  const [isConnected, setIsConnected] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showHostModal, setShowHostModal] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  
  const [serverHost, setServerHost] = useState(() => {
    return localStorage.getItem('gate2027_wifi_host') || window.location.host || 'localhost:49222';
  });
  const [customHostInput, setCustomHostInput] = useState(serverHost);
  const [sessionNote, setSessionNote] = useState('GATE CSE Focus');
  const [goalInputText, setGoalInputText] = useState('GATE CSE Focus');

  const isRunning = syncState.isRunning || syncState.isPomoRunning || syncState.isStopwatchRunning;

  // Background Web Worker & Screen Wake Lock for Tablet Browser Persistence
  useEffect(() => {
    let worker = null;
    let wakeLock = null;

    if (isRunning) {
      requestWakeLock().then(wl => { wakeLock = wl; });

      // Request Notification permission for Moto Android background notification bar
      if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        Notification.requestPermission();
      }

      worker = createBackgroundTimerWorker(() => {
        setSyncState(prev => {
          const mode = prev.runningMode || prev.timerMode || 'pomodoro';
          if (mode === 'stopwatch') {
            return {
              ...prev,
              stopwatchSeconds: (prev.stopwatchSeconds || 0) + 1,
              todaySeconds: (prev.todaySeconds || 0) + 1
            };
          } else {
            const isWork = (prev.pomoPhase || 'work') === 'work';
            return {
              ...prev,
              secondsLeft: Math.max(0, (prev.secondsLeft || 1500) - 1),
              todaySeconds: (prev.todaySeconds || 0) + (isWork ? 1 : 0)
            };
          }
        });
      });

      if (worker) worker.postMessage('start');
    }

    return () => {
      if (worker) {
        worker.postMessage('stop');
        worker.terminate();
      }
      if (wakeLock) {
        try { wakeLock.release(); } catch(e) {}
      }
    };
  }, [isRunning]);

  const handleSaveCustomHost = (newHost) => {
    const cleanHost = newHost.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (cleanHost) {
      setServerHost(cleanHost);
      localStorage.setItem('gate2027_wifi_host', cleanHost);
      setShowHostModal(false);
    }
  };

  const getBaseUrl = () => {
    if (!serverHost) return '';
    if (window.location.host === serverHost) return '';
    return serverHost.startsWith('http') ? serverHost : `http://${serverHost}`;
  };

  // Connect to live Wi-Fi SSE stream from Windows Laptop
  useEffect(() => {
    let eventSource = null;
    let pollInterval = null;

    const connectSse = () => {
      try {
        const streamUrl = `${getBaseUrl()}/api/wifi-sync/stream`;
        eventSource = new EventSource(streamUrl);
        
        eventSource.onopen = () => {
          setIsConnected(true);
        };

        eventSource.onmessage = (e) => {
          try {
            const data = JSON.parse(e.data);
            if (data) {
              setSyncState(prev => ({ ...prev, ...data }));
              if (data.activeTopic) setSessionNote(data.activeTopic);
              setIsConnected(true);
            }
          } catch (err) {}
        };

        eventSource.onerror = () => {
          setIsConnected(false);
          if (eventSource) eventSource.close();
          // Fallback to polling every 1 second over Wi-Fi
          startPolling();
        };
      } catch (err) {
        startPolling();
      }
    };

    const startPolling = () => {
      if (pollInterval) clearInterval(pollInterval);
      pollInterval = setInterval(fetchStatus, 1000);
    };

    const fetchStatus = async () => {
      try {
        const statusUrl = `${getBaseUrl()}/api/wifi-sync/status`;
        const res = await fetch(statusUrl);
        if (res.ok) {
          const data = await res.json();
          if (data && data.state) {
            setSyncState(prev => ({ ...prev, ...data.state }));
            if (data.state.activeTopic) setSessionNote(data.state.activeTopic);
            setIsConnected(true);
          }
        }
      } catch (err) {
        setIsConnected(false);
      }
    };

    fetchStatus();
    connectSse();

    return () => {
      if (eventSource) eventSource.close();
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [serverHost]);

  // Dispatch Action over Wi-Fi to Windows Desktop app
  const dispatchWifiAction = async (action, payload = {}) => {
    const data = { action, ...payload, timestamp: Date.now() };

    // Optimistic UI update
    if (action === 'start') {
      setSyncState(prev => ({ ...prev, isRunning: true }));
    } else if (action === 'pause') {
      setSyncState(prev => ({ ...prev, isRunning: false }));
    } else if (action === 'switchMode') {
      setSyncState(prev => ({ ...prev, timerMode: payload.mode || 'pomodoro' }));
    } else if (action === 'setGoal') {
      if (payload.goal) {
        setSessionNote(payload.goal);
        setSyncState(prev => ({ ...prev, activeTopic: payload.goal }));
      }
    }

    try {
      const actionUrl = `${getBaseUrl()}/api/wifi-sync/action`;
      await fetch(actionUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (e) {
      console.warn('Wi-Fi Action dispatch failed:', e);
    }
  };

  const formatPomoTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const formatStopwatchTime = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const activeMode = syncState.runningMode || syncState.timerMode || 'pomodoro';
  const displayTime = syncState.formattedDisplay || (
    activeMode === 'stopwatch'
      ? formatStopwatchTime(syncState.stopwatchSeconds || 0)
      : formatPomoTime(syncState.secondsLeft || 1500)
  );

  return (
    <div className="min-h-screen bg-[#070b12] text-slate-100 flex flex-col justify-between p-4 sm:p-6 lg:p-8 selection:bg-blue-600 selection:text-white select-none max-w-7xl mx-auto w-full">
      
      {/* Top Mobile Header Bar */}
      <div className="w-full flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center font-black text-xs text-white shadow-md">
            G4
          </div>
          <div>
            <h1 className="text-xs sm:text-sm font-extrabold text-white tracking-tight flex items-center gap-1.5">
              <span>GATE 2027 Tablet Wi-Fi Sync</span>
              <span className="text-[9px] uppercase px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-bold border border-blue-500/30">
                Tablet Optimized
              </span>
            </h1>
            <div className="flex items-center gap-1.5 text-[10px] sm:text-xs">
              {isConnected ? (
                <button 
                  onClick={() => { setCustomHostInput(serverHost); setShowHostModal(true); }}
                  className="text-emerald-400 font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                  title="Click to edit Laptop IP"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                  <span>Wi-Fi Connected ({serverHost})</span>
                </button>
              ) : (
                <button 
                  onClick={() => { setCustomHostInput(serverHost); setShowHostModal(true); }}
                  className="text-amber-400 font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                  title="Click to enter Laptop IP"
                >
                  <WifiOff className="w-3.5 h-3.5 animate-pulse" />
                  <span>Connecting... (Tap to set IP)</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={() => setZenMode(!zenMode)}
          className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          title="Fullscreen Lock"
        >
          {zenMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Responsive Main Content Grid: 1-Column on Phone, 2-Column on Tablet */}
      <div className="flex-1 my-4 grid grid-cols-1 md:grid-cols-12 gap-6 items-center w-full">
        
        {/* Left Column: Focus Clock Dial & Touch Controls (col-span-12 md:col-span-5) */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-6 sm:p-8 rounded-3xl bg-slate-900/60 border border-slate-800/80 shadow-2xl relative overflow-hidden backdrop-blur-xl w-full">
          
          {/* Glow backdrop */}
          <div className={`absolute w-72 h-72 blur-3xl rounded-full pointer-events-none transition-all ${
            isRunning 
              ? (activeMode === 'stopwatch' ? 'bg-purple-600/20' : 'bg-emerald-600/20') 
              : 'bg-blue-600/10'
          }`} />

          {/* Mode Selector Chips */}
          <div className="flex items-center p-1 rounded-2xl bg-slate-950 border border-slate-800/80 mb-6 z-10 shadow-lg">
            <button
              onClick={() => dispatchWifiAction('switchMode', { mode: 'pomodoro' })}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                syncState.timerMode === 'pomodoro'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Pomodoro Focus</span>
            </button>
            <button
              onClick={() => dispatchWifiAction('switchMode', { mode: 'stopwatch' })}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                syncState.timerMode === 'stopwatch'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>Deep Work</span>
            </button>
          </div>

          {/* Main Clock Display */}
          <div className="text-center z-10 my-2">
            <div className="font-mono text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter text-white drop-shadow-2xl">
              {displayTime}
            </div>
            
            <div className="mt-4 flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider">
              {isRunning ? (
                <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>Active {activeMode === 'stopwatch' ? 'Deep Work' : 'Pomodoro'}</span>
                </span>
              ) : (
                <span className="text-slate-400 bg-slate-950 px-3.5 py-1.5 rounded-full border border-slate-800">
                  Paused on Laptop & Mobile
                </span>
              )}
            </div>
          </div>

          {/* Primary Touch Control Buttons */}
          <div className="mt-8 flex items-center gap-4 z-10">
            <button
              onClick={() => dispatchWifiAction('reset')}
              title="Reset Master Timer"
              className="p-4.5 rounded-full bg-slate-950 border border-slate-800 text-slate-400 hover:text-white active:scale-90 transition-all shadow-lg"
            >
              <RotateCcw className="w-6 h-6" />
            </button>

            <button
              onClick={() => {
                if (isRunning) {
                  setShowPauseModal(true);
                } else {
                  dispatchWifiAction('start');
                }
              }}
              className={`px-10 py-4.5 rounded-full text-white font-black text-lg flex items-center gap-2.5 shadow-2xl active:scale-95 transition-all ${
                isRunning
                  ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/30'
                  : (activeMode === 'stopwatch' ? 'bg-purple-600 hover:bg-purple-500 shadow-purple-600/30' : 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/30')
              }`}
            >
              {isRunning ? <Pause className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-white ml-0.5" />}
              <span>{isRunning ? "Pause" : "Start Focus"}</span>
            </button>
          </div>

        </div>

        {/* Right Dashboard Column (col-span-12 md:col-span-7) for Tablet */}
        <div className="md:col-span-7 space-y-4 w-full">
          
          {/* Today's Goal Ring & Breakdown Card */}
          <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl shadow-xl flex items-center gap-5">
            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg className="w-20 h-20 -rotate-90">
                <circle cx="40" cy="40" r="32" stroke="#1e293b" strokeWidth="6" fill="none" />
                <circle 
                  cx="40" cy="40" r="32" 
                  stroke={((syncState.todaySeconds || 0) / ((syncState.targetHours || 6) * 3600)) >= 1 ? "#10b981" : "#3b82f6"} 
                  strokeWidth="6" 
                  strokeDasharray="201.06" 
                  strokeDashoffset={201.06 - (201.06 * Math.min(100, Math.round(((syncState.todaySeconds || 0) / ((syncState.targetHours || 6) * 3600)) * 100))) / 100} 
                  strokeLinecap="round" 
                  fill="none" 
                />
              </svg>
              <Target className="w-7 h-7 text-blue-400 absolute" />
            </div>

            <div className="flex-1">
              <div className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-0.5 flex items-center gap-1.5 flex-wrap">
                <span>Today's Study Goal</span>
                <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  {Math.min(100, Math.round(((syncState.todaySeconds || 0) / ((syncState.targetHours || 6) * 3600)) * 100))}% Completed
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white">
                <span className="text-blue-400 font-mono">{((syncState.todaySeconds || 0) / 3600).toFixed(1)}h</span>
                <span className="text-slate-500 text-base font-normal"> / {syncState.targetHours || 6}h target</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {((syncState.targetHours || 6) - (syncState.todaySeconds || 0) / 3600) <= 0
                  ? "🎉 Daily target achieved! Keep going for extra streak booster."
                  : `Need ${Math.max(0, (syncState.targetHours || 6) - (syncState.todaySeconds || 0) / 3600).toFixed(1)}h more before midnight to hit today's target.`}
              </p>
            </div>
          </div>

          {/* Active Session Goal & Topic Editor Card */}
          <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-xl shadow-xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 truncate">
              <div className="p-3 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="truncate">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Active Study Session Topic</div>
                <div className="font-extrabold text-slate-100 text-sm sm:text-base truncate">
                  {syncState.activeTopic || sessionNote || 'GATE CSE Focus'}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setGoalInputText(syncState.activeTopic || sessionNote || '');
                setShowGoalModal(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-xs shrink-0 border border-slate-700 transition-all active:scale-95"
            >
              Change Goal ✏️
            </button>
          </div>

          {/* Background Persistence & Anti-Freeze Lock Badge for Tablet Companion */}
          <div className="p-4 rounded-3xl bg-slate-900/40 border border-slate-800/60 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Companion Background Lock: <strong>Active WebWorker & WakeLock Enabled</strong></span>
            </div>
            <span className="text-[10px] font-mono text-slate-500 shrink-0">Anti-Freeze v2.0</span>
          </div>

        </div>

      </div>

      {/* Bottom Footer Info */}
      <div className="w-full pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-1.5 font-bold text-amber-400">
          <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
          <span>{syncState.streakDays || 0}d Streak</span>
        </div>
        <div className="text-[11px] font-mono text-slate-500">
          Wi-Fi Sync Engine v2.0
        </div>
      </div>

      {/* Mobile Excuse & Pause Verifier Modal */}
      <PauseReasonModal
        isOpen={showPauseModal}
        onClose={() => setShowPauseModal(false)}
        onConfirmPause={(interruptionData) => {
          dispatchWifiAction('pause', { interruption: interruptionData });
          setShowPauseModal(false);
        }}
        onResumeFocus={() => {
          dispatchWifiAction('start');
          setShowPauseModal(false);
        }}
      />

      {/* Mobile Host IP Config Modal */}
      {showHostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0f172a] border border-blue-500/30 rounded-2xl w-full max-w-sm p-5 shadow-2xl text-slate-100">
            <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <Wifi className="w-5 h-5 text-blue-400" />
              <span>Laptop Host IP Settings</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Enter your Laptop's Wi-Fi IP address (e.g. <code className="text-cyan-300 font-mono">192.168.1.15:49222</code>).
            </p>
            <input 
              type="text"
              value={customHostInput}
              onChange={(e) => setCustomHostInput(e.target.value)}
              placeholder="192.168.1.15:49222"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-cyan-300 font-mono mb-4 focus:outline-none focus:border-blue-500"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowHostModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSaveCustomHost(customHostInput)}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md"
              >
                Save & Connect
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Session Goal Editor Modal */}
      {showGoalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0f172a] border border-indigo-500/30 rounded-2xl w-full max-w-sm p-5 shadow-2xl text-slate-100">
            <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              <span>Update Session Goal</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Type topic or lecture title to sync with your Laptop.
            </p>
            <input 
              type="text"
              value={goalInputText}
              onChange={(e) => setGoalInputText(e.target.value)}
              placeholder="e.g. GATE 2026 DBMS PYQs"
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-indigo-200 font-semibold mb-4 focus:outline-none focus:border-indigo-500"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowGoalModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (goalInputText.trim()) {
                    dispatchWifiAction('setGoal', { goal: goalInputText.trim() });
                    setShowGoalModal(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md"
              >
                Sync Goal
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
