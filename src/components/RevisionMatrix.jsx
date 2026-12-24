import React from 'react';
import { 
  RotateCcw, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Sparkles, 
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { GATE_CSE_SYLLABUS } from '../data/syllabus';

export default function RevisionMatrix({ progress, onUpdateTopicProgress, onSelectTopicForTimer }) {
  const now = new Date().getTime();

  // Find all topics that have been completed and determine their revision schedule
  const scheduledTopics = [];

  GATE_CSE_SYLLABUS.forEach(subject => {
    subject.topics.forEach(topic => {
      const p = progress[topic.id];
      if (p?.completed && p.completedDate) {
        const completedTime = new Date(p.completedDate).getTime();
        const daysSinceCompleted = Math.floor((now - completedTime) / (1000 * 60 * 60 * 24));

        // Determine next revision due
        let nextRev = null;
        let isDueToday = false;
        let daysOverdue = 0;

        if (!p.rev1) {
          nextRev = "Revision 1 (3-Day Cycle)";
          isDueToday = daysSinceCompleted >= 3;
          daysOverdue = daysSinceCompleted - 3;
        } else if (!p.rev2) {
          nextRev = "Revision 2 (7-Day Cycle)";
          isDueToday = daysSinceCompleted >= 7;
          daysOverdue = daysSinceCompleted - 7;
        } else if (!p.rev3) {
          nextRev = "Revision 3 (21-Day Cycle)";
          isDueToday = daysSinceCompleted >= 21;
          daysOverdue = daysSinceCompleted - 21;
        } else {
          nextRev = "All 3 Revisions Completed (Solidified)";
        }

        scheduledTopics.push({
          topicId: topic.id,
          topicName: topic.name,
          subjectName: subject.name,
          subjectShort: subject.short,
          subjectId: subject.id,
          completedDate: p.completedDate,
          daysSinceCompleted,
          rev1: p.rev1,
          rev2: p.rev2,
          rev3: p.rev3,
          nextRev,
          isDueToday,
          daysOverdue: Math.max(0, daysOverdue),
          fullyRevised: p.rev1 && p.rev2 && p.rev3
        });
      }
    });
  });

  const dueTodayList = scheduledTopics.filter(t => t.isDueToday && !t.fullyRevised);
  const upcomingList = scheduledTopics.filter(t => !t.isDueToday && !t.fullyRevised);
  const solidifiedList = scheduledTopics.filter(t => t.fullyRevised);

  const handleMarkRevisionDone = (topicId, revKey) => {
    onUpdateTopicProgress(topicId, {
      [revKey]: true,
      [`${revKey}Date`]: new Date().toISOString()
    });
  };

  return (
    <div className="space-y-6">

      {/* Header Banner */}
      <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 md:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs uppercase font-bold text-indigo-400 tracking-wider">Memory Retention Protocol</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                Spaced Repetition (3-7-21)
              </span>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">Revision Queue</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Defeat the Ebbinghaus forgetting curve. Automated scheduling for Day +3, Day +7, and Day +21.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-3">
              <div className="text-xs">
                <span className="text-slate-400">Due Right Now: </span>
                <span className={`font-bold text-base ${dueTodayList.length > 0 ? 'text-amber-400 font-mono' : 'text-emerald-400'}`}>
                  {dueTodayList.length} topics
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Urgent: Due for Revision Today */}
      <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 md:p-6 shadow-xl">
        <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-amber-400" />
          Due for Revision Today ({dueTodayList.length})
        </h3>

        {dueTodayList.length === 0 ? (
          <div className="p-8 rounded-xl bg-slate-900/50 border border-slate-800/80 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <div className="text-sm font-semibold text-slate-200">No Revisions Due Today!</div>
            <p className="text-xs text-slate-500 mt-1">
              You are completely caught up with your spaced repetitions. Complete new topics to add to the queue.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {dueTodayList.map((item) => (
              <div 
                key={item.topicId}
                className="p-4 rounded-xl bg-slate-900/90 border border-amber-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-blue-400">
                      {item.subjectShort}
                    </span>
                    <span className="text-slate-500 text-xs">&bull;</span>
                    <span className="text-xs font-semibold text-white">
                      {item.topicName}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
                    <span className="text-amber-400 font-medium">Next: {item.nextRev}</span>
                    <span>&bull;</span>
                    <span>Completed {item.daysSinceCompleted} days ago</span>
                    {item.daysOverdue > 0 && (
                      <span className="text-rose-400 font-semibold">({item.daysOverdue} days overdue)</span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                  <button
                    onClick={() => onSelectTopicForTimer(item.subjectId, item.topicName)}
                    className="px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 text-xs font-medium"
                  >
                    Start 25m Timer
                  </button>

                  {!item.rev1 && (
                    <button
                      onClick={() => handleMarkRevisionDone(item.topicId, 'rev1')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                    >
                      Mark R1 Done
                    </button>
                  )}

                  {item.rev1 && !item.rev2 && (
                    <button
                      onClick={() => handleMarkRevisionDone(item.topicId, 'rev2')}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                    >
                      Mark R2 Done
                    </button>
                  )}

                  {item.rev1 && item.rev2 && !item.rev3 && (
                    <button
                      onClick={() => handleMarkRevisionDone(item.topicId, 'rev3')}
                      className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold"
                    >
                      Mark R3 Done
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming Revisions (Next in line) */}
      <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 md:p-6 shadow-xl">
        <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-400" />
          Upcoming Scheduled Revisions ({upcomingList.length})
        </h3>

        {upcomingList.length === 0 ? (
          <div className="text-xs text-slate-500 py-4 text-center">
            No upcoming revisions scheduled yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {upcomingList.map((item) => (
              <div 
                key={item.topicId}
                className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-200">
                    {item.topicName}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {item.subjectShort} &bull; {item.nextRev}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${item.rev1 ? 'bg-blue-500/20 text-blue-300' : 'bg-slate-800 text-slate-500'}`}>R1</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${item.rev2 ? 'bg-indigo-500/20 text-indigo-300' : 'bg-slate-800 text-slate-500'}`}>R2</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${item.rev3 ? 'bg-purple-500/20 text-purple-300' : 'bg-slate-800 text-slate-500'}`}>R3</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Solidified / Fully Revised */}
      {solidifiedList.length > 0 && (
        <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 md:p-6 shadow-xl">
          <h3 className="text-base font-bold text-emerald-400 mb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            Solidified in Long-Term Memory ({solidifiedList.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
            {solidifiedList.map(item => (
              <div key={item.topicId} className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-slate-300 flex items-center justify-between">
                <span className="truncate">{item.topicName}</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 ml-2" />
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
