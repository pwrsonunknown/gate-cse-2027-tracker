import React from 'react';
import { AlertTriangle, Trash2, RotateCcw, X } from 'lucide-react';

/**
 * Reusable confirmation popup modal for any type of deletion or progress reset.
 */
export default function ConfirmModal({
  isOpen,
  title = "Confirm Deletion",
  message = "Are you sure you want to proceed? This action cannot be undone.",
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  isDanger = true,
  icon = "trash", // "trash" | "reset" | "warning"
  onConfirm,
  onCancel
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in select-none">
      <div className="bg-[#0f172a] border border-slate-700/80 rounded-3xl p-6 max-w-md w-full shadow-2xl relative overflow-hidden flex flex-col space-y-4">
        
        {/* Ambient top glow */}
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-48 h-20 blur-3xl pointer-events-none ${
          isDanger ? 'bg-rose-500/20' : 'bg-amber-500/20'
        }`} />

        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              isDanger 
                ? 'bg-rose-950/80 border border-rose-500/40 text-rose-400' 
                : 'bg-amber-950/80 border border-amber-500/40 text-amber-400'
            }`}>
              {icon === 'reset' ? (
                <RotateCcw className="w-5 h-5" />
              ) : icon === 'warning' ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <Trash2 className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">{title}</h3>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Confirmation Required</span>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800/90">
          <p className="text-xs text-slate-300 leading-relaxed">
            {message}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all cursor-pointer"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className={`px-5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-lg transition-all cursor-pointer ${
              isDanger
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30'
                : 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/30'
            }`}
          >
            {icon === 'reset' ? <RotateCcw className="w-3.5 h-3.5" /> : <Trash2 className="w-3.5 h-3.5" />}
            <span>{confirmLabel}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
