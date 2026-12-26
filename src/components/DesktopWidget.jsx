import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import {
  Play,
  Pause,
  Flame,
  Target,
  ExternalLink,
  Maximize2,
  X,
  Clock,
  AlertTriangle,
  ShieldAlert,
  SlidersHorizontal,
  RotateCcw,
  Eye,
  Check
} from 'lucide-react';
import { evaluateInterruption } from '../utils/interruptionClassifier';

const WIDGET_PREFS_KEY = 'gate2027_widget_prefs_v2';

const DEFAULT_WIDGET_PREFS = {
  bgOpacity: 28,
  textOpacity: 96,
  textColor: '#f8fafc',
  showTransparencyBar: true,
  showSubjectPill: true,
  showCountdown: true,
  showFocusTimer: true,
  showDailyGoal: true,
  showTopicNote: true,
  showStreak: true,
  showExamGoal: true,
  showControls: true
};

const TEXT_COLOR_SWATCHES = [
  { label: 'Frost White', value: '#f8fafc' },
  { label: 'Crimson', value: '#f87171' },
  { label: 'OMEN Cyan', value: '#22d3ee' },
  { label: 'Emerald', value: '#34d399' },
  { label: 'Amber', value: '#fbbf24' },
  { label: 'Violet', value: '#c084fc' },
  { label: 'Magenta', value: '#f472b6' },
  { label: 'Electric Blue', value: '#60a5fa' }
];

const FEATURE_TOGGLES = [
  { key: 'showCountdown', label: 'Target 2027' },
  { key: 'showFocusTimer', label: 'Focus Timer' },
  { key: 'showDailyGoal', label: "Today's Goal" },
  { key: 'showTopicNote', label: 'Active Topic' },
  { key: 'showSubjectPill', label: 'Subject Pill' },
  { key: 'showStreak', label: 'Streak Badge' },
  { key: 'showExamGoal', label: 'ExamGoal Link' },
  { key: 'showControls', label: 'Focus / Pause' },
  { key: 'showTransparencyBar', label: 'Opacity Bar' }
];

function loadWidgetPrefs() {
  try {
    const raw = localStorage.getItem(WIDGET_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_WIDGET_PREFS,
        ...parsed,
        bgOpacity: Math.max(0, Math.min(100, Number(parsed.bgOpacity ?? DEFAULT_WIDGET_PREFS.bgOpacity))),
        textOpacity: Math.max(15, Math.min(100, Number(parsed.textOpacity ?? DEFAULT_WIDGET_PREFS.textOpacity)))
      };
    }
  } catch { }
  return { ...DEFAULT_WIDGET_PREFS };
}

