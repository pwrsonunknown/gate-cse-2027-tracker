import React from 'react';
import { X, BookOpen, ChevronRight, Layers } from 'lucide-react';

const SUBJECT_COLORS = {
  os:   'bg-sky-500/20 text-sky-300 border-sky-500/40',
  coa:  'bg-purple-500/20 text-purple-300 border-purple-500/40',
  ds:   'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  algo: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
  dbms: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  cn:   'bg-green-500/20 text-green-300 border-green-500/40',
  toc:  'bg-violet-500/20 text-violet-300 border-violet-500/40',
  cd:   'bg-pink-500/20 text-pink-300 border-pink-500/40',
  dm:   'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
  dl:   'bg-amber-500/20 text-amber-300 border-amber-500/40',
  em:   'bg-blue-500/20 text-blue-300 border-blue-500/40',
  ga:   'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

/**
 * SubjectConflictPicker
 * Props:
 *   keyword    {string}   - the ambiguous keyword typed by user
 *   conflicts  {Array}    - array of { subjectId, subjectName, topicId, topicName, subtopic, matchedKeyword? }
 *   onResolve  {Function} - called with the chosen conflict entry
 *   onDismiss  {Function} - called when user closes without choosing
 */
export default function SubjectConflictPicker({ keyword, conflicts, onResolve, onDismiss }) {
  if (!conflicts || conflicts.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="glass-panel border border-amber-500/40 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
        
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Layers className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Multiple Matches Found</span>
            </div>
            <h3 className="text-sm font-bold text-white">
              "<span className="text-amber-300">{keyword}</span>" appears in multiple subjects
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Choose the one you're studying right now:</p>
          </div>
          <button
            onClick={onDismiss}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl glass-pill transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Conflict Options */}
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {conflicts.map((entry, idx) => {
            const colorClass = SUBJECT_COLORS[entry.subjectId] || 'bg-slate-500/20 text-slate-300 border-slate-500/40';
            return (
              <button
                key={idx}
                onClick={() => onResolve(entry)}
                className="w-full text-left p-3.5 rounded-2xl glass-panel-subtle hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all group cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <BookOpen className="w-4 h-4 text-slate-400 group-hover:text-cyan-300 transition-colors mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1 space-y-1">
                    {/* Subject Badge */}
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border ${colorClass}`}>
                      {entry.subjectName}
                    </span>
                    {/* Topic */}
                    <div className="flex items-center gap-1 text-xs text-slate-300 group-hover:text-white transition-colors">
                      <ChevronRight className="w-3 h-3 text-slate-500 shrink-0" />
                      <span className="font-semibold truncate">{entry.topicName}</span>
                    </div>
                    {/* Subtopic */}
                    <div className="text-[11px] text-slate-400 group-hover:text-slate-300 transition-colors pl-4 leading-snug line-clamp-2">
                      {entry.subtopic}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-white/10 flex items-center justify-end gap-2">
          <button
            onClick={onDismiss}
            className="px-3.5 py-1.5 rounded-xl glass-pill hover:bg-white/15 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            Skip — Keep Typing
          </button>
        </div>
      </div>
    </div>
  );
}
