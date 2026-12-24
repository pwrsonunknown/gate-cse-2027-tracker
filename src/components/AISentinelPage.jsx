import React, { useState, useEffect, useRef } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { 
  Camera, 
  CameraOff, 
  Smartphone, 
  BookOpen, 
  UserCheck, 
  UserX, 
  AlertTriangle, 
  Quote, 
  ShieldAlert, 
  Play, 
  Pause, 
  RotateCcw,
  CheckCircle2,
  XCircle,
  Eye,
  Flame,
  Radio,
  Clock,
  Tablet,
  Target,
  Sparkles,
  Zap,
  Check,
  RotateCw,
  Coffee,
  Bath,
  Armchair,
  Hourglass
} from 'lucide-react';
import { MOTIVATIONAL_QUOTES } from '../data/quotes';
import { matchGoalToSyllabus } from '../utils/syllabusMatcher';
import { playDistractionAlertSound } from '../utils/audio';
import PauseReasonModal from './PauseReasonModal';

export default function AISentinelPage({
  isTimerRunning,
  timerMode = 'pomodoro',
  onToggleTimerMode,
  onStartTimer,
  onPauseTimer,
  onResetTimer,
  secondsLeft,
  stopwatchSeconds = 0,
  formatStopwatchTime,
  cutoffStrikes,
  onRegisterCutoffStrike,
  formatTime,
  sessionGoal,
  onUpdateSessionGoal,
  activeSubjectId,
  activeTopicName,
  autoStartCamera = false,
  onClearAutoStartCamera
}) {
  const displayStopwatch = (secs) => {
    if (formatStopwatchTime) return formatStopwatchTime(secs);
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const [cameraActive, setCameraActive] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [showPauseReasonModal, setShowPauseReasonModal] = useState(false);

  // Auto-start camera when requested (e.g. from YouTube lecture prompt)
  useEffect(() => {
    if (autoStartCamera && !cameraActive && !isModelLoading) {
      startCamera();
      if (onClearAutoStartCamera) onClearAutoStartCamera();
    }
  }, [autoStartCamera, cameraActive, isModelLoading]);

  // Study device mode: 'tablet' (Digital Tablet / iPad / Pad) vs 'notebook' (Physical Copy)
  const [studyDeviceMode, setStudyDeviceMode] = useState(() => {
    return localStorage.getItem('gate2027_sentinel_device') || 'tablet';
  });

  // Posture Calibration State
  const [calibratedPosture, setCalibratedPosture] = useState(() => {
    try {
      const saved = localStorage.getItem('gate2027_calibrated_posture');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [calibCountdown, setCalibCountdown] = useState(0);

  // Dynamic Adaptive Notes Grace Period
  const [avgResponseTimeMs, setAvgResponseTimeMs] = useState(() => {
    const saved = localStorage.getItem('gate2027_avg_notes_response_time');
    return saved ? parseInt(saved, 10) : 6000; // default 6s
  });
  const [responseCount, setResponseCount] = useState(() => {
    const saved = localStorage.getItem('gate2027_notes_response_count');
    return saved ? parseInt(saved, 10) : 1;
  });

  // 10-Minute Deep Writing Lock-In Mode
  const [isWritingCooldownActive, setIsWritingCooldownActive] = useState(false);
  const [writingCooldownSec, setWritingCooldownSec] = useState(0);
  const writingLockUntilRef = useRef(0);

  // Goal State & Syllabus Credential Verification
  const [localGoal, setLocalGoal] = useState(sessionGoal || '');
  const [matchedGoalCredential, setMatchedGoalCredential] = useState(() => matchGoalToSyllabus(sessionGoal || ''));

  useEffect(() => {
    if (sessionGoal !== undefined && sessionGoal !== localGoal) {
      setLocalGoal(sessionGoal);
      setMatchedGoalCredential(matchGoalToSyllabus(sessionGoal));
    }
  }, [sessionGoal]);

  const handleGoalChange = (newGoal) => {
    setLocalGoal(newGoal);
    const matched = matchGoalToSyllabus(newGoal);
    setMatchedGoalCredential(matched);
    if (onUpdateSessionGoal) {
      if (matched) {
        onUpdateSessionGoal(newGoal, matched.subjectId, matched.topicName);
      } else {
        onUpdateSessionGoal(newGoal);
      }
    }
  };

  const isTimerRunningRef = useRef(isTimerRunning);
  useEffect(() => {
    isTimerRunningRef.current = isTimerRunning;
  }, [isTimerRunning]);

  // Standing Up / Left Chair Warning State
  const [isLeftChairWarning, setIsLeftChairWarning] = useState(false);
  const standingCounter = useRef(0);
  const seatedCounter = useRef(0);

  // Dynamic User Break State (Bathroom & Rest Breaks)
  const AVG_REST_BREAK_KEY = 'gate2027_avg_rest_break_sec';
  const REST_BREAK_COUNT_KEY = 'gate2027_rest_break_count';
  const AVG_BATH_BREAK_KEY = 'gate2027_avg_bath_break_sec';
  const BATH_BREAK_COUNT_KEY = 'gate2027_bath_break_count';

  const [avgRestBreakSec, setAvgRestBreakSec] = useState(() => {
    const saved = localStorage.getItem(AVG_REST_BREAK_KEY);
    return saved ? parseInt(saved, 10) : 300; // 5 mins default
  });
  const [restBreakCount, setRestBreakCount] = useState(() => {
    const saved = localStorage.getItem(REST_BREAK_COUNT_KEY);
    return saved ? parseInt(saved, 10) : 1;
  });

  const [avgBathBreakSec, setAvgBathBreakSec] = useState(() => {
    const saved = localStorage.getItem(AVG_BATH_BREAK_KEY);
    return saved ? parseInt(saved, 10) : 180; // 3 mins default
  });
  const [bathBreakCount, setBathBreakCount] = useState(() => {
    const saved = localStorage.getItem(BATH_BREAK_COUNT_KEY);
    return saved ? parseInt(saved, 10) : 1;
  });

  // Active Break Tracker: { type: 'rest' | 'bathroom', startTime: number, targetSec: number } | null
  const [activeBreak, setActiveBreak] = useState(null);
  const [breakElapsedSec, setBreakElapsedSec] = useState(0);
  const activeBreakRef = useRef(null);

  // Grace countdown tracking
  const [graceRemainingSec, setGraceRemainingSec] = useState(0);
  const [isGraceActive, setIsGraceActive] = useState(false);
  const graceStartTimeRef = useRef(null);
  const isGraceActiveRef = useRef(false);

  // Manual Tablet/Notes Confirmation Hotkey Flash
  const [manualVerifiedFlash, setManualVerifiedFlash] = useState(false);

  // States: 'studying_screen' | 'writing_locked' | 'writing_tablet' | 'writing_notebook' | 'grace_period' | 'looking_down_prompt' | 'left_chair' | 'distracted_phone' | 'away' | 'idle'
  const [detectionState, setDetectionState] = useState('idle');
  const [detectedLabels, setDetectedLabels] = useState([]);
  const [showCutoffModal, setShowCutoffModal] = useState(false);
  const [showDistractionModal, setShowDistractionModal] = useState(false);
  const [distractionQuote, setDistractionQuote] = useState(MOTIVATIONAL_QUOTES[0]);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const modelRef = useRef(null);
  const streamRef = useRef(null);
  const animFrameRef = useRef(null);
  const isCameraActiveRef = useRef(false);
  const lastPersonBboxRef = useRef(null);

  // Consecutive counters for debouncing
  const phoneCounter = useRef(0);
  const awayCounter = useRef(0);
  const writingCounter = useRef(0);
  const screenStudyCounter = useRef(0);
  const lookingDownCounter = useRef(0);

  // Save study device mode
  const handleDeviceModeChange = (mode) => {
    setStudyDeviceMode(mode);
    localStorage.setItem('gate2027_sentinel_device', mode);
  };

  // Helper to format break duration nicely (e.g. 5m, 3m 30s)
  const formatBreakDuration = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    if (m === 0) return `${s}s`;
    if (s === 0) return `${m}m`;
    return `${m}m ${s}s`;
  };

  // Visual Pad / Notebook Scanning for 10m Lock Reset
  const [isScanningForPadReset, setIsScanningForPadReset] = useState(false);
  const isScanningForPadResetRef = useRef(false);
  const [padVerifiedSuccess, setPadVerifiedSuccess] = useState(false);
  const padDetectionStreak = useRef(0);

  // 1-second interval to update 10m writing cooldown and active break duration
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Update 10m writing cooldown
      if (writingLockUntilRef.current > Date.now()) {
        const remainingMs = writingLockUntilRef.current - Date.now();
        const remSec = Math.ceil(remainingMs / 1000);
        setWritingCooldownSec(remSec);
        setIsWritingCooldownActive(true);
      } else {
        if (writingLockUntilRef.current > 0) {
          writingLockUntilRef.current = 0;
          setIsWritingCooldownActive(false);
          setWritingCooldownSec(0);
          // When 10m lock runs out, require showing the pad/notebook to reset!
          setIsScanningForPadReset(true);
          isScanningForPadResetRef.current = true;
        }
      }

      // 2. Update active break elapsed time
      if (activeBreakRef.current) {
        const elapsed = Math.round((Date.now() - activeBreakRef.current.startTime) / 1000);
        setBreakElapsedSec(elapsed);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Trigger 10-Minute Deep Writing Lock-In Mode
  const triggerWritingCooldown = (source = 'ai_vision') => {
    const tenMinutesMs = 10 * 60 * 1000;
    writingLockUntilRef.current = Date.now() + tenMinutesMs;
    setIsWritingCooldownActive(true);
    setWritingCooldownSec(600);
    setIsScanningForPadReset(false);
    isScanningForPadResetRef.current = false;
    setPadVerifiedSuccess(true);
    setTimeout(() => setPadVerifiedSuccess(false), 3500);

    // If timer was paused, resume it immediately unless on intentional break
    if (!isTimerRunning && !activeBreakRef.current) onStartTimer();

    // If in grace period, record elapsed response time and adapt!
    if (isGraceActiveRef.current && graceStartTimeRef.current) {
      const elapsed = Date.now() - graceStartTimeRef.current;
      updateDynamicAverage(elapsed);
      isGraceActiveRef.current = false;
      setIsGraceActive(false);
      setGraceRemainingSec(0);
    }

    setIsLeftChairWarning(false);
    lookingDownCounter.current = 0;
  };

  // User initiates pad/notebook scan to reset 10m lock
  const handleRequestPadReset = () => {
    setIsScanningForPadReset(true);
    isScanningForPadResetRef.current = true;
    padDetectionStreak.current = 0;
  };

  // User cancels pad scanning
  const handleCancelPadReset = () => {
    setIsScanningForPadReset(false);
    isScanningForPadResetRef.current = false;
    padDetectionStreak.current = 0;
  };

  // Instant Confirmation requires showing pad
  const handleManualVerifyTablet = () => {
    handleRequestPadReset();
  };

  // Start Exceptional Break (Rest or Bathroom) with Dynamic Target
  const handleStartBreak = (type) => {
    const targetSec = type === 'bathroom' ? avgBathBreakSec : avgRestBreakSec;
    const breakObj = {
      type,
      startTime: Date.now(),
      targetSec
    };
    activeBreakRef.current = breakObj;
    setActiveBreak(breakObj);
    setBreakElapsedSec(0);
    setIsLeftChairWarning(false);

    // Pause timer cleanly without penalty
    if (isTimerRunning) onPauseTimer();
  };

  // End Break, Adapt Dynamic Average, and Resume Focus
  const handleEndBreak = () => {
    if (!activeBreakRef.current) return;
    const elapsedSec = Math.max(15, Math.round((Date.now() - activeBreakRef.current.startTime) / 1000));
    const breakType = activeBreakRef.current.type;

    if (breakType === 'bathroom') {
      const clamped = Math.max(60, Math.min(600, elapsedSec));
      const nextCount = bathBreakCount + 1;
      const nextAvg = Math.round((avgBathBreakSec * bathBreakCount + clamped) / nextCount);
      setAvgBathBreakSec(nextAvg);
      setBathBreakCount(nextCount);
      localStorage.setItem(AVG_BATH_BREAK_KEY, nextAvg.toString());
      localStorage.setItem(BATH_BREAK_COUNT_KEY, nextCount.toString());
    } else {
      const clamped = Math.max(60, Math.min(1200, elapsedSec));
      const nextCount = restBreakCount + 1;
      const nextAvg = Math.round((avgRestBreakSec * restBreakCount + clamped) / nextCount);
      setAvgRestBreakSec(nextAvg);
      setRestBreakCount(nextCount);
      localStorage.setItem(AVG_REST_BREAK_KEY, nextAvg.toString());
      localStorage.setItem(REST_BREAK_COUNT_KEY, nextCount.toString());
    }

    activeBreakRef.current = null;
    setActiveBreak(null);
    setIsLeftChairWarning(false);

    // Start fresh 10-minute writing lock and resume study timer
    triggerWritingCooldown('return_from_break');
    if (!isTimerRunning) onStartTimer();
  };

  // Spacebar Hotkey Listener to request pad scan for 10m lock reset
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.code === 'Space' && cameraActive) {
        e.preventDefault();
        handleRequestPadReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cameraActive]);

  // Dynamic Average Update Helper
  const updateDynamicAverage = (elapsedMs) => {
    // Keep reasonable bounds between 3.5s and 15s
    const clamped = Math.max(3500, Math.min(15000, elapsedMs));
    const nextCount = responseCount + 1;
    const nextAvg = Math.round((avgResponseTimeMs * responseCount + clamped) / nextCount);
    setAvgResponseTimeMs(nextAvg);
    setResponseCount(nextCount);
    localStorage.setItem('gate2027_avg_notes_response_time', nextAvg.toString());
    localStorage.setItem('gate2027_notes_response_count', nextCount.toString());
  };

  // Calibration Function
  const handleStartCalibration = () => {
    if (!cameraActive) {
      alert("Please turn on the camera before calibrating your posture.");
      return;
    }
    setIsCalibrating(true);
    setCalibCountdown(3);

    let count = 3;
    const timer = setInterval(() => {
      count -= 1;
      setCalibCountdown(count);
      if (count <= 0) {
        clearInterval(timer);
        setIsCalibrating(false);

        // Record current bbox
        if (lastPersonBboxRef.current) {
          const [bx, by, bw, bh] = lastPersonBboxRef.current;
          const postureData = {
            y: Math.round(by),
            h: Math.round(bh),
            center: Math.round(by + bh * 0.4),
            timestamp: Date.now()
          };
          setCalibratedPosture(postureData);
          localStorage.setItem('gate2027_calibrated_posture', JSON.stringify(postureData));
        }
      }
    }, 1000);
  };

  // Load COCO-SSD with RTX 3060 WebGL Hardware Acceleration
  const initVisionModel = async () => {
    try {
      setIsModelLoading(true);
      await tf.setBackend('webgl');
      await tf.ready();
      tf.env().set('WEBGL_CPU_FORWARD', false);
      tf.env().set('WEBGL_PACK', true);
      tf.env().set('WEBGL_FORCE_F16_TEXTURES', true);
      tf.env().set('WEBGL_DELETE_TEXTURE_THRESHOLD', 50);
      const loaded = await cocoSsd.load({ base: 'mobilenet_v2' });
      modelRef.current = loaded;
      setModelReady(true);
      setIsModelLoading(false);
    } catch (err) {
      console.error("COCO-SSD load failure:", err);
      setIsModelLoading(false);
    }
  };

  // Start Camera
  const startCamera = async () => {
    if (!modelRef.current) {
      await initVisionModel();
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false
      });
      streamRef.current = stream;
      isCameraActiveRef.current = true;
      setCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play().catch(e => console.warn("Video play exception:", e));
          startVisionLoop();
        };
      }
    } catch (err) {
      console.error("Camera access failure:", err);
      alert("Unable to access webcam. Please check camera permissions in your operating system.");
      isCameraActiveRef.current = false;
      setCameraActive(false);
    }
  };

  // Safe Camera Stop
  const stopCameraFeed = () => {
    isCameraActiveRef.current = false;
    if (animFrameRef.current) {
      clearTimeout(animFrameRef.current);
      cancelAnimationFrame(animFrameRef.current);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setDetectionState('idle');
    setIsGraceActive(false);
    isGraceActiveRef.current = false;
  };

  // Safeguard: Ensure video element gets stream if rendered
  useEffect(() => {
    if (cameraActive && streamRef.current && videoRef.current && !videoRef.current.srcObject) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(e => console.warn("Video play exception:", e));
      startVisionLoop();
    }
  }, [cameraActive]);

  // Emergency Cutoff with Red Accent and Strict Penalty
  const handleCutoffClick = () => {
    if (isTimerRunning) {
      setShowCutoffModal(true);
    } else {
      stopCameraFeed();
    }
  };

  const confirmCutoffAndReset = () => {
    setShowCutoffModal(false);
    stopCameraFeed();
    onPauseTimer();
    onResetTimer(); // Reset focus timer session!
    onRegisterCutoffStrike(); // Increment daily strike
  };

  // Vision loop (Persistent background timer loop immune to window occlusion / lectures)
  const startVisionLoop = () => {
    let lastInferenceTime = 0;

    const loop = async () => {
      if (!isCameraActiveRef.current || !streamRef.current) return;

      const now = Date.now();
      if (now - lastInferenceTime > 500) {
        lastInferenceTime = now;

        if (videoRef.current && videoRef.current.paused && isCameraActiveRef.current && streamRef.current) {
          videoRef.current.play().catch(() => {});
        }

        if (videoRef.current && videoRef.current.readyState >= 2 && modelRef.current) {
          try {
            const predictions = await modelRef.current.detect(videoRef.current);
            setDetectedLabels(predictions.map(p => `${p.class} (${Math.round(p.score * 100)}%)`));
            drawNeuralOverlay(predictions);

            const hasPhone = predictions.some(p => p.class === 'cell phone' && p.score > 0.40);
            // Lenient 0.25 threshold ensures out-of-focus or slightly angled student is not marked undetectable
            const personPred = predictions.find(p => p.class === 'person' && p.score > 0.25);
            
            // Check study accessories
            const hasBook = predictions.some(p => p.class === 'book' && p.score > 0.28);
            const hasDigitalDevice = predictions.some(p => ['laptop', 'book', 'tv'].includes(p.class) && p.score > 0.28);
            const isStudyMaterialVerified = studyDeviceMode === 'tablet' ? hasDigitalDevice : hasBook;

            // Detect moving up / standing up from chair
            let isStandingUp = false;
            if (personPred) {
              const [bx, by, bw, bh] = personPred.bbox;
              lastPersonBboxRef.current = personPred.bbox;
              if (by < 25 && bh > 220) {
                isStandingUp = true;
              } else if (calibratedPosture && (calibratedPosture.y - by > 65)) {
                isStandingUp = true;
              }
            }

            // Case 1: Student is currently on a designated break (Bathroom or Rest Break)
            if (activeBreakRef.current) {
              if (personPred && !isStandingUp) {
                seatedCounter.current += 1;
                // If student sat back down in chair for 3 consecutive detections, auto-resume!
                if (seatedCounter.current >= 3) {
                  handleEndBreak();
                }
              } else {
                seatedCounter.current = 0;
              }
              // Do not run focus violation checks while student is on an approved break
              animFrameRef.current = setTimeout(loop, 400);
              return;
            }

            // Case 2: Smartphone distraction detected -> Immediate pause + popup warning in front of ANY app!
            if (hasPhone) {
              phoneCounter.current += 1;
              screenStudyCounter.current = 0;
              writingCounter.current = 0;
              lookingDownCounter.current = 0;

              setDetectionState('distracted_phone');
              setShowDistractionModal(true);
              const randomQ = MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
              setDistractionQuote(randomQ);

              // Immediately halt focus timer on phone interruption
              if (onPauseTimer) onPauseTimer();
              playDistractionAlertSound();

              // Trigger popup warning in front of any app (lectures, browser) and broadcast to widget
              const alertPayload = {
                type: 'phone_detected',
                title: '🚨 SMARTPHONE DETECTED! Focus Halted',
                quote: randomQ,
                timestamp: Date.now()
              };
              if (window.electronAPI && window.electronAPI.triggerSentinelAlert) {
                window.electronAPI.triggerSentinelAlert(alertPayload);
              }
              localStorage.setItem('gate2027_sentinel_alert', JSON.stringify(alertPayload));

              animFrameRef.current = setTimeout(loop, 400);
              return;
            } else {
              phoneCounter.current = 0;
            }

            // Case 3: Moving up from chair or undetectable body
            if (!personPred) {
              awayCounter.current += 1;
              standingCounter.current = 0;
              seatedCounter.current = 0;

              if (awayCounter.current >= 2) {
                setIsLeftChairWarning(true);
                setDetectionState('left_chair');
                setShowDistractionModal(false);
                // Immediately halt focus timer on desk departure
                if (onPauseTimer) onPauseTimer();
                playDistractionAlertSound();

                const alertPayload = {
                  type: 'left_chair',
                  title: '⚠️ Student Left Study Desk',
                  body: 'You stepped away from camera. Study timer has been halted.',
                  timestamp: Date.now()
                };
                if (window.electronAPI && window.electronAPI.triggerSentinelAlert) {
                  window.electronAPI.triggerSentinelAlert(alertPayload);
                }
                localStorage.setItem('gate2027_sentinel_alert', JSON.stringify(alertPayload));
              }
            } else if (isStandingUp) {
              standingCounter.current += 1;
              awayCounter.current = 0;
              seatedCounter.current = 0;

              if (standingCounter.current >= 2) {
                setIsLeftChairWarning(true);
                setDetectionState('left_chair');
                setShowDistractionModal(false);
                // Immediately halt focus timer on standing up
                if (onPauseTimer) onPauseTimer();
                playDistractionAlertSound();

                const alertPayload = {
                  type: 'standing_up',
                  title: '⚠️ Student Stood Up from Desk',
                  body: 'Standing detected. Study timer has been halted.',
                  timestamp: Date.now()
                };
                if (window.electronAPI && window.electronAPI.triggerSentinelAlert) {
                  window.electronAPI.triggerSentinelAlert(alertPayload);
                }
                localStorage.setItem('gate2027_sentinel_alert', JSON.stringify(alertPayload));
              }
            } else {
              // Person is present and sitting properly in their study chair!
              awayCounter.current = 0;
              standingCounter.current = 0;
              seatedCounter.current += 1;

              // If student was previously warned for leaving chair and has now sat back down
              if (isLeftChairWarning && seatedCounter.current >= 2) {
                setIsLeftChairWarning(false);
                if (!isTimerRunningRef.current && onStartTimer) onStartTimer();
              }

              // Check if user is showing their pad or notebook to reset/start the 10m lock
              if (isStudyMaterialVerified) {
                padDetectionStreak.current += 1;
                // Require 2 consecutive frames (~1.4s of clear visibility) to confirm pad/notebook
                if (padDetectionStreak.current >= 2) {
                  triggerWritingCooldown('ai_vision');
                  padDetectionStreak.current = 0;
                }
              } else {
                padDetectionStreak.current = 0;
              }

              const isWritingLocked = Date.now() < writingLockUntilRef.current;

              // 10-MINUTE DEEP WRITING COOLDOWN MODE
              if (isWritingLocked && !isScanningForPadResetRef.current) {
                // In deep writing mode without active reset scan, the camera ONLY checks body presence (already confirmed seated).
                // Head-down writing or studying numericals on table is completely protected!
                setDetectionState('writing_locked');
                setShowDistractionModal(false);
                if (!isTimerRunningRef.current && !isLeftChairWarning && !hasPhone && onStartTimer) {
                  onStartTimer();
                }
              } else if (isScanningForPadResetRef.current) {
                // Actively waiting for the user to hold up their pad or notebook to reset
                setDetectionState('looking_down_prompt');
                // If 10-minute lock has expired, pause study timer until pad is shown
                if (!isWritingLocked) {
                  if (onPauseTimer) onPauseTimer();
                }
              } else {
                // Standard mode (outside of 10-minute writing lock)
                const [bx, by, bw, bh] = personPred.bbox;
                let isHeadTiltedDown = false;
                if (calibratedPosture) {
                  isHeadTiltedDown = (by - calibratedPosture.y) > 35;
                } else {
                  isHeadTiltedDown = by > 130;
                }

                if (isHeadTiltedDown) {
                  // Head tilted down and no 10-minute lock active: trigger adaptive grace
                  if (!isGraceActiveRef.current) {
                    isGraceActiveRef.current = true;
                    setIsGraceActive(true);
                    graceStartTimeRef.current = Date.now();
                    const totalSec = Math.ceil(avgResponseTimeMs / 1000);
                    setGraceRemainingSec(totalSec);
                    setDetectionState('grace_period');
                  } else {
                    const elapsed = Date.now() - graceStartTimeRef.current;
                    const remainingMs = Math.max(0, avgResponseTimeMs - elapsed);
                    const remainingSec = Math.ceil(remainingMs / 1000);
                    setGraceRemainingSec(remainingSec);

                    if (remainingMs > 0) {
                      setDetectionState('grace_period');
                    } else {
                      setDetectionState('looking_down_prompt');
                      // Grace expired and no pad confirmed -> stop focus timer!
                      if (onPauseTimer) onPauseTimer();
                      playDistractionAlertSound();
                    }
                  }
                } else {
                  // User looking straight at laptop screen
                  if (isGraceActiveRef.current) {
                    isGraceActiveRef.current = false;
                    setIsGraceActive(false);
                    setGraceRemainingSec(0);
                  }
                  setDetectionState('studying_screen');
                  setShowDistractionModal(false);
                  if (!isTimerRunningRef.current && !isLeftChairWarning && !hasPhone && !isStandingUp && onStartTimer) {
                    onStartTimer();
                  }
                }
              }
            }
          } catch (e) {}
        }
      }

      animFrameRef.current = setTimeout(loop, 400);
    };

    animFrameRef.current = setTimeout(loop, 400);
  };

  const drawNeuralOverlay = (predictions) => {
    if (!canvasRef.current || !videoRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

    predictions.forEach(p => {
      const [x, y, w, h] = p.bbox;
      let strokeColor = '#38bdf8';
      if (p.class === 'cell phone') strokeColor = '#ef4444';
      else if (p.class === 'person') strokeColor = '#10b981';
      else if (['book', 'laptop', 'tv'].includes(p.class)) strokeColor = '#a855f7';

      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x, y, w, h);

      ctx.fillStyle = strokeColor;
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`${p.class.toUpperCase()} ${Math.round(p.score * 100)}%`, x + 4, y > 15 ? y - 5 : y + 15);
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#090d16] via-[#101b33] to-[#090d16] border border-blue-500/20 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center gap-1.5">
                <Radio className="w-3 h-3 text-cyan-400 animate-pulse" />
                <span>Live Vision Radar</span>
              </span>
              <span className="text-xs text-slate-500 font-mono">MobileNet COCO-SSD &bull; Adaptive Dynamic Grace</span>
            </div>
            
            <h2 className="text-2xl font-black text-white mt-1.5 tracking-tight flex items-center gap-2">
              <span>AI Study Sentinel Live Vision</span>
            </h2>

            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Monitors your study posture in real-time. Automatically pauses for phone distractions, adapts dynamically to your personal writing speed, and supports both digital tablets and paper notebooks!
            </p>
          </div>

          {/* Strikes & Camera Control Hub */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Daily Strikes Badge */}
            <div className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              cutoffStrikes >= 3 
                ? 'bg-rose-900/30 border-rose-500 text-rose-300 animate-pulse' 
                : (cutoffStrikes > 0 ? 'bg-amber-900/30 border-amber-500 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-400')
            }`}>
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>Forced Closures: <strong className="text-white font-mono">{cutoffStrikes} / 3</strong> Today</span>
            </div>

            {/* Camera Primary Toggle / Cutoff Button */}
            {!cameraActive ? (
              <button
                onClick={startCamera}
                disabled={isModelLoading}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>{isModelLoading ? 'Loading AI Model...' : 'Start AI Sentinel Camera'}</span>
              </button>
            ) : (
              <button
                onClick={handleCutoffClick}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white text-xs font-extrabold flex items-center gap-2 border border-red-400 shadow-xl shadow-red-900/40 transition-all cursor-pointer"
                title="Forcibly shut off camera detection during study session"
              >
                <CameraOff className="w-4 h-4" />
                <span>FORCED CUTOFF &bull; RESET SESSION</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Vision Stage & Control Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Video Stage (Spans 2 columns) */}
        <div className="lg:col-span-2 bg-[#0f172a] rounded-3xl border border-slate-800 p-5 shadow-2xl flex flex-col items-center">
          
          {/* Stage Top Bar: Device Selector & Posture Calibration */}
          <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
            {/* Writing Mode Selector */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
              <button
                onClick={() => handleDeviceModeChange('tablet')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  studyDeviceMode === 'tablet'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Tablet className="w-3.5 h-3.5" />
                <span>Tablet / Pad</span>
              </button>

              <button
                onClick={() => handleDeviceModeChange('notebook')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  studyDeviceMode === 'notebook'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Paper Notebook</span>
              </button>
            </div>

            {/* Calibration Action */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleStartCalibration}
                disabled={isCalibrating || !cameraActive}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 font-bold text-xs flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
                title="Calibrate your neutral head position when looking straight at the screen"
              >
                <Target className="w-3.5 h-3.5 text-cyan-400" />
                <span>{isCalibrating ? `Calibrating in ${calibCountdown}s...` : (calibratedPosture ? 'Recalibrate Neutral Posture' : 'Calibrate My Posture')}</span>
              </button>

              {calibratedPosture && (
                <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20">
                  Calibrated
                </span>
              )}
            </div>
          </div>

          {/* Video Container (Always Mounted in DOM) */}
          <div className="relative w-full max-w-2xl aspect-[4/3] bg-black rounded-2xl overflow-hidden border-2 border-slate-800 flex items-center justify-center shadow-inner">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={`w-full h-full object-cover -scale-x-100 ${cameraActive ? 'block' : 'hidden'}`}
            />
            <canvas
              ref={canvasRef}
              width="640"
              height="480"
              className={`absolute inset-0 w-full h-full object-cover -scale-x-100 pointer-events-none ${cameraActive ? 'block' : 'hidden'}`}
            />

            {/* Calibration Overlay */}
            {isCalibrating && (
              <div className="absolute inset-0 bg-blue-950/70 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 z-20">
                <Target className="w-16 h-16 text-cyan-400 animate-spin mb-3" />
                <h3 className="text-xl font-black text-white">CALIBRATING YOUR NEUTRAL POSTURE</h3>
                <p className="text-xs text-cyan-200 max-w-sm mt-1">
                  Look straight at your laptop screen naturally. Recording baseline in:
                </p>
                <div className="font-mono text-5xl font-black text-white mt-3">{calibCountdown}</div>
              </div>
            )}

            {/* Pad Verification Scan Overlay on Camera Feed */}
            {isScanningForPadReset && cameraActive && (
              <div className="absolute top-3 inset-x-3 bg-purple-950/90 border-2 border-purple-400 backdrop-blur-md rounded-2xl p-3 z-20 flex items-center justify-between text-xs text-purple-200 shadow-2xl animate-fade-in">
                <div className="flex items-center gap-2.5 font-bold text-white">
                  <Camera className="w-4 h-4 text-purple-300 animate-spin" />
                  <span>Hold up your {studyDeviceMode === 'tablet' ? 'Tablet / iPad' : 'Notebook'} to camera to verify</span>
                </div>
                <button
                  onClick={handleCancelPadReset}
                  className="px-2.5 py-1 rounded-lg bg-purple-800 hover:bg-purple-700 text-[11px] text-white font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}

            {!cameraActive && (
              <div className="flex flex-col items-center text-center p-8 text-slate-500">
                <CameraOff className="w-12 h-12 text-slate-700 mb-3" />
                <p className="text-sm font-semibold text-slate-400">AI Sentinel is currently turned off.</p>
                <p className="text-xs text-slate-600 mt-1 max-w-xs">
                  Click "Turn On Camera" to begin automatic focus monitoring and tablet writing verification.
                </p>
                <button
                  onClick={startCamera}
                  disabled={isModelLoading}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-blue-600/25 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{isModelLoading ? 'Loading AI Model...' : 'Turn On Camera'}</span>
                </button>
              </div>
            )}
          </div>

          {/* 10-Minute Deep Writing Lock-In Progress Bar */}
          {isWritingCooldownActive && !activeBreak && (
            <div className="w-full mt-4 bg-gradient-to-r from-purple-950/60 via-indigo-950/50 to-slate-900 border-2 border-purple-500/60 rounded-2xl p-4 shadow-xl space-y-3 animate-fade-in">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-purple-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
                  <span>Deep Writing Focus Protected (10m Cooldown)</span>
                </span>
                <span className="font-mono font-black text-purple-200 text-sm bg-purple-500/20 px-2.5 py-0.5 rounded-lg border border-purple-500/40">
                  {Math.floor(writingCooldownSec / 60)}:{(writingCooldownSec % 60).toString().padStart(2, '0')} remaining
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-400 h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (writingCooldownSec / 600) * 100)}%` }}
                />
              </div>

              {/* Scanning Prompt for Pad/Notebook Reset */}
              {isScanningForPadReset && (
                <div className="p-3 bg-purple-900/60 border border-purple-400/80 rounded-xl flex items-center justify-between gap-3 animate-fade-in text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-purple-500/30 text-purple-200 animate-spin">
                      <Camera className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-extrabold text-white flex items-center gap-1.5">
                        <span>SHOW YOUR {studyDeviceMode === 'tablet' ? 'TABLET / IPAD' : 'NOTEBOOK'} TO CAMERA</span>
                        <span className="text-[10px] text-purple-300 font-mono">(Live Neural Scan)</span>
                      </div>
                      <p className="text-[11px] text-purple-200/90 mt-0.5">
                        Hold up your {studyDeviceMode === 'tablet' ? 'tablet or stylus pad' : 'study notebook'} in front of the camera to verify active writing and reset 10m.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleCancelPadReset}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {padVerifiedSuccess && (
                <div className="p-3 bg-emerald-950/70 border border-emerald-400 rounded-xl flex items-center gap-2.5 text-emerald-200 text-xs font-bold animate-fade-in shadow-lg">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>✓ {studyDeviceMode === 'tablet' ? 'Tablet / iPad' : 'Notebook'} Verified! 10-Minute Lock Reset to 10:00</span>
                </div>
              )}

              {/* Goal Description & Syllabus Verification in 10m Cooldown */}
              <div className="p-3 bg-slate-900/90 border border-purple-500/40 rounded-xl space-y-2 text-left">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-purple-300 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-purple-400" />
                    <span>Active Goal for this 10m Writing Lock</span>
                  </span>
                  {matchedGoalCredential ? (
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Verified GATE Topic</span>
                    </span>
                  ) : localGoal ? (
                    <span className="text-[10px] text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                      Custom Note
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400">Describe what you are solving</span>
                  )}
                </div>

                <div className="relative">
                  <input
                    type="text"
                    value={localGoal}
                    onChange={(e) => handleGoalChange(e.target.value)}
                    placeholder="e.g. Solving 2018-2024 PYQs on OS Paging, Banker's Algorithm, DFA minimization..."
                    className="w-full px-3 py-2 pl-8 rounded-lg bg-slate-950 border border-purple-500/40 text-xs text-white placeholder-slate-500 outline-none focus:border-purple-400 transition-all"
                  />
                  <Sparkles className="w-3.5 h-3.5 text-purple-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {matchedGoalCredential && (
                  <div className="p-2 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-[11px] text-emerald-300 flex items-center justify-between gap-1.5 animate-fade-in">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="text-white font-bold truncate">{matchedGoalCredential.subjectName}</span>
                      {matchedGoalCredential.topicName ? (
                        <span className="text-cyan-300 truncate">&rsaquo; {matchedGoalCredential.topicName}</span>
                      ) : (
                        <span className="text-slate-300 truncate">&rsaquo; Complete Subject Scope / One-Shot</span>
                      )}
                    </div>
                    <span className="text-[10px] text-cyan-300 bg-cyan-950/70 border border-cyan-500/30 px-2 py-0.5 rounded shrink-0">
                      Timer Synced
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between text-[11px] text-purple-200/80 gap-2 pt-0.5">
                <span>Body presence confirmed in chair. Head-down writing on desk/tablet is 100% uninterrupted!</span>
                <button
                  onClick={handleRequestPadReset}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                    isScanningForPadReset
                      ? 'bg-purple-600 text-white animate-pulse border border-purple-300 shadow-lg shadow-purple-600/30'
                      : 'bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 border border-purple-400/40'
                  }`}
                  title="Show your tablet/iPad or notebook to the camera to verify and reset the 10m lock"
                >
                  <Camera className="w-3.5 h-3.5 text-purple-300" />
                  <span>{isScanningForPadReset ? 'Show Pad to Camera...' : '↻ Reset 10m Lock (Show Pad)'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Active Break HUD Card (When student is on rest or bathroom break) */}
          {activeBreak && (
            <div className="w-full mt-4 bg-gradient-to-r from-cyan-950/70 via-blue-950/60 to-slate-900 border-2 border-cyan-500/60 rounded-2xl p-4 shadow-xl space-y-3 animate-fade-in">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-cyan-300 flex items-center gap-2">
                  {activeBreak.type === 'bathroom' ? (
                    <Bath className="w-4 h-4 text-cyan-400 animate-bounce" />
                  ) : (
                    <Coffee className="w-4 h-4 text-amber-400 animate-bounce" />
                  )}
                  <span>{activeBreak.type === 'bathroom' ? '🚻 Bathroom Break in Progress' : '☕ Rest Break in Progress'}</span>
                </span>
                <span className="text-[11px] text-cyan-200 font-mono bg-cyan-500/10 px-2 py-0.5 rounded-lg border border-cyan-500/30">
                  Target: ~{formatBreakDuration(activeBreak.targetSec)}
                </span>
              </div>
              <div className="text-center py-2 bg-slate-900/60 rounded-xl border border-cyan-500/20">
                <div className="text-3xl font-black font-mono text-white">
                  {formatBreakDuration(breakElapsedSec)}
                </div>
                <p className="text-[11px] text-cyan-300/80 mt-1">
                  Camera is monitoring your study chair. When you sit back down, focus will auto-resume!
                </p>
              </div>
              <button
                onClick={handleEndBreak}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                🪑 I'm Back Seated • Resume Study Session
              </button>
            </div>
          )}

          {/* Action Bar: Breaks, Writing Mode & Manual Confirmation */}
          <div className="w-full mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/90 p-3 rounded-2xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {/* Quick Exceptional Break Buttons */}
              <button
                onClick={() => handleStartBreak('bathroom')}
                className="px-3 py-1.5 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-500/40 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                title="Pause timer cleanly for a bathroom break (dynamically adapts duration)"
              >
                <Bath className="w-3.5 h-3.5 text-cyan-400" />
                <span>Bathroom (~{formatBreakDuration(avgBathBreakSec)})</span>
              </button>

              <button
                onClick={() => handleStartBreak('rest')}
                className="px-3 py-1.5 rounded-xl bg-amber-950/60 hover:bg-amber-900/60 text-amber-300 border border-amber-500/40 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                title="Pause timer cleanly for a quick rest/stretch break (dynamically adapts duration)"
              >
                <Coffee className="w-3.5 h-3.5 text-amber-400" />
                <span>Break (~{formatBreakDuration(avgRestBreakSec)})</span>
              </button>
            </div>

            <button
              onClick={handleRequestPadReset}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer ${
                isScanningForPadReset 
                  ? 'bg-purple-600 text-white animate-pulse border border-purple-300 shadow-lg shadow-purple-600/30'
                  : 'bg-purple-600/30 hover:bg-purple-600/40 text-purple-300 border border-purple-500/40'
              }`}
              title="Show your tablet/iPad or notebook to the camera to verify and reset 10m lock (Hot-key: Spacebar)"
            >
              <Camera className="w-3.5 h-3.5 text-purple-300" />
              <span>{isScanningForPadReset ? 'Scanning for Pad...' : 'Show Pad to Reset 10m (Spacebar)'}</span>
            </button>
          </div>

        </div>

        {/* Live Sentinel Diagnostics Hub (Spans 1 column) */}
        <div className="space-y-4">
          
          {/* Synchronized Focus & Deep Work Stopwatch Timer Box */}
          <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 shadow-xl text-center">
            
            {/* Mode Switcher Pills: Pomodoro vs Deep Work Stopwatch */}
            <div className="flex items-center justify-center p-1 bg-slate-900/90 rounded-xl mb-3.5 border border-slate-800">
              <button
                onClick={() => onToggleTimerMode && onToggleTimerMode('pomodoro')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  timerMode === 'pomodoro'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>🍅 Pomodoro</span>
              </button>
              <button
                onClick={() => onToggleTimerMode && onToggleTimerMode('stopwatch')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  timerMode === 'stopwatch'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>⏱ Deep Work</span>
              </button>
            </div>

            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center justify-center gap-1">
              <Clock className={`w-3.5 h-3.5 ${timerMode === 'stopwatch' ? 'text-purple-400' : 'text-blue-400'}`} />
              <span>{timerMode === 'stopwatch' ? 'Deep Work Stopwatch' : 'Pomodoro Countdown'}</span>
            </div>
            
            <div className={`font-mono text-5xl font-black my-2 tracking-tight ${
              timerMode === 'stopwatch' ? 'text-purple-200' : 'text-white'
            }`}>
              {timerMode === 'stopwatch' ? displayStopwatch(stopwatchSeconds) : formatTime(secondsLeft)}
            </div>

            <div className="flex items-center justify-center gap-2 mt-1">
              <span className={`w-2 h-2 rounded-full ${
                isTimerRunning 
                  ? (timerMode === 'stopwatch' ? 'bg-purple-400 animate-ping' : 'bg-emerald-400 animate-ping') 
                  : 'bg-slate-500'
              }`} />
              <span className={`text-xs font-bold uppercase tracking-wider ${
                isTimerRunning 
                  ? (timerMode === 'stopwatch' ? 'text-purple-400' : 'text-emerald-400') 
                  : 'text-slate-400'
              }`}>
                {isTimerRunning 
                  ? (timerMode === 'stopwatch' ? 'Deep Work Running' : 'Session Running') 
                  : (activeBreak ? `${activeBreak.type.toUpperCase()} BREAK` : 'Timer Paused')}
              </span>
            </div>

            {/* Quick Interactive Timer Actions */}
            <div className="flex items-center justify-center gap-2 mt-3 pt-2.5 border-t border-slate-800">
              <button
                onClick={() => {
                  if (isTimerRunning) {
                    setShowPauseReasonModal(true);
                  } else {
                    onStartTimer();
                  }
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl font-bold text-xs shadow transition-all cursor-pointer ${
                  isTimerRunning
                    ? 'bg-amber-600/20 text-amber-300 border border-amber-500/40 hover:bg-amber-600/30'
                    : (timerMode === 'stopwatch' 
                        ? 'bg-purple-600 hover:bg-purple-500 text-white' 
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white')
                }`}
              >
                {isTimerRunning ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{isTimerRunning ? 'Pause' : (timerMode === 'stopwatch' ? 'Start Deep Work' : 'Start Focus')}</span>
              </button>

              <button
                onClick={onResetTimer}
                title="Reset session & save progress"
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {localGoal && (
              <div className="mt-3 pt-2.5 border-t border-slate-800 flex flex-col items-center gap-1 animate-fade-in">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Target className="w-3 h-3 text-indigo-400" />
                  <span>Session Goal</span>
                </div>
                <div className="px-3 py-1 rounded-full bg-slate-900 border border-indigo-500/30 text-xs text-indigo-300 font-medium max-w-[220px] truncate">
                  {localGoal}
                </div>
                {matchedGoalCredential && (
                  <div className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>
                      {matchedGoalCredential.subjectName}
                      {matchedGoalCredential.topicName ? ` › ${matchedGoalCredential.topicName}` : ' › Complete Subject Scope'}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Dynamic Grace Bar (Shown when head is tilted down outside of 10m lock) */}
          {isGraceActive && !isWritingCooldownActive && !activeBreak && (
            <div className="bg-amber-950/40 border-2 border-amber-500/60 rounded-2xl p-4 shadow-lg animate-fade-in space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-amber-300 flex items-center gap-1.5">
                  <RotateCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
                  <span>Verifying Study Notes / Tablet</span>
                </span>
                <span className="font-mono font-bold text-amber-200">
                  {graceRemainingSec}s grace remaining
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (graceRemainingSec / Math.max(1, Math.ceil(avgResponseTimeMs / 1000))) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-amber-200/80">
                Timer remains active! Show your tablet/notes or tap Spacebar to activate 10 minutes of protected writing focus.
              </p>
            </div>
          )}

          {/* Detection State Diagnostics Card */}
          <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 shadow-xl space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
              Live Posture & Focus State
            </h4>

            {/* State Indicator */}
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
              {detectionState === 'writing_locked' && (
                <div className="text-purple-400 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 shrink-0 text-purple-400 animate-pulse" />
                  <div>
                    <div className="font-bold text-xs">Deep Writing Focus Active (10m Cooldown)</div>
                    <div className="text-[10px] text-slate-400">Body verified at desk &bull; Head-down writing protected</div>
                  </div>
                </div>
              )}

              {detectionState === 'studying_screen' && (
                <div className="text-emerald-400 flex items-center gap-2">
                  <UserCheck className="w-5 h-5 shrink-0" />
                  <div>
                    <div className="font-bold text-xs">Studying on Screen</div>
                    <div className="text-[10px] text-slate-400">Head upright &bull; Timer active</div>
                  </div>
                </div>
              )}

              {detectionState === 'writing_tablet' && (
                <div className="text-purple-400 flex items-center gap-2">
                  <Tablet className="w-5 h-5 shrink-0 text-purple-400" />
                  <div>
                    <div className="font-bold text-xs">Writing on Tablet / Digital Pad</div>
                    <div className="text-[10px] text-slate-400">Tablet verified in frame &bull; 10m lock engaged</div>
                  </div>
                </div>
              )}

              {detectionState === 'writing_notebook' && (
                <div className="text-purple-400 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 shrink-0 text-purple-400" />
                  <div>
                    <div className="font-bold text-xs">Writing in Notebook (Copy Verified)</div>
                    <div className="text-[10px] text-slate-400">Notebook detected in frame &bull; 10m lock engaged</div>
                  </div>
                </div>
              )}

              {detectionState === 'grace_period' && (
                <div className="text-amber-400 flex items-center gap-2">
                  <RotateCw className="w-5 h-5 shrink-0 animate-spin text-amber-400" />
                  <div>
                    <div className="font-bold text-xs">Writing Notes (Grace Running)</div>
                    <div className="text-[10px] text-amber-300">Within your personal average speed &bull; Timer running</div>
                  </div>
                </div>
              )}

              {detectionState === 'looking_down_prompt' && (
                <div className="text-amber-400 flex items-center gap-2 animate-pulse">
                  <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400" />
                  <div>
                    <div className="font-bold text-xs">Grace Expired &bull; Show Notes/Pad!</div>
                    <div className="text-[10px] text-amber-300">Took longer than {(avgResponseTimeMs / 1000).toFixed(1)}s &bull; Tap Spacebar</div>
                  </div>
                </div>
              )}

              {detectionState === 'left_chair' && (
                <div className="text-rose-400 flex items-center gap-2 animate-pulse">
                  <Armchair className="w-5 h-5 shrink-0 text-rose-400" />
                  <div>
                    <div className="font-bold text-xs">Left Study Chair / Stood Up</div>
                    <div className="text-[10px] text-rose-300">Please sit back down in your chair to resume focus</div>
                  </div>
                </div>
              )}

              {detectionState === 'distracted_phone' && (
                <div className="text-rose-400 flex items-center gap-2 animate-pulse">
                  <Smartphone className="w-5 h-5 shrink-0 text-rose-400" />
                  <div>
                    <div className="font-bold text-xs">Phone Distraction!</div>
                    <div className="text-[10px] text-rose-300">Smartphone in frame &bull; Timer stopped!</div>
                  </div>
                </div>
              )}

              {detectionState === 'away' && (
                <div className="text-slate-400 flex items-center gap-2">
                  <UserX className="w-5 h-5 shrink-0" />
                  <div>
                    <div className="font-bold text-xs">Desk Vacant</div>
                    <div className="text-[10px] text-slate-500">Student stepped away &bull; Timer paused</div>
                  </div>
                </div>
              )}

              {detectionState === 'idle' && (
                <div className="text-slate-500 text-xs">
                  Camera off or waiting for stream.
                </div>
              )}
            </div>

            {/* Study Posture Rule Checklist */}
            <div className="space-y-2 pt-2 text-[11px] text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span>10m Writing Lock: Head-down writing protected</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Screen Focus: Looks at laptop &rarr; Timer runs</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Spacebar: 1-tap 10m lock activation</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>Chair Departure &rarr; Auto-pause with break options</span>
              </div>
              <div className="flex items-center gap-2">
                <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>Phone detected &rarr; Immediate pause + alert</span>
              </div>
            </div>

          </div>

          {/* Forced Cutoff Policy Card */}
          <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/30 text-xs space-y-1.5">
            <div className="font-extrabold text-rose-400 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>Forced Camera Cutoff Rule</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              If the AI camera is forcibly closed during active focus time, your session is penalized and <strong>reset to 25:00</strong>. Maximum 3 forced closures allowed per day.
            </p>
          </div>

        </div>

      </div>

      {/* Warning Alert: Moved Up / Left Study Chair */}
      {(isLeftChairWarning || detectionState === 'left_chair') && !activeBreak && (
        <div className="p-5 rounded-3xl bg-gradient-to-r from-rose-950/80 via-amber-950/60 to-slate-900 border-2 border-rose-500 text-rose-100 shadow-2xl space-y-3.5 animate-bounce">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="p-3 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 shrink-0">
                <Armchair className="w-7 h-7" />
              </div>
              <div>
                <div className="font-black text-base text-white tracking-tight">
                  ⚠️ YOU MOVED UP / LEFT YOUR STUDY CHAIR!
                </div>
                <p className="text-xs text-rose-200/90 mt-0.5">
                  Camera detected that you stood up or stepped away from your desk. The timer has been automatically paused.
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setIsLeftChairWarning(false);
                if (!isTimerRunning) onStartTimer();
              }}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shrink-0 shadow-lg shadow-emerald-600/30 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>I'm Back Seated</span>
            </button>
          </div>

          {/* Exceptional Break Options embedded in the warning */}
          <div className="pt-3 border-t border-rose-500/30 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-300 font-semibold">
              Leaving for a break? Choose an exceptional option:
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleStartBreak('bathroom')}
                className="px-3.5 py-2 rounded-xl bg-cyan-950/80 hover:bg-cyan-900/80 text-cyan-200 border border-cyan-400/50 font-bold text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
              >
                <Bath className="w-4 h-4 text-cyan-400" />
                <span>Bathroom Break (~{formatBreakDuration(avgBathBreakSec)})</span>
              </button>

              <button
                onClick={() => handleStartBreak('rest')}
                className="px-3.5 py-2 rounded-xl bg-amber-950/80 hover:bg-amber-900/80 text-amber-200 border border-amber-400/50 font-bold text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
              >
                <Coffee className="w-4 h-4 text-amber-400" />
                <span>Take a Break (~{formatBreakDuration(avgRestBreakSec)})</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Warning Alert: Grace Expired / Show Copy or Tablet */}
      {detectionState === 'looking_down_prompt' && !isWritingCooldownActive && !activeBreak && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/70 to-slate-900 border-2 border-amber-500/60 text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-bounce">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />
            <div>
              <div className="font-black text-sm text-white">
                SHOW YOUR {studyDeviceMode === 'tablet' ? 'TABLET / WRITING PAD' : 'STUDY NOTEBOOK'}
              </div>
              <p className="text-xs text-amber-300/90 mt-0.5">
                Head tilt down detected and your average grace period ({(avgResponseTimeMs / 1000).toFixed(1)}s) elapsed. Bring your {studyDeviceMode === 'tablet' ? 'tablet / iPad' : 'notebook / copy'} into view or press Spacebar to activate a 10-minute uninterrupted writing lock!
              </p>
            </div>
          </div>
          <button
            onClick={handleManualVerifyTablet}
            className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shrink-0 cursor-pointer shadow-md flex items-center gap-1.5"
          >
            <Camera className="w-4 h-4" />
            <span>Show Pad to Camera (Spacebar)</span>
          </button>
        </div>
      )}

      {/* Modal: Emergency Cutoff Confirmation with Strike Warning */}
      {showCutoffModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#12080a] border-2 border-rose-600 rounded-3xl w-full max-w-md p-6 shadow-2xl relative text-center">
            
            <div className="w-14 h-14 rounded-full bg-rose-600/20 text-rose-500 border border-rose-500/40 mx-auto flex items-center justify-center mb-3 animate-pulse">
              <CameraOff className="w-7 h-7" />
            </div>

            <h3 className="text-xl font-black text-white tracking-tight">
              FORCED CAMERA CUTOFF VIOLATION
            </h3>

            <p className="text-xs text-rose-300 mt-2 leading-relaxed">
              You are attempting to forcibly close the AI sentinel during an active study block!
            </p>

            <div className="my-4 p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-left text-xs space-y-1">
              <div className="text-white font-bold">Penalty Conditions:</div>
              <div className="text-rose-200">&bull; Your current focus timer will be <strong>strictly reset to 25:00</strong>.</div>
              <div className="text-rose-200">&bull; Today's forced closures: <strong className="text-white">{cutoffStrikes + 1} / 3 maximum</strong>.</div>
              <div className="text-rose-200">&bull; You will have to restart your focus session from zero.</div>
            </div>

            <div className="flex items-center justify-center gap-3 mt-5">
              <button
                onClick={() => setShowCutoffModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
              >
                Keep Camera & Continue Focus
              </button>
              <button
                onClick={confirmCutoffAndReset}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs shadow-lg shadow-rose-600/30 cursor-pointer"
              >
                Confirm Cutoff & Reset Timer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Smartphone Distraction Alert */}
      {showDistractionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-gradient-to-b from-[#180d16] to-[#0f172a] border-2 border-rose-500 rounded-3xl w-full max-w-lg p-6 shadow-2xl relative text-center">
            
            <div className="w-16 h-16 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-400 mx-auto flex items-center justify-center mb-4 animate-bounce">
              <Smartphone className="w-8 h-8" />
            </div>

            <span className="text-xs uppercase font-extrabold tracking-widest px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40">
              ⚠️ Distraction Alert Triggered
            </span>

            <h2 className="text-2xl font-black text-white mt-3 mb-2 tracking-tight">
              PUT THAT PHONE AWAY!
            </h2>

            <p className="text-xs text-slate-300 max-w-sm mx-auto mb-5 leading-relaxed">
              Your focus timer has been automatically paused. Do not sacrifice your GATE CSE 2027 AIR for cheap dopamine scrolling.
            </p>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-left mb-6 relative">
              <Quote className="w-4 h-4 text-blue-400 mb-1" />
              <p className="text-xs italic text-slate-200 leading-relaxed font-medium">
                "{distractionQuote.quote}"
              </p>
              <div className="mt-2 text-[11px] font-bold text-blue-300">
                &mdash; {distractionQuote.author} <span className="text-slate-500 font-normal">({distractionQuote.role})</span>
              </div>
            </div>

            <button
              onClick={() => setShowDistractionModal(false)}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
            >
              I Put My Phone Away &bull; Resume Studying
            </button>
          </div>
        </div>
      )}

      {/* Interruption & Pause Reason Modal */}
      <PauseReasonModal
        isOpen={showPauseReasonModal}
        onClose={() => setShowPauseReasonModal(false)}
        onConfirmPause={(interruptionData) => {
          if (onPauseTimer) onPauseTimer();
          setShowPauseReasonModal(false);
        }}
        onResumeFocus={() => {
          if (onStartTimer) onStartTimer();
          setShowPauseReasonModal(false);
        }}
      />

    </div>
  );
}
