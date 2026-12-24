import React, { useEffect, useState } from 'react';
import { Heart, Sparkles, X } from 'lucide-react';

const SUPPORT_KEY = 'g4gate_support_state_v1';

export function loadSupportState() {
  try {
    const raw = localStorage.getItem(SUPPORT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        supporterUnlocked: Boolean(parsed.supporterUnlocked),
        launchCount: Number(parsed.launchCount) || 0,
        lastPromptMs: Number(parsed.lastPromptMs) || 0,
      };
    }
  } catch { }
  return { supporterUnlocked: false, launchCount: 0, lastPromptMs: 0 };
}

export function saveSupportState(state) {
  try {
    localStorage.setItem(SUPPORT_KEY, JSON.stringify(state));
  } catch { }
}

export function evaluateAndBumpSupportPrompt(nowMs = Date.now()) {
  const st = loadSupportState();
  if (st.supporterUnlocked) return { shouldShow: false, state: st };

  st.launchCount = Math.max(0, st.launchCount) + 1;
  const due =
    st.launchCount === 1 ||
    !st.lastPromptMs ||
    nowMs - st.lastPromptMs >= 72 * 3600 * 1000 ||
    st.launchCount % 5 === 0;

  if (due) st.lastPromptMs = nowMs;
  saveSupportState(st);
  return { shouldShow: due, state: st };
}

export default function SupportModal({
  isOpen,
  requireCooldown,
  supporterUnlocked,
  onClose,
  onUnlockSupporter,
}) {
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    if (requireCooldown && !supporterUnlocked) {
      setSecondsLeft(5);
      const timer = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
    setSecondsLeft(0);
  }, [isOpen, requireCooldown, supporterUnlocked]);

  if (!isOpen) return null;

  const canContinue = secondsLeft <= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0f172a] border border-amber-500/45 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
        <button
          onClick={canContinue ? onClose : undefined}
          disabled={!canContinue}
          title={canContinue ? 'Close' : `Wait ${secondsLeft}s`}
          className="absolute right-4 top-4 p-1.5 rounded-lg bg-slate-800/80 text-slate-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30">
            Indie Dev Story
          </span>
          {supporterUnlocked && (
            <span className="text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Supporter Active
            </span>
          )}
        </div>

        <h3 className="text-lg font-extrabold text-white flex items-center gap-2 mb-2">
          <Heart className="w-5 h-5 text-amber-400 fill-amber-400" />
          <span>Support GATE CSE 2027 Tracker</span>
        </h3>

        <p className="text-xs text-slate-300 leading-relaxed mb-4">
          Built late nights as a zero-distraction exam operating system for GATE aspirants — syncing deep-work timers, hour-by-hour routines, per-question PYQ crops, re-solve mistake loops, and tablet Wi-Fi sync completely offline without paywalls or ads. If it kept your daily streak alive, a small UPI tip helps sustain updates and CI builds.
        </p>

        <div className="flex flex-col items-center mb-4">
          <div className="bg-white p-3 rounded-2xl shadow-xl mb-2">
            <img
              src="./support-qr.png"
              alt="Scan UPI QR to support development"
              className="w-44 h-44 block"
            />
          </div>
          <span className="text-[11px] font-semibold text-amber-300">
            Scan with any UPI app (GPay / PhonePe / Paytm / BHIM)
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-slate-400 mb-5 leading-relaxed">
          <strong className="text-amber-300">Supporter Perk:</strong> Unlocks the golden Supporter header crest and permanently silences periodic reminders. Every study timer, PYQ practice arena, Mistake Vault, and sync tool stays free for all students.
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <button
            onClick={onClose}
            disabled={!canContinue}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold disabled:opacity-45 disabled:cursor-wait cursor-pointer transition-colors"
          >
            {requireCooldown && !supporterUnlocked
              ? canContinue
                ? 'Continue Free (Maybe Later)'
                : `Continue Free (${secondsLeft}s)`
              : 'Close'}
          </button>

          <button
            onClick={onUnlockSupporter}
            disabled={supporterUnlocked}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-amber-600/25 disabled:opacity-50 cursor-pointer transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{supporterUnlocked ? 'Supporter Active ❤' : 'I Donated — Unlock Supporter ❤'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
