import React from 'react';
import { Play, Pause, Link2, Timer } from 'lucide-react';
import { GATE_CSE_SYLLABUS } from '../data/syllabus';

/**
 * Compact, reusable live timer strip kept in sync with App.jsx's Master Study Timer.
 */
export default function SyncedTimerBar({
  masterTimer,
  compact = false,
  showModeSwitch = true,
  showAutoSyncToggle = true
}) {
  if (!masterTimer) return null;

  const {
    isTimerRunning,
    timerMode,
    pomoPhase,
    formattedDisplay,
    activeSubjectId,
    autoSyncPyqTimer,
    onStart,
    onPause,
    onSetMode,
    onToggleAutoSync,
    onOpenTimerTab
  } = masterTimer;

  const subjName = (GATE_CSE_SYLLABUS.find((s) => s.id === activeSubjectId)?.shortName
    || activeSubjectId
    || 'GATE').toUpperCase();

  return (
    <div className={`inline-flex flex-wrap items-center gap-1.5 rounded-2xl border px-2.5 py-1.5 backdrop-blur-md transition-all ${
      isTimerRunning
        ? timerMode === 'stopwatch'
          ? 'bg-purple-950/40 border-purple-400/45 shadow-[0_0_16px_rgba(168,85,247,0.2)]'
          : 'bg-emerald-950/35 border-emerald-400/40 shadow-[0_0_16px_rgba(16,185,129,0.18)]'
        : 'bg-slate-900/80 border-white/15'
    }`}>
      <button
        type="button"
        onClick={onOpenTimerTab}
        title="Open Focus Timer Tab"
        className="inline-flex items-center gap-1.5 text-left cursor-pointer group"
      >
        <span className={`w-2 h-2 rounded-full shrink-0 ${
          isTimerRunning
            ? timerMode === 'stopwatch' ? 'bg-purple-400 animate-ping' : 'bg-emerald-400 animate-ping'
            : 'bg-slate-500'
        }`} />
        <Timer className={`w-3.5 h-3.5 shrink-0 ${
          isTimerRunning ? 'text-emerald-300' : 'text-slate-400 group-hover:text-cyan-300'
        }`} />
        <span className="font-mono text-xs font-black text-white tracking-tight">
          {formattedDisplay}
        </span>
        {!compact && (
          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-white/10 text-cyan-200">
            {subjName}
            {timerMode === 'pomodoro' && pomoPhase !== 'work' ? ` · ${pomoPhase}` : ''}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => (isTimerRunning ? onPause?.(true) : onStart?.())}
        title={isTimerRunning ? 'Pause Master Study Timer' : 'Resume Master Study Timer'}
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold text-white cursor-pointer transition-all ${
          isTimerRunning
            ? 'bg-amber-600/90 hover:bg-amber-500'
            : 'bg-blue-600 hover:bg-blue-500'
        }`}
      >
        {isTimerRunning ? <Pause className="w-3 h-3 fill-white" /> : <Play className="w-3 h-3 fill-white" />}
        <span>{isTimerRunning ? 'Pause' : 'Start'}</span>
      </button>

      {showModeSwitch && (
        <div className="inline-flex rounded-xl bg-slate-950/70 border border-white/10 p-0.5 text-[10px] font-bold">
          <button
            type="button"
            onClick={() => onSetMode?.('pomodoro')}
            className={`px-2 py-0.5 rounded-lg cursor-pointer transition-all ${
              timerMode === 'pomodoro' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Pomo
          </button>
          <button
            type="button"
            onClick={() => onSetMode?.('stopwatch')}
            className={`px-2 py-0.5 rounded-lg cursor-pointer transition-all ${
              timerMode === 'stopwatch' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Deep
          </button>
        </div>
      )}

      {showAutoSyncToggle && (
        <button
          type="button"
          onClick={onToggleAutoSync}
          title="When ON, solving unsolved questions automatically syncs & ticks with the Master Study Timer"
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[10px] font-bold border cursor-pointer transition-all ${
            autoSyncPyqTimer
              ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
              : 'bg-white/5 text-slate-400 border-white/10 hover:text-slate-200'
          }`}
        >
          <Link2 className="w-3 h-3" />
          <span>{autoSyncPyqTimer ? 'Sync ON' : 'Sync OFF'}</span>
        </button>
      )}
    </div>
  );
}