export default function DesktopWidget({
  todaySeconds,
  settings,
  streakDays
}) {
  const containerRef = useRef(null);
  const [prefs, setPrefs] = useState(loadWidgetPrefs);
  const [showSettings, setShowSettings] = useState(false);

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isRunning, setIsRunning] = useState(false);
  const [, setIsPomoRunning] = useState(false);
  const [, setIsStopwatchRunning] = useState(false);
  const [timerMode, setTimerMode] = useState('pomodoro');
  const [runningMode, setRunningMode] = useState('pomodoro');
  const [pomoPhase, setPomoPhase] = useState('work');
  const [activeSubjectName, setActiveSubjectName] = useState('');
  const [activeSessionTopic, setActiveSessionTopic] = useState('GATE CSE Focus');
  const [liveSecondsLeft, setLiveSecondsLeft] = useState(25 * 60);
  const [stopwatchSeconds, setStopwatchSeconds] = useState(0);
  const [, setFormattedDisplay] = useState('25:00');

  const [liveTodaySeconds, setLiveTodaySeconds] = useState(todaySeconds || 0);
  const [liveTargetHours, setLiveTargetHours] = useState(settings?.dailyGoalHours || 6);
  const [liveStreakDays, setLiveStreakDays] = useState(streakDays || 0);

  const [showPauseModal, setShowPauseModal] = useState(false);
  const [selectedReasons, setSelectedReasons] = useState([]);
  const [customReasonText, setCustomReasonText] = useState('');
  const [hasWarnedExcuse, setHasWarnedExcuse] = useState(false);
  const [sentinelAlert, setSentinelAlert] = useState(null);

  const updatePrefs = (patch) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(WIDGET_PREFS_KEY, JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  useEffect(() => {
    if (todaySeconds !== undefined) setLiveTodaySeconds(todaySeconds);
  }, [todaySeconds]);

  useEffect(() => {
    if (settings && settings.dailyGoalHours) setLiveTargetHours(settings.dailyGoalHours);
  }, [settings?.dailyGoalHours]);

  useEffect(() => {
    if (streakDays !== undefined) setLiveStreakDays(streakDays);
  }, [streakDays]);

  useEffect(() => {
    const updateCountdown = () => {
      const target = new Date(settings.targetGateDate).getTime();
      const now = new Date().getTime();
      const diff = Math.max(0, target - now);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [settings.targetGateDate]);

  useEffect(() => {
    let interval = null;
    if (isRunning) {
      interval = setInterval(() => {
        const isStopwatch = runningMode === 'stopwatch' || timerMode === 'stopwatch';
        if (isStopwatch) {
          setStopwatchSeconds((prev) => prev + 1);
          setLiveTodaySeconds((prev) => prev + 1);
        } else {
          setLiveSecondsLeft((prev) => Math.max(0, prev - 1));
          if (pomoPhase === 'work') {
            setLiveTodaySeconds((prev) => prev + 1);
          }
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, runningMode, timerMode, pomoPhase]);

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.onWidgetStateUpdate((state) => {
        if (state.isRunning !== undefined) setIsRunning(state.isRunning);
        if (state.isPomoRunning !== undefined) setIsPomoRunning(state.isPomoRunning);
        if (state.isStopwatchRunning !== undefined) setIsStopwatchRunning(state.isStopwatchRunning);
        if (state.timerMode) setTimerMode(state.timerMode);
        if (state.runningMode) setRunningMode(state.runningMode);
        if (state.pomoPhase) setPomoPhase(state.pomoPhase);
        if (state.activeSubjectName !== undefined) setActiveSubjectName(state.activeSubjectName);
        if (state.activeTopic) setActiveSessionTopic(state.activeTopic);
        if (state.secondsLeft !== undefined) setLiveSecondsLeft(state.secondsLeft);
        if (state.stopwatchSeconds !== undefined) setStopwatchSeconds(state.stopwatchSeconds);
        if (state.formattedDisplay) setFormattedDisplay(state.formattedDisplay);
        if (state.todaySeconds !== undefined) setLiveTodaySeconds(state.todaySeconds);
        if (state.targetHours !== undefined) setLiveTargetHours(state.targetHours);
        if (state.streakDays !== undefined) setLiveStreakDays(state.streakDays);
      });

      if (window.electronAPI.onForcePauseTimer) {
        window.electronAPI.onForcePauseTimer(() => {
          setIsRunning(false);
          setIsPomoRunning(false);
          setIsStopwatchRunning(false);
        });
      }

      if (window.electronAPI.onSentinelAlertBroadcast) {
        window.electronAPI.onSentinelAlertBroadcast((alert) => {
          setIsRunning(false);
          setIsPomoRunning(false);
          setIsStopwatchRunning(false);
          setSentinelAlert(alert);
        });
      }
    }

    const handleStorageEvent = (e) => {
      if (e.key === 'gate2027_timer_sync') {
        try {
          const val = JSON.parse(e.newValue);
          if (val) {
            if (val.isRunning !== undefined) setIsRunning(val.isRunning);
            if (val.isPomoRunning !== undefined) setIsPomoRunning(val.isPomoRunning);
            if (val.isStopwatchRunning !== undefined) setIsStopwatchRunning(val.isStopwatchRunning);
            if (val.timerMode) setTimerMode(val.timerMode);
            if (val.runningMode) setRunningMode(val.runningMode);
            if (val.pomoPhase) setPomoPhase(val.pomoPhase);
            if (val.activeSubjectName !== undefined) setActiveSubjectName(val.activeSubjectName);
            if (val.activeTopic) setActiveSessionTopic(val.activeTopic);
            if (val.secondsLeft !== undefined) setLiveSecondsLeft(val.secondsLeft);
            if (val.stopwatchSeconds !== undefined) setStopwatchSeconds(val.stopwatchSeconds);
            if (val.formattedDisplay) setFormattedDisplay(val.formattedDisplay);
            if (val.todaySeconds !== undefined) setLiveTodaySeconds(val.todaySeconds);
            if (val.targetHours !== undefined) setLiveTargetHours(val.targetHours);
            if (val.streakDays !== undefined) setLiveStreakDays(val.streakDays);
          }
        } catch { }
      } else if (e.key === 'gate2027_sentinel_alert') {
        try {
          const val = JSON.parse(e.newValue);
          if (val) {
            setIsRunning(false);
            setIsPomoRunning(false);
            setIsStopwatchRunning(false);
            setSentinelAlert(val);
          }
        } catch { }
      } else if (e.key === WIDGET_PREFS_KEY && e.newValue) {
        try {
          setPrefs({ ...DEFAULT_WIDGET_PREFS, ...JSON.parse(e.newValue) });
        } catch { }
      }
    };
    window.addEventListener('storage', handleStorageEvent);
    return () => window.removeEventListener('storage', handleStorageEvent);
  }, []);

  // Dynamically resize Electron widget window to hug visible sections / open settings cleanly
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el || !window.electronAPI?.resizeWidget) return;

    const pushBounds = () => {
      const h = Math.max(70, Math.ceil(el.offsetHeight));
      window.electronAPI.resizeWidget({ width: 320, height: h });
    };

    pushBounds();
    const ro = new ResizeObserver(pushBounds);
    ro.observe(el);
    return () => ro.disconnect();
  }, [prefs, showSettings, showPauseModal, sentinelAlert]);

  const dispatchActionToMain = (action, payload = {}) => {
    const data = { action, ...payload, timestamp: Date.now() };
    if (window.electronAPI) {
      if (window.electronAPI.triggerTimerAction) {
        window.electronAPI.triggerTimerAction(data);
      } else {
        window.electronAPI.triggerTimerToggle();
      }
    }
    localStorage.setItem('gate2027_widget_action', JSON.stringify(data));
  };

  const handleStartTimer = () => {
    setIsRunning(true);
    dispatchActionToMain('start', { mode: runningMode || timerMode });
  };

  const executePause = (reasons = [], custom = '', verdict = 'genuine') => {
    setIsRunning(false);
    dispatchActionToMain('pause', { reasons, custom, verdict });
    setShowPauseModal(false);
    setSelectedReasons([]);
    setCustomReasonText('');
    setHasWarnedExcuse(false);
  };

  const handlePauseBtnClick = () => {
    if (isRunning) {
      setShowPauseModal(true);
      setHasWarnedExcuse(false);
    } else {
      handleStartTimer();
    }
  };

  const toggleReasonSelection = (id) => {
    setHasWarnedExcuse(false);
    setSelectedReasons((prev) => (prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]));
  };

  const evaluation = evaluateInterruption(selectedReasons, customReasonText);

  const handleEvaluateAndPause = () => {
    if (selectedReasons.length === 0 && customReasonText.trim().length === 0) {
      setHasWarnedExcuse(true);
      return;
    }
    if (evaluation.isExcuse && !hasWarnedExcuse) {
      setHasWarnedExcuse(true);
    } else {
      executePause(selectedReasons, customReasonText, evaluation.verdict);
    }
  };

  const handleOpenMain = () => {
    window.electronAPI?.openMainWindow?.();
  };

  const handleHideWidget = () => {
    window.electronAPI?.hideWidget?.();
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

  const targetHours = liveTargetHours || 6;
  const currentHours = (liveTodaySeconds / 3600).toFixed(1);
  const progressPercent = Math.min(100, Math.round((liveTodaySeconds / (targetHours * 3600)) * 100));

  const quickPresets = [
    { id: 'bathroom', label: 'Restroom', type: 'genuine' },
    { id: 'water', label: 'Water', type: 'genuine' },
    { id: 'doorbell', label: 'Doorbell', type: 'genuine' },
    { id: 'health', label: 'Strain/Rest', type: 'genuine' },
    { id: 'phone', label: 'Phone/Reels', type: 'excuse' },
    { id: 'boredom', label: 'Bored/Tired', type: 'excuse' },
    { id: 'motivation', label: 'No Mood', type: 'excuse' }
  ];

  // OMEN-style independent Background vs Text opacity math
  const bgAlpha = showSettings ? 0.92 : prefs.bgOpacity / 100;
  const borderAlpha = showSettings ? 0.25 : (prefs.bgOpacity === 0 ? 0.06 : Math.min(0.32, 0.08 + bgAlpha * 0.28));
  const dividerAlpha = showSettings ? 0.16 : Math.min(0.24, bgAlpha * 0.35);
  const cardAlpha = Math.min(0.75, bgAlpha * 1.15);
  const cardBorderAlpha = prefs.bgOpacity === 0 ? 0 : Math.min(0.22, 0.04 + bgAlpha * 0.22);
  const textAlpha = showSettings ? 1 : prefs.textOpacity / 100;
  const isCustomColor = prefs.textColor && prefs.textColor.toLowerCase() !== '#f8fafc';
  const hudShadow = prefs.bgOpacity < 55 ? '0 1px 4px rgba(0, 0, 0, 0.95)' : 'none';

  const showLeftCard = prefs.showCountdown || prefs.showFocusTimer;
  const showRightCard = prefs.showDailyGoal;
  const showMiddleGrid = showLeftCard || showRightCard;
  const showBottomBar = prefs.showStreak || prefs.showExamGoal || prefs.showControls;

  return (
    <div
      ref={containerRef}
      style={{
        backgroundColor: `rgba(8, 12, 21, ${bgAlpha.toFixed(3)})`,
        borderColor: `rgba(148, 163, 184, ${borderAlpha.toFixed(3)})`,
        backdropFilter: bgAlpha > 0.04 ? `blur(${Math.round(bgAlpha * 18)}px)` : 'none',
        boxShadow: bgAlpha > 0.12 ? '0 10px 28px rgba(0, 0, 0, 0.38)' : 'none'
      }}
      className="w-[320px] border rounded-2xl px-3.5 py-2.5 text-slate-100 flex flex-col gap-2 select-none relative overflow-hidden transition-colors duration-150"
    >
      {/* Draggable Title Bar */}
      <div
        className="flex items-center justify-between pb-1.5 cursor-move"
        style={{
          WebkitAppRegion: 'drag',
          borderBottom: `1px solid rgba(148, 163, 184, ${dividerAlpha.toFixed(3)})`,
          opacity: textAlpha,
          textShadow: hudShadow
        }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="w-4 h-4 rounded bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-[9px] font-black text-white shrink-0 shadow-sm">
            G4
          </div>
          <span
            className="text-[11px] font-extrabold tracking-tight shrink-0"
            style={{ color: prefs.textColor }}
          >
            GATE 2027 WIDGET
          </span>
          {prefs.showSubjectPill && activeSubjectName && (
            <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 truncate max-w-[82px]">
              {activeSubjectName}
            </span>
          )}
          <span
            className={`w-1.5 h-1.5 rounded-full ml-0.5 shrink-0 ${
              isRunning
                ? runningMode === 'stopwatch'
                  ? 'bg-purple-400 animate-ping'
                  : 'bg-emerald-400 animate-ping'
                : 'bg-slate-500/70'
            }`}
          />
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-0.5 shrink-0" style={{ WebkitAppRegion: 'no-drag' }}>
          <button
            onClick={() => setShowSettings((prev) => !prev)}
            title="Customize Overlay & Opacity"
            className={`p-1 rounded transition-colors ${
              showSettings
                ? 'text-cyan-300 bg-cyan-500/20'
                : 'text-slate-300/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleOpenMain}
            title="Open Full Tracker Window"
            className="p-1 rounded text-slate-300/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleHideWidget}
            title="Hide Widget"
            className="p-1 rounded text-slate-300/80 hover:text-rose-400 hover:bg-white/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* OMEN-Style Overlay Customize & Opacity Panel OR Sentinel Alert OR Pause Overlay OR Normal HUD */}
      {showSettings ? (
        <div className="flex flex-col gap-2.5 text-slate-100" style={{ WebkitAppRegion: 'no-drag' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-extrabold tracking-tight text-white">Overlay Settings</span>
              <button
                onClick={() => updatePrefs({ ...DEFAULT_WIDGET_PREFS })}
                title="Reset to defaults"
                className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-cyan-300 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
            <button
              onClick={() => setShowSettings(false)}
              className="px-2 py-0.5 rounded-md bg-cyan-600/90 hover:bg-cyan-500 text-white text-[10px] font-bold flex items-center gap-1"
            >
              <Check className="w-3 h-3" />
              <span>Done</span>
            </button>
          </div>

          {/* Background Opacity */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] text-slate-300 font-semibold">
              <span>Background Opacity</span>
              <span className="font-mono text-cyan-300">{prefs.bgOpacity}%</span>
            </div>
            <div className="flex items-center gap-2 text-[9px] text-slate-500 font-mono">
              <span>0</span>
              <input
                type="range"
                min="0"
                max="100"
                value={prefs.bgOpacity}
                onChange={(e) => updatePrefs({ bgOpacity: Number(e.target.value) })}
                className="widget-range flex-1"
              />
              <span>100</span>
            </div>
          </div>

          {/* Text Opacity */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] text-slate-300 font-semibold">
              <span>Text Opacity</span>
              <span className="font-mono text-cyan-300">{prefs.textOpacity}%</span>
            </div>
            <div className="flex items-center gap-2 text-[9px] text-slate-500 font-mono">
              <span>15</span>
              <input
                type="range"
                min="15"
                max="100"
                value={prefs.textOpacity}
                onChange={(e) => updatePrefs({ textOpacity: Number(e.target.value) })}
                className="widget-range flex-1"
              />
              <span>100</span>
            </div>
          </div>

          {/* Text Color Swatches */}
          <div className="space-y-1">
            <div className="text-[10px] text-slate-300 font-semibold">Text Color</div>
            <div className="flex items-center justify-between gap-1.5 py-0.5">
              {TEXT_COLOR_SWATCHES.map((swatch) => {
                const active = prefs.textColor?.toLowerCase() === swatch.value.toLowerCase();
                return (
                  <button
                    key={swatch.value}
                    onClick={() => updatePrefs({ textColor: swatch.value })}
                    title={swatch.label}
                    style={{ backgroundColor: swatch.value }}
                    className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-110'
                        : 'opacity-80 hover:opacity-100 hover:scale-105'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Customize Visible Elements Toggle Grid */}
          <div className="space-y-1 pt-1 border-t border-slate-800/80">
            <div className="text-[10px] text-slate-300 font-semibold">Visible Elements</div>
            <div className="grid grid-cols-2 gap-1.5">
              {FEATURE_TOGGLES.map((item) => {
                const enabled = Boolean(prefs[item.key]);
                return (
                  <button
                    key={item.key}
                    onClick={() => updatePrefs({ [item.key]: !enabled })}
                    className={`flex items-center justify-between px-2 py-1 rounded-lg border text-[10px] font-medium transition-colors cursor-pointer ${
                      enabled
                        ? 'bg-cyan-500/15 border-cyan-500/40 text-slate-100'
                        : 'bg-slate-900/70 border-slate-800 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    <span
                      className={`w-6 h-3.5 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                        enabled ? 'bg-cyan-500 justify-end' : 'bg-slate-700 justify-start'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-white shadow" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : sentinelAlert ? (
        <div
          className="flex flex-col justify-between bg-rose-950/90 border border-rose-500/80 rounded-xl p-2.5 animate-pulse text-white shadow-2xl"
          style={{ WebkitAppRegion: 'no-drag' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-rose-300 flex items-center gap-1.5 uppercase tracking-wide">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
              <span>
                {sentinelAlert.type === 'phone_detected' || sentinelAlert.type === 'distracted_phone'
                  ? 'Smartphone Detected!'
                  : 'Sentinel Alert!'}
              </span>
            </span>
            <button onClick={() => setSentinelAlert(null)} className="text-rose-300 hover:text-white text-xs px-1">
              ✕
            </button>
          </div>
          <div className="text-[9px] text-rose-200/90 leading-tight my-1 italic line-clamp-2">
            {sentinelAlert.quote?.text
              ? `"${sentinelAlert.quote.text}"`
              : 'Timer paused immediately across desktop & widget.'}
          </div>
          <div className="flex items-center justify-between gap-1 pt-1 border-t border-rose-800/80">
            <span className="text-[8px] font-mono text-rose-300 font-bold">TIMER HALTED</span>
            <button
              onClick={() => {
                setSentinelAlert(null);
                handleOpenMain();
              }}
              className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-[9px] shadow"
            >
              Open App &amp; Focus
            </button>
          </div>
        </div>
      ) : showPauseModal ? (
        <div
          className="flex flex-col justify-between bg-slate-950/90 rounded-xl p-2 border border-slate-800 animate-fade-in"
          style={{ WebkitAppRegion: 'no-drag' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-amber-300 flex items-center gap-1">
              <Pause className="w-2.5 h-2.5 fill-amber-300" />
              <span>Reason for Pausing?</span>
            </span>
            <button onClick={() => setShowPauseModal(false)} className="text-slate-400 hover:text-white text-[10px]">
              ✕
            </button>
          </div>

          {hasWarnedExcuse && evaluation.isExcuse ? (
            <div className="p-1.5 rounded-lg bg-rose-950/90 border border-rose-500/50 text-[9px] text-rose-200 leading-tight space-y-1 my-1">
              <div className="font-bold flex items-center gap-1 text-rose-300">
                <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
                <span>Procrastination Warning!</span>
              </div>
              <p className="text-[8px] text-rose-300/90 line-clamp-2">{evaluation.advice}</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-1 my-1 max-h-[72px] overflow-y-auto scrollbar-thin">
              {quickPresets.map((qp) => {
                const isSelected = selectedReasons.includes(qp.id);
                return (
                  <button
                    key={qp.id}
                    onClick={() => toggleReasonSelection(qp.id)}
                    className={`px-1.5 py-0.5 rounded-md text-[9px] font-semibold border transition-all ${
                      isSelected
                        ? qp.type === 'genuine'
                          ? 'bg-emerald-600 text-white border-emerald-400'
                          : 'bg-rose-600 text-white border-rose-400'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {qp.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-800/80">
            <button
              onClick={() => setShowPauseModal(false)}
              className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[9px] font-bold flex items-center gap-1 shadow"
            >
              <Play className="w-2 h-2 fill-white" />
              <span>Keep Focusing</span>
            </button>

            {hasWarnedExcuse && evaluation.isExcuse ? (
              <button
                onClick={() => executePause(selectedReasons, customReasonText, 'excuse')}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-rose-900 text-rose-300 border border-rose-500/40 text-[9px] font-semibold"
              >
                Pause Anyway
              </button>
            ) : (
              <button
                onClick={handleEvaluateAndPause}
                className={`px-2 py-1 rounded text-[9px] font-bold text-white transition-all ${
                  evaluation.isGenuine ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-amber-600 hover:bg-amber-500'
                }`}
              >
                {evaluation.isGenuine ? '✓ Pause Now' : 'Confirm Reason'}
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Customizable Center Metrics Grid */}
          {showMiddleGrid && (
            <div
              className={`grid ${showLeftCard && showRightCard ? 'grid-cols-2' : 'grid-cols-1'} gap-2`}
              style={{
                WebkitAppRegion: 'no-drag',
                opacity: textAlpha,
                textShadow: hudShadow
              }}
            >
              {showLeftCard && (
                <div
                  style={{
                    backgroundColor: `rgba(15, 23, 42, ${cardAlpha.toFixed(3)})`,
                    borderColor: `rgba(255, 255, 255, ${cardBorderAlpha.toFixed(3)})`
                  }}
                  className="p-2 rounded-xl border flex flex-col justify-center"
                >
                  {prefs.showCountdown && (
                    <>
                      <div className="text-[9px] uppercase tracking-wider text-slate-300/80 font-semibold flex items-center gap-1">
                        <Clock className="w-3 h-3 text-cyan-400" />
                        <span>Target 2027</span>
                      </div>
                      <div
                        className="text-[12px] font-black font-mono mt-0.5 tracking-tight flex items-baseline"
                        style={{ color: prefs.textColor }}
                      >
                        <span>
                          {timeLeft.days}
                          <span className="opacity-55 text-[9px] mr-1">d</span>
                        </span>
                        <span>
                          {String(timeLeft.hours).padStart(2, '0')}
                          <span className="opacity-55 text-[9px] mr-1">h</span>
                        </span>
                        <span>
                          {String(timeLeft.minutes).padStart(2, '0')}
                          <span className="opacity-55 text-[9px] mr-1">m</span>
                        </span>
                        <span style={{ color: isCustomColor ? prefs.textColor : '#22d3ee' }}>
                          {String(timeLeft.seconds).padStart(2, '0')}
                          <span className="opacity-70 text-[9px]">s</span>
                        </span>
                      </div>
                    </>
                  )}
                  {prefs.showFocusTimer && (
                    <div className={`text-[9px] ${prefs.showCountdown ? 'mt-0.5' : ''} truncate font-mono`}>
                      {isRunning ? (
                        runningMode === 'stopwatch' ? (
                          <span className="text-purple-300 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse shrink-0" />
                            <span>Deep: {formatStopwatchTime(stopwatchSeconds)}</span>
                          </span>
                        ) : (
                          <span className="text-emerald-300 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                            <span>Focus: {formatPomoTime(liveSecondsLeft)}</span>
                          </span>
                        )
                      ) : (
                        <span className="text-slate-300/80 font-sans">
                          {runningMode === 'stopwatch' || timerMode === 'stopwatch'
                            ? `Deep: ${formatStopwatchTime(stopwatchSeconds)} (Paused)`
                            : `Focus: ${formatPomoTime(liveSecondsLeft)} (Paused)`}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {showRightCard && (
                <div
                  style={{
                    backgroundColor: `rgba(15, 23, 42, ${cardAlpha.toFixed(3)})`,
                    borderColor: `rgba(255, 255, 255, ${cardBorderAlpha.toFixed(3)})`
                  }}
                  className="p-2 rounded-xl border flex items-center gap-2"
                >
                  <div className="relative w-9 h-9 shrink-0 flex items-center justify-center">
                    <svg className="w-9 h-9 -rotate-90">
                      <circle cx="18" cy="18" r="14" stroke="rgba(148,163,184,0.22)" strokeWidth="3" fill="none" />
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        stroke={progressPercent >= 100 ? '#10b981' : isCustomColor ? prefs.textColor : '#38bdf8'}
                        strokeWidth="3"
                        strokeDasharray="87.96"
                        strokeDashoffset={87.96 - (87.96 * progressPercent) / 100}
                        strokeLinecap="round"
                        fill="none"
                      />
                    </svg>
                    <Target
                      className="w-3.5 h-3.5 absolute"
                      style={{ color: isCustomColor ? prefs.textColor : '#38bdf8' }}
                    />
                  </div>
                  <div className="text-xs min-w-0">
                    <div className="text-[9px] text-slate-300/80 uppercase font-semibold">Today&apos;s Goal</div>
                    <div className="font-bold text-[12px]" style={{ color: prefs.textColor }}>
                      <span style={{ color: isCustomColor ? prefs.textColor : '#60a5fa' }}>{currentHours}h</span>
                      <span className="opacity-55 text-[10px]"> / {targetHours}h</span>
                    </div>
                    {prefs.showTopicNote && (
                      <div className="text-[9px] text-emerald-400 font-mono truncate">
                        {activeSessionTopic || `${progressPercent}% done`}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Always-Handy Live Transparency Bar */}
          {prefs.showTransparencyBar && (
            <div
              className="flex items-center gap-2 px-2 py-1 rounded-lg"
              style={{
                WebkitAppRegion: 'no-drag',
                backgroundColor: `rgba(15, 23, 42, ${cardAlpha.toFixed(3)})`,
                border: `1px solid rgba(255, 255, 255, ${cardBorderAlpha.toFixed(3)})`,
                opacity: Math.max(0.7, textAlpha)
              }}
            >
              <Eye className="w-3 h-3 text-cyan-400 shrink-0" />
              <span className="text-[9px] font-semibold text-slate-300/90 uppercase tracking-wider shrink-0">
                Opacity
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={prefs.bgOpacity}
                onChange={(e) => updatePrefs({ bgOpacity: Number(e.target.value) })}
                title={`Background Opacity: ${prefs.bgOpacity}%`}
                className="widget-range flex-1"
              />
              <span className="text-[9px] font-mono text-cyan-300 font-bold w-7 text-right shrink-0">
                {prefs.bgOpacity}%
              </span>
            </div>
          )}

          {/* Bottom Action & Status Strip */}
          {showBottomBar && (
            <div
              className="flex items-center justify-between pt-1"
              style={{
                WebkitAppRegion: 'no-drag',
                borderTop: `1px solid rgba(148, 163, 184, ${dividerAlpha.toFixed(3)})`,
                opacity: textAlpha,
                textShadow: hudShadow
              }}
            >
              {prefs.showStreak ? (
                <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
                  <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span style={{ color: isCustomColor ? prefs.textColor : '#fbbf24' }}>{liveStreakDays}d Streak</span>
                </div>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-1.5">
                {prefs.showExamGoal && (
                  <a
                    href="https://room.examgoal.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open ExamGoal PYQs"
                    className="px-2 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/35 hover:bg-emerald-500/30 text-emerald-300 text-[10px] font-semibold transition-colors flex items-center gap-1"
                  >
                    <span>ExamGoal</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}

                {prefs.showControls && (
                  <button
                    onClick={handlePauseBtnClick}
                    className={`px-3 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 text-white shadow-md transition-all ${
                      isRunning
                        ? 'bg-amber-600/90 hover:bg-amber-500'
                        : runningMode === 'stopwatch' || timerMode === 'stopwatch'
                          ? 'bg-purple-600/90 hover:bg-purple-500'
                          : 'bg-blue-600/90 hover:bg-blue-500'
                    }`}
                  >
                    {isRunning ? (
                      <Pause className="w-2.5 h-2.5 fill-white" />
                    ) : (
                      <Play className="w-2.5 h-2.5 fill-white ml-0.5" />
                    )}
                    <span>
                      {isRunning
                        ? 'Pause'
                        : runningMode === 'stopwatch' || timerMode === 'stopwatch'
                          ? 'Deep Work'
                          : 'Focus'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
