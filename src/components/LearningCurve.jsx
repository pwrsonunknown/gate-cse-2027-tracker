import React from 'react';
import { TrendingUp, Target, AlertOctagon, Flame, Layers } from 'lucide-react';
import { GATE_CSE_SYLLABUS } from '../data/syllabus';
import { TRIAGE_TIERS } from '../data/coachDefaults';

export default function LearningCurve({
  mockTests = [],
  pyqSprints = [],
  progress = {},
  logs = {},
  mistakes = []
}) {
  const orderedTests = [...mockTests].sort((a, b) => (a.date || '').localeCompare(b.date || ''));

  const totalHours = Object.values(logs).reduce((acc, d) => acc + (d.totalSeconds || 0), 0) / 3600;

  // Compute subject hours from sessions
  const hoursBySubj = {};
  for (const day of Object.values(logs)) {
    for (const s of day.sessions || []) {
      const sid = s.subjectId || 'other';
      hoursBySubj[sid] = (hoursBySubj[sid] || 0) + (s.durationSeconds || 0) / 3600;
    }
  }

  // PYQ sprint accuracy
  const gradedPyqs = pyqSprints.filter((q) => ['correct', 'wrong', 'hint'].includes(q.status));
  const correctPyqs = pyqSprints.filter((q) => q.status === 'correct').length;
  const pyqAcc = gradedPyqs.length ? Math.round((correctPyqs / gradedPyqs.length) * 100) : 0;

  // Chapter breakdown
  const chapterStats = Object.values(
    pyqSprints.reduce((acc, q) => {
      const ch = q.chapter || 'General';
      if (!acc[ch]) acc[ch] = { chapter: ch, total: 0, correct: 0, hint: 0, wrong: 0, pending: 0, submitted: 0 };
      acc[ch].total++;
      acc[ch][q.status] = (acc[ch][q.status] || 0) + 1;
      return acc;
    }, {})
  );

  // Latest mock diagnostics
  const latestMock = orderedTests[orderedTests.length - 1];

  // SVG chart geometry
  const W = 560;
  const H = 180;
  const padX = 42;
  const padY = 22;
  const chartPts = orderedTests.map((t, idx) => {
    const pct = t.totalMarks ? (t.marksObtained / t.totalMarks) * 100 : 0;
    const x = orderedTests.length === 1
      ? W / 2
      : padX + (idx / (orderedTests.length - 1)) * (W - padX * 2);
    const y = H - padY - (Math.max(0, Math.min(100, pct)) / 100) * (H - padY * 2);
    return { x, y, pct: Number(pct.toFixed(1)), test: t };
  });
  const targetY = H - padY - (50 / 100) * (H - padY * 2);
  const pathD = chartPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <div className="space-y-6 tab-enter">
      {/* KPI Header Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel bg-noise-matte rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Target Trajectory</span>
            <Target className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black font-mono text-white mt-1">
            {latestMock ? `${latestMock.marksObtained}` : '--'} <span className="text-sm text-slate-400">→ 50+</span>
          </div>
          <div className="text-[11px] text-cyan-300 mt-1">45-Day GATE CS Benchmark</div>
        </div>

        <div className="glass-panel bg-noise-matte rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>PYQ Sprint Accuracy</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black font-mono text-emerald-300 mt-1">
            {pyqAcc}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {correctPyqs}/{gradedPyqs.length} graded ({pyqSprints.length} total tracked)
          </div>
        </div>

        <div className="glass-panel bg-noise-matte rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Neg-Mark Bleed</span>
            <AlertOctagon className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black font-mono text-rose-300 mt-1">
            -{latestMock?.negativeMarks ?? 0}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {mistakes.filter((m) => !m.resolved).length} active rules in Mistake Vault
          </div>
        </div>

        <div className="glass-panel bg-noise-matte rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Tracked Hours</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black font-mono text-amber-300 mt-1">
            {totalHours.toFixed(1)}h
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Across {Object.keys(logs).length} logged study days
          </div>
        </div>
      </div>

      {/* Trajectory Chart + AIMT-1 Diagnostic */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel bg-noise-matte rounded-3xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
              Mock Score Learning Curve (% vs 50+ Target)
            </h3>
            <span className="text-[11px] font-mono text-slate-400">{orderedTests.length} test(s) logged</span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-48">
              <defs>
                <linearGradient id="curveStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#f43f5e" />
                  <stop offset="50%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
              </defs>
              {/* Grid lines */}
              {[0, 25, 50, 75, 100].map((val) => {
                const gy = H - padY - (val / 100) * (H - padY * 2);
                return (
                  <g key={val}>
                    <line x1={padX} y1={gy} x2={W - padX} y2={gy} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
                    <text x={8} y={gy + 4} fill="#64748b" fontSize="10" fontFamily="monospace">{val}%</text>
                  </g>
                );
              })}

              {/* 50% Target Line */}
              <line x1={padX} y1={targetY} x2={W - padX} y2={targetY} stroke="#10b981" strokeDasharray="5 5" strokeWidth="1.5" />
              <text x={W - padX - 88} y={targetY - 6} fill="#34d399" fontSize="10" fontWeight="bold">TARGET 50+ MARKS</text>

              {chartPts.length > 1 && (
                <path d={pathD} fill="none" stroke="url(#curveStroke)" strokeWidth="3" strokeLinecap="round" className="curve-draw" />
              )}

              {chartPts.map((p, idx) => (
                <g key={idx}>
                  <circle cx={p.x} cy={p.y} r="7" fill="#0f172a" stroke="#38bdf8" strokeWidth="3" />
                  <text x={p.x} y={p.y - 12} textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold" fontFamily="monospace">
                    {p.pct}%
                  </text>
                  <text x={p.x} y={H - 5} textAnchor="middle" fill="#94a3b8" fontSize="9">
                    {(p.test.name || '').slice(0, 16)}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Latest Mock Diagnostic Breakdown */}
        <div className="glass-panel bg-noise-matte rounded-3xl p-5 space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
            {latestMock?.name ? `${latestMock.name} Diagnostic` : 'Mock Baseline Diagnostic'}
          </h3>
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <span className="text-slate-400">1-Mark Hit Rate</span>
              <span className="font-mono font-bold text-emerald-300">
                {latestMock?.oneMarkAttempted
                  ? `${latestMock.oneMarkCorrect || 0} / ${latestMock.oneMarkAttempted} (${Math.round(((latestMock.oneMarkCorrect || 0) / latestMock.oneMarkAttempted) * 100)}%)`
                  : '--'}
              </span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <span className="text-slate-400">2-Mark Hit Rate</span>
              <span className="font-mono font-bold text-rose-300">
                {latestMock?.twoMarkAttempted
                  ? `${latestMock.twoMarkCorrect || 0} / ${latestMock.twoMarkAttempted} (${Math.round(((latestMock.twoMarkCorrect || 0) / latestMock.twoMarkAttempted) * 100)}%)`
                  : '--'}
              </span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <span className="text-slate-400">Net Accuracy</span>
              <span className="font-mono font-bold text-cyan-300">
                {latestMock?.attempted ? `${latestMock.correct || 0} / ${latestMock.attempted} (${Math.round(((latestMock.correct || 0) / latestMock.attempted) * 100)}%)` : '--'}
              </span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <span className="text-slate-400">Percentile / Rank</span>
              <span className="font-mono font-bold text-amber-300">
                {latestMock ? `${latestMock.percentile ?? '--'}%ile · #${latestMock.rank ?? '--'}` : '--'}
              </span>
            </div>
            <div className="flex justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <span className="text-slate-400">Time Used</span>
              <span className="font-mono font-bold text-slate-200">
                {latestMock?.timeMinutes ? `${latestMock.timeMinutes} mins` : '--'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Chapter Sprint Bars & Tier Readiness */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel bg-noise-matte rounded-3xl p-5 space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
            PYQ Sprint Mastery by Chapter
          </h3>
          <div className="space-y-3">
            {chapterStats.map((c) => {
              const corrPct = c.total ? (c.correct / c.total) * 100 : 0;
              const hintPct = c.total ? (c.hint / c.total) * 100 : 0;
              const wrongPct = c.total ? (c.wrong / c.total) * 100 : 0;
              return (
                <div key={c.chapter} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-200">{c.chapter}</span>
                    <span className="font-mono text-slate-400">
                      {c.correct}C · {c.hint}H · {c.wrong}W · {c.submitted}Sub · {c.pending}P
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden flex">
                    <div style={{ width: `${corrPct}%` }} className="bg-emerald-400 transition-all duration-500" />
                    <div style={{ width: `${hintPct}%` }} className="bg-amber-400 transition-all duration-500" />
                    <div style={{ width: `${wrongPct}%` }} className="bg-rose-400 transition-all duration-500" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass-panel bg-noise-matte rounded-3xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
              Tier 1 / Tier 2 / Tier 3 Syllabus Readiness
            </h3>
          </div>
          <div className="space-y-4">
            {TRIAGE_TIERS.map((tier) => (
              <div key={tier.tier} className="space-y-2">
                <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  <span>{tier.tier}: {tier.label}</span>
                  <span className="font-mono text-slate-400">{tier.targetMarks} marks</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {tier.subjects.map((s) => {
                    const syl = GATE_CSE_SYLLABUS.find((x) => x.id === s.id);
                    const totalTopics = syl ? syl.topics.length : 0;
                    const doneTopics = syl
                      ? syl.topics.filter((t) => progress[t.id]?.completed).length
                      : 0;
                    const pct = totalTopics ? Math.round((doneTopics / totalTopics) * 100) : 0;
                    const hrs = (hoursBySubj[s.id] || 0).toFixed(1);
                    return (
                      <div key={s.id} className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                        <div className="flex justify-between text-xs font-bold text-slate-200">
                          <span className="truncate">{s.name}</span>
                          <span className="font-mono text-cyan-300">{pct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-800 mt-1.5 overflow-hidden">
                          <div style={{ width: `${pct}%` }} className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-500" />
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 mt-1">
                          {doneTopics}/{totalTopics} topics · {hrs}h logged
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
