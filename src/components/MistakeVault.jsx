import React, { useState } from 'react';
import {
  AlertOctagon,
  PlusCircle,
  CheckCircle2,
  Trash2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Check,
  XCircle,
  Image as ImageIcon,
  ArrowUpDown
} from 'lucide-react';
import { GATE_CSE_SYLLABUS } from '../data/syllabus';
import { getLocalDateKey } from '../utils/storage';
import ConfirmModal from './ConfirmModal';
import {
  answersMatch,
  fetchPyqBankQuestions,
  getApiBase
} from '../utils/pyqBankClient';
import SyncedTimerBar from './SyncedTimerBar';

const CATEGORY_LABELS = {
  silly: { label: 'Silly Slip', color: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  conceptual: { label: 'Conceptual', color: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
  formula: { label: 'Formula', color: 'bg-purple-500/15 text-purple-300 border-purple-500/30' },
  misread: { label: 'Misread', color: 'bg-blue-500/15 text-blue-300 border-blue-500/30' },
  time: { label: 'Time / Guess', color: 'bg-orange-500/15 text-orange-300 border-orange-500/30' }
};

export default function MistakeVault({
  mistakes = [],
  onAddMistake,
  onDeleteMistake,
  onToggleResolveMistake,
  onRecordMistakeAttempt,
  masterTimer
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteMistakeId, setDeleteMistakeId] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('unresolved');
  const [sortBy, setSortBy] = useState('attempts_desc'); // 'attempts_desc' | 'attempts_asc' | 'recent'
  const [expandedId, setExpandedId] = useState(null);

  // Re-Solve to Resolve state
  const [resolvingMistake, setResolvingMistake] = useState(null);
  const [resolvingBankQ, setResolvingBankQ] = useState(null);
  const [resolveInput, setResolveInput] = useState('');
  const [resolveResult, setResolveResult] = useState(null); // null | { ok: bool, msg: string }
  const [showCrop, setShowCrop] = useState(false);

  const [newMistake, setNewMistake] = useState({
    subjectId: 'dbms',
    topicName: '',
    userAnswer: '',
    correctAnswer: '',
    questionSnippet: '',
    category: 'conceptual',
    remedy: ''
  });

  const handleOpenResolveModal = async (mistake) => {
    setResolvingMistake(mistake);
    setResolvingBankQ(null);
    setResolveInput('');
    setResolveResult(null);
    setShowCrop(false);
    if (masterTimer?.onSyncContext) {
      masterTimer.onSyncContext({
        subjectId: mistake.subjectId || 'dbms',
        topicName: mistake.topicName,
        goal: `Re-Solve · ${mistake.topicName}`,
        autoStart: !mistake.resolved
      });
    }
    if (mistake.bankQuestionId) {
      try {
        const res = await fetchPyqBankQuestions({ ids: [mistake.bankQuestionId], limit: 1 });
        if (res?.questions?.[0]) setResolvingBankQ(res.questions[0]);
      } catch {
        // Fallback to snippet prompt
      }
    }
  };

  const handleToggleResolveOption = (optKey) => {
    if (!resolvingBankQ) return;
    if (resolvingBankQ.qType === 'MSQ') {
      const cur = resolveInput ? resolveInput.split(',').map((x) => x.trim()).filter(Boolean) : [];
      const next = cur.includes(optKey) ? cur.filter((x) => x !== optKey) : [...cur, optKey].sort();
      setResolveInput(next.join(', '));
    } else {
      setResolveInput(optKey);
    }
  };

  const handleSubmitResolveAttempt = () => {
    if (!resolvingMistake || !resolveInput.trim()) return;
    const expectedKey = resolvingBankQ?.answer || resolvingMistake.correctAnswer;
    const qType = resolvingBankQ?.qType || 'MCQ';
    const isCorrect = expectedKey ? answersMatch(resolveInput, expectedKey, qType) : false;

    if (onRecordMistakeAttempt) {
      onRecordMistakeAttempt(resolvingMistake.id, {
        answer: resolveInput.trim(),
        isCorrect
      });
    } else if (isCorrect && !resolvingMistake.resolved) {
      onToggleResolveMistake(resolvingMistake.id);
    }

    setResolveResult({
      ok: isCorrect,
      msg: isCorrect
        ? `Correct (${expectedKey})! Error marked Resolved.`
        : `Still wrong (Your: ${resolveInput} vs Key: ${expectedKey || '?'}). Attempt logged & ranked higher.`
    });
  };

  const handleSubmitNew = (e) => {
    e.preventDefault();
    if (!newMistake.questionSnippet || !newMistake.remedy) return;
    onAddMistake({
      id: 'err_' + Date.now(),
      subjectId: newMistake.subjectId,
      topicName: newMistake.topicName || 'General Topic',
      userAnswer: newMistake.userAnswer || undefined,
      correctAnswer: newMistake.correctAnswer || undefined,
      questionSnippet: newMistake.questionSnippet,
      category: newMistake.category,
      remedy: newMistake.remedy,
      attemptCount: 1,
      failCount: 1,
      attemptHistory: [],
      date: getLocalDateKey(),
      resolved: false
    });
    setShowAddModal(false);
    setNewMistake({
      subjectId: 'dbms',
      topicName: '',
      userAnswer: '',
      correctAnswer: '',
      questionSnippet: '',
      category: 'conceptual',
      remedy: ''
    });
  };

  const filtered = mistakes
    .filter((m) => {
      if (filterCategory !== 'all' && m.category !== filterCategory) return false;
      if (filterStatus === 'unresolved' && m.resolved) return false;
      if (filterStatus === 'resolved' && !m.resolved) return false;
      return true;
    })
    .slice()
    .sort((a, b) => {
      if (sortBy === 'attempts_desc') {
        return (b.failCount || b.attemptCount || 1) - (a.failCount || a.attemptCount || 1);
      }
      if (sortBy === 'attempts_asc') {
        return (a.attemptCount || 1) - (b.attemptCount || 1);
      }
      return (b.date || '').localeCompare(a.date || '');
    });

  const unresolvedCount = mistakes.filter((m) => !m.resolved).length;

  return (
    <div className="space-y-5 tab-enter">
      {/* Compact Header */}
      <div className="glass-panel bg-noise-matte rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-400">
            <AlertOctagon className="w-4 h-4" />
            Active Mistake Vault · Re-Solve Required to Clear
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white tracking-tight mt-0.5">
            Error Log ({unresolvedCount} Unresolved)
          </h2>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Log Mistake
        </button>
      </div>

      {/* Filters + Attempt-Wise Sort Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/90 border border-white/10">
          {[
            { id: 'unresolved', label: `Active (${unresolvedCount})` },
            { id: 'all', label: `All (${mistakes.length})` },
            { id: 'resolved', label: `Resolved (${mistakes.length - unresolvedCount})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterStatus === tab.id ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/90 border border-white/10 text-xs text-slate-300">
            <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-200 outline-none cursor-pointer"
            >
              <option value="attempts_desc" className="bg-slate-900">Sort: Most Failed Attempts</option>
              <option value="attempts_asc" className="bg-slate-900">Sort: Fewest Attempts</option>
              <option value="recent" className="bg-slate-900">Sort: Newest First</option>
            </select>
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-white/10 text-xs text-slate-300 outline-none cursor-pointer"
          >
            <option value="all">All Types</option>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Uncluttered Mistake Cards */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-xs text-slate-400">
            No mistakes in this view.
          </div>
        ) : (
          filtered.map((m) => {
            const cat = CATEGORY_LABELS[m.category] || CATEGORY_LABELS.conceptual;
            const subj = GATE_CSE_SYLLABUS.find((s) => s.id === m.subjectId) || { short: m.subjectId };
            const isExpanded = expandedId === m.id;
            const attempts = m.attemptCount || 1;
            const fails = m.failCount || attempts;
            const canReSolve = Boolean(m.bankQuestionId || m.correctAnswer);

            return (
              <div
                key={m.id}
                className={`tactile-card rounded-2xl border transition-all ${
                  m.resolved
                    ? 'bg-slate-900/35 border-emerald-500/20 opacity-75'
                    : fails >= 2
                      ? 'bg-rose-950/20 border-rose-500/35'
                      : 'bg-slate-900/60 border-white/10'
                }`}
              >
                <div className="p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black text-cyan-300">{subj.short}</span>
                      <span className="text-xs font-bold text-white truncate">{m.topicName}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${cat.color}`}>
                        {cat.label}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold border ${
                        fails >= 2
                          ? 'bg-rose-500/20 text-rose-200 border-rose-400/40'
                          : 'bg-white/5 text-slate-300 border-white/10'
                      }`}>
                        Attempts: {attempts} ({fails} fail{fails > 1 ? 's' : ''})
                      </span>
                    </div>

                    {/* Highlighted Error Made */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {(m.userAnswer || m.correctAnswer) ? (
                        <span className="inline-flex items-center gap-1.5 font-mono px-2.5 py-0.5 rounded-lg bg-rose-500/15 text-rose-200 border border-rose-400/25">
                          <span className="font-bold">Your Error:</span> {m.userAnswer || '?'}
                          <span className="text-slate-400">→</span>
                          <span className="text-emerald-300 font-bold">Key: {m.correctAnswer || '?'}</span>
                        </span>
                      ) : (
                        <span className="text-rose-300/90 text-xs line-clamp-1">
                          <strong className="text-rose-400">Error:</strong> {m.questionSnippet}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!m.resolved ? (
                      canReSolve ? (
                        <button
                          onClick={() => handleOpenResolveModal(m)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Re-Solve to Resolve
                        </button>
                      ) : (
                        <button
                          onClick={() => onToggleResolveMistake(m.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-emerald-600/80 text-xs font-bold text-slate-200 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Mark Rule Internalized
                        </button>
                      )
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Resolved
                      </span>
                    )}

                    <button
                      onClick={() => setExpandedId(isExpanded ? null : m.id)}
                      className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 cursor-pointer"
                      title="Expand details"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    <button
                      onClick={() => setDeleteMistakeId(m.id)}
                      className="p-1.5 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-white/10 cursor-pointer"
                      title="Delete mistake"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-white/10 space-y-2 animate-fade-in text-xs">
                    <div className="bg-slate-950/70 rounded-xl p-2.5 border border-white/10 text-slate-300">
                      <span className="text-rose-400 font-bold">Error Context: </span>
                      {m.questionSnippet}
                    </div>
                    <div className="bg-emerald-950/25 rounded-xl p-2.5 border border-emerald-500/20 text-emerald-100">
                      <span className="text-emerald-400 font-bold">2-Line Rule: </span>
                      {m.remedy}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Inline Re-Solve Modal */}
      {resolvingMistake && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0b1120] border border-cyan-500/35 rounded-3xl w-full max-w-2xl p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-black uppercase tracking-wider text-cyan-300">
                Re-Solve to Resolve · {resolvingMistake.topicName}
              </div>
              <div className="flex items-center gap-2">
                <SyncedTimerBar masterTimer={masterTimer} compact showModeSwitch={false} />
                <button onClick={() => setResolvingMistake(null)} className="text-xs text-slate-400 hover:text-white cursor-pointer">
                  Close ✕
                </button>
              </div>
            </div>

            <div className="text-sm text-slate-100 leading-relaxed whitespace-pre-wrap bg-slate-950/60 p-4 rounded-2xl border border-white/10">
              {resolvingBankQ ? resolvingBankQ.stem : resolvingMistake.questionSnippet}
            </div>

            {resolvingBankQ && (
              <div>
                <button
                  onClick={() => setShowCrop(!showCrop)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  {showCrop ? 'Hide Question Crop' : 'View Question Crop'}
                </button>
                {showCrop && (
                  <img
                    src={`${getApiBase()}/api/pyq-bank/question-image/${resolvingBankQ.id}`}
                    alt="Question crop"
                    className="mt-2 rounded-xl border border-white/15 bg-white p-1 max-w-lg"
                  />
                )}
              </div>
            )}

            {resolvingBankQ && Object.keys(resolvingBankQ.options || {}).length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(resolvingBankQ.options).map(([k, txt]) => {
                  const selected = resolvingBankQ.qType === 'MSQ'
                    ? resolveInput.split(',').map((x) => x.trim().toLowerCase()).includes(k)
                    : resolveInput.trim().toLowerCase() === k;
                  return (
                    <button
                      key={k}
                      onClick={() => handleToggleResolveOption(k)}
                      className={`text-left p-3 rounded-xl border text-xs flex items-start gap-2 cursor-pointer ${
                        selected ? 'bg-cyan-500/20 border-cyan-400 text-white' : 'bg-slate-900 border-white/10 text-slate-300'
                      }`}
                    >
                      <span className="font-mono font-bold uppercase text-cyan-300">{k}</span>
                      <span>{txt}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <input
                type="text"
                placeholder="Type your fresh answer..."
                value={resolveInput}
                onChange={(e) => setResolveInput(e.target.value)}
                className="w-full bg-slate-900 border border-white/20 rounded-xl px-4 py-2 text-sm font-mono text-white"
              />
            )}

            <div className="flex justify-end gap-2">
              <button
                onClick={handleSubmitResolveAttempt}
                disabled={!resolveInput.trim()}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
              >
                Verify Re-Attempt
              </button>
            </div>

            {resolveResult && (
              <div className={`rounded-2xl p-4 text-xs space-y-2 border ${
                resolveResult.ok
                  ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                  : 'bg-rose-500/15 border-rose-400/35 text-rose-200'
              }`}>
                <div className="font-bold flex items-center gap-1.5">
                  {resolveResult.ok ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  {resolveResult.msg}
                </div>
                {!resolveResult.ok && (
                  <div className="text-slate-200 bg-slate-950/60 p-2.5 rounded-xl">
                    <strong>Remedy Rule: </strong>{resolvingMistake.remedy}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Mistake Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0f172a] border border-slate-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <AlertOctagon className="w-5 h-5 text-rose-400" />
              Log Mistake
            </h3>
            <form onSubmit={handleSubmitNew} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newMistake.subjectId}
                  onChange={(e) => setNewMistake({ ...newMistake, subjectId: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                >
                  {GATE_CSE_SYLLABUS.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                <select
                  value={newMistake.category}
                  onChange={(e) => setNewMistake({ ...newMistake, category: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                >
                  {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                placeholder="Topic Name"
                value={newMistake.topicName}
                onChange={(e) => setNewMistake({ ...newMistake, topicName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Your Wrong Ans"
                  value={newMistake.userAnswer}
                  onChange={(e) => setNewMistake({ ...newMistake, userAnswer: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                />
                <input
                  type="text"
                  placeholder="Correct Key"
                  value={newMistake.correctAnswer}
                  onChange={(e) => setNewMistake({ ...newMistake, correctAnswer: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="What error happened?"
                value={newMistake.questionSnippet}
                onChange={(e) => setNewMistake({ ...newMistake, questionSnippet: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
              <textarea
                rows={2}
                required
                placeholder="2-line remedy rule"
                value={newMistake.remedy}
                onChange={(e) => setNewMistake({ ...newMistake, remedy: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteMistakeId)}
        title="Delete Error Entry"
        message="Delete this mistake permanently?"
        confirmLabel="Delete"
        isDanger={true}
        icon="trash"
        onConfirm={() => {
          if (deleteMistakeId) {
            onDeleteMistake(deleteMistakeId);
            setDeleteMistakeId(null);
          }
        }}
        onCancel={() => setDeleteMistakeId(null)}
      />
    </div>
  );
}
