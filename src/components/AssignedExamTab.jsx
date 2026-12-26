import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  XCircle,
  Clock,
  Timer,
  AlertTriangle,
  Image as ImageIcon,
  Upload,
  ClipboardPaste,
  Send,
  Copy,
  Check,
  PlayCircle,
  ExternalLink,
  FileText,
  BookmarkPlus,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import {
  answersMatch,
  getApiBase,
  openLinkSafe,
  fetchPyqBankQuestions,
  uploadWorkingScreenshot,
  blobToDataUrl,
  readClipboardImageDataUrl,
  buildVideoAndGoLinks,
  buildMistakeEntry,
  askCoachApi
} from '../utils/pyqBankClient';
import SyncedTimerBar from './SyncedTimerBar';
import { getLocalDateKey } from '../utils/storage';

const STATUS_BADGE = {
  correct: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
  wrong: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
  hint: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
  stuck_review: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/40',
  submitted: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
  pending: 'bg-slate-800 text-slate-300 border-white/15'
};

export default function AssignedExamTab({
  routine,
  selectedBlockId,
  onSelectBlockId,
  pyqSprints = [],
  mistakes = [],
  onUpdatePyqs,
  onCompleteExamBlock,
  onAddMistake,
  onAddMistakesBatch,
  onOpenMistakeVault,
  masterTimer
}) {
  const { activeDateKey, todayBlocks } = useMemo(() => {
    const days = routine?.days || {};
    const todayKey = getLocalDateKey();
    const latestKey = Object.keys(days).sort().pop();
    const resolvedKey = days[todayKey] ? todayKey : (latestKey && days[latestKey] ? latestKey : '2026-12-24');
    const dayObj = days[resolvedKey] || days['2026-12-24'];
    const blocks = (dayObj?.blocks || []).filter((b) => Array.isArray(b.assignedBankIds) && b.assignedBankIds.length > 0);
    return { activeDateKey: resolvedKey, todayBlocks: blocks };
  }, [routine]);

  const firstPendingBlock = todayBlocks.find((b) => b.status === 'in_progress' || b.status === 'pending') || todayBlocks[0];
  const activeBlockId = selectedBlockId || firstPendingBlock?.id || '';
  const activeBlock = todayBlocks.find((b) => b.id === activeBlockId) || todayBlocks[0] || null;
  const assignedIdsKey = (activeBlock?.assignedBankIds || []).join(',');

  const [bankQs, setBankQs] = useState([]);
  const [activeQIdx, setActiveQIdx] = useState(0);
  const [answerDraft, setAnswerDraft] = useState('');
  const [qSeconds, setQSeconds] = useState(0);
  const [showCrop, setShowCrop] = useState(false);
  const [showFullPage, setShowFullPage] = useState(false);
  const [stuckNote, setStuckNote] = useState('');
  const [ssPreview, setSsPreview] = useState('');
  const [uploadingSs, setUploadingSs] = useState(false);
  const [pasteFeedback, setPasteFeedback] = useState(null);
  const [isDraggingSs, setIsDraggingSs] = useState(false);
  const [copiedPing, setCopiedPing] = useState(false);
  const [submittingCoach, setSubmittingCoach] = useState(false);
  const [coachReplyNotice, setCoachReplyNotice] = useState(null);
  const [submittedExams, setSubmittedExams] = useState({});
  const windowPasteRef = useRef(null);
  const prevLoadedBlockIdRef = useRef('');

  const sprintByBankId = useMemo(() => {
    const m = new Map();
    for (const q of pyqSprints) {
      if (q.bankQuestionId) m.set(q.bankQuestionId, q);
      if (q.id) m.set(q.id, q);
    }
    return m;
  }, [pyqSprints]);

  // Load bank questions for the active scheduled task
  useEffect(() => {
    let alive = true;
    async function loadAssigned() {
      if (!activeBlock?.assignedBankIds?.length) {
        setBankQs([]);
        return;
      }
      try {
        const res = await fetchPyqBankQuestions({ ids: activeBlock.assignedBankIds, limit: 100 });
        if (!alive) return;
        const order = new Map(activeBlock.assignedBankIds.map((id, i) => [id, i]));
        const sorted = (res.questions || []).slice().sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99));
        setBankQs(sorted);
        const isBlockSwitch = prevLoadedBlockIdRef.current !== activeBlock.id;
        prevLoadedBlockIdRef.current = activeBlock.id;
        if (isBlockSwitch) {
          const firstUnsolved = sorted.findIndex((q) => {
            const st = sprintByBankId.get(q.id)?.status;
            return !st || st === 'pending' || st === 'hint' || st === 'stuck_review';
          });
          setActiveQIdx(firstUnsolved >= 0 ? firstUnsolved : 0);
        } else {
          setActiveQIdx((idx) => (idx < sorted.length ? idx : 0));
        }
      } catch {
        // Offline fallback
      }
    }
    loadAssigned();
    return () => { alive = false; };
  }, [activeBlock?.id, assignedIdsKey]);

  const currentBankQ = bankQs[activeQIdx] || null;
  const currentSprint = currentBankQ ? sprintByBankId.get(currentBankQ.id) : null;
  const currentStatus = currentSprint?.status || 'pending';
  const submittedExamInfo = activeBlock?.id ? submittedExams[activeBlock.id] : null;
  const isExamSubmitted = Boolean(submittedExamInfo);

  useEffect(() => {
    setAnswerDraft(currentSprint?.userAnswer || '');
    setStuckNote(currentSprint?.stuckNote || '');
    setSsPreview('');
    setPasteFeedback(null);
    setCoachReplyNotice(null);
    setShowCrop(Boolean(currentBankQ?.hasDiagram));
    setShowFullPage(false);
    setQSeconds(0);
    if (currentBankQ && masterTimer?.onSyncContext) {
      const st = sprintByBankId.get(currentBankQ.id)?.status;
      const isUnsolved = !st || st === 'pending' || st === 'hint' || st === 'stuck_review';
      masterTimer.onSyncContext({
        subjectId: currentBankQ.subjectId || activeBlock?.subjectId || 'dbms',
        topicName: currentBankQ.chapterTitle,
        goal: `${activeBlock?.title || currentBankQ.chapterTitle} · Q${currentBankQ.qNum}`,
        autoStart: isUnsolved
      });
    }
  }, [currentBankQ?.id]);

  // 3-minute timer per active unsolved question (synced with Master Study Timer when Sync ON)
  useEffect(() => {
    if (!currentBankQ || isExamSubmitted || currentStatus === 'correct' || currentStatus === 'wrong') return;
    if (masterTimer?.autoSyncPyqTimer && !masterTimer?.isTimerRunning) return;
    const t = setInterval(() => setQSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [currentBankQ?.id, currentStatus, isExamSubmitted, masterTimer?.autoSyncPyqTimer, masterTimer?.isTimerRunning]);

  // Upsert a sprint record for this bank question
  const upsertSprintRecord = (patch) => {
    if (!currentBankQ) return;
    const now = new Date().toISOString();
    const existing = sprintByBankId.get(currentBankQ.id);
    if (existing) {
      const next = pyqSprints.map((item) =>
        item.id === existing.id ? { ...item, ...patch, updatedAt: now } : item
      );
      onUpdatePyqs(next);
    } else {
      const created = {
        id: `sprint_${currentBankQ.id}`,
        bankQuestionId: currentBankQ.id,
        routineBlockId: activeBlock?.id || null,
        subjectId: currentBankQ.subjectId,
        chapter: currentBankQ.chapterTitle,
        round: activeBlock?.title || 'Assigned Exam',
        qNum: currentBankQ.qNum,
        bookPage: currentBankQ.bookPage,
        pdfPage: currentBankQ.pdfPage,
        qType: currentBankQ.qType,
        topicTag: (currentBankQ.stem || '').slice(0, 90),
        officialAnswer: currentBankQ.answer,
        userAnswer: '',
        confidence: 'confident',
        status: 'pending',
        coachFeedback: '',
        attempts: 0,
        ...patch,
        updatedAt: now
      };
      onUpdatePyqs([...pyqSprints, created]);
    }
  };

  const handleToggleOption = (optKey) => {
    if (!currentBankQ) return;
    if (currentBankQ.qType === 'MSQ') {
      const cur = answerDraft ? answerDraft.split(',').map((x) => x.trim()).filter(Boolean) : [];
      const next = cur.includes(optKey) ? cur.filter((x) => x !== optKey) : [...cur, optKey].sort();
      setAnswerDraft(next.join(', '));
    } else {
      setAnswerDraft(optKey);
    }
  };

  const handleCheckQuestion = () => {
    if (!currentBankQ || !answerDraft.trim()) return;
    const prevAttempts = currentSprint?.attempts || 0;
    const nextAttempts = prevAttempts + 1;
    const isOk = answersMatch(answerDraft, currentBankQ.answer, currentBankQ.qType);

    if (isOk) {
      upsertSprintRecord({
        userAnswer: answerDraft.trim(),
        status: 'correct',
        attempts: nextAttempts,
        timeSec: qSeconds,
        coachFeedback: `Solved cleanly in ${qSeconds}s (Key: ${currentBankQ.answer}).`
      });
    } else if (nextAttempts === 1 && currentBankQ.hint) {
      upsertSprintRecord({
        userAnswer: answerDraft.trim(),
        status: 'hint',
        attempts: nextAttempts,
        timeSec: qSeconds,
        coachFeedback: currentBankQ.hint
      });
    } else {
      upsertSprintRecord({
        userAnswer: answerDraft.trim(),
        status: 'wrong',
        attempts: nextAttempts,
        timeSec: qSeconds,
        coachFeedback: `Official key: ${currentBankQ.answer}. Review short solution & log mistake.`
      });
    }
  };

  const handleRevealAnswerNow = () => {
    if (!currentBankQ) return;
    upsertSprintRecord({
      userAnswer: answerDraft.trim() || currentSprint?.userAnswer || '',
      status: 'wrong',
      attempts: Math.max(1, currentSprint?.attempts || 1),
      coachFeedback: `Revealed key: ${currentBankQ.answer}.`
    });
  };

  const handleProcessDataUrl = async (dataUrl) => {
    if (!dataUrl || !currentBankQ) return;
    setUploadingSs(true);
    setPasteFeedback(null);
    try {
      setSsPreview(dataUrl);
      const saved = await uploadWorkingScreenshot(currentBankQ.id, dataUrl);
      if (saved?.ok && saved.filePath) {
        upsertSprintRecord({
          userAnswer: answerDraft.trim() || currentSprint?.userAnswer || '',
          status: 'stuck_review',
          workingScreenshotPath: saved.filePath,
          stuckNote: stuckNote.trim() || 'Stuck mid-way — decode my working screenshot via g4gate MCP.'
        });
        setPasteFeedback({ ok: true, msg: 'Screenshot attached & queued for Coach MCP.' });
      } else {
        setPasteFeedback({ ok: false, msg: saved?.error || 'Failed to save screenshot.' });
      }
    } catch (err) {
      setPasteFeedback({ ok: false, msg: err?.message || 'Screenshot upload failed.' });
    } finally {
      setUploadingSs(false);
    }
  };

  const handleProcessScreenshotFile = async (file) => {
    if (!file || !currentBankQ) return;
    setUploadingSs(true);
    try {
      const dataUrl = await blobToDataUrl(file);
      await handleProcessDataUrl(dataUrl);
    } finally {
      setUploadingSs(false);
    }
  };

  const handlePasteButtonClick = async () => {
    if (!currentBankQ || uploadingSs) return;
    setUploadingSs(true);
    setPasteFeedback(null);
    try {
      const res = await readClipboardImageDataUrl();
      if (res?.ok && res.base64DataUrl) {
        await handleProcessDataUrl(res.base64DataUrl);
      } else {
        setPasteFeedback({
          ok: false,
          msg: res?.error || 'No image found on clipboard. Copy/snip your working first.'
        });
      }
    } finally {
      setUploadingSs(false);
    }
  };

  const handlePasteScreenshot = (e) => {
    const items = e.clipboardData?.items || [];
    for (const item of items) {
      if (item.type && item.type.startsWith('image/')) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) handleProcessScreenshotFile(file);
        return true;
      }
    }
    return false;
  };

  windowPasteRef.current = handlePasteScreenshot;

  useEffect(() => {
    const onWinPaste = (e) => {
      if (windowPasteRef.current) windowPasteRef.current(e);
    };
    window.addEventListener('paste', onWinPaste);
    return () => window.removeEventListener('paste', onWinPaste);
  }, []);

  const handleDropScreenshot = (e) => {
    e.preventDefault();
    setIsDraggingSs(false);
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleProcessScreenshotFile(file);
    }
  };

  const handleSyncStuckNoteBlur = () => {
    if (!currentSprint?.workingScreenshotPath) return;
    if ((stuckNote || '').trim() !== (currentSprint.stuckNote || '').trim()) {
      upsertSprintRecord({ stuckNote: stuckNote.trim() });
    }
  };

  const isAlreadyInVault = currentBankQ
    ? mistakes.some((m) => m.bankQuestionId === currentBankQ.id)
    : false;

  const handleSaveMistake = () => {
    if (!currentBankQ || !onAddMistake) return;
    onAddMistake(buildMistakeEntry(currentBankQ, answerDraft || currentSprint?.userAnswer, qSeconds));
  };

  const handleCopyMcpPing = () => {
    if (!currentBankQ) return;
    const msg = currentStatus === 'stuck_review' || currentStatus === 'submitted'
      ? `Check my submitted working/answer on ${currentBankQ.id} (${currentBankQ.chapterTitle} Q${currentBankQ.qNum}) via g4gate MCP`
      : `Grade my ${activeBlock?.title || 'Assigned Exam'} sprint via g4gate MCP`;
    navigator.clipboard.writeText(msg);
    setCopiedPing(true);
    setTimeout(() => setCopiedPing(false), 2000);
  };

  const handleSubmitToCoach = async (requestReveal = false) => {
    if (!currentBankQ || submittingCoach) return;
    setSubmittingCoach(true);
    setCoachReplyNotice(null);
    try {
      const res = await askCoachApi({
        questionId: currentBankQ.id,
        sprintId: currentSprint?.id,
        userAnswer: answerDraft.trim() || currentSprint?.userAnswer || '',
        stuckNote: stuckNote.trim(),
        workingScreenshotPath: currentSprint?.workingScreenshotPath || '',
        requestReveal
      });
      if (res?.ok) {
        upsertSprintRecord({
          userAnswer: answerDraft.trim() || currentSprint?.userAnswer || '',
          stuckNote: stuckNote.trim(),
          status: res.status || (currentSprint?.workingScreenshotPath ? 'stuck_review' : 'submitted'),
          coachFeedback: res.coachFeedback
        });
        if (res.mode === 'mcp_queue') {
          const pingText = `Check my submitted ${currentBankQ.id} (${currentBankQ.chapterTitle} Q${currentBankQ.qNum}) via g4gate MCP`;
          try { await navigator.clipboard.writeText(pingText); } catch {}
          setCoachReplyNotice({
            ok: true,
            mode: 'mcp_queue',
            msg: 'Submitted & copied MCP Ping! Paste in Antigravity chat — the coach reply will auto-appear here when graded (or add a Gemini key in Settings for 2s in-app replies).'
          });
        } else {
          setCoachReplyNotice({ ok: true, mode: 'gemini', msg: 'In-App AI Coach replied below!' });
        }
      } else {
        setCoachReplyNotice({ ok: false, msg: res?.error || 'Could not reach Coach.' });
      }
    } catch (err) {
      setCoachReplyNotice({ ok: false, msg: err?.message || 'Submission failed.' });
    } finally {
      setSubmittingCoach(false);
    }
  };

  const examStats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let otherDone = 0;
    for (const q of bankQs) {
      const st = sprintByBankId.get(q.id)?.status;
      if (st === 'correct') correct += 1;
      else if (st === 'wrong') wrong += 1;
      else if (st === 'submitted' || st === 'stuck_review') otherDone += 1;
    }
    const attempted = correct + wrong + otherDone;
    const unattempted = Math.max(0, bankQs.length - attempted);
    return { total: bankQs.length, attempted, correct, wrong, unattempted };
  }, [bankQs, sprintByBankId]);

  const handleSubmitExam = () => {
    if (!activeBlock || bankQs.length === 0) return;
    // Commit accumulated study seconds cleanly and stop the Master Timer (latches manual pause)
    masterTimer?.onPause?.(true);

    const todayDate = getLocalDateKey();
    const unattemptedEntries = [];
    bankQs.forEach((q, idx) => {
      const sp = sprintByBankId.get(q.id);
      const st = sp?.status;
      const isSolvedOrSubmitted = st === 'correct' || st === 'wrong' || st === 'submitted' || st === 'stuck_review';
      if (isSolvedOrSubmitted) return;
      const alreadyLogged = mistakes.some(
        (m) => m.bankQuestionId === q.id && (!m.resolved || m.date === todayDate)
      );
      if (alreadyLogged) return;
      const isHintOnly = st === 'hint';
      unattemptedEntries.push(
        buildMistakeEntry(q, isHintOnly ? (sp?.userAnswer || 'Unfinished') : 'Unattempted', 0, {
          unattempted: true,
          topicSuffix: isHintOnly ? ' (Unfinished)' : ' (Unattempted)',
          category: isHintOnly ? 'conceptual' : 'time',
          userAnswerOverride: isHintOnly ? (sp?.userAnswer || 'Unfinished') : 'Unattempted',
          idSuffix: idx
        })
      );
    });

    if (unattemptedEntries.length > 0) {
      if (onAddMistakesBatch) {
        onAddMistakesBatch(unattemptedEntries);
      } else if (onAddMistake) {
        unattemptedEntries.forEach((entry) => onAddMistake(entry));
      }
    }

    setSubmittedExams((prev) => ({
      ...prev,
      [activeBlock.id]: {
        submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        loggedUnattemptedCount: unattemptedEntries.length,
        ...examStats
      }
    }));
    const summaryNote = `Exam submitted: ${examStats.attempted}/${examStats.total} attempted (${examStats.correct} correct, ${examStats.wrong} wrong, ${examStats.unattempted} unattempted${unattemptedEntries.length > 0 ? `; ${unattemptedEntries.length} logged to Mistake Vault` : ''}).`;
    onCompleteExamBlock?.(activeDateKey, activeBlock.id, summaryNote);
    try {
      navigator.clipboard.writeText(`Check my ${activeBlock.title} answers via g4gate MCP`);
      setCopiedPing(true);
      setTimeout(() => setCopiedPing(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const links = buildVideoAndGoLinks(currentBankQ);

  return (
    <div className="space-y-6 tab-enter" onPaste={handlePasteScreenshot}>
      {/* Scheduled Task Exam Selector */}
      <div className="glass-panel bg-noise-matte rounded-3xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <Sparkles className="w-4 h-4" />
              Schedule-Linked Exam Mode · Auto-Completes Routine Tasks
            </div>
            <h2 className="text-xl font-bold text-white mt-0.5">Assigned Daily Questions</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            {activeBlock && bankQs.length > 0 && (
              <button
                type="button"
                onClick={handleSubmitExam}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isExamSubmitted
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/45'
                    : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isExamSubmitted ? 'Test Submitted · Timer Stopped' : 'Submit Test & Stop Timer'}
              </button>
            )}
            <button
              onClick={handleCopyMcpPing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl glass-pill hover:bg-white/15 text-xs font-bold text-cyan-200 cursor-pointer"
            >
              {copiedPing ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedPing ? 'Copied Coach Ping' : 'Copy Coach MCP Ping'}
            </button>
          </div>
        </div>

        {/* Task Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {todayBlocks.map((b) => {
            const total = b.assignedBankIds.length;
            const solved = b.assignedBankIds.filter((bid) => {
              const st = sprintByBankId.get(bid)?.status;
              return st === 'correct' || st === 'wrong';
            }).length;
            const isActive = b.id === activeBlock?.id;
            const isDone = b.status === 'done' || solved === total;

            return (
              <button
                key={b.id}
                onClick={() => onSelectBlockId(b.id)}
                className={`text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                  isActive
                    ? 'glass-pill-active text-white'
                    : isDone
                      ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-100'
                      : 'bg-slate-900/60 border-white/10 hover:border-white/25 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-cyan-300 font-bold">{b.start}–{b.end}</span>
                  <span className={isDone ? 'text-emerald-300 font-black' : 'text-slate-400'}>
                    {isDone ? '✓ DONE' : `${solved}/${total}`}
                  </span>
                </div>
                <div className="text-xs font-bold truncate mt-1">{b.title}</div>
                <div className="h-1.5 rounded-full bg-slate-950/60 mt-2 overflow-hidden">
                  <div
                    style={{ width: `${Math.round((solved / total) * 100)}%` }}
                    className={`h-full transition-all duration-500 ${isDone ? 'bg-emerald-400' : 'bg-cyan-400'}`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Exam Submitted Summary Banner */}
      {isExamSubmitted && (
        <div className="rounded-2xl bg-emerald-950/40 border border-emerald-400/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-black text-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
              Test Submitted & Running Timer Stopped ({submittedExamInfo.submittedAt})
            </div>
            <div className="text-xs text-slate-200">
              Score snapshot: <span className="font-bold text-emerald-300">{submittedExamInfo.correct} correct</span> ·{' '}
              <span className="font-bold text-rose-300">{submittedExamInfo.wrong} wrong</span> ·{' '}
              <span className="font-bold text-slate-300">{submittedExamInfo.unattempted} unattempted</span> ({submittedExamInfo.attempted}/{submittedExamInfo.total} answered).
              {submittedExamInfo.loggedUnattemptedCount > 0 && (
                <span className="text-amber-300 font-semibold"> Auto-logged {submittedExamInfo.loggedUnattemptedCount} unattempted Q{submittedExamInfo.loggedUnattemptedCount > 1 ? 's' : ''} to Mistake Vault.</span>
              )}{' '}
              Coach review prompt copied to clipboard.
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenMistakeVault && (submittedExamInfo.loggedUnattemptedCount > 0 || submittedExamInfo.unattempted > 0) && (
              <button
                type="button"
                onClick={onOpenMistakeVault}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/35 text-xs font-bold text-amber-200 cursor-pointer"
              >
                Open Mistake Vault →
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyMcpPing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-xs font-bold text-emerald-200 cursor-pointer"
            >
              {copiedPing ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedPing ? 'Copied Ping' : 'Copy Grade Ping'}
            </button>
          </div>
        </div>
      )}

      {/* Question Palette Strip */}
      {bankQs.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {bankQs.map((q, idx) => {
            const st = sprintByBankId.get(q.id)?.status || 'pending';
            const badge = STATUS_BADGE[st] || STATUS_BADGE.pending;
            const isCur = idx === activeQIdx;
            return (
              <button
                key={q.id}
                onClick={() => setActiveQIdx(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${badge} ${
                  isCur ? 'ring-2 ring-cyan-400 scale-105' : 'opacity-85 hover:opacity-100'
                }`}
              >
                Q{q.qNum}
              </button>
            );
          })}
        </div>
      )}

      {/* Active Question Exam Card */}
      {currentBankQ ? (
        <div className="glass-panel bg-noise-matte rounded-3xl p-5 md:p-6 space-y-5">
          {/* Header & Timer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-black font-mono px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-400/30">
                Q{currentBankQ.qNum} ({activeQIdx + 1}/{bankQs.length})
              </span>
              <span className="text-xs font-bold text-slate-200">{currentBankQ.chapterTitle}</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/5 text-cyan-300 border border-white/10">
                {currentBankQ.qType}
              </span>
              {currentBankQ.gateTag && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-400/25">
                  {currentBankQ.gateTag}
                </span>
              )}
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${STATUS_BADGE[currentStatus]}`}>
                {currentStatus.replace('_', ' ')}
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

          {/* Stem */}
          <div className="text-sm md:text-[15px] text-slate-100 leading-relaxed whitespace-pre-wrap">
            {currentBankQ.stem}
          </div>

          {/* Isolated Single-Question Crop Viewer (Question + Diagram + Options ONLY!) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => { setShowCrop(!showCrop); setShowFullPage(false); }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                  currentBankQ.hasDiagram
                    ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-400/30'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                {showCrop ? 'Hide Question Crop' : `View Question & Diagram Crop (Book p.${currentBankQ.bookPage})`}
              </button>
              {showCrop && (
                <button
                  onClick={() => setShowFullPage(!showFullPage)}
                  className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[11px] font-mono text-slate-400 cursor-pointer"
                >
                  {showFullPage ? 'Switch to Isolated Crop' : 'Fallback: Full Page'}
                </button>
              )}
            </div>
            {(showCrop || showFullPage) && (
              <div className="rounded-2xl overflow-hidden border border-white/15 bg-white p-1.5 max-w-xl animate-fade-in">
                <img
                  src={
                    showFullPage
                      ? `${getApiBase()}/api/pyq-bank/page/${currentBankQ.pdfPage}`
                      : `${getApiBase()}/api/pyq-bank/question-image/${currentBankQ.id}`
                  }
                  alt={`Question ${currentBankQ.qNum}`}
                  className="w-full h-auto rounded-xl"
                />
              </div>
            )}
          </div>

          {/* Interactive Options / NAT Input */}
          {Object.keys(currentBankQ.options || {}).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {Object.entries(currentBankQ.options).map(([key, text]) => {
                const selected = currentBankQ.qType === 'MSQ'
                  ? answerDraft.split(',').map((x) => x.trim().toLowerCase()).includes(key)
                  : answerDraft.trim().toLowerCase() === key;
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
              placeholder="Enter numerical / exact answer..."
              value={answerDraft}
              onChange={(e) => setAnswerDraft(e.target.value)}
              className="w-72 bg-slate-950/80 border border-white/20 rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-cyan-400"
            />
          )}

          {/* Check / Submit / Next Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleCheckQuestion}
                disabled={!answerDraft.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-xs font-bold text-white cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Check Answer
              </button>
              <button
                type="button"
                onClick={() => handleSubmitToCoach(false)}
                disabled={submittingCoach || (!answerDraft.trim() && !stuckNote.trim() && !currentSprint?.workingScreenshotPath)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 disabled:opacity-40 text-xs font-bold text-white shadow-md cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {submittingCoach ? 'Submitting...' : 'Submit to Coach'}
              </button>
              {currentStatus === 'hint' && (
                <button
                  onClick={handleRevealAnswerNow}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-white/15 cursor-pointer"
                >
                  Show Short Answer
                </button>
              )}
              {currentBankQ.shortNotesUrl && (
                <button
                  onClick={() => openLinkSafe(currentBankQ.shortNotesUrl)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl glass-pill hover:bg-white/15 text-xs font-bold text-slate-200 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-emerald-400" />
                  Short Notes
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

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => activeQIdx > 0 && setActiveQIdx(activeQIdx - 1)}
                disabled={activeQIdx === 0}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 text-xs font-bold text-slate-300 cursor-pointer"
              >
                Prev
              </button>
              <button
                onClick={() => activeQIdx + 1 < bankQs.length && setActiveQIdx(activeQIdx + 1)}
                disabled={activeQIdx + 1 >= bankQs.length}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-blue-600/80 hover:bg-blue-500 disabled:opacity-30 text-xs font-bold text-white cursor-pointer"
              >
                Next Q
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleSubmitExam}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isExamSubmitted
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/45'
                    : activeQIdx + 1 >= bankQs.length
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white shadow-lg ring-2 ring-emerald-400/40'
                      : 'bg-emerald-600/85 hover:bg-emerald-500 text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isExamSubmitted ? 'Submitted · Timer Stopped' : 'Submit Test & Stop Timer'}
              </button>
            </div>
          </div>

          {/* Stuck Mid-Way? Upload, Paste, or Drop Tablet Working SS for MCP Coach Hint */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDraggingSs(true); }}
            onDragLeave={() => setIsDraggingSs(false)}
            onDrop={handleDropScreenshot}
            className={`rounded-2xl bg-slate-950/60 border p-4 space-y-3 transition-all ${
              isDraggingSs
                ? 'border-fuchsia-400 bg-fuchsia-950/25 shadow-[0_0_20px_rgba(217,70,239,0.2)]'
                : 'border-fuchsia-500/25'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-fuchsia-300 flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  Stuck Mid-Way? Paste, Drop, or Upload Tablet Working SS
                </div>
                <p className="text-[11px] text-slate-400">
                  Press <kbd className="px-1 py-0.5 rounded bg-white/10 text-slate-200 font-mono text-[10px]">Ctrl+V</kbd> anywhere on this tab, click Paste SS, or drop an image to queue ONLY this question for Antigravity MCP.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePasteButtonClick}
                  disabled={uploadingSs}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600/25 hover:bg-cyan-600/40 disabled:opacity-50 border border-cyan-400/40 text-xs font-bold text-cyan-200 cursor-pointer"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  {uploadingSs ? 'Reading...' : 'Paste SS'}
                </button>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-fuchsia-600/25 hover:bg-fuchsia-600/40 border border-fuchsia-400/35 text-xs font-bold text-fuchsia-200 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingSs ? 'Saving...' : 'Upload Working SS'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleProcessScreenshotFile(e.target.files[0])}
                  />
                </label>
              </div>
            </div>
            {pasteFeedback && (
              <div className={`text-[11px] font-semibold px-3 py-1.5 rounded-xl border ${
                pasteFeedback.ok
                  ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-400/30 text-amber-200'
              }`}>
                {pasteFeedback.msg}
              </div>
            )}
            <input
              type="text"
              placeholder="Optional note: e.g., got stuck checking BCNF on Z(QRS)..."
              value={stuckNote}
              onChange={(e) => setStuckNote(e.target.value)}
              onBlur={handleSyncStuckNoteBlur}
              className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-fuchsia-400"
            />
            {(ssPreview || currentSprint?.workingScreenshotPath) && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-3">
                  {ssPreview && (
                    <img src={ssPreview} alt="Working screenshot preview" className="h-20 rounded-xl border border-white/15" />
                  )}
                  <div className="text-xs text-fuchsia-200 space-y-1">
                    <div className="font-bold">✓ Screenshot attached (`get_stuck_workings`)</div>
                    {currentSprint?.workingScreenshotPath && (
                      <div className="text-[10px] font-mono text-slate-400 truncate max-w-md">
                        {currentSprint.workingScreenshotPath}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSubmitToCoach(false)}
                  disabled={submittingCoach}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 text-xs font-bold text-white cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submittingCoach ? 'Decoding...' : 'Submit SS to Coach'}
                </button>
              </div>
            )}
          </div>

          {/* Live Coach Reply / Antigravity MCP Status */}
          {(coachReplyNotice || currentSprint?.coachFeedback || currentStatus === 'submitted' || currentStatus === 'stuck_review') && (
            <div className={`rounded-2xl border p-4 space-y-2 animate-fade-in ${
              currentStatus === 'correct'
                ? 'bg-emerald-950/35 border-emerald-400/35'
                : currentStatus === 'submitted' || currentStatus === 'stuck_review'
                  ? 'bg-fuchsia-950/30 border-fuchsia-400/40'
                  : 'bg-indigo-950/35 border-indigo-400/35'
            }`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-black uppercase tracking-wider text-fuchsia-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Coach Diagnosis & Answer
                </div>
                <button
                  type="button"
                  onClick={handleCopyMcpPing}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-cyan-200 cursor-pointer"
                >
                  {copiedPing ? '✓ Copied Ping' : 'Copy MCP Ping'}
                </button>
              </div>
              {coachReplyNotice && (
                <div className={`text-[11px] font-semibold px-3 py-1.5 rounded-xl border ${
                  coachReplyNotice.ok
                    ? 'bg-cyan-500/15 border-cyan-400/30 text-cyan-200'
                    : 'bg-rose-500/15 border-rose-400/30 text-rose-200'
                }`}>
                  {coachReplyNotice.msg}
                </div>
              )}
              {currentSprint?.coachFeedback && (
                <p className="text-xs md:text-sm text-slate-100 leading-relaxed whitespace-pre-wrap">
                  {currentSprint.coachFeedback}
                </p>
              )}
            </div>
          )}

          {/* Progressive Feedback Drawer */}
          {currentStatus === 'correct' && (
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/35 p-4 space-y-2 animate-fade-in">
              <div className="flex items-center gap-2 text-sm font-black text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                Correct! (Key: {currentBankQ.answer})
              </div>
              {currentBankQ.solution && <p className="text-xs text-slate-200 leading-relaxed">{currentBankQ.solution}</p>}
            </div>
          )}

          {currentStatus === 'hint' && (
            <div className="rounded-2xl bg-amber-500/15 border border-amber-400/35 p-4 space-y-2 animate-fade-in">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-300">
                <Lightbulb className="w-4 h-4" />
                Hint (Try Again Without Spoiling Answer)
              </div>
              <p className="text-xs md:text-sm text-amber-100 leading-relaxed">{currentSprint?.coachFeedback || currentBankQ.hint}</p>
            </div>
          )}

          {currentStatus === 'wrong' && (
            <div className="rounded-2xl bg-rose-500/10 border border-rose-400/30 p-4 space-y-3 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-black text-rose-300">
                  <XCircle className="w-4 h-4" />
                  Official Key: <span className="font-mono bg-rose-500/20 px-2 py-0.5 rounded">{currentBankQ.answer}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveMistake}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isAlreadyInVault
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                        : 'bg-rose-600 hover:bg-rose-500 text-white'
                    }`}
                  >
                    {isAlreadyInVault ? <Check className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                    {isAlreadyInVault ? '✓ Saved in Mistake Vault' : 'Add to Mistake Vault'}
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

              {currentBankQ.solution && (
                <div className="text-xs text-slate-200 leading-relaxed bg-slate-950/60 rounded-xl p-3 border border-white/10">
                  {currentBankQ.solution}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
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
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
          Select a scheduled task above to load its assigned exam questions.
        </div>
      )}
    </div>
  );
}
