import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  Flame,
  Target,
  Clock,
  Download,
  Upload,
  Settings as SettingsIcon,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  BookOpen,
  Wifi,
  Heart
} from 'lucide-react';
import { exportBackupJSON, importBackupJSON } from '../utils/storage';
import { getCoachConfig, saveCoachConfig } from '../utils/pyqBankClient';
import { GATE_CSE_SYLLABUS } from '../data/syllabus';

export default function Header({
  todaySeconds,
  settings,
  rawSettings,
  onUpdateSettings,
  allData,
  onDataImported,
  streakDays,
  onOpenWifiSync,
  onOpenMultiSync,
  masterTimer,
  supporterUnlocked,
  onOpenSupport
}) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [showSettings, setShowSettings] = useState(false);
  const [showBackup, setShowBackup] = useState(false);
  const [examGoalDaysRemaining, setExamGoalDaysRemaining] = useState(60);
  const [coachKeyInput, setCoachKeyInput] = useState('');
  const [coachConfigStatus, setCoachConfigStatus] = useState({ hasKey: false, source: 'none', maskedPreview: '' });
  const [savingCoachKey, setSavingCoachKey] = useState(false);

  useEffect(() => {
    if (showSettings) {
      getCoachConfig().then((cfg) => {
        if (cfg) setCoachConfigStatus(cfg);
      }).catch(() => {});
    }
  }, [showSettings]);

  // Live countdown to GATE 2027
  useEffect(() => {
    const updateCountdown = () => {
      const target = new Date(settings.targetGateDate).getTime();
      const now = new Date().getTime();
      const diff = Math.max(0, target - now);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });

      // Calculate ExamGoal remaining days
      if (settings.examGoalStartDate) {
        const start = new Date(settings.examGoalStartDate).getTime();
        const daysPassed = Math.floor((now - start) / (1000 * 60 * 60 * 24));
        const rem = Math.max(0, (settings.examGoalTotalDays || 60) - daysPassed);
        setExamGoalDaysRemaining(rem);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [settings.targetGateDate, settings.examGoalStartDate, settings.examGoalTotalDays]);

  const targetHours = settings.dailyGoalHours || 6;
  const currentHours = (todaySeconds / 3600).toFixed(1);
  const progressPercent = Math.min(100, Math.round((todaySeconds / (targetHours * 3600)) * 100));

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importBackupJSON(file);
      onDataImported(imported);
      setShowBackup(false);
      alert("Study data restored successfully!");
    } catch (err) {
      alert("Failed to import file. Please select a valid JSON backup file.");
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#060913]/70 backdrop-blur-3xl border-b border-white/10 px-4 lg:px-8 py-3.5 transition-all shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand & Mission */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-cyan-400 p-0.5 shadow-lg shadow-blue-500/25 flex items-center justify-center">
              <div className="w-full h-full bg-[#060913] rounded-[14px] flex items-center justify-center font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300 text-lg tracking-wider">
                G4
              </div>
            </div>
            <div>
              <span className="font-extrabold text-lg text-white tracking-tight">GATE CSE 2027</span>
              {supporterUnlocked && (
                <span className="ml-2 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 align-middle">
                  Supporter
                </span>
              )}
            </div>
          </div>

          {/* Quick links on mobile / desktop */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={onOpenSupport}
              title="Support Indie Developer"
              className="p-2 rounded-xl glass-pill bg-amber-500/10 border border-amber-500/35 text-amber-300 hover:text-amber-200"
            >
              <Heart className="w-4 h-4 fill-amber-400 text-amber-400" />
            </button>
            <button 
              onClick={() => setShowSettings(true)}
              className="p-2 rounded-xl glass-pill text-slate-300 hover:text-white"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Counters & Progress */}
        <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4 w-full md:w-auto">
          
          {/* Exam Target Countdown */}
          <div className="flex items-center gap-3 px-3.5 py-1.5 rounded-2xl glass-panel shadow-inner">
            <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
            <div className="text-xs">
              <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">GATE 2027 Countdown</div>
              <div className="font-mono font-bold text-slate-100 flex items-center gap-1.5 text-sm">
                <span>{timeLeft.days}<span className="text-slate-500 text-xs font-normal">d</span></span>
                <span>{String(timeLeft.hours).padStart(2, '0')}<span className="text-slate-500 text-xs font-normal">h</span></span>
                <span>{String(timeLeft.minutes).padStart(2, '0')}<span className="text-slate-500 text-xs font-normal">m</span></span>
                <span className="text-cyan-400">{String(timeLeft.seconds).padStart(2, '0')}<span className="text-slate-500 text-xs font-normal">s</span></span>
              </div>
            </div>
          </div>

          {/* Global Master Study Timer Pill (Always Visible & Synced Across All Tabs) */}
          {masterTimer && (
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-2xl glass-panel border transition-all ${
              masterTimer.isTimerRunning
                ? masterTimer.timerMode === 'stopwatch'
                  ? 'border-purple-400/50 bg-purple-950/35 shadow-[0_0_16px_rgba(168,85,247,0.22)]'
                  : 'border-emerald-400/50 bg-emerald-950/30 shadow-[0_0_16px_rgba(16,185,129,0.22)]'
                : 'border-white/15'
            }`}>
              <button
                type="button"
                onClick={masterTimer.onOpenTimerTab}
                title="Jump to Focus Timer & Stopwatch"
                className="flex items-center gap-2 text-left cursor-pointer group"
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${
                  masterTimer.isTimerRunning
                    ? masterTimer.timerMode === 'stopwatch' ? 'bg-purple-400 animate-ping' : 'bg-emerald-400 animate-ping'
                    : 'bg-slate-500'
                }`} />
                <div className="text-xs leading-tight">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1">
                    <span>{masterTimer.timerMode === 'stopwatch' ? 'Deep Work' : 'Focus Timer'}</span>
                    <span className="text-cyan-300 font-bold">
                      · {(GATE_CSE_SYLLABUS.find((s) => s.id === masterTimer.activeSubjectId)?.shortName || masterTimer.activeSubjectId || 'GATE').toUpperCase()}
                    </span>
                  </div>
                  <div className="font-mono font-black text-sm text-white group-hover:text-cyan-300 transition-colors">
                    {masterTimer.formattedDisplay}
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => (masterTimer.isTimerRunning ? masterTimer.onPause?.(true) : masterTimer.onStart?.())}
                title={masterTimer.isTimerRunning ? 'Pause Master Study Timer' : 'Start / Resume Master Study Timer'}
                className={`p-2 rounded-xl text-white transition-all cursor-pointer ${
                  masterTimer.isTimerRunning
                    ? 'bg-amber-600 hover:bg-amber-500'
                    : 'bg-blue-600 hover:bg-blue-500'
                }`}
              >
                {masterTimer.isTimerRunning ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
              </button>
            </div>
          )}

          {/* Today's Target Ring */}
          <div className="flex items-center gap-3 px-3.5 py-1.5 rounded-2xl glass-panel">
            <div className="relative w-8 h-8 flex items-center justify-center">
              <svg className="w-8 h-8 -rotate-90">
                <circle cx="16" cy="16" r="13" stroke="rgba(255,255,255,0.08)" strokeWidth="3" fill="none" />
                <circle 
                  cx="16" cy="16" r="13" 
                  stroke={progressPercent >= 100 ? "#10b981" : "#38bdf8"} 
                  strokeWidth="3" 
                  strokeDasharray="81.68" 
                  strokeDashoffset={81.68 - (81.68 * progressPercent) / 100}
                  strokeLinecap="round" 
                  fill="none" 
                  className="transition-all duration-500"
                />
              </svg>
              <Target className="w-3.5 h-3.5 text-cyan-400 absolute" />
            </div>
            <div className="text-xs">
              <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Today's Study Goal</div>
              <div className="font-bold text-slate-100">
                <span className={progressPercent >= 100 ? "text-emerald-400" : "text-cyan-400"}>{currentHours}h</span>
                <span className="text-slate-500 font-normal"> / {targetHours}h</span>
                <span className="text-[10px] text-slate-400 ml-1.5 font-mono">({progressPercent}%)</span>
              </div>
            </div>
          </div>

          {/* Daily Streak Flame */}
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl glass-panel bg-amber-500/10 border-amber-500/30 text-amber-300">
            <Flame className="w-4 h-4 text-amber-400 fill-amber-400 animate-pulse" />
            <div className="text-xs">
              <span className="font-bold text-sm text-amber-300">{streakDays}</span>
              <span className="text-[11px] text-amber-400/80 ml-1 font-medium">day streak</span>
            </div>
          </div>

          {/* ExamGoal Portal Direct Redirect */}
          <a
            href="https://room.examgoal.com/"
            target="_blank"
            rel="noopener noreferrer"
            title="Open ExamGoal PYQs & Test Room (Active Subscription)"
            className="flex items-center gap-2 px-3 py-1.5 rounded-2xl glass-pill hover:bg-emerald-500/20 border-emerald-500/30 text-emerald-300 hover:text-white transition-all shadow-sm group cursor-pointer"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-semibold">ExamGoal: {examGoalDaysRemaining}d left</span>
            <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform text-emerald-400" />
          </a>

          {/* Made Easy OTS Direct Redirect */}
          <a
            href="https://onlinetestseriesmadeeasy.in/"
            target="_blank"
            rel="noopener noreferrer"
            title="Launch Made Easy Online Test Series Portal"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl glass-pill hover:bg-white/10 text-slate-300 hover:text-cyan-300 transition-all text-xs font-medium group"
          >
            <span>Made Easy OTS</span>
            <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform text-cyan-400" />
          </a>

          {/* Multi-Sync Hub Direct Menu Button */}
          <button
            onClick={onOpenMultiSync}
            title="Open Multi-Sync Hub (Auto-Sync via WebRTC P2P, Wi-Fi LAN, USB Cable & Cloud Relay)"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl glass-pill bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 hover:text-white transition-all text-xs font-bold group cursor-pointer shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5 text-cyan-400 group-hover:rotate-180 transition-transform duration-700" />
            <span className="flex items-center gap-1.5">
              <span>Auto-Sync Hub</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            </span>
          </button>

          {/* Wi-Fi Mobile Sync Button */}
          <button
            onClick={onOpenWifiSync}
            title="Sync Timer & Study Sessions with Mobile Phone over Wi-Fi"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl glass-pill bg-blue-500/10 hover:bg-blue-500/20 border-blue-500/30 text-blue-300 hover:text-white transition-all text-xs font-semibold group cursor-pointer"
          >
            <Wifi className="w-3.5 h-3.5 text-blue-400 group-hover:scale-110 transition-transform" />
            <span>Wi-Fi Mobile Sync</span>
          </button>

          {/* Backup / Export / Import / Support */}
          <div className="hidden md:flex items-center gap-1.5">
            <button
              onClick={onOpenSupport}
              title="Support Indie Developer"
              className="flex items-center gap-1 px-2.5 py-2 rounded-2xl glass-pill bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/35 text-amber-300 hover:text-amber-200 text-xs font-bold transition-colors cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>Support</span>
            </button>
            <button
              onClick={() => setShowBackup(true)}
              title="Backup or Restore Study Data"
              className="p-2 rounded-2xl glass-pill hover:bg-white/15 text-slate-300 hover:text-white transition-colors"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowSettings(true)}
              title="Settings & Targets"
              className="p-2 rounded-2xl glass-pill hover:bg-white/15 text-slate-300 hover:text-white transition-colors"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>


      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0f172a] border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
              <SettingsIcon className="w-5 h-5 text-blue-400" />
              Tracker Settings & Targets
            </h3>
            <p className="text-xs text-slate-400 mb-5">
              Customize your preparation schedule, target hours, and portal links.
            </p>

            <div className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Target GATE Date</label>
                <input 
                  type="datetime-local" 
                  value={settings.targetGateDate.slice(0, 16)}
                  onChange={(e) => onUpdateSettings({ targetGateDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-300">Daily Study Target (Hours)</label>
                  <label className="flex items-center gap-1 text-[11px] text-cyan-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={(rawSettings?.adaptiveGoal !== undefined ? rawSettings.adaptiveGoal : settings.adaptiveGoal) !== false}
                      onChange={(e) => onUpdateSettings({ adaptiveGoal: e.target.checked })}
                      className="rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-0"
                    />
                    <span>Adaptive (7-day avg)</span>
                  </label>
                </div>
                <input 
                  type="number" 
                  min="1" 
                  max="16" 
                  step="0.5"
                  value={settings.dailyGoalHours}
                  onChange={(e) => onUpdateSettings({ dailyGoalHours: parseFloat(e.target.value) || 6, adaptiveGoal: false })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  {(rawSettings?.adaptiveGoal !== undefined ? rawSettings.adaptiveGoal : settings.adaptiveGoal) !== false 
                    ? "✨ Dynamically calculated based on previous 7 days performance."
                    : "📌 Manual override mode active."}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">ExamGoal Start Date</label>
                  <input 
                    type="date" 
                    value={settings.examGoalStartDate}
                    onChange={(e) => onUpdateSettings({ examGoalStartDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Subscription Days</label>
                  <input 
                    type="number" 
                    value={settings.examGoalTotalDays || 60}
                    onChange={(e) => onUpdateSettings({ examGoalTotalDays: parseInt(e.target.value, 10) || 60 })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Pomodoro (min)</label>
                  <input 
                    type="number" 
                    value={settings.pomodoroWorkMins}
                    onChange={(e) => onUpdateSettings({ pomodoroWorkMins: parseInt(e.target.value, 10) || 25 })}
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Short Break</label>
                  <input 
                    type="number" 
                    value={settings.pomodoroBreakMins}
                    onChange={(e) => onUpdateSettings({ pomodoroBreakMins: parseInt(e.target.value, 10) || 5 })}
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Long Break</label>
                  <input 
                    type="number" 
                    value={settings.pomodoroLongBreakMins}
                    onChange={(e) => onUpdateSettings({ pomodoroLongBreakMins: parseInt(e.target.value, 10) || 15 })}
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-300">
                    In-App AI Coach (Gemini API Key)
                  </label>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    coachConfigStatus.hasKey
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : 'bg-slate-800 text-slate-400 border border-white/10'
                  }`}>
                    {coachConfigStatus.hasKey
                      ? `Connected (${coachConfigStatus.source === 'env' ? 'ENV' : coachConfigStatus.maskedPreview})`
                      : 'MCP Queue Mode'}
                  </span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="password"
                    placeholder={coachConfigStatus.hasKey ? 'Enter new key to replace or leave blank...' : 'Paste Gemini API key (optional for instant in-app replies)'}
                    value={coachKeyInput}
                    onChange={(e) => setCoachKeyInput(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono text-xs outline-none focus:border-cyan-400"
                  />
                  <button
                    type="button"
                    disabled={savingCoachKey || !coachKeyInput.trim()}
                    onClick={async () => {
                      setSavingCoachKey(true);
                      try {
                        const res = await saveCoachConfig({ geminiApiKey: coachKeyInput.trim() });
                        setCoachConfigStatus(res);
                        setCoachKeyInput('');
                      } finally {
                        setSavingCoachKey(false);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                  >
                    {savingCoachKey ? 'Saving...' : 'Save Key'}
                  </button>
                  {coachConfigStatus.source === 'saved' && (
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await saveCoachConfig({ geminiApiKey: '' });
                        setCoachConfigStatus(res);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-900/40 hover:bg-rose-800/60 text-rose-300 text-xs font-bold cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <p className="text-[10px] text-slate-400">
                  Stored privately in AppData (excluded from backups). With a key, "Submit to Coach" decodes screenshots & replies directly inside the app in seconds. Without a key, replies sync live via Antigravity MCP.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
              >
                Save & Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Backup & Restore Modal */}
      {showBackup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0f172a] border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Download className="w-5 h-5 text-emerald-400" />
              Backup & Restore Study Progress
            </h3>
            <p className="text-xs text-slate-400 mb-5">
              Keep your progress safe. Export your preparation database as a JSON file or import an existing backup anytime.
            </p>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-slate-200">Export Backup (JSON)</h4>
                  <p className="text-xs text-slate-500">Download syllabus progress, test scores & study logs.</p>
                </div>
                <button
                  onClick={() => exportBackupJSON(allData)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm text-slate-200">Restore from JSON</h4>
                  <p className="text-xs text-slate-500">Select a previously exported JSON backup file.</p>
                </div>
                <label className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors">
                  <Upload className="w-4 h-4" />
                  Upload
                  <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowBackup(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </header>
  );
}
