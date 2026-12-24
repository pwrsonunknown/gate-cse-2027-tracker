import React, { useState } from 'react';
import { Sparkles, RefreshCw, Quote } from 'lucide-react';
import { MOTIVATIONAL_QUOTES } from '../data/quotes';

export default function DailyQuotes() {
  const [currentIndex, setCurrentIndex] = useState(() => {
    // Pick based on day of year so it stays stable across refresh during the day
    const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
    return dayOfYear % MOTIVATIONAL_QUOTES.length;
  });

  const nextQuote = () => {
    setCurrentIndex((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length);
  };

  const current = MOTIVATIONAL_QUOTES[currentIndex];

  return (
    <div className="glass-panel rounded-3xl p-4 md:p-5 relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
      <div className="flex items-start gap-3.5 flex-1">
        <div className="p-2.5 rounded-2xl bg-gradient-to-br from-cyan-500/15 to-blue-500/15 border border-cyan-500/30 text-cyan-300 shrink-0">
          <Quote className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs md:text-sm font-medium text-slate-100 italic leading-relaxed">
            "{current.quote}"
          </p>
          <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400">
            <span className="font-bold text-cyan-300">&mdash; {current.author}</span>
            <span>&bull;</span>
            <span className="text-slate-400">{current.role}</span>
          </div>
        </div>
      </div>

      <button
        onClick={nextQuote}
        title="Show Another Quote"
        className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl glass-pill hover:bg-white/15 text-slate-300 hover:text-white text-xs font-semibold shrink-0 transition-all border border-white/10 cursor-pointer"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span>Inspiration</span>
      </button>
    </div>
  );

}
