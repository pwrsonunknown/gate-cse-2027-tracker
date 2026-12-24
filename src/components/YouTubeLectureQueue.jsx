import React, { useState } from 'react';
import { 
  Video, 
  ExternalLink, 
  CheckCircle2, 
  BookOpen, 
  Sparkles, 
  Trash2, 
  AlertCircle,
  Play,
  BookmarkPlus,
  CheckSquare
} from 'lucide-react';
import ConfirmModal from './ConfirmModal';

export default function YouTubeLectureQueue({ 
  detectedLectures = [], 
  onMarkTopicCompletedFromLecture,
  onSaveToOneShotHub,
  onOpenSubtopicPicker,
  onDismissLecture 
}) {
  const [dismissIndex, setDismissIndex] = React.useState(null);

  if (!detectedLectures || detectedLectures.length === 0) return null;

  return (
    <div className="bg-gradient-to-r from-indigo-950/40 via-slate-900 to-blue-950/40 border border-indigo-500/30 rounded-2xl p-4 md:p-5 shadow-xl relative overflow-hidden animate-fade-in">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-white">
                Detected Educational / GATE YouTube Content ({detectedLectures.length})
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-semibold">
                Auto-Synced from Browser
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Browser extension detected study content. Store in One-Shot Arena or batch-tick subtopics for revision!
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3 space-y-2.5 max-h-64 overflow-y-auto pr-1">
        {detectedLectures.map((lec, idx) => {
          const isMarathon = lec.isOneShot || /one[\s-]?shot|marathon|complete subject/i.test(lec.videoTitle || '');
          return (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 transition-all"
            >
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-indigo-400">
                    {lec.subjectName || "GATE CSE"}
                  </span>
                  <span className="text-slate-600">&bull;</span>
                  <span className="text-xs font-bold text-white truncate max-w-sm">
                    {lec.topicName}
                  </span>
                  {isMarathon && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold uppercase tracking-wider">
                      One-Shot Marathon
                    </span>
                  )}
                  {lec.channelName && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                      Channel: {lec.channelName}
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-300 truncate" title={lec.videoTitle}>
                  {lec.videoTitle}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {/* Save to One-Shot Arena */}
                {onSaveToOneShotHub && (
                  <button
                    onClick={() => onSaveToOneShotHub(lec, idx)}
                    title="Store this video in your Dedicated One-Shot Video Arena"
                    className="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    <span>Save to One-Shot Arena</span>
                  </button>
                )}

                {/* Subtopic Revision Picker */}
                {onOpenSubtopicPicker && (
                  <button
                    onClick={() => onOpenSubtopicPicker(lec, idx)}
                    title="Tick subtopics covered in this lecture for revision"
                    className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    <span>Tick Subtopics</span>
                  </button>
                )}

                {/* Take ExamGoal Test */}
                <a
                  href="https://room.examgoal.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Test yourself on ExamGoal for this topic"
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 transition-all shadow-sm"
                >
                  <span>ExamGoal PYQ</span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                {/* Dismiss */}
                <button
                  onClick={() => setDismissIndex(idx)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                  title="Dismiss from queue"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dismiss Confirmation Modal */}
      <ConfirmModal
        isOpen={dismissIndex !== null}
        title="Dismiss Detected Video"
        message="Are you sure you want to dismiss this video from your detection queue?"
        confirmLabel="Dismiss"
        isDanger={true}
        icon="trash"
        onConfirm={() => {
          if (dismissIndex !== null) {
            onDismissLecture(dismissIndex);
            setDismissIndex(null);
          }
        }}
        onCancel={() => setDismissIndex(null)}
      />

    </div>
  );
}
