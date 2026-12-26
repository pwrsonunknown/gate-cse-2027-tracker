// LocalStorage State Manager with Versioning, Auto-Save, and JSON Export/Import

const STORAGE_KEYS = {
  PROGRESS: 'gate2027_syllabus_progress',
  LOGS: 'gate2027_daily_logs',
  LOGS_VERSION: 'gate2027_logs_version',
  MOCK_TESTS: 'gate2027_mock_tests',
  MISTAKES: 'gate2027_mistakes',
  SETTINGS: 'gate2027_settings',
  ONE_SHOTS: 'gate2027_one_shot_videos',
  ROUTINE: 'gate2027_routine',
  PYQ_SPRINTS: 'gate2027_pyq_sprints',
  COACHING_NOTES: 'gate2027_coaching_notes'
};

export const LOGS_REPAIR_VERSION = 2;

export function getLocalDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  try {
    return d.toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).split(' ')[0];
  } catch {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
}

export function createSessionId() {
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

const isStopwatchMode = (mode) => /stopwatch|deep\s*work/i.test(String(mode || ''));

export function dedupeDaySessions(sessions = []) {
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

    // Handle Finish button cumulative duplicate: earlier pause(s) + Finish cumulative total + remaining delta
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

export function dedupeStudyLogs(logs = {}) {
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

export const STREAK_THRESHOLD_SECONDS = 3 * 3600; // 3 hours = streak counts

export const DEFAULT_SETTINGS = {
  targetGateDate: '2027-02-06T09:30:00', // Approx First Saturday of Feb 2027
  dailyGoalHours: 6,
  adaptiveGoal: true,          // When true, goal is auto-computed from 7-day average
  examGoalStartDate: getLocalDateKey(),
  examGoalTotalDays: 60,
  pomodoroWorkMins: 25,
  pomodoroBreakMins: 5,
  pomodoroLongBreakMins: 15,
  soundEnabled: true,
  ambientVolume: 0.25,
  streakWarningDismissedDate: '' // date string 'YYYY-MM-DD' when warning last dismissed
};

/**
 * Compute today's recommended study goal based on last 7 days performance.
 * If adaptiveGoal is disabled in settings, returns settings.dailyGoalHours.
 *
 * Algorithm:
 *   - Look at previous 7 days (excluding today)
 *   - If < 3 days of data: fall back to settings.dailyGoalHours
 *   - Compute average hours from those days
 *   - If avg >= goal: nudge up by 15 min (max 10h)
 *   - If avg < goal by > 1h: nudge down by 30 min (min 4h)
 *   - Otherwise keep the goal
 *
 * @param {object} logs  - { 'YYYY-MM-DD': { totalSeconds, sessions } }
 * @param {object} settings
 * @returns {number} recommended goal in hours (to 2 decimal precision)
 */
export function computeAdaptiveGoal(logs, settings) {
  if (!settings.adaptiveGoal) return settings.dailyGoalHours || 6;

  const today = getLocalDateKey();
  const pastDays = [];

  for (let i = 1; i <= 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = getLocalDateKey(d);
    if (logs[key] && typeof logs[key].totalSeconds === 'number') {
      pastDays.push(logs[key].totalSeconds);
    }
  }

  const baseGoal = settings.dailyGoalHours || 6;
  const MIN_GOAL = 4;
  const MAX_GOAL = 10;

  if (pastDays.length < 3) return baseGoal; // Not enough data yet

  const avgSeconds = pastDays.reduce((a, b) => a + b, 0) / pastDays.length;
  const avgHours = avgSeconds / 3600;

  let newGoal = baseGoal;
  if (avgHours >= baseGoal) {
    newGoal = Math.min(MAX_GOAL, baseGoal + 0.25); // +15 min
  } else if (baseGoal - avgHours > 1) {
    newGoal = Math.max(MIN_GOAL, baseGoal - 0.5); // -30 min
  }

  return Math.round(newGoal * 4) / 4; // Round to nearest 15 min
}


export function loadStoredData() {
  try {
    const rawProgress = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    const rawLogs = localStorage.getItem(STORAGE_KEYS.LOGS);
    const rawTests = localStorage.getItem(STORAGE_KEYS.MOCK_TESTS);
    const rawMistakes = localStorage.getItem(STORAGE_KEYS.MISTAKES);
    const rawSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    const rawOneShots = localStorage.getItem(STORAGE_KEYS.ONE_SHOTS);
    const rawRoutine = localStorage.getItem(STORAGE_KEYS.ROUTINE);
    const rawPyqs = localStorage.getItem(STORAGE_KEYS.PYQ_SPRINTS);
    const rawNotes = localStorage.getItem(STORAGE_KEYS.COACHING_NOTES);
    const rawLogsVersion = localStorage.getItem(STORAGE_KEYS.LOGS_VERSION);

    return {
      progress: rawProgress ? JSON.parse(rawProgress) : {},
      logs: dedupeStudyLogs(rawLogs ? JSON.parse(rawLogs) : getInitialLogs()),
      logsVersion: rawLogsVersion ? parseInt(rawLogsVersion, 10) : 0,
      mockTests: rawTests ? JSON.parse(rawTests) : getInitialMockTests(),
      mistakes: rawMistakes ? JSON.parse(rawMistakes) : getInitialMistakes(),
      settings: rawSettings ? { ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) } : DEFAULT_SETTINGS,
      oneShots: rawOneShots ? JSON.parse(rawOneShots) : [],
      routine: rawRoutine ? JSON.parse(rawRoutine) : undefined,
      pyqSprints: rawPyqs ? JSON.parse(rawPyqs) : undefined,
      coachingNotes: rawNotes ? JSON.parse(rawNotes) : undefined
    };
  } catch (err) {
    console.error("Failed to load stored GATE tracker data:", err);
    return {
      progress: {},
      logs: getInitialLogs(),
      mockTests: getInitialMockTests(),
      mistakes: getInitialMistakes(),
      settings: DEFAULT_SETTINGS,
      oneShots: []
    };
  }
}

export function saveStoredData(data) {
  try {
    if (data.progress) localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(data.progress));
    if (data.logs) localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(data.logs));
    if (typeof data.logsVersion === 'number') localStorage.setItem(STORAGE_KEYS.LOGS_VERSION, String(data.logsVersion));
    if (data.mockTests) localStorage.setItem(STORAGE_KEYS.MOCK_TESTS, JSON.stringify(data.mockTests));
    if (data.mistakes) localStorage.setItem(STORAGE_KEYS.MISTAKES, JSON.stringify(data.mistakes));
    if (data.settings) localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data.settings));
    if (data.oneShots) localStorage.setItem(STORAGE_KEYS.ONE_SHOTS, JSON.stringify(data.oneShots));
    if (data.routine) localStorage.setItem(STORAGE_KEYS.ROUTINE, JSON.stringify(data.routine));
    if (data.pyqSprints) localStorage.setItem(STORAGE_KEYS.PYQ_SPRINTS, JSON.stringify(data.pyqSprints));
    if (data.coachingNotes) localStorage.setItem(STORAGE_KEYS.COACHING_NOTES, JSON.stringify(data.coachingNotes));
  } catch (err) {
    console.error("Failed to save GATE tracker data:", err);
  }
}

