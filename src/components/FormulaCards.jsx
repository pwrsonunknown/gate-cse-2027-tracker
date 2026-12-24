import React, { useState } from 'react';
import { BookOpen, Search, Copy, Check, Sparkles, Layers } from 'lucide-react';
import { GATE_FORMULA_SHEETS } from '../data/formulas';

export default function FormulaCards() {
  const [selectedSubjectId, setSelectedSubjectId] = useState('all');
  const [search, setSearch] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const filteredSheets = GATE_FORMULA_SHEETS.filter(sheet => {
    if (selectedSubjectId !== 'all' && sheet.subjectId !== selectedSubjectId) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 md:p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs uppercase font-bold text-emerald-400 tracking-wider">Formula & Concept Flashcards</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                High Yield Cheat Sheet
              </span>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">High-Yield Revision Cards</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Formulas frequently tested in GATE 1-mark and 2-mark numerical questions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white outline-none cursor-pointer"
            >
              <option value="all">All Subjects</option>
              <option value="coa">Computer Organization & Architecture</option>
              <option value="os">Operating Systems</option>
              <option value="algo">Algorithms & Data Structures</option>
              <option value="cn">Computer Networks</option>
              <option value="dbms">Databases (DBMS)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Sheets Display */}
      <div className="space-y-6">
        {filteredSheets.map((sheet) => (
          <div key={sheet.subjectId} className="space-y-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide">
                {sheet.subject}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sheet.cards.map((card, idx) => {
                const uniqueId = `${sheet.subjectId}_${idx}`;
                return (
                  <div 
                    key={idx}
                    className="p-4 rounded-xl bg-[#0f172a] border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="text-xs font-bold text-white">
                          {card.title}
                        </h4>
                        <button
                          onClick={() => handleCopy(`${card.title}\n${card.formula}\n${card.notes}`, uniqueId)}
                          className="p-1 rounded text-slate-500 hover:text-white"
                          title="Copy Formula"
                        >
                          {copiedIndex === uniqueId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>

                      <pre className="text-[11px] font-mono text-cyan-300 bg-slate-900/90 p-2.5 rounded-lg border border-slate-800/80 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                        {card.formula}
                      </pre>
                    </div>

                    {card.notes && (
                      <p className="text-[11px] text-slate-400 mt-2.5 pt-2 border-t border-slate-800/80 italic">
                        💡 {card.notes}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
