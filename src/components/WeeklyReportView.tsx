import React, { useState } from 'react';
import { FileText, Sparkles, AlertCircle, Download, CheckCircle, TrendingUp } from 'lucide-react';

interface WeeklyReportViewProps {
  userId: string;
  profile: any;
  reportsList: any[];
  onGenerate: () => Promise<any>;
}

export default function WeeklyReportView({ userId, profile, reportsList, onGenerate }: WeeklyReportViewProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [activeReport, setActiveReport] = useState<any>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError('');
    try {
      const result = await onGenerate();
      setActiveReport(result);
    } catch (err: any) {
      setError(err.message || 'Failed to compile report.');
    } finally {
      setIsGenerating(false);
    }
  };

  const triggerDownload = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      window.print();
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            AI Weekly Academic Report
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Generate and archive high-fidelity weekly advisory summaries detailing study plans, mood trajectories, and strengths.
          </p>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/50 text-white font-semibold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-600/10 self-start sm:self-auto"
        >
          {isGenerating ? (
            <>
              <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
              <span>Compiling Report...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate Weekly Report</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 text-xs flex gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Reports Directory */}
        <div className="lg:col-span-1 bg-slate-900/50 p-4 border border-slate-800 rounded-xl space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800/80 pb-2">Report Archives</h3>
          
          {reportsList.length === 0 ? (
            <p className="text-[11px] text-slate-500 py-4 text-center">No reports compiled yet.</p>
          ) : (
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {reportsList.slice().reverse().map((r, i) => (
                <div
                  key={r.id}
                  onClick={() => setActiveReport(r)}
                  className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                    activeReport?.id === r.id 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <p className="font-bold text-xs">Academic Report #{reportsList.length - i}</p>
                  <p className="text-[9px] text-slate-500 mt-0.5">{new Date(r.generated_at).toLocaleDateString()} • {new Date(r.generated_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected Report Sheet */}
        <div className="lg:col-span-3 bg-slate-950 border border-slate-850 rounded-2xl shadow-2xl relative overflow-hidden flex flex-col justify-between">
          {/* Cover border accent */}
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500"></div>

          {activeReport ? (
            <div className="p-6 space-y-6 flex-1">
              {/* Header block */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
                <div>
                  <div className="flex items-center gap-1.5">
                    <FileText className="w-5 h-5 text-emerald-400" />
                    <span className="text-xs font-black uppercase tracking-widest text-emerald-400">TwinMind Digital Twin</span>
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">Weekly Student Advisory Dossier</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Date: {new Date(activeReport.generated_at).toLocaleString()}</p>
                </div>

                <button
                  onClick={triggerDownload}
                  disabled={isDownloading}
                  className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-bold px-3 py-2 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer self-start sm:self-auto"
                >
                  {isDownloading ? (
                    <>
                      <Sparkles className="w-3.5 h-3.5 animate-spin text-amber-300" />
                      <span>Sending to Printer...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>Print PDF Report</span>
                    </>
                  )}
                </button>
              </div>

              {/* Document metadata table */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-3.5 bg-slate-900/50 rounded-xl border border-slate-800/80 text-xs">
                <div>
                  <p className="text-slate-500 font-bold text-[9px] uppercase tracking-wider">Attendance Status</p>
                  <p className={`font-bold mt-1 ${profile?.attendance < 75 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`}>{profile?.attendance}%</p>
                </div>
                <div>
                  <p className="text-slate-500 font-bold text-[9px] uppercase tracking-wider">CUMULATIVE CGPA</p>
                  <p className="text-indigo-400 font-bold mt-1">{profile?.cgpa} / 10.0</p>
                </div>
                <div>
                  <p className="text-slate-500 font-bold text-[9px] uppercase tracking-wider">Weak Subject</p>
                  <p className="text-rose-400 font-bold mt-1">{profile?.weak_subject}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-bold text-[9px] uppercase tracking-wider">Primary Goal</p>
                  <p className="text-slate-300 font-medium truncate mt-1">{profile?.learning_goal}</p>
                </div>
              </div>

              {/* PDF Content Area */}
              <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed text-xs overflow-y-auto max-h-[350px] pr-1 space-y-4 whitespace-pre-wrap">
                {activeReport.report_summary}
              </div>

              {/* Bottom stamp */}
              <div className="border-t border-slate-900 pt-4 flex items-center justify-between text-[9px] text-slate-500 uppercase tracking-widest">
                <span>Verification Core: Digital Twin Auths</span>
                <span>System Status: Synchronized</span>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-500 space-y-3 flex-1 flex flex-col items-center justify-center">
              <FileText className="w-16 h-16 text-slate-800 animate-pulse" />
              <h4 className="font-bold text-slate-400">Weekly Advisor Dashboard</h4>
              <p className="text-xs max-w-xs text-slate-600 leading-relaxed">
                Click **Generate Weekly Report** to compile logs. TwinMind AI will analyze cumulative goals, attendance metrics, and study behaviors to write custom study tips.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
