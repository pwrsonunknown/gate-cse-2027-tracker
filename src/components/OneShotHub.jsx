import React, { useState } from 'react';
import { 
  Play, 
  Plus, 
  ExternalLink, 
  CheckCircle2, 
  Clock, 
  BookOpen, 
  Trash2, 
  Sparkles, 
  Video, 
  CheckSquare, 
  Square, 
  Tag, 
  Search, 
  Filter, 
  Flame, 
  Award,
  RotateCcw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { GATE_CSE_SYLLABUS } from '../data/syllabus';
import ConfirmModal from './ConfirmModal';

export default function OneShotHub({
  oneShots = [],
  onAddOneShot,
  onDeleteOneShot,
  onBatchTickSubtopics,
  onResetOneShotProgress,
  progress = {}
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubtopicModalVideo, setActiveSubtopicModalVideo] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [resetCandidate, setResetCandidate] = useState(null);

  // Add Form State
  const [formTitle, setFormTitle] = useState('');
  const [formChannel, setFormChannel] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [formSubjectId, setFormSubjectId] = useState('dm');
  const [formDuration, setFormDuration] = useState('');
  const [formSelectedSubtopics, setFormSelectedSubtopics] = useState([]);
  const [formNotes, setFormNotes] = useState('');

  const currentSubjectObj = GATE_CSE_SYLLABUS.find(s => s.id === formSubjectId) || GATE_CSE_SYLLABUS[0];
  const allSubtopicsInSubject = currentSubjectObj.topics.flatMap(t => t.subtopics || []);

  const handleSelectAllSubtopics = () => {
    setFormSelectedSubtopics([...allSubtopicsInSubject]);
  };

  const handleClearAllSubtopics = () => {
    setFormSelectedSubtopics([]);
  };

  const handleToggleFormSubtopic = (sub) => {
    if (formSelectedSubtopics.includes(sub)) {
      setFormSelectedSubtopics(formSelectedSubtopics.filter(s => s !== sub));
    } else {
      setFormSelectedSubtopics([...formSelectedSubtopics, sub]);
    }
  };

  const handleSubmitAdd = (e) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    const newOneShot = {
      id: `oneshot_${Date.now()}`,
      title: formTitle.trim(),
      channel: formChannel.trim() || 'Educational Channel',
      url: formUrl.trim(),
      subjectId: formSubjectId,
      subjectName: currentSubjectObj.name,
      duration: formDuration.trim() || 'One-Shot Marathon',
      subtopics: formSelectedSubtopics.length > 0 ? formSelectedSubtopics : allSubtopicsInSubject,
      notes: formNotes.trim(),
      watched: false,
      addedAt: new Date().toISOString()
    };

    onAddOneShot(newOneShot);
    setShowAddModal(false);
    resetForm();
  };

  const resetForm = () => {
    setFormTitle('');
    setFormChannel('');
    setFormUrl('');
    setFormDuration('');
    setFormSelectedSubtopics([]);
    setFormNotes('');
  };

  // Filtered List
  const filteredOneShots = oneShots.filter(video => {
    const matchesSubject = selectedSubjectFilter === 'all' || video.subjectId === selectedSubjectFilter;
    const matchesSearch = searchQuery === '' || 
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      video.channel.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.subjectName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  // Handle batch subtopic tick
  const handleConfirmBatchTick = (video, stage = 'r1') => {
    onBatchTickSubtopics(video.subjectId, video.subtopics, stage);
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    setActiveSubtopicModalVideo(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/20 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-indigo-400 font-bold mb-1">
            <Video className="w-4 h-4 text-indigo-400" />
            <span>High-Yield Subject Marathons & Rapid Revision</span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Dedicated One-Shot Video Arena
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Store and organize full-length YouTube One-Shot marathon lectures (e.g. Unacademy, Gate Smashers, Amit Khurana). 
            When you finish a marathon, 1-click batch-ticks all covered subtopics in your GATE CSE 2027 revision queue!
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add One-Shot Video</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0f172a] p-4 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search by lecture title, educator, or topic..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder-slate-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={selectedSubjectFilter}
            onChange={(e) => setSelectedSubjectFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-300 outline-none cursor-pointer"
          >
            <option value="all">All GATE CSE Subjects ({oneShots.length})</option>
            {GATE_CSE_SYLLABUS.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* One-Shots Grid or Empty State */}
      {filteredOneShots.length === 0 ? (
        <div className="p-12 rounded-3xl bg-[#0f172a] border border-slate-800 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
            <Video className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-white mb-1">
            No One-Shot Videos Added Yet
          </h3>
          <p className="text-xs text-slate-400 max-w-md mb-6 leading-relaxed">
            Your One-Shot Arena is currently clean. You can add one-shot videos manually using the button below, or your Chromium/Brave extension will automatically detect educational YouTube channels and prompt you to store them.
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/25 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Your First One-Shot Video</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOneShots.map(video => {
            const subj = GATE_CSE_SYLLABUS.find(s => s.id === video.subjectId) || {};
            return (
              <div 
                key={video.id}
                className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 shadow-lg hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {video.subjectName}
                    </span>
                    <button
                      onClick={() => setDeleteCandidate(video)}
                      className="text-slate-600 hover:text-rose-400 transition-colors p-1"
                      title="Remove from One-Shot Arena"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h3 className="text-sm font-bold text-white line-clamp-2 mt-2" title={video.title}>
                    {video.title}
                  </h3>

                  <div className="text-xs text-slate-400 flex items-center gap-2 mt-2">
                    <span className="font-semibold text-slate-300">{video.channel}</span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1 font-mono text-[11px] text-indigo-300">
                      <Clock className="w-3 h-3" />
                      <span>{video.duration}</span>
                    </span>
                  </div>

                  {video.subtopics && video.subtopics.length > 0 && (
                    <div className="mt-3 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] text-slate-400">
                      <div className="font-semibold text-slate-300 mb-1 flex items-center justify-between">
                        <span>Covered Subtopics ({video.subtopics.length}):</span>
                      </div>
                      <p className="line-clamp-2 text-slate-400 leading-relaxed">
                        {video.subtopics.join(', ')}
                      </p>
                    </div>
                  )}

                  {video.notes && (
                    <p className="mt-2 text-xs italic text-slate-500 line-clamp-1">
                      "{video.notes}"
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 flex-wrap">
                  {video.url ? (
                    <a
                      href={video.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center gap-1.5 transition-all"
                    >
                      <Play className="w-3 h-3 text-red-400 fill-red-400" />
                      <span>Watch</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  ) : <div />}

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setResetCandidate(video)}
                      title="Reset ticked subtopics & revision progress for this video"
                      className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 border border-slate-700 hover:border-rose-500/40 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>

                    <button
                      onClick={() => setActiveSubtopicModalVideo(video)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                    >
                      <CheckSquare className="w-3.5 h-3.5" />
                      <span>Tick for Revision</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Add One-Shot Video */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0f172a] border border-slate-800 rounded-3xl w-full max-w-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Video className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">Add GATE CSE One-Shot Marathon</h3>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-500 hover:text-white p-1 rounded-lg"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmitAdd} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">
                  Video Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GATE 2027 Discrete Mathematics One Shot | Most Important Topics by Vishal Rawtiya"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    Channel / Educator
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Unacademy / Gate Smashers"
                    value={formChannel}
                    onChange={(e) => setFormChannel(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    Duration (approx)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 7 hrs 45 mins"
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    Subject *
                  </label>
                  <select
                    value={formSubjectId}
                    onChange={(e) => {
                      setFormSubjectId(e.target.value);
                      setFormSelectedSubtopics([]);
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-white outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    {GATE_CSE_SYLLABUS.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    YouTube URL (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={formUrl}
                    onChange={(e) => setFormUrl(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Subtopic Checklist for this Subject */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-slate-300 font-bold">
                    Select Covered Subtopics ({formSelectedSubtopics.length} of {allSubtopicsInSubject.length})
                  </label>
                  <div className="flex items-center gap-2 text-[10px]">
                    <button
                      type="button"
                      onClick={handleSelectAllSubtopics}
                      className="text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <span>&bull;</span>
                    <button
                      type="button"
                      onClick={handleClearAllSubtopics}
                      className="text-slate-500 hover:text-slate-300 underline cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="max-h-48 overflow-y-auto bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-1.5">
                  {allSubtopicsInSubject.map((sub, idx) => {
                    const isSelected = formSelectedSubtopics.includes(sub);
                    return (
                      <div
                        key={idx}
                        onClick={() => handleToggleFormSubtopic(sub)}
                        className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer transition-colors ${
                          isSelected ? 'bg-indigo-950/40 text-indigo-200 border border-indigo-800/40' : 'text-slate-400 hover:bg-slate-800'
                        }`}
                      >
                        {isSelected ? (
                          <CheckSquare className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                        )}
                        <span className="text-[11px] select-none">{sub}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">
                  Revision Notes / Important Formulas Mentioned
                </label>
                <textarea
                  rows={2}
                  placeholder="Key concepts or timestamps to remember..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/30 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Save One-Shot</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Batch Tick Subtopics for Revision */}
      {activeSubtopicModalVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0f172a] border-2 border-emerald-500/50 rounded-3xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Batch Tick Subtopics for Revision</h3>
              </div>
              <button 
                onClick={() => setActiveSubtopicModalVideo(null)}
                className="text-slate-500 hover:text-white p-1 rounded-lg"
              >
                &times;
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Marking all <strong className="text-emerald-400">{activeSubtopicModalVideo.subtopics?.length || 0} subtopics</strong> from{" "}
              <strong className="text-white">"{activeSubtopicModalVideo.title}"</strong> as revised in your GATE 2027 curriculum tracker!
            </p>

            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 max-h-48 overflow-y-auto text-xs space-y-1.5">
              {activeSubtopicModalVideo.subtopics?.map((sub, i) => (
                <div key={i} className="flex items-center gap-2 text-slate-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="text-[11px]">{sub}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => handleConfirmBatchTick(activeSubtopicModalVideo, 'r1')}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark R1 (3-Day Retention Check)</span>
              </button>

              <button
                onClick={() => handleConfirmBatchTick(activeSubtopicModalVideo, 'r2')}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark R2 (7-Day Mastery Check)</span>
              </button>

              <button
                onClick={() => handleConfirmBatchTick(activeSubtopicModalVideo, 'r3')}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>Mark R3 (Final Exam Ready)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Deleting One-Shot Video */}
      <ConfirmModal
        isOpen={Boolean(deleteCandidate)}
        title="Delete One-Shot Video"
        message={`Are you sure you want to delete "${deleteCandidate?.title}" from your One-Shot Arena? This will permanently remove the video record.`}
        confirmLabel="Delete Video"
        isDanger={true}
        icon="trash"
        onConfirm={() => {
          if (deleteCandidate) {
            onDeleteOneShot(deleteCandidate.id);
            setDeleteCandidate(null);
          }
        }}
        onCancel={() => setDeleteCandidate(null)}
      />

      {/* Confirmation Modal for Resetting One-Shot Progress */}
      <ConfirmModal
        isOpen={Boolean(resetCandidate)}
        title="Reset One-Shot Progress"
        message={`Are you sure you want to reset all ticked revision subtopics for "${resetCandidate?.title}"? All progress marked from this video will be cleared.`}
        confirmLabel="Reset Progress"
        cancelLabel="Keep Progress"
        isDanger={false}
        icon="reset"
        onConfirm={() => {
          if (resetCandidate && onResetOneShotProgress) {
            onResetOneShotProgress(resetCandidate);
            setResetCandidate(null);
          }
        }}
        onCancel={() => setResetCandidate(null)}
      />

    </div>
  );
}
