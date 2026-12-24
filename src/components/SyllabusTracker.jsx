import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  ExternalLink, 
  BookOpen, 
  Search, 
  Filter, 
  Award, 
  Sparkles, 
  Play, 
  FileEdit, 
  Flame, 
  Layers, 
  Check, 
  ArrowRight,
  TrendingUp,
  Bookmark,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  Square
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { GATE_CSE_SYLLABUS } from '../data/syllabus';

export default function SyllabusTracker({ 
  progress = {}, 
  onUpdateTopicProgress, 
  onSelectTopicForTimer 
}) {
  const [selectedSubjectId, setSelectedSubjectId] = useState(GATE_CSE_SYLLABUS[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all' | 'completed' | 'pending' | 'high_yield'
  const [editingNoteTopicId, setEditingNoteTopicId] = useState(null);
  const [noteContent, setNoteContent] = useState('');
  const [expandedTopics, setExpandedTopics] = useState({});

  const toggleExpandTopic = (topicId) => {
    setExpandedTopics(prev => ({ ...prev, [topicId]: !prev[topicId] }));
  };

  const handleToggleSubtopic = (topic, subName) => {
    const p = progress[topic.id] || {};
    const subProg = p.subtopicsProgress || {};
    const willBeDone = !subProg[subName];
    const newSubProg = { ...subProg, [subName]: willBeDone };

    const totalSubs = topic.subtopics ? topic.subtopics.length : 0;
    const doneCount = Object.values(newSubProg).filter(Boolean).length;
    const allDone = totalSubs > 0 && doneCount === totalSubs;

    onUpdateTopicProgress(topic.id, {
      subtopicsProgress: newSubProg,
      completed: allDone ? true : p.completed,
      completedDate: allDone && !p.completed ? new Date().toISOString() : p.completedDate
    });

    if (allDone && !p.completed) {
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
    }
  };

  const currentSubject = GATE_CSE_SYLLABUS.find(s => s.id === selectedSubjectId) || GATE_CSE_SYLLABUS[0];

  // Calculate subject progress
  const getSubjectStats = (subject) => {
    let completed = 0;
    let pyqDone = 0;
    let total = subject.topics.length;

    subject.topics.forEach(t => {
      const p = progress[t.id];
      if (p?.completed) completed++;
      if (p?.pyqDone) pyqDone++;
    });

    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, pyqDone, total, percent };
  };

  // Overall stats across all 12 subjects
  const overallStats = GATE_CSE_SYLLABUS.reduce((acc, subj) => {
    const s = getSubjectStats(subj);
    return {
      completed: acc.completed + s.completed,
      total: acc.total + s.total,
      pyqDone: acc.pyqDone + s.pyqDone
    };
  }, { completed: 0, total: 0, pyqDone: 0 });

  const overallPercent = overallStats.total > 0 
    ? Math.round((overallStats.completed / overallStats.total) * 100) 
    : 0;

  // Toggle completion with confetti if finished
  const handleToggleCompleted = (topicId) => {
    const curr = progress[topicId] || {};
    const willBeCompleted = !curr.completed;

    onUpdateTopicProgress(topicId, {
      completed: willBeCompleted,
      completedDate: willBeCompleted ? new Date().toISOString() : null
    });

    if (willBeCompleted) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 }
      });
    }
  };

  const handleToggleRevision = (topicId, revKey) => {
    const curr = progress[topicId] || {};
    onUpdateTopicProgress(topicId, {
      [revKey]: !curr[revKey],
      [`${revKey}Date`]: !curr[revKey] ? new Date().toISOString() : null
    });
  };

  const handleTogglePYQ = (topicId) => {
    const curr = progress[topicId] || {};
    onUpdateTopicProgress(topicId, {
      pyqDone: !curr.pyqDone
    });
  };

  const handleOpenNote = (topicId) => {
    setEditingNoteTopicId(topicId);
    setNoteContent(progress[topicId]?.notes || '');
  };

  const handleSaveNote = () => {
    if (editingNoteTopicId) {
      onUpdateTopicProgress(editingNoteTopicId, { notes: noteContent });
      setEditingNoteTopicId(null);
    }
  };

  // Filter topics
  const filteredTopics = currentSubject.topics.filter(topic => {
    const p = progress[topic.id] || {};
    const matchesSearch = topic.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (filterType === 'completed') return p.completed;
    if (filterType === 'pending') return !p.completed;
    if (filterType === 'high_yield') return topic.weight === 'High';
    return true;
  });

  const subjectStats = getSubjectStats(currentSubject);

  return (
    <div className="space-y-6">

      {/* Top Banner: Master Progress Summary */}
      <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 md:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs uppercase font-bold text-blue-400 tracking-wider">Official Curriculum Matrix</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                GATE 2027 CSE
              </span>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">Syllabus & PYQ Tracker</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Track concept completion, 3-stage revisions, and ExamGoal PYQs across all 12 core branches.
            </p>
          </div>

          {/* Overall percentage summary */}
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 w-full md:w-auto justify-between md:justify-start">
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-medium">Curriculum Solved</div>
                <div className="text-lg font-bold text-white">
                  <span className="text-blue-400">{overallStats.completed}</span>
                  <span className="text-slate-500 font-normal"> / {overallStats.total} topics</span>
                </div>
              </div>

              <div className="text-right pl-4 border-l border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-medium">PYQs Done</div>
                <div className="text-lg font-bold text-emerald-400">
                  {overallStats.pyqDone} <span className="text-xs text-slate-500 font-normal">topics</span>
                </div>
              </div>

              <div className="text-right pl-4 border-l border-slate-800">
                <div className="text-2xl font-black text-cyan-400 font-mono">
                  {overallPercent}%
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="mt-4 w-full h-2 rounded-full bg-slate-800 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 transition-all duration-500 rounded-full"
            style={{ width: `${overallPercent}%` }}
          />
        </div>
      </div>

      {/* Subject Navigation Tabs Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
        {GATE_CSE_SYLLABUS.map((subj) => {
          const stats = getSubjectStats(subj);
          const isSelected = subj.id === selectedSubjectId;

          return (
            <button
              key={subj.id}
              onClick={() => setSelectedSubjectId(subj.id)}
              className={`p-3 rounded-xl border text-left transition-all relative overflow-hidden group ${
                isSelected 
                  ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-blue-500/80 shadow-lg shadow-blue-500/10' 
                  : 'bg-[#0f172a]/70 hover:bg-slate-800/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-200 truncate group-hover:text-white">
                  {subj.short}
                </span>
                <span className={`text-[10px] font-mono font-semibold ${stats.percent === 100 ? 'text-emerald-400' : 'text-blue-400'}`}>
                  {stats.percent}%
                </span>
              </div>

              <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden mb-1">
                <div 
                  className={`h-full transition-all duration-300 ${stats.percent === 100 ? 'bg-emerald-400' : 'bg-blue-500'}`}
                  style={{ width: `${stats.percent}%` }}
                />
              </div>

              <div className="text-[10px] text-slate-500 flex items-center justify-between">
                <span>{stats.completed}/{stats.total}</span>
                <span className="text-slate-400">{subj.weightage.split(' ')[0]}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Subject Detail Card */}
      <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 md:p-6 shadow-xl">
        
        {/* Subject Header & ExamGoal Direct Hub */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-5 border-b border-slate-800 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-300">
                Subject Weightage: {currentSubject.weightage}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-400">
                {currentSubject.topics.length} Chapters / Topics
              </span>
            </div>
            <h3 className="text-xl font-bold text-white mt-1">
              {currentSubject.name}
            </h3>
          </div>

          {/* ExamGoal Direct Practice Button */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <a
              href="https://room.examgoal.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs transition-all shadow-md shadow-emerald-900/30 group w-full md:w-auto"
            >
              <span>Practice {currentSubject.short} on ExamGoal</span>
              <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 my-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={`Search in ${currentSubject.name}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filterType === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({currentSubject.topics.length})
            </button>
            <button
              onClick={() => setFilterType('pending')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filterType === 'pending' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Pending ({currentSubject.topics.length - subjectStats.completed})
            </button>
            <button
              onClick={() => setFilterType('completed')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filterType === 'completed' ? 'bg-emerald-600/30 text-emerald-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Mastered ({subjectStats.completed})
            </button>
            <button
              onClick={() => setFilterType('high_yield')}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                filterType === 'high_yield' ? 'bg-amber-600/30 text-amber-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              High Yield
            </button>
          </div>
        </div>

        {/* Topics List Table */}
        <div className="space-y-2.5 mt-4">
          {filteredTopics.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">
              No topics match your current search or filter.
            </div>
          ) : (
            filteredTopics.map((topic) => {
              const p = progress[topic.id] || {};
              const isDone = p.completed;

              return (
                <div
                  key={topic.id}
                  className={`p-3.5 rounded-xl border transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-3 ${
                    isDone 
                      ? 'bg-slate-900/50 border-emerald-500/20' 
                      : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Topic Title & Badges */}
                  <div className="flex items-start gap-3 flex-1">
                    <button
                      onClick={() => handleToggleCompleted(topic.id)}
                      className="mt-0.5 text-slate-400 hover:text-emerald-400 transition-colors shrink-0"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-400/20" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-600 hover:text-slate-400" />
                      )}
                    </button>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-xs font-semibold ${isDone ? 'line-through text-slate-400' : 'text-slate-200'}`}>
                          {topic.name}
                        </span>
                        
                        {topic.weight === 'High' && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-medium">
                            ★ High Yield
                          </span>
                        )}

                        {p.notes && (
                          <span 
                            onClick={() => handleOpenNote(topic.id)}
                            className="text-[10px] px-1.5 py-0.2 rounded bg-blue-500/10 text-blue-400 cursor-pointer hover:underline"
                          >
                            📝 Notes attached
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                        <span>~{topic.pyqCount} GATE PYQs available</span>
                        {p.completedDate && (
                          <span>&bull; Done {new Date(p.completedDate).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Multi-Stage Revision & PYQ Checkboxes */}
                  <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
                    
                    {/* Rev 1 */}
                    <button
                      onClick={() => handleToggleRevision(topic.id, 'rev1')}
                      title="Revision 1 (Within 3 Days)"
                      className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                        p.rev1 
                          ? 'bg-blue-600/20 text-blue-400 border-blue-500/40' 
                          : 'bg-slate-800 text-slate-500 border-slate-700 hover:text-slate-300'
                      }`}
                    >
                      R1
                    </button>

                    {/* Rev 2 */}
                    <button
                      onClick={() => handleToggleRevision(topic.id, 'rev2')}
                      title="Revision 2 (Within 7 Days)"
                      className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                        p.rev2 
                          ? 'bg-indigo-600/20 text-indigo-400 border-indigo-500/40' 
                          : 'bg-slate-800 text-slate-500 border-slate-700 hover:text-slate-300'
                      }`}
                    >
                      R2
                    </button>

                    {/* Rev 3 */}
                    <button
                      onClick={() => handleToggleRevision(topic.id, 'rev3')}
                      title="Revision 3 (Within 21 Days)"
                      className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                        p.rev3 
                          ? 'bg-purple-600/20 text-purple-400 border-purple-500/40' 
                          : 'bg-slate-800 text-slate-500 border-slate-700 hover:text-slate-300'
                      }`}
                    >
                      R3
                    </button>

                    {/* PYQs Completed Checkbox */}
                    <button
                      onClick={() => handleTogglePYQ(topic.id)}
                      title="Toggle PYQ Completion"
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border flex items-center gap-1 transition-all ${
                        p.pyqDone 
                          ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/40' 
                          : 'bg-slate-800 text-slate-500 border-slate-700 hover:text-slate-300'
                      }`}
                    >
                      {p.pyqDone && <Check className="w-3 h-3" />}
                      PYQs
                    </button>

                    {/* ExamGoal Direct Practice */}
                    <a
                      href="https://room.examgoal.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Open ExamGoal to solve PYQs for ${topic.name}`}
                      className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition-all flex items-center gap-1"
                    >
                      <span className="text-[10px] font-medium hidden sm:inline">ExamGoal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    {/* Notes Modal trigger */}
                    <button
                      onClick={() => handleOpenNote(topic.id)}
                      title="Topic Notes & Formulas"
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                    >
                      <FileEdit className="w-3.5 h-3.5" />
                    </button>

                    {/* Quick Timer Launcher with this topic */}
                    <button
                      onClick={() => onSelectTopicForTimer(currentSubject.id, topic.name)}
                      title="Focus on this topic with Pomodoro"
                      className="p-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-blue-400" />
                    </button>

                  </div>

                  {/* Subtopics Breakdown Accordion */}
                  {topic.subtopics && topic.subtopics.length > 0 && (
                    <div className="w-full mt-2 pt-2 border-t border-slate-800/80">
                      {(() => {
                        const isExpanded = expandedTopics[topic.id];
                        const doneCount = Object.entries(p.subtopicsProgress || {})
                          .filter(([k, v]) => topic.subtopics.includes(k) && v)
                          .length;
                        const totalCount = topic.subtopics.length;
                        const pct = Math.round((doneCount / totalCount) * 100);

                        return (
                          <div>
                            <button
                              onClick={() => toggleExpandTopic(topic.id)}
                              className="flex items-center justify-between w-full text-[11px] font-bold text-slate-400 hover:text-indigo-300 transition-colors py-1 cursor-pointer"
                            >
                              <div className="flex items-center gap-1.5">
                                {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-indigo-400" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                <span>Granular Subtopics ({doneCount} / {totalCount} Mastered)</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[10px] text-slate-500">{pct}%</span>
                                <div className="w-16 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                  <div className="bg-emerald-400 h-full transition-all" style={{ width: `${pct}%` }} />
                                </div>
                              </div>
                            </button>

                            {isExpanded && (
                              <div className="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-2 bg-slate-950/70 p-3 rounded-xl border border-slate-800/90 animate-fade-in">
                                {topic.subtopics.map((sub, sIdx) => {
                                  const isSubDone = p.subtopicsProgress?.[sub];
                                  return (
                                    <div
                                      key={sIdx}
                                      onClick={() => handleToggleSubtopic(topic, sub)}
                                      className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all ${
                                        isSubDone 
                                          ? 'bg-emerald-950/25 border border-emerald-500/20 text-emerald-300' 
                                          : 'hover:bg-slate-900 border border-transparent text-slate-400 hover:text-slate-200'
                                      }`}
                                    >
                                      {isSubDone ? (
                                        <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                      ) : (
                                        <Square className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                                      )}
                                      <span className={`text-[11px] select-none ${isSubDone ? 'line-through text-slate-400' : ''}`}>
                                        {sub}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}

                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Note Editing Modal */}
      {editingNoteTopicId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0f172a] border border-slate-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
            <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <FileEdit className="w-4 h-4 text-blue-400" />
              Notes & Formula Scratchpad
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Save key insights, corner cases, or standard textbook references.
            </p>

            <textarea
              rows={6}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="e.g. Master's theorem case 3 regularity condition: a * f(n/b) <= c * f(n) for c < 1. Don't forget Catalan numbers for BST combinations."
              className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 font-mono outline-none focus:border-blue-500"
            />

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setEditingNoteTopicId(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveNote}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
