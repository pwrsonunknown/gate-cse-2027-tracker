import React, { useState, useEffect, useRef } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { 
  Camera, 
  CameraOff, 
  Smartphone, 
  ShieldAlert, 
  Eye, 
  EyeOff, 
  UserCheck, 
  UserX, 
  Sparkles, 
  Quote, 
  CheckCircle2, 
  AlertTriangle,
  Minimize2,
  Maximize2
} from 'lucide-react';
import { MOTIVATIONAL_QUOTES } from '../data/quotes';
import { playDistractionAlertSound } from '../utils/audio';

export default function AIFocusSentinel({ 
  onAutoStartTimer, 
  onAutoPauseTimer, 
  isTimerRunning,
  onResetTimer,
  cutoffStrikes = 0,
  onRegisterCutoffStrike
}) {
  const [isEnabled, setIsEnabled] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [showCutoffWarning, setShowCutoffWarning] = useState(false);
  
  // State: 'studying' | 'distracted_phone' | 'away' | 'idle'
  const [sentinelState, setSentinelState] = useState('idle');
  const [distractionQuote, setDistractionQuote] = useState(MOTIVATIONAL_QUOTES[5]); // Lincoln discipline quote
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [detectedObjects, setDetectedObjects] = useState([]);
  const [isMiniView, setIsMiniView] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const modelRef = useRef(null);
  const streamRef = useRef(null);
  const animationFrameRef = useRef(null);
  const isEnabledRef = useRef(false);
  const consecutivePhoneDetections = useRef(0);
  const consecutiveAwayDetections = useRef(0);
  const consecutiveStudyingDetections = useRef(0);

  const isTimerRunningRef = useRef(isTimerRunning);
  useEffect(() => {
    isTimerRunningRef.current = isTimerRunning;
  }, [isTimerRunning]);

  // Initialize TensorFlow model with RTX 3060 WebGL acceleration
  const initModel = async () => {
    try {
      setIsModelLoading(true);
      await tf.setBackend('webgl');
      await tf.ready();
      tf.env().set('WEBGL_CPU_FORWARD', false);
      tf.env().set('WEBGL_PACK', true);
      tf.env().set('WEBGL_FORCE_F16_TEXTURES', true);
      tf.env().set('WEBGL_DELETE_TEXTURE_THRESHOLD', 50);
      const loadedModel = await cocoSsd.load({ base: 'mobilenet_v2' });
      modelRef.current = loadedModel;
      setModelReady(true);
      setIsModelLoading(false);
    } catch (err) {
      console.error("Failed to load COCO-SSD model:", err);
      setIsModelLoading(false);
    }
  };

  // Start webcam
  const startCamera = async () => {
    if (!modelRef.current) {
      await initModel();
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 320 }, height: { ideal: 240 }, facingMode: 'user' },
        audio: false
      });
      streamRef.current = stream;
      isEnabledRef.current = true;
      setIsEnabled(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play().catch(e => console.warn("Video play error:", e));
          startDetectionLoop();
        };
      }
    } catch (err) {
      console.error("Camera access error:", err);
      alert("Could not access webcam. Please ensure camera permissions are granted.");
      isEnabledRef.current = false;
      setIsEnabled(false);
    }
  };

  // Stop webcam
  const stopCamera = () => {
    isEnabledRef.current = false;
    if (animationFrameRef.current) {
      clearTimeout(animationFrameRef.current);
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsEnabled(false);
    setSentinelState('idle');
    setShowWarningModal(false);
  };

  // Safeguard: Ensure video element receives stream once rendered
  useEffect(() => {
    if (isEnabled && streamRef.current && videoRef.current && !videoRef.current.srcObject) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(e => console.warn("Video play error:", e));
      startDetectionLoop();
    }
  }, [isEnabled]);

  const handleCutoffAttempt = () => {
    if (isTimerRunning) {
      setShowCutoffWarning(true);
    } else {
      stopCamera();
    }
  };

  const confirmCutoff = () => {
    setShowCutoffWarning(false);
    stopCamera();
    if (onAutoPauseTimer) onAutoPauseTimer();
    if (onResetTimer) onResetTimer();
    if (onRegisterCutoffStrike) onRegisterCutoffStrike();
  };

  // Detection loop (Persistent background timer loop immune to occlusion / lectures)
  const startDetectionLoop = () => {
    let lastDetectionTime = 0;

    const detect = async () => {
      if (!isEnabledRef.current || !streamRef.current) return;

      const now = Date.now();
      // Throttle detection to every 500ms to save CPU while staying responsive
      if (now - lastDetectionTime > 500) {
        lastDetectionTime = now;

        if (videoRef.current && videoRef.current.paused && isEnabledRef.current && streamRef.current) {
          videoRef.current.play().catch(() => {});
        }

        if (videoRef.current && videoRef.current.readyState >= 2 && modelRef.current) {
          try {
            const predictions = await modelRef.current.detect(videoRef.current);
            setDetectedObjects(predictions.map(p => p.class));

            // Draw bounding boxes on canvas
            drawPredictions(predictions);

            // Analyze state
            const hasPhone = predictions.some(p => p.class === 'cell phone' && p.score > 0.45);
            const hasPerson = predictions.some(p => p.class === 'person' && p.score > 0.45);

            if (hasPhone) {
              consecutivePhoneDetections.current += 1;
              consecutiveStudyingDetections.current = 0;
              consecutiveAwayDetections.current = 0;

              // Immediately halt focus timer on phone detection
              if (onAutoPauseTimer) {
                onAutoPauseTimer();
              }
              playDistractionAlertSound();

              if (consecutivePhoneDetections.current >= 1) {
                // PHONE DISTRACTION!
                setSentinelState('distracted_phone');
                setShowWarningModal(true);
                // Rotate quote
                const randomQ = MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
                setDistractionQuote(randomQ);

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
              }
            } else if (!hasPerson) {
              consecutiveAwayDetections.current += 1;
              consecutiveStudyingDetections.current = 0;
              consecutivePhoneDetections.current = 0;

              if (consecutiveAwayDetections.current >= 2) {
                // USER WALKED AWAY
                setSentinelState('away');
                setShowWarningModal(false);

                if (onAutoPauseTimer) {
                  onAutoPauseTimer();
                }
                playDistractionAlertSound();

                const alertPayload = {
                  type: 'away',
                  title: '⚠️ Student Left Study Desk',
                  body: 'Absence detected. Study timer has been paused.',
                  timestamp: Date.now()
                };
                if (window.electronAPI && window.electronAPI.triggerSentinelAlert) {
                  window.electronAPI.triggerSentinelAlert(alertPayload);
                }
                localStorage.setItem('gate2027_sentinel_alert', JSON.stringify(alertPayload));
              }
            } else {
              // PERSON PRESENT & NO PHONE -> STUDYING!
              consecutiveStudyingDetections.current += 1;
              consecutivePhoneDetections.current = 0;
              consecutiveAwayDetections.current = 0;

              if (consecutiveStudyingDetections.current >= 2) {
                setSentinelState('studying');
                setShowWarningModal(false);

                if (!isTimerRunningRef.current && onAutoStartTimer) {
                  onAutoStartTimer();
                }
              }
            }
          } catch (e) {
            // ignore frame error
          }
        }
      }

      animationFrameRef.current = setTimeout(detect, 400);
    };

    animationFrameRef.current = setTimeout(detect, 400);
  };

  // Draw overlay canvas
  const drawPredictions = (predictions) => {
    if (!canvasRef.current || !videoRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

    predictions.forEach(p => {
      const [x, y, width, height] = p.bbox;
      const isPhone = p.class === 'cell phone';
      const isPerson = p.class === 'person';

      ctx.strokeStyle = isPhone ? '#ef4444' : (isPerson ? '#10b981' : '#3b82f6');
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, width, height);

      ctx.fillStyle = isPhone ? '#ef4444' : (isPerson ? '#10b981' : '#3b82f6');
      ctx.font = '10px monospace';
      ctx.fillText(`${p.class} (${Math.round(p.score * 100)}%)`, x + 4, y > 12 ? y - 4 : 10);
    });
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, []);

  return (
    <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-4 md:p-5 shadow-xl relative overflow-hidden transition-all">
      
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl border ${
            isEnabled 
              ? (sentinelState === 'distracted_phone' 
                  ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse' 
                  : (sentinelState === 'studying' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-blue-500/20 text-blue-400 border-blue-500/40'))
              : 'bg-slate-800 text-slate-400 border-slate-700'
          }`}>
            <Camera className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                AI Study Sentinel & Anti-Distraction Camera
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-semibold">
                100% On-Device &bull; Private
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Auto-starts timer when you study. Auto-pauses and sounds anti-distraction alerts if you pick up your phone or step away.
            </p>
          </div>
        </div>

        {/* Action Toggle */}
        <div className="flex items-center gap-2">
          {isEnabled && (
            <button
              onClick={() => setIsMiniView(!isMiniView)}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
              title={isMiniView ? "Expand Camera View" : "Minimize Camera View"}
            >
              {isMiniView ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
            </button>
          )}

          {isEnabled ? (
            <button
              onClick={handleCutoffAttempt}
              className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-md bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white border border-red-500 animate-pulse"
              title="Forcibly shut off camera detection during study session (resets session!)"
            >
              <CameraOff className="w-3.5 h-3.5" />
              <span>FORCED CUTOFF</span>
            </button>
          ) : (
            <button
              onClick={startCamera}
              disabled={isModelLoading}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              {isModelLoading ? (
                <span>Loading AI...</span>
              ) : (
                <>
                  <Camera className="w-3.5 h-3.5" />
                  <span>Enable AI Sentinel</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Camera Preview & Real-Time Status */}
      <div className={`mt-4 flex flex-col sm:flex-row items-center gap-4 ${isEnabled ? 'block' : 'hidden'}`}>
        {/* Video Stream Box */}
        <div className={`relative rounded-xl overflow-hidden border border-slate-700 bg-black shrink-0 transition-all ${
          isMiniView ? 'w-24 h-16' : 'w-48 h-36'
        }`}>
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover -scale-x-100"
          />
          <canvas
            ref={canvasRef}
            width="320"
            height="240"
            className="absolute inset-0 w-full h-full object-cover -scale-x-100 pointer-events-none"
          />
          <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/60 text-[9px] font-mono text-white flex items-center gap-1">
            <span className={`w-1.5 h-1.5 rounded-full ${sentinelState === 'studying' ? 'bg-emerald-400 animate-pulse' : (sentinelState === 'distracted_phone' ? 'bg-rose-400' : 'bg-amber-400')}`} />
            <span>LIVE AI</span>
          </div>
        </div>

          {/* Current State Indicator Card */}
          <div className="flex-1 w-full space-y-2">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div>
                <div className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Detection Status</div>
                <div className="text-sm font-extrabold flex items-center gap-1.5 mt-0.5">
                  {sentinelState === 'studying' && (
                    <span className="text-emerald-400 flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4" />
                      Focused Studying &bull; Timer Active
                    </span>
                  )}
                  {sentinelState === 'distracted_phone' && (
                    <span className="text-rose-400 flex items-center gap-1.5 animate-pulse">
                      <Smartphone className="w-4 h-4" />
                      Distraction: Phone in Frame &bull; Timer Paused
                    </span>
                  )}
                  {sentinelState === 'away' && (
                    <span className="text-amber-400 flex items-center gap-1.5">
                      <UserX className="w-4 h-4" />
                      Desk Vacant &bull; Timer Paused
                    </span>
                  )}
                  {sentinelState === 'idle' && (
                    <span className="text-slate-400">Initializing vision engine...</span>
                  )}
                </div>
              </div>

              <div className="text-right text-xs font-mono">
                <div className="text-[10px] text-slate-500">Detected Classes</div>
                <div className="text-slate-300 font-medium">
                  {detectedObjects.length > 0 ? detectedObjects.join(', ') : 'None'}
                </div>
              </div>
            </div>

            {/* Quick Helper Tip */}
            <div className="text-[11px] text-slate-500 flex items-center justify-between px-1">
              <span>Sit in front of laptop to automatically resume focus.</span>
              <span className="text-cyan-400 font-mono">Real-Time MobileNet v2</span>
            </div>
        </div>
      </div>

      {/* Fullscreen Distraction Warning Modal when Phone is in Frame */}
      {showWarningModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-gradient-to-b from-[#180d16] to-[#0f172a] border-2 border-rose-500/80 rounded-3xl w-full max-w-lg p-6 shadow-2xl relative text-center">
            
            {/* Flashing Distraction Icon */}
            <div className="w-16 h-16 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-400 mx-auto flex items-center justify-center mb-4 animate-bounce">
              <Smartphone className="w-8 h-8" />
            </div>

            <span className="text-xs uppercase font-extrabold tracking-widest px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40">
              ⚠️ Distraction Alert Triggered
            </span>

            <h2 className="text-2xl font-black text-white mt-3 mb-2 tracking-tight">
              PUT THAT PHONE AWAY!
            </h2>

            <p className="text-xs text-slate-300 max-w-sm mx-auto mb-6 leading-relaxed">
              Your focus timer has been automatically paused. Do not sacrifice your GATE CSE 2027 AIR for cheap dopamine scrolling.
            </p>

            {/* Inspiring Aspirant Quote */}
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-left mb-6 relative">
              <Quote className="w-4 h-4 text-blue-400 mb-1" />
              <p className="text-xs italic text-slate-200 leading-relaxed font-medium">
                "{distractionQuote.quote}"
              </p>
              <div className="mt-2 text-[11px] font-bold text-blue-300">
                &mdash; {distractionQuote.author} <span className="text-slate-500 font-normal">({distractionQuote.role})</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setShowWarningModal(false)}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg transition-all"
              >
                I Put My Phone Away &bull; Resume Studying
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Cutoff Warning Modal */}
      {showCutoffWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#12080a] border-2 border-rose-600 rounded-3xl w-full max-w-md p-6 shadow-2xl relative text-center">
            <div className="w-14 h-14 rounded-full bg-rose-600/20 text-rose-500 border border-rose-500/40 mx-auto flex items-center justify-center mb-3 animate-pulse">
              <CameraOff className="w-7 h-7" />
            </div>

            <h3 className="text-xl font-black text-white tracking-tight">
              FORCED CAMERA CUTOFF
            </h3>

            <p className="text-xs text-rose-300 mt-2 leading-relaxed">
              You are attempting to forcibly turn off the AI sentinel during an active focus block!
            </p>

            <div className="my-4 p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-left text-xs space-y-1">
              <div className="text-white font-bold">Penalty Conditions:</div>
              <div className="text-rose-200">&bull; Your current focus timer will be <strong>strictly reset to 25:00</strong>.</div>
              <div className="text-rose-200">&bull; Daily forced closure strike: <strong className="text-white">{cutoffStrikes + 1} / 3 max</strong>.</div>
              <div className="text-rose-200">&bull; If 3 cutoffs occur today, session discipline is locked.</div>
            </div>

            <div className="flex items-center justify-center gap-3 mt-5">
              <button
                onClick={() => setShowCutoffWarning(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs"
              >
                Keep Camera & Continue
              </button>
              <button
                onClick={confirmCutoff}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs shadow-lg shadow-rose-600/30"
              >
                Confirm Cutoff & Reset
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
