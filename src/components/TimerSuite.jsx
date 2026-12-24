import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Coffee, 
  Maximize2, 
  Minimize2, 
  Volume2, 
  VolumeX, 
  CheckCircle2, 
  Tag, 
  Headphones, 
  PlusCircle, 
  Zap,
  BookOpen,
  CloudRain,
  Radio,
  Wind,
  Target,
  Sparkles,
  Video,
  Clock,
  ExternalLink,
  Wifi
} from 'lucide-react';
import { playChimeSound, playClickSound, startAmbientSound, stopAmbientSound } from '../utils/audio';
import { GATE_CSE_SYLLABUS } from '../data/syllabus';
import { matchGoalToSyllabus } from '../utils/syllabusMatcher.js';
import AIFocusSentinel from './AIFocusSentinel';
import PauseReasonModal from './PauseReasonModal';
import ConfirmModal from './ConfirmModal';

export default function TimerSuite({ 
  settings, 
  onSessionComplete, 
  onAddManualTime,
  activeSubjectId,
  activeTopicName,
  sessionGoal,
  onUpdateSessionGoal,
  onConflictDetected,
  timerMode = 'pomodoro',
  setTimerMode,
  isPomoRunning = false,
  isStopwatchRunning = false,
  isTimerRunning = false,
  onStartPomo,
  onPausePomo,
  onStartStopwatch,
  onPauseStopwatch,
  onPauseAllTimers,
  onResetTimer,
  secondsLeft,
  setSecondsLeft,
  pomoPhase = 'work',
  setPomoPhase,
  stopwatchSeconds = 0,
  setStopwatchSeconds,
  cutoffStrikes = 0,
  onRegisterCutoffStrike,
  onOpenWifiSync,
  onSyncSubjectTopic
}) {
  const [zenMode, setZenMode] = useState(false);
  const [showPauseReasonModal, setShowPauseReasonModal] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [timerConflictModal, setTimerConflictModal] = useState(null);

  const isCurrentModeRunning = timerMode === 'pomodoro' ? isPomoRunning : isStopwatchRunning;

  // Subject and Topic tagging
  const [selectedSubject, setSelectedSubject] = useState(activeSubjectId || "os");
  const [selectedTopic, setSelectedTopic] = useState(activeTopicName || "");
  const [sessionNote, setSessionNote] = useState(sessionGoal || "");
  const [matchedCredential, setMatchedCredential] = useState(() => matchGoalToSyllabus(sessionGoal || ""));

  // Keep sessionNote & inferred subject in sync with external sessionGoal
  useEffect(() => {
    if (sessionGoal !== undefined) {
      if (sessionGoal !== sessionNote) setSessionNote(sessionGoal);
      const match = matchGoalToSyllabus(sessionGoal);
      if (match && !match.conflicts) {
        setMatchedCredential(match);
        setSelectedSubject(match.subjectId);
        if (match.topicName) setSelectedTopic(match.topicName);
      }
    }
  }, [sessionGoal]);

  useEffect(() => {
    if (activeSubjectId && activeSubjectId !== selectedSubject) {
      setSelectedSubject(activeSubjectId);
    }
  }, [activeSubjectId]);

  useEffect(() => {
    if (activeTopicName !== undefined && activeTopicName !== selectedTopic) {
      setSelectedTopic(activeTopicName);
    }
  }, [activeTopicName]);

  const handleSessionNoteChange = (text) => {
    setSessionNote(text);
    const match = matchGoalToSyllabus(text);
    if (match) {
      if (match.conflicts && match.conflicts.length > 1) {
        setMatchedCredential(null);
        if (onUpdateSessionGoal) onUpdateSessionGoal(text);
        if (onConflictDetected) {
          onConflictDetected(match.conflicts, text);
        }
      } else {
        setMatchedCredential(match);
        setSelectedSubject(match.subjectId);
        if (match.topicName) {
          setSelectedTopic(match.topicName);
        }
        if (onUpdateSessionGoal) {
          onUpdateSessionGoal(text, match.subjectId, match.topicName || '');
        }
      }
    } else {
      setMatchedCredential(null);
      if (onUpdateSessionGoal) onUpdateSessionGoal(text);
    }
  };


  const [ambientType, setAmbientType] = useState('none'); // 'none' | 'rain' | 'white' | 'binaural'
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualMinutes, setManualMinutes] = useState(60);

  // Pomodoro cycles count
  const [completedPomos, setCompletedPomos] = useState(0);

  // Sound enable
  const [soundActive, setSoundActive] = useState(true);

  // Update timer duration when break phase changes (never wipe secondsLeft on mode switch!)
  useEffect(() => {
    if (!isPomoRunning) {
      if (pomoPhase === 'break') setSecondsLeft((settings.pomodoroBreakMins || 5) * 60);
      else if (pomoPhase === 'longBreak') setSecondsLeft((settings.pomodoroLongBreakMins || 15) * 60);
    }
  }, [pomoPhase, settings.pomodoroBreakMins, settings.pomodoroLongBreakMins]);

  // Handle ambient sound change
  useEffect(() => {
    if (ambientType === 'none') {
      stopAmbientSound();
    } else {
      startAmbientSound(ambientType, 0.2);
    }
    return () => {
      stopAmbientSound();
    };
  }, [ambientType]);

  const handleToggleTimer = () => {
    playClickSound();
    if (isCurrentModeRunning) {
      // Prompt for excuse / interruption reason before pausing
      setShowPauseReasonModal(true);
    } else {
      // User is starting this timer track - enforce ONLY ONE TIMER AT A TIME!
      if (timerMode === 'pomodoro') {
        if (isStopwatchRunning) {
          setTimerConflictModal({
            currentlyRunning: 'stopwatch',
            targetToStart: 'pomodoro',
            runningFormatted: formatStopwatch(stopwatchSeconds)
          });
        } else {
          if (onStartPomo) onStartPomo();
        }
      } else {
        // Deep Work Stopwatch
        if (isPomoRunning) {
          setTimerConflictModal({
            currentlyRunning: 'pomodoro',
            targetToStart: 'stopwatch',
            runningFormatted: formatTime(secondsLeft)
          });
        } else {
          if (onStartStopwatch) onStartStopwatch();
        }
      }
    }
  };

  const handleResetClick = () => {
    setShowResetConfirm(true);
  };

  const executeResetTimer = () => {
    playClickSound();
    if (onResetTimer) {
      onResetTimer();
    }
  };

  const handleManualAddSubmit = (e) => {
    e.preventDefault();
    if (manualMinutes <= 0) return;
    onAddManualTime({
      subjectId: selectedSubject,
      topicName: selectedTopic || "Self Study",
      durationSeconds: manualMinutes * 60,
      mode: "Offline / Manual Log",
      note: sessionNote || "Offline book study & practice"
    });
    setShowManualModal(false);
    setSessionNote("");
  };

  // Format MM:SS
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Format HH:MM:SS for stopwatch
  const formatStopwatch = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentSubjectObj = GATE_CSE_SYLLABUS.find(s => s.id === selectedSubject) || GATE_CSE_SYLLABUS[0];

  const currentTotal = timerMode === 'pomodoro' 
    ? (pomoPhase === 'work' ? settings.pomodoroWorkMins * 60 : (pomoPhase === 'break' ? settings.pomodoroBreakMins * 60 : settings.pomodoroLongBreakMins * 60))
    : 3600;
  const progressRatio = timerMode === 'pomodoro' 
    ? 1 - (secondsLeft / currentTotal)
    : (stopwatchSeconds % 3600) / 3600;

  return (
    <div className="glass-panel rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden transition-all">
      {/* Background ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b from-blue-500/15 via-indigo-500/10 to-transparent blur-3xl pointer-events-none" />

      {/* AI Study Sentinel Camera Integration */}
      <div className="mb-6 relative z-10">
        <AIFocusSentinel
          onAutoStartTimer={() => {
            if (timerMode === 'stopwatch') {
              if (onStartStopwatch) onStartStopwatch();
            } else {
              if (onStartPomo) onStartPomo();
            }
          }}
          onAutoPauseTimer={() => {
            if (onPauseAllTimers) onPauseAllTimers();
            else {
              if (onPausePomo) onPausePomo();
              if (onPauseStopwatch) onPauseStopwatch();
            }
          }}
          isTimerRunning={isTimerRunning}
          onResetTimer={executeResetTimer}
          cutoffStrikes={cutoffStrikes}
          onRegisterCutoffStrike={onRegisterCutoffStrike}
        />
      </div>

      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 relative z-10">
        
        {/* Mode Selector (Pomodoro vs Deep Work Stopwatch) */}
        <div className="flex items-center p-1.5 rounded-2xl glass-panel border-white/10">
          <button
            onClick={() => setTimerMode('pomodoro')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              timerMode === 'pomodoro' 
                ? 'glass-pill-active text-white shadow-md' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <span>Pomodoro Focus</span>
              {isPomoRunning && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />}
            </span>
          </button>
          <button
            onClick={() => setTimerMode('stopwatch')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              timerMode === 'stopwatch' 
                ? 'bg-purple-600 text-white shadow-md' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <span>Deep Work Stopwatch</span>
              {isStopwatchRunning && <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping inline-block" />}
            </span>
          </button>
        </div>

        {/* Ambient Sounds & Quick Actions */}
        <div className="flex items-center gap-2">
          {/* Ambient Sound Dropdown */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
            <Headphones className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={ambientType}
              onChange={(e) => setAmbientType(e.target.value)}
              className="bg-transparent text-xs text-slate-300 outline-none cursor-pointer"
            >
              <option value="none" className="bg-slate-900">Silence</option>
              <option value="rain" className="bg-slate-900">Rain Droplets</option>
              <option value="white" className="bg-slate-900">Soft White Noise</option>
              <option value="binaural" className="bg-slate-900">Binaural Alpha Waves (10Hz)</option>
            </select>
          </div>

          {/* Sound Mute Toggle */}
          <button
            onClick={() => setSoundActive(!soundActive)}
            title={soundActive ? "Mute Timer Chime" : "Unmute Timer Chime"}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            {soundActive ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          {/* Manual Time Add Button */}
          <button
            onClick={() => setShowManualModal(true)}
            title="Log Offline / Book Study Time"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5 text-blue-400" />
            <span>+ Log Offline</span>
          </button>

          {/* Wi-Fi Mobile Sync Button */}
          {onOpenWifiSync && (
            <button
              onClick={onOpenWifiSync}
              title="Sync Live Timing with Mobile Phone over Wi-Fi"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600/20 border border-blue-500/40 text-blue-300 hover:bg-blue-600/30 hover:text-white text-xs font-semibold transition-all cursor-pointer shadow-sm"
            >
              <Wifi className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
              <span>Wi-Fi Mobile Sync</span>
            </button>
          )}

          {/* Fullscreen Zen Mode */}
          <button
            onClick={() => setZenMode(true)}
            title="Enter Distraction-free Zen Mode"
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Pomodoro Sub-Phases if in Pomodoro Mode */}
      {timerMode === 'pomodoro' && (
        <div className="flex items-center justify-center gap-2 mb-4">
          <button
            onClick={() => { if (onPausePomo) onPausePomo(); setPomoPhase('work'); setSecondsLeft(settings.pomodoroWorkMins * 60); }}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
              pomoPhase === 'work' 
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Focus ({settings.pomodoroWorkMins}m)
          </button>
          <button
            onClick={() => { if (onPausePomo) onPausePomo(); setPomoPhase('break'); setSecondsLeft(settings.pomodoroBreakMins * 60); }}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
              pomoPhase === 'break' 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Short Break ({settings.pomodoroBreakMins}m)
          </button>
          <button
            onClick={() => { if (onPausePomo) onPausePomo(); setPomoPhase('longBreak'); setSecondsLeft(settings.pomodoroLongBreakMins * 60); }}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
              pomoPhase === 'longBreak' 
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Long Break ({settings.pomodoroLongBreakMins}m)
          </button>
        </div>
      )}

      {/* Main Clock Dial Display */}
      <div className="flex flex-col items-center justify-center py-4 my-2 relative">
        <div className="relative flex items-center justify-center w-64 h-64 md:w-72 md:h-72">
          {/* Circular SVG Ring */}
          <svg className="w-full h-full -rotate-90">
            <circle
              cx="50%"
              cy="50%"
              r="44%"
              stroke="#1e293b"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="50%"
              cy="50%"
              r="44%"
              stroke={timerMode === 'pomodoro' ? (pomoPhase === 'work' ? '#3b82f6' : '#10b981') : '#8b5cf6'}
              strokeWidth="8"
              strokeDasharray="276%"
              strokeDashoffset={`${276 * (1 - progressRatio)}%`}
              strokeLinecap="round"
              fill="none"
              className="transition-all duration-300"
            />
          </svg>

          {/* Time text centered */}
          <div className="absolute flex flex-col items-center justify-center text-center">
            <div className="font-mono text-5xl md:text-6xl font-black tracking-tighter text-white drop-shadow-md">
              {timerMode === 'pomodoro' ? formatTime(secondsLeft) : formatStopwatch(stopwatchSeconds)}
            </div>
            
            <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400 font-medium uppercase tracking-wider">
              {isCurrentModeRunning ? (
                <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                  Active Focus
                </span>
              ) : (
                <span>Paused</span>
              )}
              {timerMode === 'pomodoro' && (
                <span className="text-slate-500">&bull; Session #{completedPomos + 1}</span>
              )}
            </div>

            {/* Current subject indicator */}
            <div className="mt-3 px-3 py-1 rounded-full bg-slate-900/90 border border-slate-800 text-[11px] text-blue-300 font-medium max-w-[200px] truncate">
              {currentSubjectObj.name}
            </div>

            {/* Active session goal badge inside dial */}
            {sessionNote && (
              <div className="mt-1 px-2.5 py-0.5 rounded-full bg-indigo-950/90 border border-indigo-500/40 text-[10px] text-indigo-300 font-medium max-w-[220px] truncate flex items-center gap-1 shadow-sm">
                <Target className="w-2.5 h-2.5 text-indigo-400 shrink-0" />
                <span className="truncate">{sessionNote}</span>
              </div>
            )}
          </div>
        </div>

        {/* Dedicated Deepwork Stopwatch Goal Section */}
        {timerMode === 'stopwatch' && (
          <div className="w-full max-w-md mx-auto mt-2 mb-1 p-3.5 rounded-2xl bg-slate-900/80 border border-indigo-500/30 backdrop-blur-sm shadow-lg space-y-2 animate-fade-in">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-indigo-400" />
                <span>Deepwork Session Goal</span>
              </label>
              {matchedCredential ? (
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Verified GATE Topic</span>
                </span>
              ) : sessionNote ? (
                <span className="text-[10px] font-medium text-amber-400/80 bg-amber-500/10 px-2 py-0.5 rounded-full">
                  Custom Target
                </span>
              ) : (
                <span className="text-[10px] text-slate-500">Auto-matches GATE Topics</span>
              )}
            </div>

            <div className="relative">
              <input
                type="text"
                value={sessionNote}
                onChange={(e) => handleSessionNoteChange(e.target.value)}
                placeholder="Target: e.g. OS Paging PYQs, Deadlock banker algorithm, DFA minimization..."
                className="w-full px-3 py-2 pl-8 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500 transition-all"
              />
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {matchedCredential && (
              <div className="p-2 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-[11px] text-emerald-300 flex items-center justify-between gap-1.5 animate-fade-in">
                <div className="flex items-center gap-1.5 min-w-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="text-white font-bold truncate">{matchedCredential.subjectName}</span>
                  {matchedCredential.topicName ? (
                    <span className="text-cyan-300 truncate">&rsaquo; {matchedCredential.topicName}</span>
                  ) : (
                    <span className="text-slate-300 truncate font-medium">&rsaquo; Complete Subject Scope / One-Shot</span>
                  )}
                </div>
                <span className="text-[10px] text-emerald-400 font-mono shrink-0 bg-emerald-500/20 px-1.5 py-0.5 rounded">
                  Score: {matchedCredential.score}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Primary Action Controls */}
        <div className="flex items-center gap-4 mt-6">
          <button
            onClick={handleResetClick}
            title={`Reset ${timerMode === 'pomodoro' ? 'Pomodoro' : 'Deep Work'} Timer`}
            className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition-all transform active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={handleToggleTimer}
            className={`px-8 py-3.5 rounded-2xl text-white font-bold text-base flex items-center gap-2.5 transition-all shadow-lg transform active:scale-95 cursor-pointer ${
              isCurrentModeRunning 
                ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/20' 
                : (timerMode === 'stopwatch' 
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-purple-600/25'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-blue-600/25')
            }`}
          >
            {isCurrentModeRunning ? (
              <>
                <Pause className="w-5 h-5 fill-white" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-white ml-0.5" />
                <span>Start Session</span>
              </>
            )}
          </button>

          {timerMode === 'stopwatch' && stopwatchSeconds >= 60 && (
            <button
              onClick={() => {
                onSessionComplete({
                  subjectId: selectedSubject,
                  topicName: selectedTopic || "GATE Deep Work",
                  durationSeconds: stopwatchSeconds,
                  mode: "Stopwatch Deep Work",
                  note: sessionNote
                });
                if (setStopwatchSeconds) setStopwatchSeconds(0);
                if (onPauseStopwatch) onPauseStopwatch();
              }}
              title="Save Stopwatch Session Now"
              className="p-3.5 rounded-2xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-600/30 transition-all transform active:scale-95 cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Session Tagging & Subject Selector */}
      <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
            Tag GATE Subject
          </label>
          <select
            value={selectedSubject}
            onChange={(e) => {
              const nextSubj = e.target.value;
              setSelectedSubject(nextSubj);
              setSelectedTopic("");
              if (onSyncSubjectTopic) onSyncSubjectTopic(nextSubj, "");
            }}
            className="w-full px-3.5 py-2.5 rounded-2xl glass-panel border-white/10 text-xs text-slate-200 outline-none focus:border-blue-500 transition-colors cursor-pointer"
          >
            {GATE_CSE_SYLLABUS.map((subj) => (
              <option key={subj.id} value={subj.id} className="bg-[#0b101e] text-slate-200">
                {subj.name} ({subj.weightage})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-cyan-400" />
            Topic / Activity
          </label>
          <select
            value={selectedTopic}
            onChange={(e) => {
              const nextTopic = e.target.value;
              setSelectedTopic(nextTopic);
              if (onSyncSubjectTopic) onSyncSubjectTopic(selectedSubject, nextTopic);
            }}
            className="w-full px-3.5 py-2.5 rounded-2xl glass-panel border-white/10 text-xs text-slate-200 outline-none focus:border-cyan-500 transition-colors cursor-pointer"
          >
            <option value="" className="bg-[#0b101e] text-slate-200">General Subject Practice / Theory</option>
            {currentSubjectObj.topics.map((t) => (
              <option key={t.id} value={t.name} className="bg-[#0b101e] text-slate-200">
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            Session Note / Goal
          </label>
          <input
            type="text"
            placeholder="e.g. Solving 2018-2024 PYQs on ExamGoal"
            value={sessionNote}
            onChange={(e) => handleSessionNoteChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-2xl glass-panel border-white/10 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-amber-400 transition-colors"
          />
        </div>
      </div>

      {/* Verified GATE Syllabus Credential Banner */}
      {matchedCredential && (
        <div className="mt-3 p-3 rounded-2xl glass-panel border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-xs animate-fade-in">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded-md bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-emerald-400">✓ Verified GATE Syllabus Credential: </span>
              <span className="text-white font-bold">{matchedCredential.subjectName}</span>
              {matchedCredential.topicName ? (
                <span className="text-cyan-300 font-semibold"> &rsaquo; {matchedCredential.topicName}</span>
              ) : (
                <span className="text-slate-300 font-semibold"> &rsaquo; Complete Subject Scope / One-Shot</span>
              )}
              {matchedCredential.subtopic && (
                <span className="text-amber-300 font-semibold"> &rsaquo; Subtopic: {matchedCredential.subtopic}</span>
              )}
              {matchedCredential.matchedSnippet && 
               matchedCredential.matchedSnippet.toLowerCase() !== matchedCredential.subjectName.toLowerCase() && 
               matchedCredential.matchedSnippet.toLowerCase() !== (matchedCredential.topicName || '').toLowerCase() &&
               matchedCredential.matchedSnippet.toLowerCase() !== (matchedCredential.subtopic || '').toLowerCase() && (
                <span className="text-slate-400 text-[11px] ml-1">({matchedCredential.matchedSnippet})</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-500/30 font-medium">
              Auto-synced with Timer
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shrink-0">
              Verified
            </span>
          </div>
        </div>
      )}

      {/* Offline / Manual Log Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0f172a] border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-blue-400" />
              Log Offline Study Time
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Studied from standard textbooks, coaching notes, or offline lectures? Add the time directly to your streak.
            </p>

            <form onSubmit={handleManualAddSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Subject</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                >
                  {GATE_CSE_SYLLABUS.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Study Duration (Minutes)</label>
                <input
                  type="number"
                  min="5"
                  max="720"
                  step="5"
                  value={manualMinutes}
                  onChange={(e) => setManualMinutes(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Topic / Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Read Galvin Ch 3-4, solved 15 exercise problems"
                  value={sessionNote}
                  onChange={(e) => setSessionNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold"
                >
                  Save Study Hours
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fullscreen Zen Mode Overlay */}
      {zenMode && (
        <div className="fixed inset-0 z-50 bg-[#070b12] flex flex-col items-center justify-between p-8 animate-fade-in text-white">
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs uppercase font-bold tracking-widest text-slate-400">Zen Focus Space</span>
            </div>
            <button
              onClick={() => setZenMode(false)}
              className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <Minimize2 className="w-6 h-6" />
            </button>
          </div>

          <div className="flex flex-col items-center justify-center text-center">
            <div className="text-sm font-semibold text-blue-400 uppercase tracking-widest mb-2">
              {currentSubjectObj.name} {selectedTopic ? `&bull; ${selectedTopic}` : ''}
            </div>
            <div className="font-mono text-8xl md:text-9xl font-black tracking-tight drop-shadow-2xl">
              {timerMode === 'pomodoro' ? formatTime(secondsLeft) : formatStopwatch(stopwatchSeconds)}
            </div>

            <div className="mt-8 flex items-center gap-4">
              <button
                onClick={handleResetClick}
                title="Reset Master Study Timer"
                className="p-4 rounded-full bg-slate-900/80 text-slate-400 hover:text-white cursor-pointer transition-colors"
              >
                <RotateCcw className="w-6 h-6" />
              </button>
              <button
                onClick={handleToggleTimer}
                className={`px-10 py-4 rounded-full text-white font-bold text-lg flex items-center gap-2 shadow-xl cursor-pointer transition-all ${
                  isCurrentModeRunning 
                    ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/30' 
                    : 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/30'
                }`}
              >
                {isCurrentModeRunning ? <Pause className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-white" />}
                {isCurrentModeRunning ? "Pause" : "Resume"}
              </button>
            </div>
          </div>

          <div className="max-w-md text-center text-xs text-slate-500 italic">
            "Eliminate all distractions. Conceptual mastery is forged in continuous uninterrupted silence."
          </div>
        </div>
      )}

      {/* Interruption & Excuse Reason Modal */}
      <PauseReasonModal
        isOpen={showPauseReasonModal}
        onClose={() => setShowPauseReasonModal(false)}
        onConfirmPause={(interruptionData) => {
          if (timerMode === 'pomodoro') {
            if (onPausePomo) onPausePomo();
          } else {
            if (onPauseStopwatch) onPauseStopwatch();
          }
        }}
        onResumeFocus={() => {
          if (timerMode === 'pomodoro') {
            if (onStartPomo) onStartPomo();
          } else {
            if (onStartStopwatch) onStartStopwatch();
          }
        }}
      />

      {/* Timer Conflict Modal (Only One Timer Allowed at a Time) */}
      <ConfirmModal
        isOpen={Boolean(timerConflictModal)}
        title="Active Timer Conflict"
        message={
          timerConflictModal
            ? timerConflictModal.currentlyRunning === 'stopwatch'
              ? `Your Deep Work Stopwatch is currently active at ${timerConflictModal.runningFormatted}. Only one timer can run at a time! Would you like to pause the Deep Work Stopwatch and start the Pomodoro Focus Timer?`
              : `Your Pomodoro Focus Timer is currently active at ${timerConflictModal.runningFormatted}. Only one timer can run at a time! Would you like to pause Pomodoro and start the Deep Work Stopwatch?`
            : ""
        }
        confirmLabel="Pause Active & Start"
        cancelLabel="Keep Current Running"
        icon="alert"
        onConfirm={() => {
          if (!timerConflictModal) return;
          if (timerConflictModal.currentlyRunning === 'stopwatch') {
            if (onPauseStopwatch) onPauseStopwatch();
            if (onStartPomo) onStartPomo();
          } else {
            if (onPausePomo) onPausePomo();
            if (onStartStopwatch) onStartStopwatch();
          }
          setTimerConflictModal(null);
        }}
        onCancel={() => setTimerConflictModal(null)}
      />

      {/* Confirmation Modal for Resetting Master Focus Timer */}
      <ConfirmModal
        isOpen={showResetConfirm}
        title="Reset Master Study Timer"
        message="Are you sure you want to reset your study session? Any unrecorded elapsed focus time in the current cycle will be lost."
        confirmLabel="Reset Timer"
        cancelLabel="Keep Focusing"
        isDanger={true}
        icon="reset"
        onConfirm={() => {
          setShowResetConfirm(false);
          executeResetTimer();
        }}
        onCancel={() => setShowResetConfirm(false)}
      />

    </div>
  );
}
