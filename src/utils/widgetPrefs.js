import { GATE_CSE_SYLLABUS } from '../data/syllabus.js';
import { matchGoalToSyllabus } from './syllabusMatcher.js';

export const WIDGET_PREFS_KEY = 'gate2027_widget_prefs_v2';

export const DEFAULT_WIDGET_PREFS = {
  bgOpacity: 28,
  textOpacity: 96,
  textColor: '#f8fafc',
  showTransparencyBar: true,
  showSubjectPill: true,
  showCountdown: true,
  showFocusTimer: true,
  showDailyGoal: true,
  showTopicNote: true,
  showStreak: true,
  showExamGoal: true,
  showControls: true
};

export const TEXT_COLOR_SWATCHES = [
  { label: 'Frost White', value: '#f8fafc' },
  { label: 'Crimson', value: '#f87171' },
  { label: 'OMEN Cyan', value: '#22d3ee' },
  { label: 'Emerald', value: '#34d399' },
  { label: 'Amber', value: '#fbbf24' },
  { label: 'Violet', value: '#c084fc' },
  { label: 'Magenta', value: '#f472b6' },
  { label: 'Electric Blue', value: '#60a5fa' }
];

export const FEATURE_TOGGLES = [
  { key: 'showCountdown', label: 'Target 2027' },
  { key: 'showFocusTimer', label: 'Focus Timer' },
  { key: 'showDailyGoal', label: "Today's Goal" },
  { key: 'showTopicNote', label: 'Active Topic' },
  { key: 'showSubjectPill', label: 'Subject Pill' },
  { key: 'showStreak', label: 'Streak Badge' },
  { key: 'showExamGoal', label: 'ExamGoal Link' },
  { key: 'showControls', label: 'Focus / Pause' },
  { key: 'showTransparencyBar', label: 'Opacity Bar' }
];

const clamp = (value, min, max, fallback) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
};

export function normalizeWidgetPrefs(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    ...DEFAULT_WIDGET_PREFS,
    ...src,
    bgOpacity: clamp(src.bgOpacity, 0, 100, DEFAULT_WIDGET_PREFS.bgOpacity),
    textOpacity: clamp(src.textOpacity, 15, 100, DEFAULT_WIDGET_PREFS.textOpacity),
    textColor: typeof src.textColor === 'string' && src.textColor.trim()
      ? src.textColor
      : DEFAULT_WIDGET_PREFS.textColor
  };
}

export function loadWidgetPrefs() {
  try {
    const raw = localStorage.getItem(WIDGET_PREFS_KEY);
    if (raw) {
      return normalizeWidgetPrefs(JSON.parse(raw));
    }
  } catch { }
  return { ...DEFAULT_WIDGET_PREFS };
}

export function saveWidgetPrefs(nextPrefs) {
  const normalized = normalizeWidgetPrefs(nextPrefs);
  try {
    localStorage.setItem(WIDGET_PREFS_KEY, JSON.stringify(normalized));
  } catch { }
  try {
    window.electronAPI?.syncWidgetPrefs?.(normalized);
  } catch { }
  try {
    window.dispatchEvent(new CustomEvent('gate2027:widget-prefs', { detail: normalized }));
  } catch { }
  return normalized;
}

export function resolveSubjectShort(textOrId) {
  const query = typeof textOrId === 'string' ? textOrId.trim() : '';
  if (query) {
    const byId = GATE_CSE_SYLLABUS.find(
      (s) => s.id.toLowerCase() === query.toLowerCase()
        || (s.short && s.short.toLowerCase() === query.toLowerCase())
        || s.name.toLowerCase() === query.toLowerCase()
    );
    if (byId) return byId.short || byId.name;

    const matched = matchGoalToSyllabus(query);
    if (matched?.subjectShort) return matched.subjectShort;
    if (matched?.subjectName) return matched.subjectName;
    if (Array.isArray(matched?.conflicts) && matched.conflicts.length > 0) {
      const conflictSubj = GATE_CSE_SYLLABUS.find((s) => s.id === matched.conflicts[0].subjectId);
      if (conflictSubj) return conflictSubj.short || conflictSubj.name;
    }
  }
  return GATE_CSE_SYLLABUS.find((s) => s.id === 'dbms')?.short || 'DBMS';
}

export function resolveInitialWidgetState() {
  let syncVal = null;
  let savedGoal = '';

  try {
    const rawSync = localStorage.getItem('gate2027_timer_sync');
    if (rawSync) syncVal = JSON.parse(rawSync);
  } catch { }

  try {
    savedGoal = (localStorage.getItem('gate2027_active_session_goal') || '').trim();
  } catch { }

  const explicitSubj = typeof syncVal?.activeSubjectName === 'string'
    ? syncVal.activeSubjectName.trim()
    : '';
  const activeTopic = (typeof syncVal?.activeTopic === 'string' && syncVal.activeTopic.trim())
    || savedGoal
    || 'GATE CSE Focus';
  const activeSubjectName = explicitSubj || resolveSubjectShort(savedGoal || activeTopic);

  return {
    activeSubjectName,
    activeTopic,
    isRunning: Boolean(syncVal?.isRunning),
    isPomoRunning: Boolean(syncVal?.isPomoRunning),
    isStopwatchRunning: Boolean(syncVal?.isStopwatchRunning),
    timerMode: syncVal?.timerMode || 'pomodoro',
    runningMode: syncVal?.runningMode || syncVal?.timerMode || 'pomodoro',
    pomoPhase: syncVal?.pomoPhase || 'work',
    secondsLeft: typeof syncVal?.secondsLeft === 'number' ? syncVal.secondsLeft : undefined,
    stopwatchSeconds: typeof syncVal?.stopwatchSeconds === 'number' ? syncVal.stopwatchSeconds : undefined,
    formattedDisplay: syncVal?.formattedDisplay,
    todaySeconds: typeof syncVal?.todaySeconds === 'number' ? syncVal.todaySeconds : undefined,
    targetHours: typeof syncVal?.targetHours === 'number' ? syncVal.targetHours : undefined,
    streakDays: typeof syncVal?.streakDays === 'number' ? syncVal.streakDays : undefined
  };
}
