import React, { useState } from 'react';
import { 
  Flame, 
  Calendar, 
  Clock, 
  TrendingUp, 
  BarChart2, 
  PieChart,
  CheckCircle2
} from 'lucide-react';
import { GATE_CSE_SYLLABUS } from '../data/syllabus';
import { getLocalDateKey } from '../utils/storage';

export default function ConsistencyHeatmap({ logs, streakDays }) {
  const [hoveredDay, setHoveredDay] = useState(null);

  // Generate past 24 weeks (approx 168 days) or 365 days for the heatmap
  const days = [];
  const today = new Date();
  const numDays = 140; // 20 weeks looks crisp and fits screen without horizontal scroll overflow

  for (let i = numDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = getLocalDateKey(d);
    const log = logs[dateStr];
    const seconds = log ? log.totalSeconds : 0;
    const hours = (seconds / 3600).toFixed(1);

    days.push({
      dateStr,
      date: d,
      seconds,
      hours: parseFloat(hours),
      dayOfWeek: d.getDay(),
      sessionsCount: log?.sessions?.length || 0
    });
  }

  // Calculate subject study time distribution
  const subjectHours = {};
  let totalStudySeconds = 0;

  Object.values(logs).forEach(dayLog => {
    totalStudySeconds += dayLog.totalSeconds || 0;
    dayLog.sessions?.forEach(session => {
      const sId = session.subjectId || 'other';
      subjectHours[sId] = (subjectHours[sId] || 0) + (session.durationSeconds || 0);
    });
  });

  const totalStudyHoursFormatted = (totalStudySeconds / 3600).toFixed(1);

  // Intensity color generator
  const getCellColor = (hours) => {
    if (hours === 0) return 'bg-slate-800/60 border-slate-700/50';
    if (hours < 2) return 'bg-blue-900/60 border-blue-700/60 text-blue-200';
    if (hours < 4) return 'bg-blue-600/80 border-blue-500 text-white';
    if (hours < 6) return 'bg-indigo-600 border-indigo-400 text-white';
    return 'bg-emerald-500 border-emerald-300 text-white shadow-sm shadow-emerald-500/20';
  };

  // Recent logs
  const sortedDates = Object.keys(logs).sort().reverse().slice(0, 5);

  return (
    <div className="space-y-6">

      {/* Banner */}
      <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 md:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs uppercase font-bold text-blue-400 tracking-wider">Consistency Matrix</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                Daily Study Analytics
              </span>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">Consistency Heatmap & Streaks</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Consistency is the single biggest predictor of under AIR 100 in GATE. Keep the squares lit every day.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-3">
              <Flame className="w-5 h-5 text-amber-500 fill-amber-500 animate-pulse" />
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-medium">Active Streak</div>
                <div className="text-base font-bold text-amber-300 font-mono">{streakDays} Consecutive Days</div>
              </div>
            </div>

            <div className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-3">
              <Clock className="w-5 h-5 text-blue-400" />
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-medium">All-Time Logged</div>
                <div className="text-base font-bold text-white font-mono">{totalStudyHoursFormatted} Hours</div>
              </div>
            </div>
          </div>
        </div>

        {/* Heatmap Grid */}
        <div className="mt-6 pt-5 border-t border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Study Velocity ({days.length} Days View)</span>
            <div className="flex items-center gap-1.5 text-[11px]">
              <span>Less</span>
              <span className="w-3 h-3 rounded-sm bg-slate-800/60 border border-slate-700/50" />
              <span className="w-3 h-3 rounded-sm bg-blue-900/60 border border-blue-700/60" />
              <span className="w-3 h-3 rounded-sm bg-blue-600/80 border border-blue-500" />
              <span className="w-3 h-3 rounded-sm bg-indigo-600 border border-indigo-400" />
              <span className="w-3 h-3 rounded-sm bg-emerald-500 border border-emerald-300" />
              <span>More</span>
            </div>
          </div>

          {/* Grid of days */}
          <div className="overflow-x-auto pb-2">
            <div className="grid grid-flow-col grid-rows-7 gap-1.5 min-w-[650px]">
              {days.map((d) => (
                <div
                  key={d.dateStr}
                  onMouseEnter={() => setHoveredDay(d)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className={`w-3.5 h-3.5 rounded-sm border cursor-pointer transition-all hover:scale-125 relative ${getCellColor(d.hours)}`}
                  title={`${d.dateStr}: ${d.hours} hours`}
                />
              ))}
            </div>
          </div>

          {/* Tooltip detail bar */}
          <div className="h-6 text-xs text-slate-400 mt-2 font-mono">
            {hoveredDay ? (
              <span className="text-cyan-300 font-semibold">
                📅 {hoveredDay.date.toDateString()}: {hoveredDay.hours} hours studied ({hoveredDay.sessionsCount} sessions)
              </span>
            ) : (
              <span className="text-slate-500">Hover over any square to view daily study breakdown</span>
            )}
          </div>
        </div>
      </div>

      {/* Subject-Wise Time Allocation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Subject Breakdown Cards */}
        <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 md:p-6 shadow-xl">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-cyan-400" />
            Subject Study Time Distribution
          </h3>

          <div className="space-y-3">
            {GATE_CSE_SYLLABUS.map((subj) => {
              const seconds = subjectHours[subj.id] || 0;
              const hours = (seconds / 3600).toFixed(1);
              const pct = totalStudySeconds > 0 ? Math.round((seconds / totalStudySeconds) * 100) : 0;

              return (
                <div key={subj.id} className="text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-slate-200">{subj.name}</span>
                    <span className="font-mono text-slate-400">{hours}h ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Session Logs */}
        <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 md:p-6 shadow-xl">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            Recent Daily Logs
          </h3>

          <div className="space-y-3">
            {sortedDates.length === 0 ? (
              <div className="text-xs text-slate-500 py-4 text-center">No logs recorded yet.</div>
            ) : (
              sortedDates.map((dateStr) => {
                const dayLog = logs[dateStr];
                const dayHours = (dayLog.totalSeconds / 3600).toFixed(1);

                return (
                  <div key={dateStr} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-slate-200">{dateStr}</span>
                      <span className="font-mono font-bold text-emerald-400">{dayHours} hrs logged</span>
                    </div>

                    <div className="space-y-1 text-slate-400 text-[11px]">
                      {dayLog.sessions?.map((sess, idx) => {
                        const subj = GATE_CSE_SYLLABUS.find(s => s.id === sess.subjectId) || { short: "GATE" };
                        const durMins = Math.round(sess.durationSeconds / 60);

                        return (
                          <div key={idx} className="flex items-center justify-between text-slate-400">
                            <span className="truncate mr-2">&bull; {subj.short}: {sess.note || sess.topicName || "Study Session"}</span>
                            <span className="shrink-0 font-mono text-slate-500">{durMins}m</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
