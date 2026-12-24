import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  XCircle,
  BookOpen,
  GraduationCap,
  PlayCircle,
  FileText,
  Search,
  Timer,
  AlertTriangle,
  ArrowRight,
  Image as ImageIcon,
  ExternalLink,
  Check,
  BookmarkPlus,
  Send,
  Sparkles
} from 'lucide-react';
import { GATE_CSE_SYLLABUS } from '../data/syllabus';
import {
  answersMatch,
  getApiBase,
  openLinkSafe,
  fetchPyqBankIndex,
  fetchPyqBankQuestions,
  buildVideoAndGoLinks,
  buildMistakeEntry,
  askCoachApi
} from '../utils/pyqBankClient';
import SyncedTimerBar from './SyncedTimerBar';

export default function PyqSprintPad({
  mistakes = [],
  onAddMistake,
  onOpenMistakeVault,
  masterTimer
}) {
  const [bankIndex, setBankIndex] = useState({ totalChapters: 0, totalQuestions: 0, chapters: [] });
  const [bankSubject, setBankSubject] = useState('dbms');
  const [bankChapter, setBankChapter] = useState('all');
  const [bankSearch, setBankSearch] = useState('');
  const [bankQuestions, setBankQuestions] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [arenaInput, setArenaInput] = useState('');
  const [arenaStage, setArenaStage] = useState('solve'); // 'solve' | 'hint' | 'revealed' | 'correct'
  const [arenaAttempts, setArenaAttempts] = useState(0);
  const [cropMode, setCropMode] = useState('none'); // 'none' | 'crop' | 'page' | 'solution'
  const [qSeconds, setQSeconds] = useState(0);
  const [submittingCoach, setSubmittingCoach] = useState(false);
  const [coachReply, setCoachReply] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchPyqBankIndex()
      .then((idx) => { if (alive && idx) setBankIndex(idx); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let alive = true;
    fetchPyqBankQuestions({
      subjectId: bankSubject,
      chapterId: bankChapter,
      search: bankSearch,
      limit: 150
    })
      .then((res) => {
        if (alive && res?.questions) {
          setBankQuestions(res.questions);
          setActiveIdx(0);
          resetArenaQuestion();
        }
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [bankSubject, bankChapter, bankSearch]);

  const resetArenaQuestion = () => {
    setArenaInput('');
    setArenaStage('solve');
    setArenaAttempts(0);
    setCropMode('none');
    setQSeconds(0);
    setCoachReply(null);
  };

  const activeBankQ = bankQuestions[activeIdx] || null;
  const subjectChapters = (bankIndex.chapters || []).filter((c) => bankSubject === 'all' || c.subjectId === bankSubject);

  useEffect(() => {
    if (!activeBankQ || !masterTimer?.onSyncContext) return;
    masterTimer.onSyncContext({
      subjectId: activeBankQ.subjectId || (bankSubject !== 'all' ? bankSubject : 'dbms'),
      topicName: activeBankQ.chapterTitle,
      goal: `PYQ Bank · ${activeBankQ.chapterTitle} Q${activeBankQ.qNum}`,
      autoStart: arenaStage === 'solve' || arenaStage === 'hint'
    });
  }, [activeBankQ?.id]);

  useEffect(() => {
    if (!bankQuestions.length || arenaStage === 'correct' || arenaStage === 'revealed') return;
    if (masterTimer?.autoSyncPyqTimer && !masterTimer?.isTimerRunning) return;
    const t = setInterval(() => setQSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [bankQuestions.length, arenaStage, activeIdx, masterTimer?.autoSyncPyqTimer, masterTimer?.isTimerRunning]);

  const handleToggleOption = (optKey) => {
    if (!activeBankQ) return;
    if (activeBankQ.qType === 'MSQ') {
      const cur = arenaInput ? arenaInput.split(',').map((x) => x.trim()).filter(Boolean) : [];
      const next = cur.includes(optKey) ? cur.filter((x) => x !== optKey) : [...cur, optKey].sort();
      setArenaInput(next.join(', '));
    } else {
      setArenaInput(optKey);
    }
  };

  const handleCheckArenaAnswer = () => {
    if (!activeBankQ || !arenaInput.trim()) return;
    const ok = answersMatch(arenaInput, activeBankQ.answer, activeBankQ.qType);
    const nextTry = arenaAttempts + 1;
    setArenaAttempts(nextTry);
    if (ok) {
      setArenaStage('correct');
    } else if (nextTry === 1 && activeBankQ.hint) {
      setArenaStage('hint');
    } else {
      setArenaStage('revealed');
    }
  };

  const isAlreadyInVault = activeBankQ
    ? mistakes.some((m) => m.bankQuestionId === activeBankQ.id)
    : false;

  const handleLogToMistakeVault = () => {
    if (!activeBankQ || !onAddMistake) return;
    onAddMistake(buildMistakeEntry(activeBankQ, arenaInput, qSeconds));
  };

  const handleSubmitToCoach = async () => {
    if (!activeBankQ || submittingCoach) return;
    setSubmittingCoach(true);
    try {
      const res = await askCoachApi({
        questionId: activeBankQ.id,
        userAnswer: arenaInput.trim(),
        requestReveal: false
      });
      if (res?.ok) {
        setCoachReply(res);
        if (res.mode === 'mcp_queue') {
          try { await navigator.clipboard.writeText(`Check my submitted ${activeBankQ.id} (${activeBankQ.chapterTitle} Q${activeBankQ.qNum}) via g4gate MCP`); } catch {}
        }
      } else {
        setCoachReply({ ok: false, coachFeedback: res?.error || 'Could not reach Coach.' });
      }
    } catch (err) {
      setCoachReply({ ok: false, coachFeedback: err?.message || 'Submission failed.' });
    } finally {
      setSubmittingCoach(false);
    }
  };

  const links = buildVideoAndGoLinks(activeBankQ);

  return (
    <div className="space-y-6 tab-enter">
      {/* Header */}
      <div className="glass-panel bg-noise-matte rounded-3xl p-5 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300 mb-1">
            <GraduationCap className="w-4 h-4" />
            Full GfG PYQ Book Bank · {bankIndex.totalQuestions || 1927} Questions · {bankIndex.totalChapters || 62} Chapters
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
            Generic Book Practice & Reference Arena
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Continuous non-split stems with isolated per-question diagram crops. For schedule-tracked questions with auto-completion, use <span className="text-cyan-300 font-semibold">Assigned Exam</span>.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-2xl p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <select
          value={bankSubject}
          onChange={(e) => { setBankSubject(e.target.value); setBankChapter('all'); }}
          className="bg-slate-900/90 border border-white/15 rounded-xl px-3 py-2 text-xs font-bold text-white"
        >
          <option value="all">All Subjects ({bankIndex.totalQuestions || 1927} Qs)</option>
          {GATE_CSE_SYLLABUS.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        <select
          value={bankChapter}
          onChange={(e) => setBankChapter(e.target.value)}
          className="bg-slate-900/90 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-200"
        >
          <option value="all">All Chapters ({subjectChapters.length})</option>
          {subjectChapters.map((c) => (
            <option key={c.id} value={c.id}>
              {c.chapterTitle} ({c.questionCount} Qs · p.{c.startBookPage})
            </option>
          ))}
        </select>

        <div className="relative md:col-span-2">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search keyword, GATE year (e.g. 2025), or topic..."
            value={bankSearch}
            onChange={(e) => setBankSearch(e.target.value)}
            className="w-full bg-slate-900/90 border border-white/15 rounded-xl pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {activeBankQ ? (
        <div className="glass-panel bg-noise-matte rounded-3xl p-5 md:p-6 space-y-5">
          {/* Top Meta & 3-Min Timer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-black font-mono px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-400/30">
                {activeIdx + 1} / {bankQuestions.length} · Q{activeBankQ.qNum}
              </span>
              <span className="text-xs font-bold text-slate-200">{activeBankQ.chapterTitle}</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/5 text-cyan-300 border border-white/10">
                {activeBankQ.qType}
              </span>
              {activeBankQ.gateTag && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-400/25">
                  {activeBankQ.gateTag}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
                <BookOpen className="w-3 h-3 text-cyan-400" />
                Book p.{activeBankQ.bookPage}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SyncedTimerBar masterTimer={masterTimer} />
              <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-bold border ${
                qSeconds >= 180
                  ? 'bg-rose-500/20 text-rose-300 border-rose-400/40 animate-pulse'
                  : 'bg-slate-900/80 text-slate-300 border-white/10'
              }`}>
                {qSeconds >= 180 ? <AlertTriangle className="w-3.5 h-3.5" /> : <Timer className="w-3.5 h-3.5 text-cyan-400" />}
                <span>Q Pace {String(Math.floor(qSeconds / 60)).padStart(2, '0')}:{String(qSeconds % 60).padStart(2, '0')}</span>
              </div>
            </div>
          </div>

          <div className="text-sm md:text-[15px] text-slate-100 leading-relaxed whitespace-pre-wrap">
            {activeBankQ.stem}
          </div>

          {/* Isolated Single-Question Crop + Optional Full/Solution Page */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setCropMode(cropMode === 'crop' ? 'none' : 'crop')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                  activeBankQ.hasDiagram
                    ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-400/30'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                {cropMode === 'crop'
                  ? 'Hide Question Crop'
                  : `${activeBankQ.hasDiagram ? 'View Question & Diagram' : 'View Question Crop'} (Isolated)`}
              </button>
              {cropMode !== 'none' && (
                <button
                  onClick={() => setCropMode(cropMode === 'page' ? 'crop' : 'page')}
                  className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[11px] font-mono text-slate-400 cursor-pointer"
                >
                  {cropMode === 'page' ? 'Show Isolated Crop Only' : `Full Page (p.${activeBankQ.bookPage})`}
                </button>
              )}
            </div>
            {cropMode !== 'none' && (
              <div className="rounded-2xl overflow-hidden border border-white/15 bg-white p-1.5 max-w-xl animate-fade-in">
                <img
                  src={
                    cropMode === 'solution' && activeBankQ.solutionPdfPage
                      ? `${getApiBase()}/api/pyq-bank/page/${activeBankQ.solutionPdfPage}`
                      : cropMode === 'page'
                        ? `${getApiBase()}/api/pyq-bank/page/${activeBankQ.pdfPage}`
                        : `${getApiBase()}/api/pyq-bank/question-image/${activeBankQ.id}`
                  }
                  alt={`Q${activeBankQ.qNum}`}
                  className="w-full h-auto rounded-xl"
                />
              </div>
            )}
          </div>

          {Object.keys(activeBankQ.options || {}).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {Object.entries(activeBankQ.options).map(([key, text]) => {
                const selected = activeBankQ.qType === 'MSQ'
                  ? arenaInput.split(',').map((x) => x.trim().toLowerCase()).includes(key)
                  : arenaInput.trim().toLowerCase() === key;
                return (
                  <button
                    key={key}
                    onClick={() => handleToggleOption(key)}
                    className={`text-left p-3.5 rounded-2xl border text-xs md:text-sm transition-all cursor-pointer flex items-start gap-2.5 ${
                      selected
                        ? 'bg-cyan-500/20 border-cyan-400/60 text-white'
                        : 'bg-slate-950/50 border-white/10 hover:border-white/25 text-slate-300'
                    }`}
                  >
                    <span className="font-mono font-black uppercase px-2 py-0.5 rounded bg-white/10 text-cyan-300 shrink-0">
                      {key}
                    </span>
                    <span className="leading-relaxed">{text}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <input
              type="text"
              placeholder="Enter numerical / comma-separated answer..."
              value={arenaInput}
              onChange={(e) => setArenaInput(e.target.value)}
              className="w-72 bg-slate-950/80 border border-white/20 rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-cyan-400"
            />
          )}

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleCheckArenaAnswer}
                disabled={!arenaInput.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Check Answer
              </button>
              <button
                type="button"
                onClick={handleSubmitToCoach}
                disabled={submittingCoach || !arenaInput.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {submittingCoach ? 'Submitting...' : 'Submit to Coach'}
              </button>
              {arenaStage === 'hint' && (
                <button
                  onClick={() => setArenaStage('revealed')}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-white/15 cursor-pointer"
                >
                  Show Short Answer
                </button>
              )}
              {activeBankQ.shortNotesUrl && (
                <button
                  onClick={() => openLinkSafe(activeBankQ.shortNotesUrl)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl glass-pill hover:bg-white/15 text-xs font-bold text-slate-200 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-emerald-400" />
                  Short Notes PDF
                </button>
              )}
              <button
                onClick={() => openLinkSafe(links.yt)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                  links.hasDedicatedVideo
                    ? 'bg-red-600/25 hover:bg-red-600/40 border-red-400/45 text-red-200'
                    : 'bg-white/5 hover:bg-white/15 border-white/10 text-slate-300'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5 text-red-400" />
                {links.hasDedicatedVideo ? `PW Video (${links.pwGateTag})` : 'YT Video Search'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => { if (activeIdx > 0) { setActiveIdx(activeIdx - 1); resetArenaQuestion(); } }}
                disabled={activeIdx === 0}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 text-xs font-bold text-slate-300 cursor-pointer"
              >
                Prev
              </button>
              <button
                onClick={() => { if (activeIdx + 1 < bankQuestions.length) { setActiveIdx(activeIdx + 1); resetArenaQuestion(); } }}
                disabled={activeIdx + 1 >= bankQuestions.length}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-blue-600/80 hover:bg-blue-500 disabled:opacity-30 text-xs font-bold text-white cursor-pointer"
              >
                Next Q
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Coach Reply Card */}
          {coachReply && (
            <div className="rounded-2xl bg-fuchsia-950/30 border border-fuchsia-400/35 p-4 space-y-1.5 animate-fade-in">
              <div className="text-xs font-black uppercase tracking-wider text-fuchsia-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Coach Feedback ({coachReply.mode === 'gemini' ? 'In-App AI' : 'MCP Queued & Copied Ping'})
              </div>
              <p className="text-xs md:text-sm text-slate-100 leading-relaxed whitespace-pre-wrap">
                {coachReply.coachFeedback}
              </p>
            </div>
          )}

          {/* Progressive Feedback */}
          {arenaStage === 'correct' && (
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/35 p-4 space-y-2 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-black text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  Correct! (Key: {activeBankQ.answer}) · Solved in {qSeconds}s
                </div>
                {activeBankQ.solutionPdfPage && (
                  <button
                    onClick={() => setCropMode('solution')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-[11px] font-bold text-emerald-200 cursor-pointer"
                  >
                    <ImageIcon className="w-3 h-3" />
                    Solution Page
                  </button>
                )}
              </div>
              {activeBankQ.solution && <p className="text-xs text-slate-200 leading-relaxed">{activeBankQ.solution}</p>}
            </div>
          )}

          {arenaStage === 'hint' && (
            <div className="rounded-2xl bg-amber-500/15 border border-amber-400/35 p-4 space-y-2 animate-fade-in">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-300">
                <Lightbulb className="w-4 h-4" />
                Wrong on Try 1 — Targeted Hint (Answer Hidden)
              </div>
              <p className="text-xs md:text-sm text-amber-100 leading-relaxed">{activeBankQ.hint}</p>
            </div>
          )}

          {arenaStage === 'revealed' && (
            <div className="rounded-2xl bg-rose-500/10 border border-rose-400/30 p-4 space-y-3 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-black text-rose-300">
                  <XCircle className="w-4 h-4" />
                  Official Answer: <span className="font-mono bg-rose-500/20 px-2 py-0.5 rounded">{activeBankQ.answer || 'Check page'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleLogToMistakeVault}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isAlreadyInVault
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                        : 'bg-rose-600 hover:bg-rose-500 text-white'
                    }`}
                  >
                    {isAlreadyInVault ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                    {isAlreadyInVault ? '✓ Saved to Mistake Vault' : '+ Add to Mistake Vault'}
                  </button>
                  {isAlreadyInVault && onOpenMistakeVault && (
                    <button
                      onClick={onOpenMistakeVault}
                      className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold text-slate-200 cursor-pointer"
                    >
                      Open Vault →
                    </button>
                  )}
                </div>
              </div>

              {activeBankQ.solution && (
                <div className="text-xs text-slate-200 leading-relaxed bg-slate-950/60 rounded-xl p-3 border border-white/10">
                  {activeBankQ.solution}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  onClick={() => openLinkSafe(links.yt)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600/25 hover:bg-red-600/40 border border-red-400/35 text-xs font-bold text-red-200 cursor-pointer"
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  {links.hasDedicatedVideo ? `Exact PW Video (${links.pwGateTag})` : 'YT Video Search'}
                </button>
                <button
                  onClick={() => openLinkSafe(links.go)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/35 border border-blue-400/30 text-xs font-bold text-blue-200 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  GateOverflow
                </button>
                {activeBankQ.solutionPdfPage && (
                  <button
                    onClick={() => setCropMode('solution')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 text-xs font-bold text-amber-200 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Solution Page
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
          No questions matched your filter.
        </div>
      )}
    </div>
  );
}
