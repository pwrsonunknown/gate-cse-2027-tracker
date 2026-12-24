import React, { useState } from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Play, 
  Pause, 
  X, 
  ShieldAlert, 
  Sparkles,
  HelpCircle,
  Clock
} from 'lucide-react';
import { PRESET_REASONS, evaluateInterruption } from '../utils/interruptionClassifier';

export default function PauseReasonModal({
  isOpen,
  onClose,
  onConfirmPause,
  onResumeFocus
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [customText, setCustomText] = useState('');
  const [hasChecked, setHasChecked] = useState(false);

  if (!isOpen) return null;

  const evaluation = evaluateInterruption(selectedIds, customText);

  const toggleReason = (id) => {
    setHasChecked(false);
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleAction = () => {
    // If no reasons selected or typed, prompt user to specify
    if (selectedIds.length === 0 && customText.trim().length === 0) {
      setHasChecked(true);
      return;
    }

    if (evaluation.isExcuse) {
      // Show warning first if excuse
      setHasChecked(true);
    } else {
      // Genuine or neutral: pause directly!
      onConfirmPause({
        reasons: selectedIds,
        customText,
        verdict: evaluation.verdict,
        timestamp: new Date().toISOString()
      });
      onClose();
    }
  };

  const handleForcePause = () => {
    onConfirmPause({
      reasons: selectedIds,
      customText,
      verdict: 'excuse',
      timestamp: new Date().toISOString()
    });
    onClose();
  };

  const genuinePresets = PRESET_REASONS.filter(r => r.type === 'genuine');
  const excusePresets = PRESET_REASONS.filter(r => r.type === 'excuse');

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-[#0f172a] border border-slate-700/80 rounded-3xl p-6 max-w-xl w-full shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Background glow */}
        <div className="absolute top-0 right-1/4 w-72 h-28 bg-blue-500/10 blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Pause className="w-4 h-4 fill-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
                <span>Accountability Check: Why Are You Pausing?</span>
              </h3>
              <p className="text-[11px] text-slate-400">Select or describe the reason before halting your active focus timer.</p>
            </div>
          </div>
          <button
            onClick={() => { onResumeFocus(); onClose(); }}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto py-4 space-y-4 scrollbar-thin flex-1 pr-1">

          {/* Genuine Reasons Group */}
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Legitimate Biological & External Demands (Direct Pause)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {genuinePresets.map(preset => {
                const isSelected = selectedIds.includes(preset.id);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => toggleReason(preset.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2 text-xs ${
                      isSelected
                        ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200 shadow-md ring-1 ring-emerald-500/30'
                        : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-850'
                    }`}
                  >
                    <span className="text-base shrink-0">{preset.icon}</span>
                    <div className="min-w-0">
                      <div className="font-semibold truncate text-[11px]">{preset.label}</div>
                      <div className="text-[9px] text-slate-400 mt-0.5 truncate">{preset.shortDesc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Procrastination Excuses Group */}
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-400 mb-2 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              <span>Common Procrastination Traps (Triggers Warning)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {excusePresets.map(preset => {
                const isSelected = selectedIds.includes(preset.id);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => toggleReason(preset.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2 text-xs ${
                      isSelected
                        ? 'bg-rose-950/60 border-rose-500/60 text-rose-200 shadow-md ring-1 ring-rose-500/30'
                        : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-850'
                    }`}
                  >
                    <span className="text-base shrink-0">{preset.icon}</span>
                    <div className="min-w-0">
                      <div className="font-semibold truncate text-[11px]">{preset.label}</div>
                      <div className="text-[9px] text-slate-400 mt-0.5 truncate">{preset.shortDesc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Text Reason Input */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
              <span>Or describe your specific reason:</span>
              <span className="text-[10px] text-slate-500">Keyword analyzed</span>
            </label>
            <input
              type="text"
              value={customText}
              onChange={(e) => { setCustomText(e.target.value); setHasChecked(false); }}
              placeholder="e.g. Drinking water, parents calling, headache, tired of math..."
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Evaluation Banner / Warning */}
          {hasChecked && evaluation.isExcuse && (
            <div className="p-3.5 rounded-2xl bg-rose-950/70 border border-rose-500/50 space-y-2 animate-fade-in shadow-xl">
              <div className="flex items-center gap-2 text-rose-300 font-bold text-xs">
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{evaluation.title}</span>
              </div>
              <p className="text-[11px] text-rose-200/90 leading-relaxed">
                {evaluation.message}
              </p>
              <div className="p-2 rounded-xl bg-black/40 border border-rose-500/20 text-[10px] text-rose-300/90 italic flex items-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span><strong>Psychological Insight:</strong> {evaluation.advice}</span>
              </div>
            </div>
          )}

          {hasChecked && selectedIds.length === 0 && customText.trim().length === 0 && (
            <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-500/40 text-amber-300 text-xs flex items-center gap-2">
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span>Please select at least one reason or type your reason above.</span>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => { onResumeFocus(); onClose(); }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-lg shadow-blue-600/30"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Overcome It & Keep Focusing</span>
          </button>

          {hasChecked && evaluation.isExcuse ? (
            <button
              type="button"
              onClick={handleForcePause}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-rose-900/80 border border-rose-500/40 text-rose-300 text-xs font-semibold transition-all"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause Anyway (Log Excuse)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAction}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                evaluation.isGenuine
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <Pause className="w-3.5 h-3.5" />
              <span>{evaluation.isGenuine ? "Confirm Genuine Pause" : "Evaluate & Pause"}</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
