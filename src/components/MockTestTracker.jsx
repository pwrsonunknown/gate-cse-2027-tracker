import React, { useState } from 'react';
import { 
  Award, 
  ExternalLink, 
  PlusCircle, 
  Trash2, 
  TrendingUp, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  FileText,
  BarChart3
} from 'lucide-react';
import ConfirmModal from './ConfirmModal';
import { getLocalDateKey } from '../utils/storage';

export default function MockTestTracker({ 
  mockTests, 
  onAddMockTest, 
  onDeleteMockTest,
  onAddMistakeFromTest
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTestId, setDeleteTestId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    platform: 'Made Easy OTS',
    type: 'subject',
    date: getLocalDateKey(),
    totalMarks: 50,
    marksObtained: '',
    negativeMarks: 0,
    rank: '',
    percentile: '',
    timeMinutes: 45,
    keyTakeaways: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || formData.marksObtained === '') return;

    const newTest = {
      id: 'test_' + Date.now(),
      name: formData.name,
      platform: formData.platform,
      type: formData.type,
      date: formData.date,
      totalMarks: parseFloat(formData.totalMarks) || 50,
      marksObtained: parseFloat(formData.marksObtained) || 0,
      negativeMarks: parseFloat(formData.negativeMarks) || 0,
      rank: formData.rank ? parseInt(formData.rank, 10) : null,
      percentile: formData.percentile ? parseFloat(formData.percentile) : null,
      timeMinutes: parseInt(formData.timeMinutes, 10) || 45,
      keyTakeaways: formData.keyTakeaways
    };

    onAddMockTest(newTest);
    setShowAddModal(false);
    setFormData({
      name: '',
      platform: 'Made Easy OTS',
      type: 'subject',
      date: getLocalDateKey(),
      totalMarks: 50,
      marksObtained: '',
      negativeMarks: 0,
      rank: '',
      percentile: '',
      timeMinutes: 45,
      keyTakeaways: ''
    });
  };

  // Performance calculations
  const totalTests = mockTests.length;
  const avgScore = totalTests > 0 
    ? (mockTests.reduce((acc, t) => acc + (t.marksObtained / t.totalMarks) * 100, 0) / totalTests).toFixed(1)
    : 0;

  const highestScore = totalTests > 0 
    ? Math.max(...mockTests.map(t => (t.marksObtained / t.totalMarks) * 100)).toFixed(1)
    : 0;

  const totalNegatives = mockTests.reduce((acc, t) => acc + (t.negativeMarks || 0), 0).toFixed(2);

  return (
    <div className="space-y-6">

      {/* Header Banner & Test Portal Jump Hub */}
      <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 md:p-6 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs uppercase font-bold text-cyan-400 tracking-wider">Test Series Arena</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                ExamGoal & Made Easy OTS
              </span>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">Mock Test & Performance Log</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Log your subject-wise tests, monitor negative marks, and launch your test portals instantly.
            </p>
          </div>

          {/* Test Platform Quick Launchers */}
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {/* ExamGoal */}
            <a
              href="https://room.examgoal.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs transition-all shadow-md group"
            >
              <span>Launch ExamGoal</span>
              <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </a>

            {/* Made Easy OTS */}
            <a
              href="https://onlinetestseriesmadeeasy.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs transition-all shadow-md group"
            >
              <span>Launch Made Easy OTS</span>
              <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </a>

            {/* Log Test Button */}
            <button
              onClick={() => setShowAddModal(true)}
              className="w-full md:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-xs border border-slate-700 transition-all"
            >
              <PlusCircle className="w-4 h-4 text-cyan-400" />
              <span>Log Completed Test</span>
            </button>
          </div>
        </div>

        {/* Analytics Highlights */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-800">
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] uppercase text-slate-400 font-medium">Tests Attempted</div>
            <div className="text-xl font-bold text-white mt-1 font-mono">{totalTests}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] uppercase text-slate-400 font-medium">Average Score %</div>
            <div className="text-xl font-bold text-cyan-400 mt-1 font-mono">{avgScore}%</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] uppercase text-slate-400 font-medium">Peak Score %</div>
            <div className="text-xl font-bold text-emerald-400 mt-1 font-mono">{highestScore}%</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="text-[10px] uppercase text-slate-400 font-medium">Total Negative Marks</div>
            <div className="text-xl font-bold text-rose-400 mt-1 font-mono">-{totalNegatives}</div>
          </div>
        </div>
      </div>

      {/* Tests Log Table */}
      <div className="bg-[#0f172a] rounded-2xl border border-slate-800 p-5 md:p-6 shadow-xl">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-400" />
          Completed Tests & Scorecard History
        </h3>

        {mockTests.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs">
            No tests logged yet. Click "Log Completed Test" after finishing an ExamGoal or Made Easy test.
          </div>
        ) : (
          <div className="space-y-3">
            {mockTests.map((test) => {
              const scorePct = ((test.marksObtained / test.totalMarks) * 100).toFixed(1);

              return (
                <div 
                  key={test.id}
                  className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold border ${
                        test.platform === 'ExamGoal' 
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' 
                          : 'bg-blue-500/10 text-blue-300 border-blue-500/20'
                      }`}>
                        {test.platform}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 uppercase font-mono">
                        {test.type} test
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {test.date}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white">
                      {test.name}
                    </h4>

                    {test.keyTakeaways && (
                      <p className="text-xs text-slate-400 mt-1 italic">
                        "{test.keyTakeaways}"
                      </p>
                    )}
                  </div>

                  {/* Marks & Stats */}
                  <div className="flex flex-wrap items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                    <div className="text-right">
                      <div className="text-lg font-black text-white font-mono">
                        <span className="text-cyan-400">{test.marksObtained}</span>
                        <span className="text-slate-500 font-normal text-xs"> / {test.totalMarks}</span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {scorePct}% &bull; <span className="text-rose-400">-{test.negativeMarks} neg</span>
                      </div>
                    </div>

                    {test.percentile && (
                      <div className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-right">
                        <div className="text-[9px] text-slate-400 uppercase">Percentile</div>
                        <div className="text-xs font-bold text-emerald-400 font-mono">{test.percentile}%</div>
                      </div>
                    )}

                    {test.rank && (
                      <div className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-right">
                        <div className="text-[9px] text-slate-400 uppercase">Rank</div>
                        <div className="text-xs font-bold text-amber-400 font-mono">#{test.rank}</div>
                      </div>
                    )}

                    <button
                      onClick={() => setDeleteTestId(test.id)}
                      title="Delete Test Entry"
                      className="p-2 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Test Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0f172a] border border-slate-700 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-cyan-400" />
              Log Test Performance
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Enter your test result from Made Easy OTS or ExamGoal.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Test Name / Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Made Easy OS Subject Test 2 or ExamGoal 2023 Full Mock"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Platform</label>
                  <select
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="Made Easy OTS">Made Easy OTS</option>
                    <option value="ExamGoal">ExamGoal PYQ/Test</option>
                    <option value="GO Classes">GO Classes</option>
                    <option value="Ace Academy">Ace Academy</option>
                    <option value="Gate Smashers">Gate Smashers</option>
                    <option value="Custom Mock">Custom / Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Test Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="topic">Topic Test</option>
                    <option value="subject">Subject Test</option>
                    <option value="multi_subject">Multi-Subject Test</option>
                    <option value="full_mock">Full-Length Mock GATE</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Total Marks</label>
                  <input
                    type="number"
                    required
                    value={formData.totalMarks}
                    onChange={(e) => setFormData({ ...formData, totalMarks: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Marks Obtained</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 36.67"
                    value={formData.marksObtained}
                    onChange={(e) => setFormData({ ...formData, marksObtained: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Negative Marks</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.negativeMarks}
                    onChange={(e) => setFormData({ ...formData, negativeMarks: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Rank (Optional)</label>
                  <input
                    type="number"
                    placeholder="e.g. 120"
                    value={formData.rank}
                    onChange={(e) => setFormData({ ...formData, rank: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Percentile %</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 96.5"
                    value={formData.percentile}
                    onChange={(e) => setFormData({ ...formData, percentile: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Time Taken (min)</label>
                  <input
                    type="number"
                    value={formData.timeMinutes}
                    onChange={(e) => setFormData({ ...formData, timeMinutes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Key Takeaways / Analysis</label>
                <textarea
                  rows={3}
                  placeholder="What was the main learning? Conceptual slip, silly calculation, or missed formula?"
                  value={formData.keyTakeaways}
                  onChange={(e) => setFormData({ ...formData, keyTakeaways: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold"
                >
                  Save Test Score
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTestId)}
        title="Delete Test Result"
        message="Are you sure you want to permanently delete this mock test record and its performance analysis?"
        confirmLabel="Delete Test"
        isDanger={true}
        icon="trash"
        onConfirm={() => {
          if (deleteTestId) {
            onDeleteMockTest(deleteTestId);
            setDeleteTestId(null);
          }
        }}
        onCancel={() => setDeleteTestId(null)}
      />

    </div>
  );
}
