import React, { useState, useEffect } from 'react';
import { Eye, RotateCcw } from 'lucide-react';
import {
  DEFAULT_WIDGET_PREFS,
  FEATURE_TOGGLES,
  TEXT_COLOR_SWATCHES,
  WIDGET_PREFS_KEY,
  loadWidgetPrefs,
  normalizeWidgetPrefs,
  saveWidgetPrefs
} from '../utils/widgetPrefs';

/**
 * Shared Desktop Widget Overlay customization panel hosted inside Main App Options.
 * Syncs transparency, text color, and visible element toggles live to DesktopWidget.
 */
export default function WidgetOverlaySettings() {
  const [prefs, setPrefs] = useState(loadWidgetPrefs);

  useEffect(() => {
    const offIpc = window.electronAPI?.onWidgetPrefsUpdate?.((incoming) => {
      if (incoming) setPrefs(normalizeWidgetPrefs(incoming));
    });

    const onStorage = (e) => {
      if (e.key === WIDGET_PREFS_KEY && e.newValue) {
        try {
          setPrefs(normalizeWidgetPrefs(JSON.parse(e.newValue)));
        } catch { }
      }
    };

    const onCustom = (e) => {
      if (e.detail) setPrefs(normalizeWidgetPrefs(e.detail));
    };

    window.addEventListener('storage', onStorage);
    window.addEventListener('gate2027:widget-prefs', onCustom);
    return () => {
      if (typeof offIpc === 'function') offIpc();
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('gate2027:widget-prefs', onCustom);
    };
  }, []);

  const updatePrefs = (patch) => {
    setPrefs((prev) => saveWidgetPrefs({ ...prev, ...patch }));
  };

  return (
    <div className="pt-4 mt-2 border-t border-slate-800 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <label className="text-xs font-semibold text-cyan-400 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" />
            <span>Desktop Widget Overlay</span>
          </label>
          <p className="text-[10px] text-slate-400 mt-0.5">
            Customize opacity, text tint, and visible HUD modules. Only the slim Opacity bar remains on the front widget.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPrefs(saveWidgetPrefs({ ...DEFAULT_WIDGET_PREFS }))}
          title="Reset Desktop Widget Overlay to defaults"
          className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-cyan-300 text-[11px] font-medium flex items-center gap-1 transition-colors shrink-0"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Opacity Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-900/70 border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-300 font-medium">
            <span>Background Opacity</span>
            <span className="font-mono text-cyan-300 font-semibold">{prefs.bgOpacity}%</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
            <span>0</span>
            <input
              type="range"
              min="0"
              max="100"
              value={prefs.bgOpacity}
              onChange={(e) => updatePrefs({ bgOpacity: Number(e.target.value) })}
              aria-label="Widget Background Opacity"
              className="widget-range flex-1"
            />
            <span>100</span>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-300 font-medium">
            <span>Text Opacity</span>
            <span className="font-mono text-cyan-300 font-semibold">{prefs.textOpacity}%</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
            <span>15</span>
            <input
              type="range"
              min="15"
              max="100"
              value={prefs.textOpacity}
              onChange={(e) => updatePrefs({ textOpacity: Number(e.target.value) })}
              aria-label="Widget Text Opacity"
              className="widget-range flex-1"
            />
            <span>100</span>
          </div>
        </div>
      </div>

      {/* Text Color Swatches */}
      <div className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
        <div className="text-[11px] text-slate-300 font-medium">Widget Text Color</div>
        <div className="flex flex-wrap items-center gap-2.5">
          {TEXT_COLOR_SWATCHES.map((swatch) => {
            const active = prefs.textColor?.toLowerCase() === swatch.value.toLowerCase();
            return (
              <button
                key={swatch.value}
                type="button"
                onClick={() => updatePrefs({ textColor: swatch.value })}
                title={swatch.label}
                aria-label={`Widget Text Color ${swatch.label}`}
                style={{ backgroundColor: swatch.value }}
                className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                  active
                    ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-110'
                    : 'opacity-80 hover:opacity-100 hover:scale-105'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Visible Elements Toggles */}
      <div className="space-y-2">
        <div className="text-[11px] text-slate-300 font-medium">Visible Elements</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {FEATURE_TOGGLES.map((item) => {
            const enabled = Boolean(prefs[item.key]);
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => updatePrefs({ [item.key]: !enabled })}
                aria-pressed={enabled}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                  enabled
                    ? 'bg-cyan-500/15 border-cyan-500/40 text-slate-100'
                    : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="truncate">{item.label}</span>
                <span
                  className={`w-7 h-4 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                    enabled ? 'bg-cyan-500 justify-end' : 'bg-slate-700 justify-start'
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-white shadow" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
