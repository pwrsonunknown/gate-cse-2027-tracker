import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  Flame, 
  Target, 
  ExternalLink, 
  Maximize2, 
  X, 
  Clock,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { PRESET_REASONS, evaluateInterruption } from '../utils/interruptionClassifier';

export default function DesktopWidget({ 
  todaySeconds, 
  settings, 
  streakDays 
}) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isRunning, setIsRunning] = useState(false);
  const [isPomoRunning, setIsPomoRunning] = useState(false);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);
  const [timerMode, setTimerMode] = useState('pomodoro');
  const [runningMode, setRunningMode] = useState('pomodoro');
  const [activeSubjectName, setActiveSubjectName] = useState('');
  const [activeSessionTopic, setActiveSessionTopic] = useState("GATE CSE Focus");
  const [liveSecondsLeft, setLiveSecondsLeft] = useState(25 * 60);
  const [stopwatchSeconds, setStopwatchSeconds] = useState(0);
  const [formattedDisplay, setFormattedDisplay] = useState('25:00');

  const [liveTodaySeconds, setLiveTodaySeconds] = useState(todaySeconds || 0);
  const [liveTargetHours, setLiveTargetHours] = useState(settings?.dailyGoalHours || 6);
  const [liveStreakDays, setLiveStreakDays] = useState(streakDays || 0);

  useEffect(() => {
    if (todaySeconds !== undefined) setLiveTodaySeconds(todaySeconds);
  }, [todaySeconds]);

  useEffect(() => {
    if (settings && settings.dailyGoalHours) setLiveTargetHours(settings.dailyGoalHours);
  }, [settings?.dailyGoalHours]);

  useEffect(() => {
    if (streakDays !== undefined) setLiveStreakDays(streakDays);
  }, [streakDays]);

  // Widget Pause Reason Modal State
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [selectedReasons, setSelectedReasons] = useState([]);
  const [customReasonText, setCustomReasonText] = useState('');
  const [hasWarnedExcuse, setHasWarnedExcuse] = useState(false);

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

  const [sentinelAlert, setSentinelAlert] = useState(null);

  // Autonomous Local Ticker so the widget NEVER freezes when main window is in background
  useEffect(() => {
    let interval = null;
    if (isRunning) {
      interval = setInterval(() => {
        if (runningMode === 'stopwatch' || timerMode === 'stopwatch') {
          setStopwatchSeconds(prev => prev + 1);
        } else {
          setLiveSecondsLeft(prev => Math.max(0, prev - 1));
        }
        setLiveTodaySeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, runningMode, timerMode]);

  // Listen for sync from main window and sentinel alerts
  useEffect(() => {
    // 1. Electron IPC listener
    if (window.electronAPI) {
      window.electronAPI.onWidgetStateUpdate((state) => {
        if (state.isRunning !== undefined) setIsRunning(state.isRunning);
        if (state.isPomoRunning !== undefined) setIsPomoRunning(state.isPomoRunning);
        if (state.isStopwatchRunning !== undefined) setIsStopwatchRunning(state.isStopwatchRunning);
        if (state.timerMode) setTimerMode(state.timerMode);
        if (state.runningMode) setRunningMode(state.runningMode);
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

    // 2. LocalStorage sync listener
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
            if (val.activeSubjectName !== undefined) setActiveSubjectName(val.activeSubjectName);
            if (val.activeTopic) setActiveSessionTopic(val.activeTopic);
            if (val.secondsLeft !== undefined) setLiveSecondsLeft(val.secondsLeft);
            if (val.stopwatchSeconds !== undefined) setStopwatchSeconds(val.stopwatchSeconds);
            if (val.formattedDisplay) setFormattedDisplay(val.formattedDisplay);
            if (val.todaySeconds !== undefined) setLiveTodaySeconds(val.todaySeconds);
            if (val.targetHours !== undefined) setLiveTargetHours(val.targetHours);
            if (val.streakDays !== undefined) setLiveStreakDays(val.streakDays);
          }
        } catch (err) {}
      } else if (e.key === 'gate2027_sentinel_alert') {
        try {
          const val = JSON.parse(e.newValue);
          if (val) {
            setIsRunning(false);
            setIsPomoRunning(false);
            setIsStopwatchRunning(false);
            setSentinelAlert(val);
          }
        } catch (err) {}
      }
    };
    window.addEventListener('storage', handleStorageEvent);
    return () => window.removeEventListener('storage', handleStorageEvent);
  }, []);

  const dispatchActionToMain = (action, payload = {}) => {
    const data = { action, ...payload, timestamp: Date.now() };

    // 1. Electron IPC dispatch
    if (window.electronAPI) {
      if (window.electronAPI.triggerTimerAction) {
        window.electronAPI.triggerTimerAction(data);
      } else {
        window.electronAPI.triggerTimerToggle();
      }
    }

    // 2. LocalStorage dispatch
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
      // Prompt for reasons
      setShowPauseModal(true);
      setHasWarnedExcuse(false);
    } else {
      handleStartTimer();
    }
  };

  const toggleReasonSelection = (id) => {
    setHasWarnedExcuse(false);
    setSelectedReasons(prev => 
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
    );
  };

  const evaluation = evaluateInterruption(selectedReasons, customReasonText);

  const handleEvaluateAndPause = () => {
    if (selectedReasons.length === 0 && customReasonText.trim().length === 0) {
      setHasWarnedExcuse(true);
      return;
    }

    if (evaluation.isExcuse && !hasWarnedExcuse) {
      // First strike: show excuse warning!
      setHasWarnedExcuse(true);
    } else {
      // Genuine or confirmed excuse: pause directly!
      executePause(selectedReasons, customReasonText, evaluation.verdict);
    }
  };

  const handleOpenMain = () => {
    if (window.electronAPI) {
      window.electronAPI.openMainWindow();
    }
  };

  const handleHideWidget = () => {
    if (window.electronAPI) {
      window.electronAPI.hideWidget();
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

  const targetHours = liveTargetHours || 6;
  const currentHours = (liveTodaySeconds / 3600).toFixed(1);
  const progressPercent = Math.min(100, Math.round((liveTodaySeconds / (targetHours * 3600)) * 100));

  // Preset chips for quick widget selection
  const quickPresets = [
    { id: 'bathroom', label: '🚾 Restroom', type: 'genuine' },
    { id: 'water', label: '💧 Water', type: 'genuine' },
    { id: 'doorbell', label: '🚪 Doorbell', type: 'genuine' },
    { id: 'health', label: '🩺 Strain/Headache', type: 'genuine' },
    { id: 'phone', label: '📱 Phone/Reels', type: 'excuse' },
    { id: 'boredom', label: '🥱 Bored/Tired', type: 'excuse' },
    { id: 'motivation', label: '🧠 No Mood', type: 'excuse' }
  ];

  return (
    <div className="w-[320px] h-[210px] bg-[#090d16]/95 backdrop-blur-xl border border-blue-500/40 rounded-2xl p-3.5 shadow-2xl text-slate-100 flex flex-col justify-between select-none relative overflow-hidden">
      
      {/* Draggable Title Bar */}
      <div 
        className="flex items-center justify-between pb-2 border-b border-slate-800/80 cursor-move"
        style={{ WebkitAppRegion: 'drag' }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="w-4 h-4 rounded bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-[9px] font-black text-white shrink-0">
            G4
          </div>
          <span className="text-[11px] font-extrabold text-white tracking-tight shrink-0">GATE 2027 WIDGET</span>
          {activeSubjectName && (
            <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 truncate max-w-[95px]">
              {activeSubjectName}
            </span>
          )}
          <span className={`w-1.5 h-1.5 rounded-full ml-0.5 shrink-0 ${
            isRunning 
              ? (runningMode === 'stopwatch' ? 'bg-purple-400 animate-ping' : 'bg-emerald-400 animate-ping') 
              : 'bg-slate-600'
          }`} />
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1" style={{ WebkitAppRegion: 'no-drag' }}>
          <button
            onClick={handleOpenMain}
            title="Open Full Tracker Window"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleHideWidget}
            title="Hide Widget"
            className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Widget Body OR Sentinel Alert OR Pause Accountability Overlay */}
      {sentinelAlert ? (
        <div className="my-1 flex-1 flex flex-col justify-between bg-rose-950/95 border border-rose-500/80 rounded-xl p-2.5 animate-pulse text-white shadow-2xl" style={{ WebkitAppRegion: 'no-drag' }}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-rose-300 flex items-center gap-1.5 uppercase tracking-wide">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
              <span>{sentinelAlert.type === 'phone_detected' || sentinelAlert.type === 'distracted_phone' ? 'Smartphone Detected!' : 'Sentinel Alert!'}</span>
            </span>
            <button
              onClick={() => setSentinelAlert(null)}
              className="text-rose-300 hover:text-white text-xs px-1"
            >
              ✕
            </button>
          </div>
          <div className="text-[9px] text-rose-200/90 leading-tight my-1 italic line-clamp-2">
            {sentinelAlert.quote?.text ? `"${sentinelAlert.quote.text}"` : 'Timer paused immediately across desktop & widget.'}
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
              Open App & Focus
            </button>
          </div>
        </div>
      ) : showPauseModal ? (
        <div className="my-1 flex-1 flex flex-col justify-between bg-slate-950/95 rounded-xl p-2 border border-slate-800 animate-fade-in" style={{ WebkitAppRegion: 'no-drag' }}>
          
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-amber-300 flex items-center gap-1">
              <Pause className="w-2.5 h-2.5 fill-amber-300" />
              <span>Reason for Pausing?</span>
            </span>
            <button
              onClick={() => setShowPauseModal(false)}
              className="text-slate-400 hover:text-white text-[10px]"
            >
              ✕
            </button>
          </div>

          {/* Warning Banner if Excuse Detected */}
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
              {quickPresets.map(qp => {
                const isSelected = selectedReasons.includes(qp.id);
                return (
                  <button
                    key={qp.id}
                    onClick={() => toggleReasonSelection(qp.id)}
                    className={`px-1.5 py-0.5 rounded-md text-[9px] font-semibold border transition-all ${
                      isSelected
                        ? (qp.type === 'genuine' ? 'bg-emerald-600 text-white border-emerald-400' : 'bg-rose-600 text-white border-rose-400')
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {qp.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Action Buttons in Modal */}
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
                {evaluation.isGenuine ? "✓ Pause Now" : "Confirm Reason"}
              </button>
            )}
          </div>

        </div>
      ) : (
        /* Normal Center Display: Countdown & Goal Meter */
        <div className="grid grid-cols-2 gap-2 my-1" style={{ WebkitAppRegion: 'no-drag' }}>
          
          {/* Countdown */}
          <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col justify-center">
            <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1">
              <Clock className="w-3 h-3 text-blue-400" />
              <span>Target 2027</span>
            </div>
            <div className="text-[12px] font-black font-mono text-white mt-0.5 tracking-tight flex items-baseline">
              <span>{timeLeft.days}<span className="text-slate-500 text-[9px] mr-1">d</span></span>
              <span>{String(timeLeft.hours).padStart(2, '0')}<span className="text-slate-500 text-[9px] mr-1">h</span></span>
              <span>{String(timeLeft.minutes).padStart(2, '0')}<span className="text-slate-500 text-[9px] mr-1">m</span></span>
              <span className="text-cyan-400">{String(timeLeft.seconds).padStart(2, '0')}<span className="text-cyan-600 text-[9px]">s</span></span>
            </div>
            <div className="text-[9px] mt-0.5 truncate font-mono">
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
                <span className="text-slate-400 font-sans">
                  {runningMode === 'stopwatch' || timerMode === 'stopwatch'
                    ? `Deep: ${formatStopwatchTime(stopwatchSeconds)} (Paused)` 
                    : `Focus: ${formatPomoTime(liveSecondsLeft)} (Paused)`}
                </span>
              )}
            </div>
          </div>

          {/* Today's Goal Ring */}
          <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center gap-2">
            <div className="relative w-9 h-9 shrink-0 flex items-center justify-center">
              <svg className="w-9 h-9 -rotate-90">
                <circle cx="18" cy="18" r="14" stroke="#1e293b" strokeWidth="3" fill="none" />
                <circle 
                  cx="18" cy="18" r="14" 
                  stroke={progressPercent >= 100 ? "#10b981" : "#3b82f6"} 
                  strokeWidth="3" 
                  strokeDasharray="87.96" 
                  strokeDashoffset={87.96 - (87.96 * progressPercent) / 100} 
                  strokeLinecap="round" 
                  fill="none" 
                />
              </svg>
              <Target className="w-3.5 h-3.5 text-blue-400 absolute" />
            </div>
            <div className="text-xs min-w-0">
              <div className="text-[9px] text-slate-400 uppercase font-semibold">Today's Goal</div>
              <div className="font-bold text-white text-[12px]">
                <span className="text-blue-400">{currentHours}h</span>
                <span className="text-slate-500 text-[10px]"> / {targetHours}h</span>
              </div>
              <div className="text-[9px] text-emerald-400 font-mono truncate">{activeSessionTopic || `${progressPercent}% done`}</div>
            </div>
          </div>

        </div>
      )}

      {/* Bottom Controls */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-800/80" style={{ WebkitAppRegion: 'no-drag' }}>
        {/* Streak */}
        <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
          <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          <span>{liveStreakDays}d Streak</span>
        </div>

        {/* Quick Launch Actions */}
        <div className="flex items-center gap-1.5">
          <a
            href="https://room.examgoal.com/"
            target="_blank"
            rel="noopener noreferrer"
            title="Open ExamGoal PYQs"
            className="px-2 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 hover:bg-emerald-500/25 text-emerald-300 text-[10px] font-semibold transition-colors flex items-center gap-1"
          >
            <span>ExamGoal</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>

          <button
            onClick={handlePauseBtnClick}
            className={`px-3 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 text-white shadow-md transition-all ${
              isRunning 
                ? 'bg-amber-600 hover:bg-amber-500' 
                : (runningMode === 'stopwatch' || timerMode === 'stopwatch' ? 'bg-purple-600 hover:bg-purple-500' : 'bg-blue-600 hover:bg-blue-500')
            }`}
          >
            {isRunning ? <Pause className="w-2.5 h-2.5 fill-white" /> : <Play className="w-2.5 h-2.5 fill-white ml-0.5" />}
            <span>{isRunning ? "Pause" : (runningMode === 'stopwatch' || timerMode === 'stopwatch' ? "Deep Work" : "Focus")}</span>
          </button>
        </div>
      </div>

    </div>
  );
}
