const fs = require('fs');
const path = require('path');

// Compact fallback subject metadata (mirrors src/data/syllabus.js topic totals & weightage scores)
const SUBJECT_META = {
  em: { name: 'Engineering Mathematics', short: 'EM', topicCount: 9, weightScore: 8 },
  dm: { name: 'Discrete Mathematics', short: 'DM', topicCount: 11, weightScore: 8 },
  dl: { name: 'Digital Logic', short: 'DL', topicCount: 7, weightScore: 6 },
  coa: { name: 'COA', short: 'COA', topicCount: 8, weightScore: 9 },
  ds: { name: 'C & Data Structures', short: 'PDS', topicCount: 9, weightScore: 10 },
  algo: { name: 'Algorithms', short: 'ALGO', topicCount: 8, weightScore: 8 },
  toc: { name: 'Theory of Computation', short: 'TOC', topicCount: 7, weightScore: 8 },
  cd: { name: 'Compiler Design', short: 'CD', topicCount: 7, weightScore: 5 },
  os: { name: 'Operating Systems', short: 'OS', topicCount: 8, weightScore: 9 },
  dbms: { name: 'Databases (DBMS)', short: 'DBMS', topicCount: 6, weightScore: 8 },
  cn: { name: 'Computer Networks', short: 'CN', topicCount: 7, weightScore: 9 },
  ga: { name: 'General Aptitude', short: 'GA', topicCount: 4, weightScore: 15 }
};

function getIstParts(now = new Date()) {
  const istStr = now.toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' });
  const [date, time] = istStr.split(' ');
  const hm = time.slice(0, 5);
  const target = new Date('2027-02-06T09:30:00+05:30').getTime();
  const daysToGate = Math.max(0, Math.ceil((target - now.getTime()) / (1000 * 60 * 60 * 24)));
  return { date, hm, iso: `${date}T${time}+05:30`, daysToGate };
}

function loadSyllabusTopicMap(syllabusFilePath) {
  const result = {};
  try {
    if (syllabusFilePath && fs.existsSync(syllabusFilePath)) {
      const raw = fs.readFileSync(syllabusFilePath, 'utf8');
      const subjRegex = /^\s{4}id:\s*"([^"]+)"[\s\S]*?(?=^\s{4}id:|^\s*\];)/gm;
      let m;
      while ((m = subjRegex.exec(raw)) !== null) {
        const sid = m[1];
        const topics = [];
        const tRegex = /^\s{8}id:\s*"([^"]+)"[\s\S]*?name:\s*"([^"]+)"/gm;
        let tm;
        while ((tm = tRegex.exec(m[0])) !== null) {
          topics.push({ id: tm[1], name: tm[2] });
        }
        result[sid] = topics;
      }
    }
  } catch {
    // Fallback cleanly to SUBJECT_META counts
  }
  return result;
}

function hasMeaningfulProgress(data) {
  if (!data || typeof data !== 'object') return false;
  const logDays = Object.keys(data.logs || {}).length;
  const progCount = Object.keys(data.progress || {}).length;
  const oneShots = (data.oneShots || []).length;
  const sprints = (data.pyqSprints || []).some((q) => q.status && q.status !== 'pending');
  return logDays > 0 || progCount > 5 || oneShots > 0 || sprints;
}

const LOGS_REPAIR_VERSION = 2;

const isStopwatchMode = (mode) => /stopwatch|deep\s*work/i.test(String(mode || ''));