export function exportBackupJSON(allData) {
  const exportPayload = {
    app: "GATE_CSE_2027_TRACKER",
    version: "1.0.0",
    exportedAt: new Date().toISOString(),
    data: allData
  };
  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gate_cse_2027_backup_${getLocalDateKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importBackupJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed.data) {
          saveStoredData(parsed.data);
          resolve(parsed.data);
        } else {
          saveStoredData(parsed);
          resolve(parsed);
        }
      } catch (err) {
        reject(new Error("Invalid backup JSON format."));
      }
    };
    reader.onerror = () => reject(new Error("Failed reading backup file."));
    reader.readAsText(file);
  });
}

// Initial default logs for clean demo representation
function getInitialLogs() {
  const today = getLocalDateKey();
  return {
    [today]: {
      totalSeconds: 3600 * 2.5, // 2.5 hours pre-logged for today's kick-off
      sessions: [
        {
          timestamp: new Date().toISOString(),
          subjectId: "os",
          topicId: "os_cpu_sched",
          durationSeconds: 3600 * 1.5,
          mode: "Pomodoro",
          note: "Solved Round Robin & Priority Scheduling PYQs"
        },
        {
          timestamp: new Date().toISOString(),
          subjectId: "dm",
          topicId: "dm_prop_logic",
          durationSeconds: 3600 * 1.0,
          mode: "Stopwatch",
          note: "Reviewed First Order Logic predicate quantifiers"
        }
      ]
    }
  };
}

// Starter mock test entries showcasing Made Easy OTS & ExamGoal tracking
function getInitialMockTests() {
  return [
    {
      id: "test_init_1",
      name: "Made Easy OTS: Operating Systems Subject Test 1",
      platform: "Made Easy OTS",
      type: "subject",
      date: getLocalDateKey(new Date(Date.now() - 3 * 86400000)),
      totalMarks: 50,
      marksObtained: 38.67,
      negativeMarks: 2.67,
      rank: 142,
      percentile: 94.8,
      timeMinutes: 45,
      keyTakeaways: "Need to be more careful with inverted page table size calculations.",
      mistakesCount: 2
    },
    {
      id: "test_init_2",
      name: "ExamGoal 2024 PYQ Timed Test (Computer Networks)",
      platform: "ExamGoal",
      type: "topic",
      date: getLocalDateKey(new Date(Date.now() - 1 * 86400000)),
      totalMarks: 30,
      marksObtained: 26.0,
      negativeMarks: 1.33,
      rank: 48,
      percentile: 97.2,
      timeMinutes: 30,
      keyTakeaways: "Sliding window efficiency formulas fully solid. Confused selective repeat sequence number limit.",
      mistakesCount: 1
    }
  ];
}

// Starter error notebook entries
function getInitialMistakes() {
  return [
    {
      id: "err_1",
      subjectId: "os",
      topicName: "Multi-level Paging",
      questionSnippet: "Calculated virtual address bits as 32 but forgot to account for 64-bit architecture PTE size (8 bytes instead of 4 bytes).",
      category: "silly",
      remedy: "Always double check the PTE byte size given in the question header before calculating inner table bits.",
      date: getLocalDateKey(new Date(Date.now() - 3 * 86400000)),
      resolved: false
    },
    {
      id: "err_2",
      subjectId: "cn",
      topicName: "Selective Repeat ARQ",
      questionSnippet: "Used sequence numbers as W instead of 2*W.",
      category: "formula",
      remedy: "Go-Back-N minimum sequence number is W + 1; Selective Repeat requires 2 * W to prevent old packets overlapping window.",
      date: getLocalDateKey(new Date(Date.now() - 1 * 86400000)),
      resolved: true
    }
  ];
}
