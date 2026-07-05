import React, { useState } from 'react';
import { GraduationCap, Award, AlertCircle, Sparkles, Clock, Check } from 'lucide-react';

interface ExamReadinessViewProps {
  userId: string;
  profile: any;
  examReadinessList: any[];
  onGenerate: (subject: string) => Promise<any>;
}

export default function ExamReadinessView({ userId, profile, examReadinessList, onGenerate }: ExamReadinessViewProps) {
  const [selectedSubject, setSelectedSubject] = useState(profile?.weak_subject || 'DBMS');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [activeAnalysis, setActiveAnalysis] = useState<any>(null);

  const subjects = Array.from(new Set([
    profile?.weak_subject,
    profile?.strong_subject,
    'DBMS',
    'Java',
    'Data Structures',
    'Web Engineering'
  ].filter(Boolean)));

  const handleAnalyze = async () => {
    setIsGenerating(true);
    setError('');
    try {
      const result = await onGenerate(selectedSubject);
      setActiveAnalysis(result);
    } catch (err: any) {
      setError(err.message || 'Failed to analyze exam readiness.');
    } finally {
      setIsGenerating(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5';
    if (score >= 60) return 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5';
    return 'text-rose-400 border-rose-500/20 bg-rose-500/5';
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-indigo-400" />
          AI Exam Readiness Analyzer
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Synthesize attendance logs, topic coverage percentages, and study planner completion to diagnose your exam readiness.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Card */}
        <div className="bg-slate-900/50 p-5 border border-slate-800 rounded-xl space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-indigo-400" />
            Analyze Subject Readiness
          </h3>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              {subjects.map((sub: any) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800/80 space-y-2 text-xs text-slate-400">
            <div className="flex justify-between">
              <span>Weak Subject Focus:</span>
              <span className="text-rose-400 font-bold">{profile?.weak_subject}</span>
            </div>
            <div className="flex justify-between">
              <span>Attendance:</span>
              <span className={`font-bold ${profile?.attendance < 75 ? 'text-rose-400' : 'text-emerald-400'}`}>{profile?.attendance}%</span>
            </div>
            <div className="flex justify-between">
              <span>CGPA Basis:</span>
              <span className="text-indigo-400 font-bold">{profile?.cgpa} / 10.0</span>
            </div>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isGenerating}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
          >
            {isGenerating ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
                <span>Running Advisor Diagnosis...</span>
              </>
            ) : (
              <>
                <Award className="w-4 h-4" />
                <span>Diagnose Exam Readiness</span>
              </>
            )}
          </button>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 text-xs flex gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Results Card */}
        <div className="lg:col-span-2 bg-slate-900/30 border border-slate-800 rounded-xl p-5 min-h-[250px] flex flex-col justify-between">
          {activeAnalysis ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="font-bold text-white text-base">Diagnostic Result: {activeAnalysis.subject}</h3>
                  <p className="text-[10px] text-slate-500">Analysis generated at {new Date(activeAnalysis.generated_at).toLocaleString()}</p>
                </div>
                <div className={`px-4 py-2 border rounded-xl text-center flex flex-col justify-center items-center ${getScoreColor(activeAnalysis.readiness_score)}`}>
                  <span className="text-[10px] font-bold uppercase tracking-wider block">Score</span>
                  <span className="text-2xl font-black font-mono leading-none mt-1">{activeAnalysis.readiness_score}%</span>
                </div>
              </div>

              <div className="prose prose-invert prose-xs text-slate-300 leading-relaxed max-h-[200px] overflow-y-auto pr-1">
                {/* Simulated rendering of markdown block */}
                <div className="space-y-2 whitespace-pre-wrap text-xs">
                  {activeAnalysis.recommendation}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-500 py-10 space-y-2">
              <GraduationCap className="w-12 h-12 text-slate-700 animate-pulse" />
              <p className="text-xs">No active analysis loaded.</p>
              <p className="text-[11px] text-slate-600 max-w-xs">Select a subject on the left and trigger an AI diagnostic analysis of your current standing.</p>
            </div>
          )}

          {/* Quick Stats Summary */}
          <div className="border-t border-slate-800/80 pt-4 mt-4">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Previous Diagnoses</h4>
            {examReadinessList.length === 0 ? (
              <p className="text-[11px] text-slate-600">No historical analyses recorded yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {examReadinessList.slice(-2).reverse().map((er: any) => (
                  <div
                    key={er.id}
                    onClick={() => setActiveAnalysis(er)}
                    className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-lg flex items-center justify-between cursor-pointer hover:border-slate-700 transition-all text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-200">{er.subject}</p>
                      <p className="text-[9px] text-slate-500">{new Date(er.generated_at).toLocaleDateString()}</p>
                    </div>
                    <span className="font-mono font-bold text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">{er.readiness_score}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