function dedupeDaySessions(sessions = []) {
  if (!Array.isArray(sessions) || sessions.length === 0) return [];
  const valid = sessions.filter((s) => s && Number(s.durationSeconds) > 0);
  const asc = [...valid].sort((a, b) => Date.parse(a.timestamp || 0) - Date.parse(b.timestamp || 0));

  const seenIds = new Set();
  const kept = [];

  for (const s of asc) {
    if (s.id && seenIds.has(s.id)) continue;
    const dur = Math.round(Number(s.durationSeconds));
    const ts = Date.parse(s.timestamp || 0);
    const sw = isStopwatchMode(s.mode);
    const isFinishCall = s.mode === 'Stopwatch Deep Work';

    if (isFinishCall && kept.length > 0) {
      const priorSwSum = kept.filter((k) => isStopwatchMode(k.mode)).reduce((a, k) => a + k.durationSeconds, 0);
      const hasCumulMatch = asc.some((other) => other !== s && other.mode === 'Deep Work (Stopwatch)'
        && Math.abs(Date.parse(other.timestamp || 0) - ts) <= 5000
        && (Math.round(Number(other.durationSeconds)) === dur
          || priorSwSum + Math.round(Number(other.durationSeconds)) === dur
          || kept.some((k) => isStopwatchMode(k.mode) && k.durationSeconds + Math.round(Number(other.durationSeconds)) === dur)));
      if (hasCumulMatch) continue;
    }

    const isDupe = kept.some((prev) => {
      const prevDur = Math.round(Number(prev.durationSeconds));
      if (prevDur !== dur) return false;
      const prevTs = Date.parse(prev.timestamp || 0);
      const dt = Math.abs(ts - prevTs);
      const sameModeFamily = sw === isStopwatchMode(prev.mode);
      if (sameModeFamily && dt <= 5000 && (s.mode || '') !== 'Offline / Manual Log' && (prev.mode || '') !== 'Offline / Manual Log') {
        return true;
      }
      if (sw && isStopwatchMode(prev.mode) && isFinishCall && dur >= 60 && dt < dur * 1000) {
        return true;
      }
      return false;
    });

    if (isDupe) continue;
    if (s.id) seenIds.add(s.id);
    kept.push({ ...s, durationSeconds: dur });
  }

  return kept.sort((a, b) => Date.parse(b.timestamp || 0) - Date.parse(a.timestamp || 0));
}

function dedupeStudyLogs(logs = {}) {
  const out = {};
  for (const [dateKey, entry] of Object.entries(logs || {})) {
    if (!entry || typeof entry !== 'object') continue;
    const sessions = dedupeDaySessions(entry.sessions || []);
    const totalSeconds = sessions.length > 0
      ? sessions.reduce((acc, s) => acc + (Number(s.durationSeconds) || 0), 0)
      : Number(entry.totalSeconds || 0);
    out[dateKey] = { totalSeconds, sessions };
  }
  return out;
}

function mergeSafePreservingProgress(existing, incoming) {
  if (!existing) return incoming;
  if (!incoming) return existing;
  const existingLogsVer = Number(existing.logsVersion || 0);
  const incomingLogsVer = Number(incoming.logsVersion || 0);
  const existingLogs = existing.logs || {};
  const incomingLogs = incoming.logs || {};

  let mergedLogs;
  if (existingLogsVer >= LOGS_REPAIR_VERSION && incomingLogsVer < existingLogsVer) {
    mergedLogs = dedupeStudyLogs(existingLogs);
  } else if (incomingLogsVer > existingLogsVer) {
    mergedLogs = dedupeStudyLogs(incomingLogs);
  } else {
    mergedLogs = { ...existingLogs };
    for (const [k, v] of Object.entries(incomingLogs)) {
      const prevSecs = mergedLogs[k]?.totalSeconds || 0;
      const nextSecs = v?.totalSeconds || 0;
      if (!mergedLogs[k] || nextSecs >= prevSecs) {
        mergedLogs[k] = v;
      }
    }
    mergedLogs = dedupeStudyLogs(mergedLogs);
  }

  const mergedProgress = { ...(existing.progress || {}) };
  for (const [tid, ip] of Object.entries(incoming.progress || {})) {
    const lp = mergedProgress[tid];
    if (!lp) {
      mergedProgress[tid] = ip;
    } else {
      mergedProgress[tid] = {
        ...lp,
        ...ip,
        completed: Boolean(lp.completed || ip.completed),
        r1: Boolean(lp.r1 || ip.r1),
        r2: Boolean(lp.r2 || ip.r2),
        r3: Boolean(lp.r3 || ip.r3)
      };
    }
  }

  return {
    ...existing,
    ...incoming,
    logsVersion: Math.max(existingLogsVer, incomingLogsVer, LOGS_REPAIR_VERSION),
    logs: Object.keys(mergedLogs).length > 0 ? mergedLogs : dedupeStudyLogs(incoming.logs || {}),
    progress: Object.keys(mergedProgress).length > 0 ? mergedProgress : (incoming.progress || {}),
    oneShots: (incoming.oneShots?.length || 0) >= (existing.oneShots?.length || 0)
      ? incoming.oneShots
      : existing.oneShots,
    mockTests: (incoming.mockTests?.length || 0) >= (existing.mockTests?.length || 0)
      ? incoming.mockTests
      : existing.mockTests
  };
}

