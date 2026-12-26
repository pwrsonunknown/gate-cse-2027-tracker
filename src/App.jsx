import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import DailyQuotes from './components/DailyQuotes';
import TimerSuite from './components/TimerSuite';
import SyllabusTracker from './components/SyllabusTracker';
import RevisionMatrix from './components/RevisionMatrix';
import MockTestTracker from './components/MockTestTracker';
import MistakeVault from './components/MistakeVault';
import ConsistencyHeatmap from './components/ConsistencyHeatmap';
import DesktopWidget from './components/DesktopWidget';
import YouTubeLectureQueue from './components/YouTubeLectureQueue';
import AISentinelPage from './components/AISentinelPage';
import OneShotHub from './components/OneShotHub';
import SubjectConflictPicker from './components/SubjectConflictPicker';
import RoutineTimeline from './components/RoutineTimeline';
import AssignedExamTab from './components/AssignedExamTab';
import PyqSprintPad from './components/PyqSprintPad';
import LearningCurve from './components/LearningCurve';
import { applyCoachSeed, mergeCoachPayload, autoCompleteRoutineBlocks } from './data/coachDefaults';
import { fetchCoachMissionState, runEodMissionRefresh } from './utils/pyqBankClient';
import {
  loadStoredData,
  saveStoredData,
  computeAdaptiveGoal,
  STREAK_THRESHOLD_SECONDS,
  LOGS_REPAIR_VERSION,
  getLocalDateKey,
  createSessionId,
  dedupeDaySessions,
  dedupeStudyLogs
} from './utils/storage';
import { 
  Clock, 
  BookOpen, 
  RotateCcw, 
  Award, 
  AlertOctagon, 
  BarChart3, 
  Layers, 
  Sparkles, 
  ExternalLink, 
  AppWindow, 
  Compass, 
  Camera, 
  Video,
  CheckSquare,
  Square,
  Target,
  CheckCircle2,
  AlertTriangle,
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  CalendarClock,
  TrendingUp,
  Send,
  ClipboardList
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { GATE_CSE_SYLLABUS } from './data/syllabus';
import { playChimeSound, playClickSound } from './utils/audio';
import { matchGoalToSyllabus } from './utils/syllabusMatcher';


export default function App() {
  const isWidgetMode = window.location.hash === '#widget';

  const [activeTab, setActiveTab] = useState('routine');
  const [isNavCollapsed, setIsNavCollapsed] = useState(false);
  const [selectedExamBlockId, setSelectedExamBlockId] = useState('');
  const hasHydratedSyncRef = useRef(!(typeof window !== 'undefined' && window.electronAPI && window.electronAPI.getSyncStoreData));
  const suppressNextPushRef = useRef(false);
  const eodRunningRef = useRef(false);
  const [coachMission, setCoachMission] = useState({ bridge: null, missionPlan: null });
  const [appData, setAppData] = useState(() => {
    const data = loadStoredData();
    if (!data.detectedLectures) data.detectedLectures = [];
    if (!data.oneShots) data.oneShots = [];
    if (!data.browserScreentime) data.browserScreentime = {};
    data.logs = dedupeStudyLogs(data.logs || {});
    if (typeof data.logsVersion !== 'number') data.logsVersion = 0;
    return applyCoachSeed(data);
  });

  const [subtopicModalLecture, setSubtopicModalLecture] = useState(null);
  const [modalSelectedSubs, setModalSelectedSubs] = useState([]);

  const [sessionGoal, setSessionGoal] = useState(() => {
    return localStorage.getItem('gate2027_active_session_goal') || '';
  });

  const [activeTimerSubject, setActiveTimerSubject] = useState(() => {
    const savedGoal = localStorage.getItem('gate2027_active_session_goal') || '';
    const m = matchGoalToSyllabus(savedGoal);
    return m && !m.conflicts && m.subjectId ? m.subjectId : 'dbms';
  });
  const [activeTimerTopic, setActiveTimerTopic] = useState('');

  const [autoSyncPyqTimer, setAutoSyncPyqTimer] = useState(() => {
    const raw = localStorage.getItem('gate2027_auto_sync_pyq_timer');
    return raw === null ? true : raw === 'true';
  });
  const manualTimerPauseRef = useRef(false);

  const handleUpdateSessionGoal = (goal, subjectId, topicName) => {
    setSessionGoal(goal);
    localStorage.setItem('gate2027_active_session_goal', goal);
    if (subjectId) {
      setActiveTimerSubject(subjectId);
    } else if (goal) {
      const m = matchGoalToSyllabus(goal);
      if (m && !m.conflicts && m.subjectId) {
        setActiveTimerSubject(m.subjectId);
      }
    }
    if (topicName !== undefined) setActiveTimerTopic(topicName);
  };

  const handleSyncSubjectTopic = (subjectId, topicName) => {
    if (subjectId) setActiveTimerSubject(subjectId);
    if (topicName !== undefined) setActiveTimerTopic(topicName);
  };

  // 9PM streak warning banner state
  const [streakWarningShown, setStreakWarningShown] = useState(false);
  const [streakWarningDismissed, setStreakWarningDismissed] = useState(() => {
    const dismissed = localStorage.getItem('gate2027_streak_warning_dismissed');
    return dismissed === getLocalDateKey();
  });

  // Subject conflict picker state (when user types ambiguous keyword like 'fifo')
  const [conflictPickerData, setConflictPickerData] = useState(null);
  // { keyword: string, conflicts: [...] }

  // Refs to track accumulated partial seconds for each timer mode
  // (prevents double-counting when timer is resumed after partial save)
  const pomoAccumulatedRef = useRef(0);  // seconds accumulated since last partial save
  const swAccumulatedRef   = useRef(0);  // stopwatch seconds accumulated since last partial save
  const lastPomoTickRef    = useRef(0);  // high-precision anchor for background immunity
  const lastSwTickRef      = useRef(0);  // high-precision anchor for background immunity
  const lastCommittedSessionRef = useRef({ key: '', at: 0 });

  // Real-time YouTube lecture sync prompt & camera sentinel trigger
  const [lecturePrompt, setLecturePrompt] = useState(null);
  const [sentinelAutoStartCamera, setSentinelAutoStartCamera] = useState(false);

  const resolveLectureDuration = (lecture) => {
    if (lecture.durationSeconds && lecture.durationSeconds > 0) {
      const s = lecture.durationSeconds;
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const formatted = h > 0 
        ? `${h} hour${h > 1 ? 's' : ''} ${m} min${m !== 1 ? 's' : ''}`
        : `${m} min${m !== 1 ? 's' : ''}`;
      return {
        durationSeconds: s,
        formattedDuration: lecture.formattedDuration || formatted
      };
    }
    const title = (lecture.videoTitle || '').toLowerCase();
    if (title.includes('vishal rawtiya') || (title.includes('discrete') && title.includes('one shot'))) {
      return {
        durationSeconds: 3 * 3600 + 55 * 60, // 3h 55m = 14100s
        formattedDuration: '3 hours 55 mins'
      };
    }
    return {
      durationSeconds: 3 * 3600,
      formattedDuration: '3 hours'
    };
  };

  // -------------------------------------------------------------
  // -------------------------------------------------------------
  // Master Shared Timer State (Decoupled Pomodoro & Deep Work Stopwatch)
  // -------------------------------------------------------------
  const [timerMode, setTimerMode] = useState('pomodoro'); // 'pomodoro' | 'stopwatch'
  const [isPomoRunning, setIsPomoRunning] = useState(false);
  const [isStopwatchRunning, setIsStopwatchRunning] = useState(false);
  const [pomoPhase, setPomoPhase] = useState('work'); // 'work' | 'break' | 'longBreak'
  const [secondsLeft, setSecondsLeft] = useState(() => (appData.settings?.pomodoroWorkMins || 25) * 60);
  const [stopwatchSeconds, setStopwatchSeconds] = useState(0);
  const secondsLeftRef = useRef(secondsLeft);
  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);

  // Master Unified Running State
  const isTimerRunning = isPomoRunning || isStopwatchRunning;

  // Daily Forced Camera Cutoff Strikes (Max 3/day)
  const todayStr = getLocalDateKey();
  const [cutoffStrikes, setCutoffStrikes] = useState(() => {
    const raw = localStorage.getItem(`gate2027_cutoff_strikes_${todayStr}`);
    return raw ? parseInt(raw, 10) : 0;
  });

  const handleRegisterCutoffStrike = () => {
    setCutoffStrikes(prev => {
      const next = Math.min(3, prev + 1);
      localStorage.setItem(`gate2027_cutoff_strikes_${todayStr}`, next.toString());
      return next;
    });
  };

  // Commit partial accumulated seconds to persistent logs immediately
  const commitPomoTime = () => {
    if (pomoAccumulatedRef.current > 0 && pomoPhase === 'work') {
      const dur = pomoAccumulatedRef.current;
      pomoAccumulatedRef.current = 0;
      handleSessionComplete({
        subjectId: activeTimerSubject,
        topicName: activeTimerTopic || sessionGoal || 'GATE Study Session',
        durationSeconds: dur,
        mode: 'Pomodoro Focus',
        note: sessionGoal || 'Focus session'
      });
    }
  };

  const commitStopwatchTime = () => {
    if (swAccumulatedRef.current > 0) {
      const dur = swAccumulatedRef.current;
      swAccumulatedRef.current = 0;
      handleSessionComplete({
        subjectId: activeTimerSubject,
        topicName: activeTimerTopic || sessionGoal || 'GATE Deep Work',
        durationSeconds: dur,
        mode: 'Deep Work (Stopwatch)',
        note: sessionGoal || 'Deep work session'
      });
    }
  };

  // Master Timer Reset — saves partial time accumulated before clearing
  const handleResetTimer = () => {
    if (timerMode === 'pomodoro') {
      commitPomoTime();
      setIsPomoRunning(false);
      if (pomoPhase === 'work') setSecondsLeft((appData.settings?.pomodoroWorkMins || 25) * 60);
      else if (pomoPhase === 'break') setSecondsLeft((appData.settings?.pomodoroBreakMins || 5) * 60);
      else setSecondsLeft((appData.settings?.pomodoroLongBreakMins || 15) * 60);
    } else {
      commitStopwatchTime();
      setIsStopwatchRunning(false);
      setStopwatchSeconds(0);
    }
  };

  const handlePausePomo = (isManual = false) => {
    if (isManual) manualTimerPauseRef.current = true;
    setIsPomoRunning(false);
    commitPomoTime();
  };

  const handlePauseStopwatch = (isManual = false) => {
    if (isManual) manualTimerPauseRef.current = true;
    setIsStopwatchRunning(false);
    commitStopwatchTime();
  };

  const handlePauseAllTimers = (isManual = false) => {
    if (isManual) manualTimerPauseRef.current = true;
    setIsPomoRunning(false);
    setIsStopwatchRunning(false);
    commitPomoTime();
    commitStopwatchTime();
  };

  const handleFinishStopwatch = ({ subjectId, topicName, note } = {}) => {
    manualTimerPauseRef.current = true;
    setIsStopwatchRunning(false);
    const dur = swAccumulatedRef.current;
    swAccumulatedRef.current = 0;
    setStopwatchSeconds(0);
    if (dur > 0) {
      handleSessionComplete({
        subjectId: subjectId || activeTimerSubject,
        topicName: topicName || activeTimerTopic || sessionGoal || 'GATE Deep Work',
        durationSeconds: dur,
        mode: 'Deep Work (Stopwatch)',
        note: note || sessionGoal || 'Deep work session'
      });
    }
  };

  const handleStartPomo = () => {
    manualTimerPauseRef.current = false;
    commitStopwatchTime();
    setIsStopwatchRunning(false);
    setTimerMode('pomodoro');
    setIsPomoRunning(true);
  };

  const handleStartStopwatch = () => {
    manualTimerPauseRef.current = false;
    commitPomoTime();
    setIsPomoRunning(false);
    setTimerMode('stopwatch');
    setIsStopwatchRunning(true);
  };

  const handleSyncStudyContext = ({ subjectId, topicName, goal, autoStart = false } = {}) => {
    if (goal !== undefined) {
      handleUpdateSessionGoal(goal, subjectId, topicName);
    } else {
      handleSyncSubjectTopic(subjectId, topicName);
    }
    if (autoStart && autoSyncPyqTimer && !isPomoRunning && !isStopwatchRunning && !manualTimerPauseRef.current) {
      if (timerMode === 'stopwatch') handleStartStopwatch();
      else handleStartPomo();
    }
  };

  const flushPendingRef = useRef(null);
  flushPendingRef.current = () => {
    commitPomoTime();
    commitStopwatchTime();
  };

  useEffect(() => {
    const flushBeforeUnload = () => {
      flushPendingRef.current?.();
    };
    window.addEventListener('beforeunload', flushBeforeUnload);
    window.addEventListener('pagehide', flushBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', flushBeforeUnload);
      window.removeEventListener('pagehide', flushBeforeUnload);
    };
  }, []);

  const handleSetTimerMode = (newMode) => {
    if (newMode === timerMode) return;
    commitPomoTime();
    commitStopwatchTime();
    setIsPomoRunning(false);
    setIsStopwatchRunning(false);
    setTimerMode(newMode);
  };

  // Master Pomodoro End Trigger
  const handleMasterPomodoroEnd = () => {
    setIsPomoRunning(false);
    playChimeSound();

    if (pomoPhase === 'work') {
      const dur = pomoAccumulatedRef.current;
      pomoAccumulatedRef.current = 0;
      if (dur > 0) {
        handleSessionComplete({
          subjectId: activeTimerSubject,
          topicName: activeTimerTopic || sessionGoal || "GATE Study Session",
          durationSeconds: dur,
          mode: "Pomodoro Work",
          note: sessionGoal || "Completed Focus Session"
        });
      }

      const breakSecs = (appData.settings?.pomodoroBreakMins || 5) * 60;
      setPomoPhase('break');
      secondsLeftRef.current = breakSecs;
      setSecondsLeft(breakSecs);
    } else {
      pomoAccumulatedRef.current = 0;
      const workSecs = (appData.settings?.pomodoroWorkMins || 25) * 60;
      setPomoPhase('work');
      secondsLeftRef.current = workSecs;
      setSecondsLeft(workSecs);
    }
  };

  const handleMasterPomoEndRef = useRef(handleMasterPomodoroEnd);
  handleMasterPomoEndRef.current = handleMasterPomodoroEnd;

  // Master Pomodoro Interval (High-precision timestamp delta anchored for background immunity)
  useEffect(() => {
    let interval = null;
    if (isPomoRunning) {
      lastPomoTickRef.current = Date.now();
      interval = setInterval(() => {
        const now = Date.now();
        const deltaSec = Math.floor((now - lastPomoTickRef.current) / 1000);
        if (deltaSec >= 1) {
          lastPomoTickRef.current += deltaSec * 1000;
          if (pomoPhase === 'work') {
            const maxLeft = Math.max(0, secondsLeftRef.current);
            pomoAccumulatedRef.current += Math.min(deltaSec, maxLeft);
          }
          if (secondsLeftRef.current <= deltaSec) {
            secondsLeftRef.current = 0;
            handleMasterPomoEndRef.current();
          } else {
            const nextLeft = secondsLeftRef.current - deltaSec;
            secondsLeftRef.current = nextLeft;
            setSecondsLeft(nextLeft);
          }
        }
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isPomoRunning, pomoPhase]);

  // Master Deep Work Stopwatch Interval (High-precision timestamp delta anchored for background immunity)
  useEffect(() => {
    let interval = null;
    if (isStopwatchRunning) {
      lastSwTickRef.current = Date.now();
      interval = setInterval(() => {
        const now = Date.now();
        const deltaSec = Math.floor((now - lastSwTickRef.current) / 1000);
        if (deltaSec >= 1) {
          lastSwTickRef.current += deltaSec * 1000;
          swAccumulatedRef.current += deltaSec;
          setStopwatchSeconds(prev => prev + deltaSec);
        }
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isStopwatchRunning]);

  // 9 PM Streak Warning Check (Fires if study time < 3 hours after 9:00 PM)
  useEffect(() => {
    const check9PMWarning = () => {
      const now = new Date();
      const hours = now.getHours();
      const tStr = getLocalDateKey(now);
      const tLog = appData.logs[tStr] || { totalSeconds: 0 };
      const tSecs = tLog.totalSeconds || 0;

      if (hours >= 21 && tSecs < STREAK_THRESHOLD_SECONDS) {
        if (!streakWarningDismissed) {
          setStreakWarningShown(true);
          if (window.electronAPI && window.electronAPI.showStreakWarning) {
            window.electronAPI.showStreakWarning(tSecs / 3600);
          }
        }
      } else {
        setStreakWarningShown(false);
      }
    };

    check9PMWarning();
    const interval = setInterval(check9PMWarning, 60000);
    return () => clearInterval(interval);
  }, [appData.logs, streakWarningDismissed]);


  // Helpers for widget formatted display
  const formatPomoTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const formatStopwatchTime = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Master Desktop Widget IPC & Storage Sync (Dual Redundancy with Explicit Action Guards!)
  useEffect(() => {
    // 1. Electron IPC listeners from Desktop Widget
    if (window.electronAPI) {
      if (window.electronAPI.onTimerActionFromWidget) {
        window.electronAPI.onTimerActionFromWidget((payload) => {
          playClickSound();
          if (payload && payload.action === 'pause') {
            handlePauseAllTimers(true);
          } else if (payload && payload.action === 'start') {
            const targetMode = payload.mode || timerMode;
            if (targetMode === 'stopwatch') {
              handleStartStopwatch();
            } else {
              handleStartPomo();
            }
          } else if (payload && payload.action === 'reset') {
            handleResetTimer();
          } else if (payload && payload.action === 'switchMode') {
            if (payload.mode) {
              handleSetTimerMode(payload.mode);
            }
          } else if (payload && payload.action === 'setGoal') {
            if (payload.goal) {
              handleUpdateSessionGoal(payload.goal);
            }
          } else if (payload && payload.action === 'toggle') {
            if (isPomoRunning || isStopwatchRunning) {
              handlePauseAllTimers();
            } else {
              if (timerMode === 'stopwatch') {
                handleStartStopwatch();
              } else {
                handleStartPomo();
              }
            }
          }
        });
      }

      window.electronAPI.onTimerToggleFromWidget(() => {
        playClickSound();
        if (isPomoRunning || isStopwatchRunning) {
          handlePauseAllTimers();
        } else {
          if (timerMode === 'stopwatch') {
            handleStartStopwatch();
          } else {
            handleStartPomo();
          }
        }
      });

      if (window.electronAPI.onForcePauseTimer) {
        window.electronAPI.onForcePauseTimer(() => {
          handlePauseAllTimers();
        });
      }
    }

    // 2. Cross-window storage listener (Explicit Action Guard to prevent duplicate flip-flop)
    const handleStorage = (e) => {
      if (e.key === 'gate2027_widget_action') {
        try {
          const val = JSON.parse(e.newValue);
          if (val) {
            playClickSound();
            if (val.action === 'pause') {
              handlePauseAllTimers(true);
            } else if (val.action === 'start') {
              const targetMode = val.mode || timerMode;
              if (targetMode === 'stopwatch') {
                handleStartStopwatch();
              } else {
                handleStartPomo();
              }
            } else if (val.action === 'reset') {
              handleResetTimer();
            } else if (val.action === 'switchMode') {
              if (val.mode) {
                handleSetTimerMode(val.mode);
              }
            } else if (val.action === 'setGoal') {
              if (val.goal) {
                handleUpdateSessionGoal(val.goal);
              }
            }
          }
        } catch (err) {}
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [timerMode, isPomoRunning, isStopwatchRunning]);

  const todayLog = appData.logs[todayStr] || { totalSeconds: 0, sessions: [] };
  const baseTodaySeconds = todayLog.totalSeconds || 0;
  // Always include BOTH uncommitted Pomodoro work seconds and Deep Work stopwatch seconds
  const activeRunningSeconds = (pomoPhase === 'work' ? (pomoAccumulatedRef.current || 0) : 0) + (swAccumulatedRef.current || 0);
  const todaySeconds = baseTodaySeconds + activeRunningSeconds;

  // Streak calculation (requires > 3 hours = STREAK_THRESHOLD_SECONDS of study per day)
  const calculateStreak = () => {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dStr = getLocalDateKey(d);
      const log = appData.logs[dStr];
      if (log && log.totalSeconds >= STREAK_THRESHOLD_SECONDS) {
        streak++;
      } else if (i === 0) {
        continue;
      } else {
        break;
      }
    }
    return Math.max(0, streak);
  };

  const streakDays = calculateStreak();
  const effectiveGoalHours = computeAdaptiveGoal(appData.logs, appData.settings);

  // Sync state out to Desktop Widget & Wi-Fi Sync (Broadcasts live on every second and state transition!)
  useEffect(() => {
    const running = isPomoRunning || isStopwatchRunning;
    const runningMode = isStopwatchRunning ? 'stopwatch' : (isPomoRunning ? 'pomodoro' : timerMode);

    const activeSubjName = (GATE_CSE_SYLLABUS.find((s) => s.id === activeTimerSubject)?.shortName
      || activeTimerSubject
      || 'GATE').toUpperCase();
    const payload = {
      isRunning: running,
      isPomoRunning,
      isStopwatchRunning,
      timerMode,
      runningMode,
      pomoPhase,
      secondsLeft,
      stopwatchSeconds,
      formattedDisplay: runningMode === 'stopwatch'
        ? formatStopwatchTime(stopwatchSeconds)
        : formatPomoTime(secondsLeft),
      activeSubjectId: activeTimerSubject,
      activeSubjectName: activeSubjName,
      activeTopic: sessionGoal || activeTimerTopic || "GATE CSE Focus",
      todaySeconds,
      targetHours: effectiveGoalHours,
      streakDays
    };

    if (window.electronAPI) {
      window.electronAPI.syncStateToWidget(payload);
    }

    localStorage.setItem('gate2027_timer_sync', JSON.stringify({ ...payload, timestamp: Date.now() }));
  }, [isPomoRunning, isStopwatchRunning, timerMode, secondsLeft, stopwatchSeconds, activeTimerSubject, activeTimerTopic, sessionGoal, todaySeconds, effectiveGoalHours, streakDays]);

  // Hydrate from Electron disk sync store on startup so MCP/offline writes merge cleanly
  useEffect(() => {
    let cancelled = false;
    if (window.electronAPI && window.electronAPI.getSyncStoreData) {
      window.electronAPI.getSyncStoreData().then((diskData) => {
        if (cancelled) return;
        if (diskData) {
          setAppData((prev) => {
            const mergedCoach = mergeCoachPayload(prev, diskData);
            const prevLogsVer = Number(prev.logsVersion || 0);
            const diskLogsVer = Number(diskData.logsVersion || 0);
            const mergedLogs = diskLogsVer > prevLogsVer
              ? dedupeStudyLogs(diskData.logs || {})
              : dedupeStudyLogs({ ...(diskData.logs || {}), ...(prev.logs || {}) });
            const mergedProgress = { ...(diskData.progress || {}), ...(prev.progress || {}) };
            const mistakeMap = new Map([...(diskData.mistakes || []), ...(prev.mistakes || [])].map((m) => [m.id, m]));
            const mockMap = new Map([...(diskData.mockTests || []), ...(prev.mockTests || [])].map((t) => [t.id, t]));
            return applyCoachSeed({
              ...prev,
              ...diskData,
              logsVersion: Math.max(prevLogsVer, diskLogsVer, LOGS_REPAIR_VERSION),
              logs: mergedLogs,
              progress: mergedProgress,
              mistakes: Array.from(mistakeMap.values()),
              mockTests: Array.from(mockMap.values()),
              ...mergedCoach
            });
          });
        }
        hasHydratedSyncRef.current = true;
      }).catch(() => {
        hasHydratedSyncRef.current = true;
      });
    }
    return () => { cancelled = true; };
  }, []);

  // Persist appData whenever state changes & push to Electron Wi-Fi sync server
  useEffect(() => {
    saveStoredData(appData);
    if (suppressNextPushRef.current) {
      suppressNextPushRef.current = false;
      return;
    }
    if (hasHydratedSyncRef.current && window.electronAPI && window.electronAPI.pushAppDataToElectron) {
      window.electronAPI.pushAppDataToElectron(appData);
    }
  }, [appData]);

  // Listen for live external Antigravity MCP store updates
  useEffect(() => {
    if (window.electronAPI && window.electronAPI.onCoachStoreUpdated) {
      window.electronAPI.onCoachStoreUpdated((diskData) => {
        if (diskData) {
          suppressNextPushRef.current = true;
          setAppData((prev) => {
            const mergedCoach = mergeCoachPayload(prev, diskData);
            const updatedPyqs = Array.isArray(diskData.pyqSprints) ? diskData.pyqSprints : prev.pyqSprints;
            const prevLogsVer = Number(prev.logsVersion || 0);
            const diskLogsVer = Number(diskData.logsVersion || 0);
            const nextLogs = diskLogsVer >= prevLogsVer && diskData.logs
              ? dedupeStudyLogs(diskData.logs)
              : dedupeStudyLogs(prev.logs || {});
            return applyCoachSeed({
              ...prev,
              ...diskData,
              logsVersion: Math.max(prevLogsVer, diskLogsVer, LOGS_REPAIR_VERSION),
              logs: nextLogs,
              ...mergedCoach,
              pyqSprints: updatedPyqs
            });
          });
        }
      });
    }

    if (window.electronAPI && window.electronAPI.onCoachMissionUpdated) {
      window.electronAPI.onCoachMissionUpdated((bundle) => {
        if (bundle) setCoachMission(bundle);
      });
    }

    fetchCoachMissionState().then((bundle) => {
      if (bundle) setCoachMission(bundle);
    }).catch(() => {});

    const handleStorageData = (e) => {
      if (e.key === 'gate2027_data' && e.newValue) {
        try {
          const fresh = JSON.parse(e.newValue);
          if (fresh) setAppData(fresh);
        } catch (err) {}
      }
    };
    window.addEventListener('storage', handleStorageData);
    return () => window.removeEventListener('storage', handleStorageData);
  }, []);

  // Hook into Electron desktop IPC events for YouTube & Screentime
  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.onYouTubeLecture((lecture) => {
        const durInfo = resolveLectureDuration(lecture);

        // Add to detected lectures queue if not already present
        setAppData(prev => {
          const current = prev.detectedLectures || [];
          if (current.some(l => l.videoUrl === lecture.videoUrl)) return prev;
          return {
            ...prev,
            detectedLectures: [{ ...lecture, ...durInfo }, ...current]
          };
        });

        // 1. Prepare video title & syllabus credentials
        const rawTitle = (lecture.videoTitle || lecture.topicName || '')
          .replace(/^\(\d+\)\s*/, '')
          .replace(/\s*-\s*YouTube$/i, '')
          .trim();
        let matched = null;
        if (rawTitle) {
          matched = matchGoalToSyllabus(rawTitle);
        }

        // 2. Check if a timer is currently active to ask user whether to continue or restart
        const isCurrentlyRunning = isPomoRunning || isStopwatchRunning;
        const currentRunningMode = isStopwatchRunning ? 'stopwatch' : 'pomodoro';
        const currentRunningFormatted = isStopwatchRunning 
          ? formatStopwatchTime(stopwatchSeconds) 
          : formatPomoTime(secondsLeft);

        // 3. Open prompt popup with choice of Pomodoro vs Deep Work
        setLecturePrompt(prevPrompt => {
          if (prevPrompt && prevPrompt.lecture?.videoUrl === lecture.videoUrl) {
            return prevPrompt;
          }
          return {
            isOpen: true,
            lecture: { ...lecture, ...durInfo },
            title: rawTitle,
            matched,
            selectedTimerMode: timerMode || 'pomodoro',
            timerActionChoice: isCurrentlyRunning ? 'continue' : 'start', // 'continue' | 'restart' | 'start'
            enableCamera: true,
            isAlreadyRunning: isCurrentlyRunning,
            currentRunningMode,
            currentRunningFormatted
          };
        });
      });

      window.electronAPI.onScreentimeUpdate((screentimeData) => {
        setAppData(prev => ({
          ...prev,
          browserScreentime: screentimeData
        }));
      });
    }
  }, [isPomoRunning, isStopwatchRunning, timerMode]);

  const handleRunEodRefresh = async (trigger = 'manual') => {
    if (eodRunningRef.current) return null;
    eodRunningRef.current = true;
    try {
      const res = await runEodMissionRefresh({ trigger });
      if (res?.ok) {
        setCoachMission({ bridge: res.bridge, missionPlan: res.missionPlan });
      }
      return res;
    } finally {
      eodRunningRef.current = false;
    }
  };

  // Automatic Once-Daily End-of-Day Refresh (runs once per day >= 22:30 IST)
  useEffect(() => {
    const checkEod = () => {
      if (!hasHydratedSyncRef.current || eodRunningRef.current) return;
      const now = new Date();
      const istStr = now.toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' });
      const [dateStr, timeStr] = istStr.split(' ');
      const hm = timeStr.slice(0, 5);
      const lastDate = coachMission?.missionPlan?.lastEodDate;
      if (hm >= '22:30' && lastDate !== dateStr) {
        handleRunEodRefresh('auto_eod');
      }
    };
    const t = setInterval(checkEod, 60000);
    return () => clearInterval(t);
  }, [coachMission?.missionPlan?.lastEodDate]);

  // Dismiss 9 PM warning
  const handleDismissStreakWarning = () => {
    const todayDate = getLocalDateKey();
    localStorage.setItem('gate2027_streak_warning_dismissed', todayDate);
    setStreakWarningDismissed(true);
    setStreakWarningShown(false);
  };

  const handleConfirmLecturePrompt = () => {
    if (!lecturePrompt) return;
    const { 
      title, 
      matched, 
      lecture, 
      selectedTimerMode, 
      timerActionChoice, 
      enableCamera, 
      isAlreadyRunning 
    } = lecturePrompt;

    // 1. Sync session goal & subject to the detected video
    if (matched) {
      handleUpdateSessionGoal(title, matched.subjectId, matched.topicName || `${matched.subjectName} Complete Scope`);
    } else {
      handleUpdateSessionGoal(title, lecture.subjectId, lecture.topicName);
    }

    // 2. Handle Timer based on user choice
    if (isAlreadyRunning) {
      if (timerActionChoice === 'continue') {
        // Keep current timer running! (No reset, preserve rhythm)
      } else {
        // 'restart': Commit previous accumulated time, reset clock, and start fresh with selectedTimerMode
        handleResetTimer();
        if (selectedTimerMode === 'stopwatch') {
          handleStartStopwatch();
        } else {
          handleStartPomo();
        }
      }
    } else {
      // No timer was running: start fresh with selectedTimerMode
      if (selectedTimerMode === 'stopwatch') {
        handleStartStopwatch();
      } else {
        handleStartPomo();
      }
    }

    // 3. Handle camera sentinel if requested
    if (enableCamera) {
      setActiveTab('ai_sentinel');
      setSentinelAutoStartCamera(true);
    }

    playClickSound();
    setLecturePrompt(null);
  };

  // If in Desktop Widget route, render only the compact floating widget!
  if (isWidgetMode) {
    return (
      <DesktopWidget
        todaySeconds={todaySeconds}
        settings={{ ...appData.settings, dailyGoalHours: effectiveGoalHours }}
        streakDays={streakDays}
      />
    );
  }

  // Handlers
  const handleUpdateSettings = (newSettings) => {
    setAppData(prev => ({
      ...prev,
      settings: { ...prev.settings, ...newSettings }
    }));
  };

  const handleDataImported = (imported) => {
    setAppData(applyCoachSeed(imported));
  };

  const handleUpdateRoutineDay = (dateKey, dayObj, nextActivePhaseId) => {
    setAppData((prev) => ({
      ...prev,
      routine: {
        ...(prev.routine || {}),
        activePhaseId: nextActivePhaseId || prev.routine?.activePhaseId || 'p1',
        days: {
          ...(prev.routine?.days || {}),
          [dateKey]: dayObj
        }
      }
    }));
  };

  const handleLaunchBlockInTimer = (block) => {
    manualTimerPauseRef.current = false;
    const subj = block.subjectId || 'dbms';
    handleSyncStudyContext({
      subjectId: subj,
      topicName: block.sourceRef || block.title,
      goal: block.title,
      autoStart: true
    });
    setActiveTab('timer');
  };

  const masterTimer = {
    isTimerRunning,
    isPomoRunning,
    isStopwatchRunning,
    timerMode,
    pomoPhase,
    secondsLeft,
    stopwatchSeconds,
    formattedDisplay: timerMode === 'stopwatch'
      ? formatStopwatchTime(stopwatchSeconds)
      : formatPomoTime(secondsLeft),
    activeSubjectId: activeTimerSubject,
    activeTopicName: activeTimerTopic,
    sessionGoal,
    autoSyncPyqTimer,
    onStart: (mode) => {
      const target = mode || timerMode;
      if (target === 'stopwatch') handleStartStopwatch();
      else handleStartPomo();
    },
    onPause: (isManual = true) => handlePauseAllTimers(isManual),
    onSetMode: (mode) => handleSetTimerMode(mode),
    onToggleAutoSync: () => {
      setAutoSyncPyqTimer((prev) => {
        const next = !prev;
        localStorage.setItem('gate2027_auto_sync_pyq_timer', String(next));
        if (next) manualTimerPauseRef.current = false;
        return next;
      });
    },
    onOpenTimerTab: () => setActiveTab('timer'),
    onSyncContext: handleSyncStudyContext
  };

  const handleUpdatePyqs = (nextPyqs) => {
    setAppData((prev) => autoCompleteRoutineBlocks({
      ...prev,
      pyqSprints: nextPyqs
    }));
  };

  const handleCompleteExamBlock = (dateKey, blockId, note) => {
    if (!dateKey || !blockId) return;
    const nowIso = new Date().toISOString();
    setAppData((prev) => {
      const days = prev.routine?.days || {};
      const dayObj = days[dateKey];
      if (!dayObj || !Array.isArray(dayObj.blocks)) return prev;
      let changed = false;
      const nextBlocks = dayObj.blocks.map((b) => {
        if (b.id !== blockId) return b;
        changed = true;
        return {
          ...b,
          status: 'done',
          note: note || b.note,
          updatedAt: nowIso
        };
      });
      if (!changed) return prev;
      return {
        ...prev,
        routine: {
          ...(prev.routine || {}),
          days: {
            ...days,
            [dateKey]: { ...dayObj, blocks: nextBlocks }
          }
        }
      };
    });
  };

  const handleOpenAssignedExam = (blockId) => {
    if (blockId) setSelectedExamBlockId(blockId);
    setActiveTab('assigned_exam');
  };

  const handleSessionComplete = (session) => {
    const dur = Math.round(Number(session?.durationSeconds) || 0);
    if (dur <= 0) return;

    const nowMs = Date.now();
    const burstKey = `${dur}_${session?.mode || ''}`;
    if (
      (session?.mode || '') !== 'Offline / Manual Log' &&
      lastCommittedSessionRef.current.key === burstKey &&
      nowMs - lastCommittedSessionRef.current.at < 2000
    ) {
      return;
    }
    lastCommittedSessionRef.current = { key: burstKey, at: nowMs };

    const today = getLocalDateKey();
    const newSession = {
      id: session.id || createSessionId(),
      timestamp: session.timestamp || new Date().toISOString(),
      ...session,
      durationSeconds: dur
    };

    const targetSecs = effectiveGoalHours * 3600;
    const prevSavedSecs = (appData.logs?.[today]?.totalSeconds) || 0;

    setAppData(prev => {
      const existingToday = prev.logs[today] || { totalSeconds: 0, sessions: [] };
      const updatedSessions = dedupeDaySessions([newSession, ...(existingToday.sessions || [])]);
      const updatedSeconds = updatedSessions.reduce((acc, s) => acc + (Number(s.durationSeconds) || 0), 0);

      return {
        ...prev,
        logsVersion: Math.max(Number(prev.logsVersion || 0), LOGS_REPAIR_VERSION),
        logs: {
          ...prev.logs,
          [today]: {
            totalSeconds: updatedSeconds,
            sessions: updatedSessions
          }
        }
      };
    });

    if (prevSavedSecs < targetSecs && (prevSavedSecs + dur) >= targetSecs) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const handleUpdateTopicProgress = (topicId, updates) => {
    setAppData(prev => ({
      ...prev,
      progress: {
        ...prev.progress,
        [topicId]: {
          ...(prev.progress[topicId] || {}),
          ...updates
        }
      }
    }));
  };


  const handleSelectTopicForTimer = (subjectId, topicName) => {
    setActiveTimerSubject(subjectId);
    setActiveTimerTopic(topicName);
    setActiveTab('timer');
  };

  const handleAddMockTest = (test) => {
    setAppData(prev => ({
      ...prev,
      mockTests: [test, ...prev.mockTests]
    }));
  };

  const handleDeleteMockTest = (testId) => {
    setAppData(prev => ({
      ...prev,
      mockTests: prev.mockTests.filter(t => t.id !== testId)
    }));
  };

  const handleAddMistake = (mistake) => {
    setAppData((prev) => {
      const existingIdx = mistake?.bankQuestionId
        ? (prev.mistakes || []).findIndex((m) => m.bankQuestionId === mistake.bankQuestionId)
        : -1;
      if (existingIdx >= 0) {
        const updated = [...prev.mistakes];
        const cur = updated[existingIdx];
        const nextHistory = [
          ...(Array.isArray(cur.attemptHistory) ? cur.attemptHistory : []),
          { answer: mistake.userAnswer || '?', isCorrect: false, at: new Date().toISOString() }
        ];
        updated[existingIdx] = {
          ...cur,
          userAnswer: mistake.userAnswer || cur.userAnswer,
          correctAnswer: mistake.correctAnswer || cur.correctAnswer,
          attemptCount: (cur.attemptCount || 1) + 1,
          failCount: (cur.failCount ?? (cur.resolved ? 0 : 1)) + 1,
          attemptHistory: nextHistory,
          lastAttemptAt: new Date().toISOString(),
          resolved: false
        };
        return { ...prev, mistakes: updated };
      }
      return {
        ...prev,
        mistakes: [mistake, ...(prev.mistakes || [])]
      };
    });
  };

  const handleAddMistakesBatch = (entries = []) => {
    if (!Array.isArray(entries) || entries.length === 0) return;
    setAppData((prev) => {
      const existing = prev.mistakes || [];
      const fresh = entries.filter((entry) => {
        if (!entry?.bankQuestionId) return true;
        return !existing.some(
          (m) => m.bankQuestionId === entry.bankQuestionId && (!m.resolved || m.date === entry.date)
        );
      });
      if (fresh.length === 0) return prev;
      return {
        ...prev,
        mistakes: [...fresh, ...existing]
      };
    });
  };

  const handleRecordMistakeAttempt = (mistakeId, { answer, isCorrect }) => {
    setAppData((prev) => ({
      ...prev,
      mistakes: (prev.mistakes || []).map((m) => {
        if (m.id !== mistakeId) return m;
        const nextHistory = [
          ...(Array.isArray(m.attemptHistory) ? m.attemptHistory : []),
          { answer, isCorrect: !!isCorrect, at: new Date().toISOString() }
        ];
        return {
          ...m,
          attemptCount: (m.attemptCount || 1) + 1,
          failCount: isCorrect ? (m.failCount || 0) : (m.failCount || 0) + 1,
          attemptHistory: nextHistory,
          lastAttemptAt: new Date().toISOString(),
          userAnswer: isCorrect ? m.userAnswer : answer,
          resolved: !!isCorrect
        };
      })
    }));
  };

  const handleDeleteMistake = (mistakeId) => {
    setAppData(prev => ({
      ...prev,
      mistakes: prev.mistakes.filter(m => m.id !== mistakeId)
    }));
  };

  const handleToggleResolveMistake = (mistakeId) => {
    setAppData(prev => ({
      ...prev,
      mistakes: prev.mistakes.map(m => m.id === mistakeId ? { ...m, resolved: !m.resolved } : m)
    }));
  };

  // Mark topic completed from detected YouTube lecture
  const handleMarkTopicCompletedFromLecture = (lecture) => {
    let matchedTopicId = null;
    const subj = GATE_CSE_SYLLABUS.find(s => s.id === lecture.subjectId);
    if (subj) {
      const t = subj.topics.find(top => top.name.toLowerCase().includes(lecture.topicName.toLowerCase()) || lecture.topicName.toLowerCase().includes(top.name.toLowerCase()));
      if (t) matchedTopicId = t.id;
    }

    if (matchedTopicId) {
      handleUpdateTopicProgress(matchedTopicId, {
        completed: true,
        completedDate: new Date().toISOString()
      });
      confetti({ particleCount: 50, spread: 60 });
    }

    setAppData(prev => ({
      ...prev,
      detectedLectures: prev.detectedLectures.filter(l => l.videoUrl !== lecture.videoUrl)
    }));
  };

  const handleDismissLecture = (index) => {
    setAppData(prev => ({
      ...prev,
      detectedLectures: prev.detectedLectures.filter((_, idx) => idx !== index)
    }));
  };

  // One-Shot Arena Handlers
  const handleAddOneShot = (newVideo) => {
    setAppData(prev => ({
      ...prev,
      oneShots: [newVideo, ...(prev.oneShots || [])]
    }));
  };

  const handleDeleteOneShot = (id) => {
    setAppData(prev => ({
      ...prev,
      oneShots: (prev.oneShots || []).filter(v => v.id !== id)
    }));
  };

  // Reset subtopics & revision progress for a One-Shot video
  const handleResetOneShotProgress = (video) => {
    if (!video) return;
    setAppData(prev => {
      const updatedProgress = { ...prev.progress };
      const subjectObj = GATE_CSE_SYLLABUS.find(s => s.id === video.subjectId);
      if (!subjectObj) return prev;

      const subtopicNames = video.subtopics || [];
      subjectObj.topics.forEach(topic => {
        const topicSubs = topic.subtopics || [];
        const matchingSubs = subtopicNames.filter(sn => topicSubs.includes(sn));
        if (matchingSubs.length > 0) {
          const curr = updatedProgress[topic.id] || {};
          const currentSubsProg = { ...(curr.subtopicsProgress || {}) };
          matchingSubs.forEach(sn => {
            currentSubsProg[sn] = false;
          });

          const totalCount = topicSubs.length;
          const doneCount = Object.values(currentSubsProg).filter(Boolean).length;
          const allDone = totalCount > 0 && doneCount === totalCount;

          updatedProgress[topic.id] = {
            ...curr,
            subtopicsProgress: currentSubsProg,
            completed: allDone,
            r1: false,
            r2: false,
            r3: false
          };
        }
      });

      return { ...prev, progress: updatedProgress };
    });
  };

  // Batch Tick Subtopics across a subject (e.g. from a One-Shot video)
  const handleBatchTickSubtopics = (subjectId, subtopicNames = [], stage = 'r1') => {
    setAppData(prev => {
      const updatedProgress = { ...prev.progress };
      const subjectObj = GATE_CSE_SYLLABUS.find(s => s.id === subjectId);
      if (!subjectObj) return prev;

      subjectObj.topics.forEach(topic => {
        const topicSubs = topic.subtopics || [];
        const matchingSubs = subtopicNames.filter(sn => topicSubs.includes(sn));
        if (matchingSubs.length > 0) {
          const curr = updatedProgress[topic.id] || {};
          const currentSubsProg = { ...(curr.subtopicsProgress || {}) };
          matchingSubs.forEach(sn => {
            currentSubsProg[sn] = true;
          });

          const totalCount = topicSubs.length;
          const doneCount = Object.values(currentSubsProg).filter(Boolean).length;
          const allDone = totalCount > 0 && doneCount === totalCount;

          updatedProgress[topic.id] = {
            ...curr,
            subtopicsProgress: currentSubsProg,
            completed: allDone ? true : curr.completed,
            [stage]: true,
            [`${stage}Date`]: new Date().toISOString()
          };
        }
      });

      return { ...prev, progress: updatedProgress };
    });
  };

  // Save detected YouTube lecture to One-Shot Hub
  const handleSaveLectureToOneShotHub = (lecture, index) => {
    const subjectObj = GATE_CSE_SYLLABUS.find(s => s.id === lecture.subjectId) || GATE_CSE_SYLLABUS[0];
    const subtopics = subjectObj.topics.flatMap(t => t.subtopics || []);

    const newOneShot = {
      id: `oneshot_${Date.now()}`,
      title: lecture.videoTitle,
      channel: lecture.channelName || 'YouTube Educator',
      url: lecture.videoUrl,
      subjectId: lecture.subjectId || subjectObj.id,
      subjectName: lecture.subjectName || subjectObj.name,
      duration: 'Marathon Lecture',
      subtopics: subtopics.slice(0, 8),
      notes: `Captured from YouTube watch session on ${new Date().toLocaleDateString()}`,
      watched: true,
      addedAt: new Date().toISOString()
    };

    handleAddOneShot(newOneShot);
    handleDismissLecture(index);
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    setActiveTab('oneshot');
  };

  // Open Subtopic Picker from Detected Lecture
  const handleOpenSubtopicPickerFromLecture = (lecture, index) => {
    const subjectObj = GATE_CSE_SYLLABUS.find(s => s.id === lecture.subjectId) || GATE_CSE_SYLLABUS[0];
    const allSubs = subjectObj.topics.flatMap(t => t.subtopics || []);
    
    // Auto-match subtopics whose words appear in the video title
    const titleLower = (lecture.videoTitle || '').toLowerCase();
    const prematched = allSubs.filter(sub => {
      const words = sub.toLowerCase().split(/\s+/).filter(w => w.length > 3);
      return words.some(w => titleLower.includes(w));
    });

    setModalSelectedSubs(prematched.length > 0 ? prematched : allSubs.slice(0, 5));
    setSubtopicModalLecture({ ...lecture, lectureIndex: index, subjectObj });
  };

  const handleConfirmSubtopicPicker = (stage = 'r1') => {
    if (!subtopicModalLecture) return;
    handleBatchTickSubtopics(subtopicModalLecture.subjectObj.id, modalSelectedSubs, stage);
    handleDismissLecture(subtopicModalLecture.lectureIndex);
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    setSubtopicModalLecture(null);
  };

  const handleToggleDesktopWidget = () => {
    if (window.electronAPI) {
      window.electronAPI.toggleWidget();
    } else {
      window.open('/#widget', 'DesktopWidget', 'width=340,height=220,menubar=no,toolbar=no,location=no,status=no');
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const pendingPyqCount = (appData.pyqSprints || []).filter((q) => q.status === 'pending' || q.status === 'hint').length;

  const navItems = [
    { id: 'routine', label: 'Daily Routine & Triage', icon: CalendarClock, badge: 'LIVE' },
    { id: 'assigned_exam', label: 'Assigned Exam', icon: ClipboardList, badge: pendingPyqCount || null },
    { id: 'pyq_sprint', label: 'GfG PYQ Bank (1927)', icon: Send, badge: null },
    { id: 'learning_curve', label: 'Learning Curve', icon: TrendingUp, badge: null },
    { id: 'timer', label: 'Study & Pomodoro', icon: Clock, badge: null },
    { id: 'ai_sentinel', label: 'AI Vision Sentinel', icon: Camera, badge: 'CAM' },
    { id: 'oneshot', label: 'One-Shot Arena', icon: Video, badge: appData.oneShots?.length || null },
    { id: 'syllabus', label: 'Syllabus & Subtopics', icon: BookOpen, badge: null },
    { id: 'revision', label: 'Revision Queue', icon: RotateCcw, badge: null },
    { id: 'tests', label: 'Mock Tests & ExamGoal', icon: Award, badge: appData.mockTests.length },
    { id: 'mistakes', label: 'Mistake Vault', icon: AlertOctagon, badge: appData.mistakes.filter(m => !m.resolved).length },
    { id: 'analytics', label: 'Heatmap & Screentime', icon: BarChart3, badge: null }
  ];

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white relative">
      
      {/* iOS 27 Ambient Liquid Glass Glow Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-5%] w-[600px] h-[600px] rounded-full bg-blue-600/10 blur-[130px] animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute top-[35%] right-[-10%] w-[650px] h-[650px] rounded-full bg-indigo-600/10 blur-[150px] animate-pulse" style={{ animationDuration: '11s' }} />
        <div className="absolute bottom-[-10%] left-[25%] w-[550px] h-[550px] rounded-full bg-cyan-600/10 blur-[140px] animate-pulse" style={{ animationDuration: '9s' }} />
      </div>

      {/* Branded Ambient Background Watermark Logo for Desktop App */}
      <div className="fixed inset-0 pointer-events-none flex items-center justify-center -z-[5] overflow-hidden select-none">
        <div className="relative opacity-[0.035] flex flex-col items-center justify-center">
          <svg className="w-[520px] h-[520px] max-w-[80vw] max-h-[80vh] text-cyan-400" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="256" cy="256" r="230" stroke="url(#paint0_linear_logo)" strokeWidth="10" strokeDasharray="14 10" />
            <circle cx="256" cy="256" r="195" stroke="currentColor" strokeWidth="4" opacity="0.6" />
            <path d="M256 120L96 200L256 280L416 200L256 120Z" fill="currentColor" />
            <path d="M146 225V330C146 380 256 410 256 410C256 410 366 380 366 330V225" stroke="currentColor" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M416 200V310" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
            <circle cx="416" cy="330" r="16" fill="currentColor" />
            <defs>
              <linearGradient id="paint0_linear_logo" x1="256" y1="26" x2="256" y2="486" gradientUnits="userSpaceOnUse">
                <stop stopColor="#38bdf8" />
                <stop offset="1" stopColor="#818cf8" />
              </linearGradient>
            </defs>
          </svg>
          <div className="text-[36px] font-black tracking-[0.35em] uppercase text-cyan-300 font-mono mt-2">
            GATE CSE 2027
          </div>
        </div>
      </div>

      {/* Sticky Glass Header with Countdown & Goal Dial */}
      <Header
        todaySeconds={todaySeconds}
        settings={{ ...appData.settings, dailyGoalHours: effectiveGoalHours }}
        onUpdateSettings={handleUpdateSettings}
        allData={appData}
        onDataImported={handleDataImported}
        streakDays={streakDays}
        masterTimer={masterTimer}
      />

      {/* Two-Column App Body: Collapsible Vertical Menu + Main Content */}
      <div className="flex-1 flex max-w-[1600px] w-full mx-auto px-3 sm:px-5 lg:px-7 py-5 gap-6 relative z-10">
        
        {/* Collapsible Vertical Navigation Sidebar */}
        <aside 
          className={`transition-all duration-300 ease-in-out shrink-0 flex flex-col ${
            isNavCollapsed ? 'w-20' : 'w-64'
          }`}
        >
          <div className="sticky top-24 glass-panel rounded-3xl p-3 flex flex-col h-[calc(100vh-7.5rem)] shadow-2xl">
            
            {/* Sidebar Top Header & Collapse Toggle */}
            <div className="flex items-center justify-between px-2 py-2 mb-3 border-b border-white/10">
              {!isNavCollapsed && (
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Navigation
                </span>
              )}
              <button
                onClick={() => setIsNavCollapsed(!isNavCollapsed)}
                title={isNavCollapsed ? "Expand Vertical Menu" : "Collapse Vertical Menu"}
                className="p-2 rounded-2xl glass-pill hover:bg-white/15 text-slate-300 hover:text-white transition-all ml-auto cursor-pointer"
              >
                {isNavCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
            </div>

            {/* Vertical Menu Items */}
            <nav className="space-y-2 flex-1 overflow-y-auto pr-0.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    title={isNavCollapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'glass-pill-active text-white'
                        : 'glass-panel-subtle hover:bg-white/10 text-slate-400 hover:text-slate-100'
                    } ${isNavCollapsed ? 'justify-center px-2' : ''}`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-300' : 'text-slate-400'}`} />
                    {!isNavCollapsed && (
                      <>
                        <span className="truncate flex-1 text-left">{item.label}</span>
                        {item.badge !== null && (
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold shrink-0 ${
                            isActive ? 'bg-white/20 text-white' : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                          }`}>
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Sidebar Status Footer */}
            {!isNavCollapsed && (
              <div className="pt-3 border-t border-white/10 text-center">
                <div className="text-[10px] text-slate-400 font-mono">
                  GATE CSE 2027
                </div>
              </div>
            )}

          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 space-y-6">
          
          {/* 9 PM Streak Warning Banner */}
          {streakWarningShown && (
            <div className="p-4 rounded-3xl glass-panel bg-amber-950/60 border-amber-500/40 text-amber-200 flex items-center justify-between gap-4 shadow-xl animate-bounce-short">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 shrink-0">
                  <AlertTriangle className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="font-bold text-sm text-amber-300 flex items-center gap-2">
                    <span>⚠️ Evening Streak Alert (9:00 PM Passed)</span>
                    <span className="text-[10px] uppercase bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/40">
                      Required: 3.0h
                    </span>
                  </div>
                  <p className="text-xs text-amber-200/90 mt-0.5">
                    You've studied <strong>{(todaySeconds / 3600).toFixed(1)}h</strong> today. Complete <strong>{Math.max(0, 3 - todaySeconds / 3600).toFixed(1)}h more</strong> before midnight to keep your streak! 🔥
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setActiveTab('timer')}
                  className="px-4 py-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-colors cursor-pointer"
                >
                  Start Study Now
                </button>
                <button
                  onClick={handleDismissStreakWarning}
                  className="p-2 text-amber-400 hover:text-white hover:bg-amber-900/50 rounded-xl transition-colors cursor-pointer"
                  title="Dismiss warning for today"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Desktop Home Screen Widget Launcher Floating Action */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <DailyQuotes />
            </div>
            <button
              onClick={handleToggleDesktopWidget}
              title="Toggle Floating Desktop Widget"
              className="hidden sm:flex items-center gap-2 px-3.5 py-3 rounded-2xl glass-panel hover:bg-white/10 text-cyan-300 hover:text-white text-xs font-semibold shrink-0 transition-all shadow-lg cursor-pointer"
            >
              <AppWindow className="w-4 h-4 text-cyan-400" />
              <span>Desktop Widget</span>
            </button>
          </div>

          {/* YouTube Lecture Detection & Test Reminder Queue */}
          <YouTubeLectureQueue
            detectedLectures={appData.detectedLectures}
            onMarkTopicCompletedFromLecture={handleMarkTopicCompletedFromLecture}
            onSaveToOneShotHub={handleSaveLectureToOneShotHub}
            onOpenSubtopicPicker={handleOpenSubtopicPickerFromLecture}
            onDismissLecture={handleDismissLecture}
          />

          {/* Tab Views */}
          <div className="animate-fade-in">
            <div className={activeTab === 'timer' ? 'space-y-6' : 'fixed -left-[99999px] -top-[99999px] opacity-0 pointer-events-none'}>
              <TimerSuite
                settings={appData.settings}
                timerMode={timerMode}
                setTimerMode={handleSetTimerMode}
                isPomoRunning={isPomoRunning}
                isStopwatchRunning={isStopwatchRunning}
                isTimerRunning={isTimerRunning}
                onStartPomo={handleStartPomo}
                onPausePomo={handlePausePomo}
                onStartStopwatch={handleStartStopwatch}
                onPauseStopwatch={handlePauseStopwatch}
                onFinishStopwatch={handleFinishStopwatch}
                onPauseAllTimers={handlePauseAllTimers}
                onResetTimer={handleResetTimer}
                secondsLeft={secondsLeft}
                setSecondsLeft={setSecondsLeft}
                pomoPhase={pomoPhase}
                setPomoPhase={setPomoPhase}
                stopwatchSeconds={stopwatchSeconds}
                setStopwatchSeconds={setStopwatchSeconds}
                onSessionComplete={handleSessionComplete}
                onAddManualTime={handleSessionComplete}
                activeSubjectId={activeTimerSubject}
                activeTopicName={activeTimerTopic}
                sessionGoal={sessionGoal}
                onUpdateSessionGoal={handleUpdateSessionGoal}
                onSyncSubjectTopic={handleSyncSubjectTopic}
                onConflictDetected={(conflicts, keyword) => setConflictPickerData({ conflicts, keyword })}
                cutoffStrikes={cutoffStrikes}
                onRegisterCutoffStrike={handleRegisterCutoffStrike}
              />
              <ConsistencyHeatmap logs={appData.logs} streakDays={streakDays} />
            </div>

            <div className={activeTab === 'ai_sentinel' ? 'contents' : 'fixed -left-[99999px] -top-[99999px] opacity-0 pointer-events-none'}>
              <AISentinelPage
                isTimerRunning={isTimerRunning}
                timerMode={timerMode}
                onToggleTimerMode={handleSetTimerMode}
                onStartTimer={() => {
                  if (timerMode === 'stopwatch') handleStartStopwatch();
                  else handleStartPomo();
                }}
                onPauseTimer={handlePauseAllTimers}
                onResetTimer={handleResetTimer}
                secondsLeft={secondsLeft}
                stopwatchSeconds={stopwatchSeconds}
                formatStopwatchTime={formatStopwatchTime}
                cutoffStrikes={cutoffStrikes}
                onRegisterCutoffStrike={handleRegisterCutoffStrike}
                formatTime={formatTime}
                sessionGoal={sessionGoal}
                onUpdateSessionGoal={handleUpdateSessionGoal}
                activeSubjectId={activeTimerSubject}
                activeTopicName={activeTimerTopic}
                autoStartCamera={sentinelAutoStartCamera}
                onClearAutoStartCamera={() => setSentinelAutoStartCamera(false)}
              />
            </div>

            {activeTab === 'routine' && (
              <RoutineTimeline
                routine={appData.routine}
                onUpdateRoutineDay={handleUpdateRoutineDay}
                onLaunchBlockInTimer={handleLaunchBlockInTimer}
                onOpenAssignedExam={handleOpenAssignedExam}
                pyqSprints={appData.pyqSprints || []}
                todaySeconds={todaySeconds}
                coachMission={coachMission}
                onRunEodRefresh={() => handleRunEodRefresh('manual')}
              />
            )}

            {activeTab === 'assigned_exam' && (
              <AssignedExamTab
                routine={appData.routine}
                selectedBlockId={selectedExamBlockId}
                onSelectBlockId={setSelectedExamBlockId}
                pyqSprints={appData.pyqSprints || []}
                mistakes={appData.mistakes || []}
                onUpdatePyqs={handleUpdatePyqs}
                onCompleteExamBlock={handleCompleteExamBlock}
                onAddMistake={handleAddMistake}
                onAddMistakesBatch={handleAddMistakesBatch}
                onOpenMistakeVault={() => setActiveTab('mistakes')}
                masterTimer={masterTimer}
              />
            )}

            {activeTab === 'pyq_sprint' && (
              <PyqSprintPad
                mistakes={appData.mistakes || []}
                onAddMistake={handleAddMistake}
                onOpenMistakeVault={() => setActiveTab('mistakes')}
                masterTimer={masterTimer}
              />
            )}

            {activeTab === 'learning_curve' && (
              <LearningCurve
                mockTests={appData.mockTests}
                pyqSprints={appData.pyqSprints || []}
                progress={appData.progress}
                logs={appData.logs}
                mistakes={appData.mistakes}
              />
            )}

            {activeTab === 'oneshot' && (
              <OneShotHub
                oneShots={appData.oneShots || []}
                onAddOneShot={handleAddOneShot}
                onDeleteOneShot={handleDeleteOneShot}
                onBatchTickSubtopics={handleBatchTickSubtopics}
                onResetOneShotProgress={handleResetOneShotProgress}
                progress={appData.progress}
              />
            )}

            {activeTab === 'syllabus' && (
              <SyllabusTracker
                progress={appData.progress}
                onUpdateTopicProgress={handleUpdateTopicProgress}
                onSelectTopicForTimer={handleSelectTopicForTimer}
              />
            )}

            {activeTab === 'revision' && (
              <RevisionMatrix
                progress={appData.progress}
                onUpdateTopicProgress={handleUpdateTopicProgress}
                onSelectTopicForTimer={handleSelectTopicForTimer}
              />
            )}

            {activeTab === 'tests' && (
              <MockTestTracker
                mockTests={appData.mockTests}
                onAddMockTest={handleAddMockTest}
                onDeleteMockTest={handleDeleteMockTest}
              />
            )}

            {activeTab === 'mistakes' && (
              <MistakeVault
                mistakes={appData.mistakes}
                onAddMistake={handleAddMistake}
                onDeleteMistake={handleDeleteMistake}
                onToggleResolveMistake={handleToggleResolveMistake}
                onRecordMistakeAttempt={handleRecordMistakeAttempt}
                masterTimer={masterTimer}
              />
            )}

            {activeTab === 'analytics' && (
              <ConsistencyHeatmap logs={appData.logs} streakDays={streakDays} />
            )}
          </div>

        </main>

      </div>


      {/* Footer */}
      <footer className="mt-12 border-t border-slate-800/80 bg-[#090d16] py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-400">GATE CSE 2027 Desktop Tracker</span>
            <span>&bull;</span>
            <span>Offline Native App & Home Screen Widget</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <button 
              onClick={handleToggleDesktopWidget}
              className="hover:text-blue-400 transition-colors flex items-center gap-1"
            >
              <AppWindow className="w-3.5 h-3.5" />
              <span>Toggle Desktop Widget</span>
            </button>
            <a 
              href="https://room.examgoal.com/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="hover:text-emerald-400 transition-colors flex items-center gap-1"
            >
              <span>ExamGoal Room</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a 
              href="https://onlinetestseriesmadeeasy.in/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="hover:text-blue-400 transition-colors flex items-center gap-1"
            >
              <span>Made Easy OTS</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>

      {/* Subtopic Revision Picker Modal for Detected Lectures */}
      {subtopicModalLecture && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0f172a] border-2 border-indigo-500/50 rounded-3xl w-full max-w-xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Video className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">Tick Subtopics for Revision</h3>
              </div>
              <button 
                onClick={() => setSubtopicModalLecture(null)}
                className="text-slate-500 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-xs">
              <div className="font-bold text-white line-clamp-1">{subtopicModalLecture.videoTitle}</div>
              <div className="text-indigo-400 mt-0.5">Subject: {subtopicModalLecture.subjectObj.name}</div>
            </div>

            <p className="text-xs text-slate-300">
              Select which subtopics were covered in this lecture. They will be marked as revised in your spaced repetition tracker!
            </p>

            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {subtopicModalLecture.subjectObj.topics.flatMap(t => t.subtopics || []).map((sub, sIdx) => {
                const isSelected = modalSelectedSubs.includes(sub);
                return (
                  <div
                    key={sIdx}
                    onClick={() => {
                      if (isSelected) setModalSelectedSubs(modalSelectedSubs.filter(s => s !== sub));
                      else setModalSelectedSubs([...modalSelectedSubs, sub]);
                    }}
                    className={`flex items-center gap-2.5 p-2 rounded-xl cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-indigo-950/40 text-indigo-200 border border-indigo-700/50' 
                        : 'text-slate-400 hover:bg-slate-900 border border-transparent'
                    }`}
                  >
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-indigo-400 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-600 shrink-0" />
                    )}
                    <span className="text-xs">{sub}</span>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-3">
              <div className="text-[11px] text-slate-400">
                <strong className="text-indigo-300">{modalSelectedSubs.length}</strong> subtopics selected
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSubtopicModalLecture(null)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleConfirmSubtopicPicker('r1')}
                  disabled={modalSelectedSubs.length === 0}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-indigo-600/30 cursor-pointer"
                >
                  Batch Tick R1 Revision
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Real-time YouTube Lecture Detection & Timer/Camera Choice Prompt */}
      {lecturePrompt && lecturePrompt.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto">
          <div className="bg-[#0f172a] border-2 border-indigo-500/80 rounded-3xl w-full max-w-lg p-5 md:p-6 shadow-2xl relative space-y-4 my-auto">
            
            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 shrink-0">
                <Video className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/30">
                    📺 YouTube Lecture Detected
                  </span>
                  {lecturePrompt.lecture?.formattedDuration && (
                    <span className="text-[10px] font-semibold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
                      {lecturePrompt.lecture.formattedDuration}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-white mt-1 line-clamp-2">
                  {lecturePrompt.title}
                </h3>
              </div>
            </div>

            {/* Matched Syllabus info */}
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1.5">
              <div className="flex items-center justify-between text-slate-300 font-semibold">
                <span className="flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Session Goal Synced</span>
                </span>
                {lecturePrompt.matched && (
                  <span className="text-emerald-400 font-bold text-[11px] flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{lecturePrompt.matched.subjectName}</span>
                  </span>
                )}
              </div>
              <div className="text-white text-xs bg-slate-950 p-2 rounded-lg border border-slate-800/80 truncate">
                "{lecturePrompt.title}"
              </div>
            </div>

            {/* 1. Timer Mode Selector (Pomodoro vs Deep Work) */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span>1. Choose Timer Mode for this Lecture:</span>
                <span className="text-[10px] text-indigo-400 font-normal">Select one</span>
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                {/* Pomodoro Focus Option */}
                <div
                  onClick={() => setLecturePrompt(p => ({ ...p, selectedTimerMode: 'pomodoro' }))}
                  className={`p-3 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                    lecturePrompt.selectedTimerMode === 'pomodoro'
                      ? 'bg-blue-600/15 border-blue-500 text-white shadow-lg shadow-blue-500/10'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <span>🍅 Pomodoro Focus</span>
                    </span>
                    <span className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                      lecturePrompt.selectedTimerMode === 'pomodoro' ? 'border-blue-400 bg-blue-500' : 'border-slate-600'
                    }`}>
                      {lecturePrompt.selectedTimerMode === 'pomodoro' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 leading-tight">
                    25m focus intervals with structured breaks
                  </p>
                </div>

                {/* Deep Work Stopwatch Option */}
                <div
                  onClick={() => setLecturePrompt(p => ({ ...p, selectedTimerMode: 'stopwatch' }))}
                  className={`p-3 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                    lecturePrompt.selectedTimerMode === 'stopwatch'
                      ? 'bg-purple-600/15 border-purple-500 text-white shadow-lg shadow-purple-500/10'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      <span>⏱️ Deep Work</span>
                    </span>
                    <span className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                      lecturePrompt.selectedTimerMode === 'stopwatch' ? 'border-purple-400 bg-purple-500' : 'border-slate-600'
                    }`}>
                      {lecturePrompt.selectedTimerMode === 'stopwatch' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 leading-tight">
                    Continuous stopwatch for unbroken long lectures
                  </p>
                </div>
              </div>
            </div>

            {/* 2. If a timer is already running: Continue vs Reset & Restart */}
            {lecturePrompt.isAlreadyRunning && (
              <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/40 text-xs space-y-2.5">
                <div className="flex items-center justify-between text-amber-300 font-bold text-xs">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>A Study Timer is Currently Running!</span>
                  </span>
                  <span className="text-[11px] font-mono text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-full">
                    {lecturePrompt.currentRunningMode === 'stopwatch' ? 'Deep Work' : 'Pomodoro'}: {lecturePrompt.currentRunningFormatted}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  {/* Continue Button / Choice */}
                  <div
                    onClick={() => setLecturePrompt(p => ({ ...p, timerActionChoice: 'continue' }))}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                      lecturePrompt.timerActionChoice === 'continue'
                        ? 'bg-amber-500/20 border-amber-400 text-white shadow-md'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs">▶️ Continue</span>
                      <span className={`w-3 h-3 rounded-full border flex items-center justify-center ${
                        lecturePrompt.timerActionChoice === 'continue' ? 'border-amber-400 bg-amber-500' : 'border-slate-600'
                      }`}>
                        {lecturePrompt.timerActionChoice === 'continue' && <span className="w-1 h-1 rounded-full bg-white" />}
                      </span>
                    </div>
                    <p className="text-[9px] text-slate-300 mt-1 leading-tight">
                      Keep current timer ticking uninterrupted.
                    </p>
                  </div>

                  {/* Reset & Restart Choice */}
                  <div
                    onClick={() => setLecturePrompt(p => ({ ...p, timerActionChoice: 'restart' }))}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                      lecturePrompt.timerActionChoice === 'restart'
                        ? 'bg-rose-500/20 border-rose-400 text-white shadow-md'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs">🔄 Reset & Restart</span>
                      <span className={`w-3 h-3 rounded-full border flex items-center justify-center ${
                        lecturePrompt.timerActionChoice === 'restart' ? 'border-rose-400 bg-rose-500' : 'border-slate-600'
                      }`}>
                        {lecturePrompt.timerActionChoice === 'restart' && <span className="w-1 h-1 rounded-full bg-white" />}
                      </span>
                    </div>
                    <p className="text-[9px] text-slate-300 mt-1 leading-tight">
                      Save elapsed time to Goal & start fresh.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 3. Camera Sentinel Option */}
            <div 
              onClick={() => setLecturePrompt(p => ({ ...p, enableCamera: !p.enableCamera }))}
              className="p-3 rounded-2xl bg-indigo-950/40 border border-indigo-500/40 text-xs flex items-center justify-between gap-3 cursor-pointer hover:bg-indigo-950/60 transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-600/30 text-indigo-300">
                  <Camera className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-white text-xs">
                    Enable AI Sentinel Camera
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Auto-pauses on phone detection or leaving desk
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={lecturePrompt.enableCamera}
                onChange={() => {}} // handled by parent div
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-700 bg-slate-900 cursor-pointer"
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
              <button
                onClick={() => setLecturePrompt(null)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
              >
                Dismiss / Just Watch
              </button>

              <button
                onClick={handleConfirmLecturePrompt}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>
                  {lecturePrompt.isAlreadyRunning && lecturePrompt.timerActionChoice === 'continue'
                    ? 'Continue Studying & Sync Video'
                    : `Start ${lecturePrompt.selectedTimerMode === 'stopwatch' ? 'Deep Work' : 'Pomodoro'} Session`}
                </span>
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Subject Conflict Picker Modal for Ambiguous Keyword Match (e.g. FIFO) */}
      {conflictPickerData && (
        <SubjectConflictPicker
          keyword={conflictPickerData.keyword}
          conflicts={conflictPickerData.conflicts}
          onResolve={(chosen) => {
            handleUpdateSessionGoal(
              conflictPickerData.keyword,
              chosen.subjectId,
              chosen.topicName
            );
            setConflictPickerData(null);
          }}
          onDismiss={() => setConflictPickerData(null)}
        />
      )}

    </div>
  );
}

