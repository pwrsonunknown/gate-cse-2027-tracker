import React, { useState, useEffect } from 'react';
import {
  CalendarClock,
  Check,
  Clock,
  Play,
  AlertTriangle,
  Sparkles,
  BookOpen,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Plus,
  SkipForward,
  ClipboardList,
  RefreshCw,
  Copy
} from 'lucide-react';
import { TRIAGE_PHASES, GUARDRAILS, DEC24_ROUTINE_BLOCKS } from '../data/coachDefaults';

const CATEGORY_META = {
  pyq: { label: 'PYQ Sprint', badge: 'bg-sky-500/15 text-sky-300 border-sky-400/25' },
  review: { label: 'Active Recall', badge: 'bg-violet-500/15 text-violet-300 border-violet-400/25' },
  test: { label: 'Timed Test', badge: 'bg-amber-500/15 text-amber-300 border-amber-400/25' },
  physical: { label: 'Physical Sort', badge: 'bg-orange-500/15 text-orange-300 border-orange-400/25' },
  health: { label: 'Run & Dinner', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25' },
  boundary: { label: 'Boundary', badge: 'bg-rose-500/15 text-rose-300 border-rose-400/25' },
  break: { label: 'Recovery', badge: 'bg-slate-500/15 text-slate-300 border-slate-400/20' }
};

function getIstHmAndDate() {
  const now = new Date();
  const ist = now.toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' });
  const [date, time] = ist.split(' ');
  return { date, hm: time.slice(0, 5), now };
}

function minsBetween(startHM, endHM) {
  const [sh, sm] = startHM.split(':').map(Number);
  const [eh, em] = endHM.split(':').map(Number);
  return eh * 60 + em - (sh * 60 + sm);
}

export default function RoutineTimeline({
  routine,
  onUpdateRoutineDay,
  onLaunchBlockInTimer,
  onOpenAssignedExam,
  pyqSprints = [],
  todaySeconds,
  coachMission,
  onRunEodRefresh
}) {
  const [eodRefreshing, setEodRefreshing] = useState(false);
  const [copiedEodPing, setCopiedEodPing] = useState(false);
  const [clock, setClock] = useState(getIstHmAndDate);
  const [selectedDate, setSelectedDate] = useState(() => {
    const { date } = getIstHmAndDate();
    if (routine?.days?.[date]) return date;
    const keys = Object.keys(routine?.days || {}).sort();
    return keys[0] || '2026-12-24';
  });
  const [expandedId, setExpandedId] = useState(null);
  const [showAddBlock, setShowAddBlock] = useState(false);
  const [newBlock, setNewBlock] = useState({ start: '18:00', end: '18:45', title: '', category: 'pyq', sourceRef: '', details: '' });

  useEffect(() => {
    const id = setInterval(() => setClock(getIstHmAndDate()), 30000);
    return () => clearInterval(id);
  }, []);

  const dayObj = routine?.days?.[selectedDate] || {
    date: selectedDate,
    focusLabel: 'GATE 2027 Active Recall Day',
    blocks: selectedDate === '2026-12-24' ? DEC24_ROUTINE_BLOCKS : []
  };
  const blocks = dayObj.blocks || [];
  const isToday = selectedDate === clock.date;

  const activeBlock = isToday
    ? blocks.find((b) => b.start <= clock.hm && clock.hm < b.end)
    : null;
  const nextBlock = isToday
    ? blocks.find((b) => b.start > clock.hm)
    : null;
  const behindBlocks = isToday
    ? blocks.filter((b) => b.end <= clock.hm && (b.status === 'pending' || b.status === 'in_progress') && b.category !== 'break')
    : [];

  const doneCount = blocks.filter((b) => b.status === 'done').length;
  const progressPct = blocks.length ? Math.round((doneCount / blocks.length) * 100) : 0;

  const mutateBlock = (blockId, patch) => {
    const updatedBlocks = blocks.map((b) =>
      b.id === blockId ? { ...b, ...patch, updatedAt: new Date().toISOString() } : b
    );
    onUpdateRoutineDay(selectedDate, { ...dayObj, blocks: updatedBlocks });
  };

  const handleToggleDone = (block) => {
    const nextStatus = block.status === 'done' ? 'pending' : 'done';
    mutateBlock(block.id, { status: nextStatus });
  };

  const handleAddCustomBlock = (e) => {
    e.preventDefault();
    if (!newBlock.title.trim()) return;
    const added = {
      id: `blk_custom_${Date.now()}`,
      start: newBlock.start,
      end: newBlock.end,
      title: newBlock.title.trim(),
      category: newBlock.category,
      subjectId: null,
      sourceRef: newBlock.sourceRef.trim() || 'Custom Slot',
      details: newBlock.details.trim() || 'Targeted GATE execution block.',
      status: 'pending',
      carryOver: false,
      updatedAt: new Date().toISOString()
    };
    const merged = [...blocks, added].sort((a, b) => a.start.localeCompare(b.start));
    onUpdateRoutineDay(selectedDate, { ...dayObj, blocks: merged });
    setNewBlock({ start: '18:00', end: '18:45', title: '', category: 'pyq', sourceRef: '', details: '' });
    setShowAddBlock(false);
  };

  const activePhase = TRIAGE_PHASES.find((p) => p.id === (routine?.activePhaseId || 'p1')) || TRIAGE_PHASES[0];

  return (
    <div className="space-y-6 tab-enter">
      {/* Hero Telemetry Bar: Live Block & Drift */}
      <div className="glass-panel bg-noise-matte rounded-3xl p-5 md:p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                <CalendarClock className="w-3.5 h-3.5" />
                {activePhase.range} · {activePhase.title}
              </span>
              <span className="text-xs font-mono text-slate-400">
                IST {clock.hm} · {selectedDate}
              </span>
              {behindBlocks.length > 0 ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">
                  <AlertTriangle className="w-3 h-3" />
                  {behindBlocks.length} Block{behindBlocks.length > 1 ? 's' : ''} Behind
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                  <Sparkles className="w-3 h-3" />
                  Schedule On Track
                </span>
              )}
            </div>

            {activeBlock ? (
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping-slow shrink-0" />
                  Now ({activeBlock.start}–{activeBlock.end}): {activeBlock.title}
                </h2>
                <p className="text-xs text-slate-300 mt-1">{activeBlock.details}</p>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className="text-[11px] font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-400/20 px-2.5 py-1 rounded-xl">
                    {minsBetween(clock.hm, activeBlock.end)} mins left in slot
                  </span>
                  {activeBlock.subjectId && (
                    <button
                      onClick={() => onLaunchBlockInTimer(activeBlock)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-blue-600/80 hover:bg-blue-500 text-white transition-all cursor-pointer shadow-lg shadow-blue-900/30"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Launch in Timer
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">
                  {dayObj.focusLabel}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  {nextBlock
                    ? `Next slot at ${nextBlock.start}: ${nextBlock.title}`
                    : 'Outside scheduled active blocks — stay inside your 11:30 PM cutoff guardrail.'}
                </p>
              </div>
            )}
          </div>

          {/* Right Ring & Day Progress */}
          <div className="flex items-center gap-5 shrink-0 bg-slate-900/60 border border-white/10 rounded-2xl px-5 py-4">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" stroke="rgba(255,255,255,0.08)" strokeWidth="6" fill="none" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke="url(#routineGrad)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={2 * Math.PI * 26}
                  strokeDashoffset={2 * Math.PI * 26 * (1 - progressPct / 100)}
                  className="transition-all duration-700 ease-out"
                />
                <defs>
                  <linearGradient id="routineGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="absolute text-sm font-black font-mono text-white">{progressPct}%</span>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Blocks Done</div>
              <div className="text-lg font-black text-white font-mono">{doneCount} / {blocks.length}</div>
              <div className="text-[11px] text-slate-400 font-mono">
                {(todaySeconds / 3600).toFixed(1)}h focused today
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Separated Continuous Coach Bridge & Dynamic EOD Goal Sync Bar */}
      {(() => {
        const plan = coachMission?.missionPlan;
        const bridge = coachMission?.bridge;
        const pct = plan?.overallSyllabusPct;
        const goalH = plan?.dynamicDailyGoalHours || bridge?.today?.dailyGoalHours;
        const priorities = plan?.prioritySubjects || [];
        return (
          <div className="glass-panel rounded-2xl p-4 border border-cyan-500/25 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Dynamic EOD Goals & Continuous Coach Sync
                </span>
                {goalH && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 font-mono font-bold text-[11px]">
                    Goal: {goalH}h/day
                  </span>
                )}
                {typeof pct === 'number' && (
                  <span className="px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-400/30 font-mono font-bold text-[11px]">
                    Syllabus: {pct}%
                  </span>
                )}
                {priorities.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-200 border border-indigo-400/30 font-mono uppercase text-[10px]">
                    Priority: {priorities.join(' · ')}
                  </span>
                )}
                {plan?.lastEodDate && (
                  <span className="text-[10px] font-mono text-slate-400">
                    Last EOD: {plan.lastEodDate} (auto 22:30 IST)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {plan?.verdict || 'Continuous progress syncs cleanly to coach_bridge.json. End-of-day refresh runs automatically once daily at 22:30 IST or on demand below without affecting completed work.'}
              </p>
              {Array.isArray(plan?.directives) && plan.directives.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {plan.directives.slice(0, 3).map((d, i) => (
                    <span key={i} className="text-[11px] px-2.5 py-0.5 rounded-lg bg-slate-900/80 border border-white/10 text-slate-300">
                      • {d}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={eodRefreshing}
                onClick={async () => {
                  if (!onRunEodRefresh) return;
                  setEodRefreshing(true);
                  try { await onRunEodRefresh(); } finally { setEodRefreshing(false); }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600/30 hover:bg-cyan-600/50 border border-cyan-400/40 text-xs font-bold text-cyan-100 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${eodRefreshing ? 'animate-spin' : ''}`} />
                {eodRefreshing ? 'Refreshing...' : 'Refresh EOD Goals'}
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText('Run deep EOD analysis via g4gate get_coach_bridge and adjust tomorrow goals with apply_eod_mission_update');
                  setCopiedEodPing(true);
                  setTimeout(() => setCopiedEodPing(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-bold text-slate-200 cursor-pointer"
              >
                {copiedEodPing ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedEodPing ? 'Copied EOD Ping' : 'Copy EOD MCP Ping'}
              </button>
            </div>
          </div>
        );
      })()}

      {/* Main Two-Column Grid: Hour-by-Hour Blocks + Guardrails/Roadmap */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left 2 Columns: Hour-by-Hour Timeline */}
        <div className="xl:col-span-2 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                Hour-by-Hour Execution Schedule
              </h3>
              <select
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-slate-900/80 border border-white/15 rounded-xl px-2.5 py-1 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400"
              >
                {Object.keys(routine?.days || { '2026-12-24': true }).sort().map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setShowAddBlock(!showAddBlock)}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl glass-pill hover:bg-white/15 text-slate-200 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Block
            </button>
          </div>

          {showAddBlock && (
            <form onSubmit={handleAddCustomBlock} className="glass-panel rounded-2xl p-4 space-y-3 animate-fade-in">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <input
                  type="time"
                  value={newBlock.start}
                  onChange={(e) => setNewBlock({ ...newBlock, start: e.target.value })}
                  className="bg-slate-900/90 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-white"
                />
                <input
                  type="time"
                  value={newBlock.end}
                  onChange={(e) => setNewBlock({ ...newBlock, end: e.target.value })}
                  className="bg-slate-900/90 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-white"
                />
                <select
                  value={newBlock.category}
                  onChange={(e) => setNewBlock({ ...newBlock, category: e.target.value })}
                  className="bg-slate-900/90 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs text-white col-span-2 sm:col-span-2"
                >
                  {Object.entries(CATEGORY_META).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                placeholder="Block title (e.g. DBMS B+ Tree PYQs)"
                value={newBlock.title}
                onChange={(e) => setNewBlock({ ...newBlock, title: e.target.value })}
                className="w-full bg-slate-900/90 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                required
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddBlock(false)} className="px-3 py-1.5 text-xs text-slate-400 hover:text-white">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 text-xs font-bold rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer">
                  Save Slot
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            {blocks.map((block) => {
              const isDone = block.status === 'done';
              const isSkipped = block.status === 'skipped';
              const isCurrent = isToday && block.start <= clock.hm && clock.hm < block.end;
              const isBehind = isToday && block.end <= clock.hm && block.status === 'pending' && block.category !== 'break';
              const isExpanded = expandedId === block.id;
              const cat = CATEGORY_META[block.category] || CATEGORY_META.pyq;
              const assignedIds = Array.isArray(block.assignedBankIds) ? block.assignedBankIds : [];
              const sprintDoneCount = assignedIds.length > 0
                ? assignedIds.filter((bid) => {
                    const sp = (pyqSprints || []).find((q) => q.bankQuestionId === bid);
                    return sp && (sp.status === 'correct' || sp.status === 'wrong');
                  }).length
                : 0;

              return (
                <div
                  key={block.id}
                  className={`tactile-card rounded-2xl border transition-all duration-300 ${
                    isCurrent
                      ? 'bg-slate-900/85 border-cyan-400/50 shadow-[0_0_24px_rgba(56,189,248,0.16)]'
                      : isDone
                        ? 'bg-slate-900/40 border-emerald-500/20 opacity-80'
                        : isBehind
                          ? 'bg-amber-950/20 border-amber-500/35'
                          : 'bg-slate-900/55 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="p-3.5 sm:p-4 flex items-start gap-3.5">
                    {/* Spring Animated Checkbox */}
                    <button
                      onClick={() => handleToggleDone(block)}
                      aria-label={`Toggle ${block.title}`}
                      className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                        isDone
                          ? 'bg-emerald-500 border-emerald-400 text-slate-950 spring-check'
                          : 'bg-slate-950/60 border-white/25 hover:border-cyan-400 text-transparent'
                      }`}
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-300 bg-white/5 px-2 py-0.5 rounded-lg border border-white/10">
                          {block.start}–{block.end}
                        </span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${cat.badge}`}>
                          {cat.label}
                        </span>
                        {block.carryOver && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-400/30">
                            Carry-Over
                          </span>
                        )}
                        {isCurrent && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                            Active Now
                          </span>
                        )}
                        {isSkipped && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
                            Skipped
                          </span>
                        )}
                        {block.autoCompleted && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                            Auto-Completed
                          </span>
                        )}
                      </div>

                      <div className={`mt-1.5 text-sm font-bold transition-all ${isDone ? 'line-through text-slate-400' : 'text-slate-100'}`}>
                        {block.title}
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                        <BookOpen className="w-3 h-3 text-cyan-400 shrink-0" />
                        <span className="truncate">{block.sourceRef}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {assignedIds.length > 0 && onOpenAssignedExam && (
                        <button
                          onClick={() => onOpenAssignedExam(block.id)}
                          title={`Open Assigned Exam (${sprintDoneCount}/${assignedIds.length} solved)`}
                          className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                            isDone
                              ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-400/25'
                              : 'bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-200 border-cyan-400/35'
                          }`}
                        >
                          <ClipboardList className="w-3.5 h-3.5" />
                          <span>Exam {sprintDoneCount}/{assignedIds.length}</span>
                        </button>
                      )}
                      {block.subjectId && !isDone && (
                        <button
                          onClick={() => onLaunchBlockInTimer(block)}
                          title="Start this block in Pomodoro/Stopwatch"
                          className="p-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/30 text-blue-300 border border-blue-400/25 transition-all cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {!isDone && (
                        <button
                          onClick={() => mutateBlock(block.id, { status: isSkipped ? 'pending' : 'skipped' })}
                          title={isSkipped ? 'Restore block' : 'Mark skipped'}
                          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 border border-white/10 transition-all cursor-pointer"
                        >
                          <SkipForward className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : block.id)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition-all cursor-pointer"
                      >
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-2 border-t border-white/10 space-y-2.5 animate-fade-in">
                      <p className="text-xs text-slate-300 leading-relaxed">{block.details}</p>
                      <input
                        type="text"
                        placeholder="Quick log note (e.g., solved 14/18 without peeking)..."
                        value={block.note || ''}
                        onChange={(e) => mutateBlock(block.id, { note: e.target.value })}
                        className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Non-Negotiable Rules + 45-Day Roadmap */}
        <div className="space-y-5">
          <div className="glass-panel bg-noise-matte rounded-3xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-rose-300">
              <ShieldAlert className="w-4 h-4" />
              <h3 className="text-xs font-black uppercase tracking-wider">Non-Negotiable Guardrails</h3>
            </div>
            <ul className="space-y-2">
              {GUARDRAILS.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-300 bg-white/[0.03] border border-white/[0.06] rounded-xl p-2.5">
                  <span className="font-mono text-[10px] font-bold text-rose-400 mt-0.5">0{idx + 1}</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-panel bg-noise-matte rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-cyan-300">
                <Clock className="w-4 h-4" />
                <h3 className="text-xs font-black uppercase tracking-wider">45-Day Triage Phases</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">Target 50+</span>
            </div>
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {TRIAGE_PHASES.map((p) => {
                const isActive = p.id === (routine?.activePhaseId || 'p1');
                return (
                  <button
                    key={p.id}
                    onClick={() => onUpdateRoutineDay(selectedDate, dayObj, p.id)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-cyan-500/15 border-cyan-400/40 text-white'
                        : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.06] text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold text-cyan-300">{p.range}</span>
                      {isActive && <span className="text-[9px] uppercase font-black bg-cyan-400 text-slate-950 px-1.5 py-0.5 rounded">Current</span>}
                    </div>
                    <div className="text-xs font-bold text-slate-100 mt-0.5">{p.title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{p.notes}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