function buildCoachBridge(storeData = {}, { syllabusFilePath, missionPlan = null } = {}) {
  const { date, hm, iso, daysToGate } = getIstParts();
  const topicMap = loadSyllabusTopicMap(syllabusFilePath);
  const progress = storeData.progress || {};
  const logs = storeData.logs || {};
  const pyqs = storeData.pyqSprints || [];
  const mistakes = storeData.mistakes || [];

  const todayLog = logs[date] || { totalSeconds: 0, sessions: [] };
  const todayHours = Number(((todayLog.totalSeconds || 0) / 3600).toFixed(2));
  const dailyGoalHours = Number(missionPlan?.dynamicDailyGoalHours || storeData.settings?.dailyGoalHours || 6);

  const dayRoutine = storeData.routine?.days?.[date] || { blocks: [] };
  const rBlocks = dayRoutine.blocks || [];
  const routineDone = rBlocks.filter((b) => b.status === 'done').length;
  const routinePending = rBlocks.filter((b) => b.status === 'pending' || b.status === 'in_progress').length;
  const routineBehind = rBlocks.filter((b) => b.end <= hm && (b.status === 'pending' || b.status === 'in_progress') && b.category !== 'break').length;

  // Compact per-subject syllabus summary (tiny & ready for continuous AI monitoring!)
  const syllabusSummary = {};
  for (const [sid, meta] of Object.entries(SUBJECT_META)) {
    const topics = topicMap[sid] || [];
    const prefix = `${sid}_`;
    let done = 0;
    let r1 = 0;
    let r2 = 0;
    let r3 = 0;
    const pendingTopics = [];

    if (topics.length > 0) {
      for (const t of topics) {
        const p = progress[t.id] || {};
        if (p.completed) done++;
        else pendingTopics.push(t.name);
        if (p.r1) r1++;
        if (p.r2) r2++;
        if (p.r3) r3++;
      }
    } else {
      for (const [tid, p] of Object.entries(progress)) {
        if (tid.startsWith(prefix)) {
          if (p.completed) done++;
          if (p.r1) r1++;
          if (p.r2) r2++;
          if (p.r3) r3++;
        }
      }
    }
    const total = topics.length || meta.topicCount;
    syllabusSummary[sid] = {
      name: meta.name,
      weight: meta.weightScore,
      done,
      r1,
      r2,
      r3,
      total,
      pct: Math.round((done / Math.max(1, total)) * 100),
      pendingSample: pendingTopics.slice(0, 3)
    };
  }

  let correct = 0;
  let wrong = 0;
  let hint = 0;
  const activeQueue = [];
  for (const q of pyqs) {
    if (q.status === 'correct') correct++;
    else if (q.status === 'wrong') wrong++;
    else if (q.status === 'hint') hint++;
    if (q.status === 'submitted' || q.status === 'stuck_review') {
      activeQueue.push({
        id: q.id,
        bankQuestionId: q.bankQuestionId,
        chapter: q.chapter,
        qNum: q.qNum,
        status: q.status,
        userAnswer: q.userAnswer || '',
        stuckNote: q.stuckNote || '',
        workingScreenshotPath: q.workingScreenshotPath || ''
      });
    }
  }
  const attempted = correct + wrong;
  const unresolvedMistakes = mistakes.filter((m) => !m.resolved);
  const topRepeatedMistakes = unresolvedMistakes
    .slice()
    .sort((a, b) => (b.failCount || b.attemptCount || 1) - (a.failCount || a.attemptCount || 1))
    .slice(0, 6)
    .map((m) => ({
      id: m.id,
      bankQuestionId: m.bankQuestionId,
      subjectId: m.subjectId,
      topicName: m.topicName,
      failCount: m.failCount || m.attemptCount || 1,
      userAnswer: m.userAnswer || '',
      correctAnswer: m.correctAnswer || ''
    }));

  const recentDays = Object.keys(logs)
    .sort()
    .slice(-14)
    .map((d) => ({
      date: d,
      studyHours: Number(((logs[d]?.totalSeconds || 0) / 3600).toFixed(2)),
      sessions: (logs[d]?.sessions || []).length
    }));

  return {
    schemaVersion: 1,
    updatedAtIST: iso,
    daysToGate,
    today: {
      date,
      timeIST: hm,
      studyHours: todayHours,
      dailyGoalHours,
      sessionsCount: (todayLog.sessions || []).length,
      routineDone,
      routinePending,
      routineBehind
    },
    syllabusSummary,
    pyqMetrics: {
      totalTracked: pyqs.length,
      attempted,
      correct,
      wrong,
      hint,
      accuracyPct: attempted > 0 ? Math.round((correct / attempted) * 100) : null,
      unresolvedMistakes: unresolvedMistakes.length,
      topRepeatedMistakes
    },
    activeQueue,
    recentDays
  };
}

function readJsonSafe(filePath, fallback = null) {
  try {
    if (filePath && fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch {}
  return fallback;
}

function writeJsonAtomic(filePath, obj, pretty = true) {
  if (!filePath) return;
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = filePath + '.tmp';
  fs.writeFileSync(tmp, pretty ? JSON.stringify(obj, null, 2) : JSON.stringify(obj), 'utf8');
  fs.renameSync(tmp, filePath);
}

function computeDynamicEodPlan({ storeData, bridge, existingPlan = {}, override = null, trigger = 'manual' }) {
  const { date, iso, daysToGate } = getIstParts();
  const prevGoal = Number(existingPlan?.dynamicDailyGoalHours || storeData?.settings?.dailyGoalHours || 6);

  // Rolling 7-day average excluding today if incomplete
  const pastDays = (bridge.recentDays || []).filter((d) => d.date < date).slice(-7);
  const avg7d = pastDays.length
    ? pastDays.reduce((a, d) => a + d.studyHours, 0) / pastDays.length
    : bridge.today.studyHours;

  // Overall syllabus completion across weighted GATE subjects
  let totalWeight = 0;
  let weightedDone = 0;
  const subjUrgency = [];
  for (const [sid, s] of Object.entries(bridge.syllabusSummary || {})) {
    const remFrac = 1 - (s.pct / 100);
    const revGap = 1 - ((s.r1 || 0) / Math.max(1, s.total));
    const urgency = s.weight * (0.7 * remFrac + 0.3 * revGap);
    totalWeight += s.weight;
    weightedDone += s.weight * (s.pct / 100);
    subjUrgency.push({ sid, name: s.name, pct: s.pct, urgency, pendingSample: s.pendingSample });
  }
  subjUrgency.sort((a, b) => b.urgency - a.urgency);

  const overallSyllabusPct = totalWeight > 0 ? Math.round((weightedDone / totalWeight) * 100) : 0;

  // Smooth dynamic adjustment of daily goal hours (never dropping below 4.0h, capped at 9.0h)
  let nextGoal = prevGoal;
  const todayHrs = bridge.today.studyHours;
  const acc = bridge.pyqMetrics.accuracyPct;
  const accText = acc === null ? 'unmeasured yet' : `${acc}% (${bridge.pyqMetrics.correct}/${bridge.pyqMetrics.attempted})`;

  if (todayHrs >= prevGoal + 0.75 && avg7d >= prevGoal - 0.25) {
    nextGoal = Math.min(8.5, Math.round((prevGoal + 0.5) * 2) / 2);
  } else if (todayHrs < 3.0 && avg7d < prevGoal - 1.5) {
    // Recover softly without demoralizing impossible goals, while protecting 3h streak
    nextGoal = Math.max(4.5, Math.round((prevGoal - 0.5) * 2) / 2);
  } else if (overallSyllabusPct < 55 && daysToGate <= 45) {
    nextGoal = Math.max(nextGoal, 6.5);
  }

  if (override && typeof override.dailyGoalHours === 'number') {
    nextGoal = Math.max(3.5, Math.min(10.0, override.dailyGoalHours));
  }

  const prioritySubjects = Array.isArray(override?.prioritySubjects) && override.prioritySubjects.length
    ? override.prioritySubjects
    : subjUrgency.slice(0, 3).map((x) => x.sid);

  const autoDirectives = [
    `Focus Priority 1: ${subjUrgency[0]?.name || 'DBMS'} (${subjUrgency[0]?.pct ?? 0}% done${subjUrgency[0]?.pendingSample?.length ? ` — next: ${subjUrgency[0].pendingSample[0]}` : ''}).`,
    `Focus Priority 2: ${subjUrgency[1]?.name || 'General Aptitude'} (${subjUrgency[1]?.pct ?? 0}% done) + daily 30-min speed lock.`,
    bridge.pyqMetrics.unresolvedMistakes > 0
      ? `Re-Solve ${bridge.pyqMetrics.unresolvedMistakes} unresolved Mistake Vault item(s) before starting fresh chapters.`
      : 'Keep Mistake Vault clear by logging & re-solving every wrong/hint question.',
    acc !== null && acc < 65
      ? `PYQ accuracy is ${accText}; slow down verification steps before clicking Check.`
      : `PYQ accuracy is ${accText}; maintain 3-min/question tempo and finish assigned blocks.`
  ];

  const directives = Array.isArray(override?.directives) && override.directives.length
    ? override.directives
    : autoDirectives;

  const verdict = override?.eodVerdict || (
    `EOD (${date}): Studied ${todayHrs}h / ${prevGoal}h target · 7d avg ${avg7d.toFixed(1)}h · ` +
    `Syllabus ${overallSyllabusPct}% · PYQ accuracy ${accText} · Dynamic goal -> ${nextGoal}h.`
  );

  const prevHistory = Array.isArray(existingPlan?.eodHistory) ? existingPlan.eodHistory : [];
  const filteredHistory = prevHistory.filter((h) => h.date !== date);
  const nextEntry = {
    date,
    refreshedAtIST: iso,
    trigger,
    studyHours: todayHrs,
    accuracyPct: acc,
    overallSyllabusPct,
    adjustedDailyGoalHours: nextGoal,
    prioritySubjects,
    verdict,
    directives
  };

  return {
    schemaVersion: 1,
    lastEodDate: date,
    lastEodRefreshAt: iso,
    eodRefreshHour: existingPlan?.eodRefreshHour || '22:30',
    daysToGate,
    overallSyllabusPct,
    dynamicDailyGoalHours: nextGoal,
    prioritySubjects,
    verdict,
    directives,
    nextDayDate: override?.nextDayDate || '',
    focusLabel: override?.focusLabel || `Dynamic Focus: ${prioritySubjects.map((s) => SUBJECT_META[s]?.short || s.toUpperCase()).join(' + ')}`,
    eodHistory: [nextEntry, ...filteredHistory].slice(0, 30)
  };
}

module.exports = {
  SUBJECT_META,
  LOGS_REPAIR_VERSION,
  getIstParts,
  hasMeaningfulProgress,
  dedupeDaySessions,
  dedupeStudyLogs,
  mergeSafePreservingProgress,
  buildCoachBridge,
  readJsonSafe,
  writeJsonAtomic,
  computeDynamicEodPlan
};
