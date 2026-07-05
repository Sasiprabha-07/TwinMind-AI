import React, { useState } from 'react';
import { Compass, Sparkles, AlertCircle, ArrowRight, Award, FileText } from 'lucide-react';

interface CareerRoadmapViewProps {
  userId: string;
  profile: any;
  roadmapsList: any[];
  onGenerate: (goal: string) => Promise<any>;
}

export default function CareerRoadmapView({ userId, profile, roadmapsList, onGenerate }: CareerRoadmapViewProps) {
  const [goal, setGoal] = useState(profile?.learning_goal || 'Full Stack Software Engineer');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [activeRoadmap, setActiveRoadmap] = useState<any>(null);

  const careerSuggestions = [
    'Full Stack Software Engineer',
    'Database Administrator (DBA)',
    'Data Scientist / AI Engineer',
    'Cloud Systems Architect',
    'Cybersecurity Analyst'
  ];

  const handleGenerate = async () => {
    if (!goal.trim()) {
      setError('Please provide a target career goal.');
      return;
    }
    setIsGenerating(true);
    setError('');
    try {
      const result = await onGenerate(goal);
      setActiveRoadmap(result);
    } catch (err: any) {
      setError(err.message || 'Failed to generate career roadmap.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
          <Compass className="w-5 h-5 text-rose-400" />
          AI Career Roadmap Generator
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Bridge the gap between academic subjects (like {profile?.weak_subject || 'DBMS'} and {profile?.strong_subject || 'Java'}) and professional success. Generate structured timelines tailored to your goals.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Goals selection panel */}
        <div className="bg-slate-900/50 p-5 border border-slate-800 rounded-xl space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
            <Award className="w-4 h-4 text-indigo-400" />
            Set Professional Goal
          </h3>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Enter Target Goal</label>
            <input
              type="text"
              placeholder="e.g. Machine Learning Specialist"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Quick Suggestions</label>
            <div className="flex flex-wrap gap-1.5">
              {careerSuggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => setGoal(s)}
                  className={`px-2 py-1 border rounded-lg text-[10px] transition-colors cursor-pointer ${
                    goal === s 
                      ? 'bg-rose-500/10 border-rose-500/20 text-rose-400 font-bold' 
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-300 hover:border-slate-800'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full bg-rose-600 hover:bg-rose-500 disabled:bg-rose-600/50 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-rose-600/15"
          >
            {isGenerating ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
                <span>Mapping Milestones...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Compile Professional Roadmap</span>
              </>
            )}
          </button>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 text-xs flex gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Past roadmaps */}
          <div className="border-t border-slate-800/80 pt-4 mt-2">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">My Roadmaps</h4>
            {roadmapsList.length === 0 ? (
              <p className="text-[11px] text-slate-600">No generated roadmaps saved yet.</p>
            ) : (
              <div className="space-y-2">
                {roadmapsList.slice().reverse().map((r, i) => (
                  <div
                    key={r.id}
                    onClick={() => {
                      setGoal(r.career_goal);
                      setActiveRoadmap(r);
                    }}
                    className={`p-2 bg-slate-950 border rounded-lg text-xs cursor-pointer flex justify-between items-center ${
                      activeRoadmap?.id === r.id ? 'border-rose-500/30 text-rose-400' : 'border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <span className="truncate font-semibold max-w-[140px]">{r.career_goal}</span>
                    <span className="text-[9px] text-slate-500 font-mono shrink-0">{new Date(r.generated_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Roadmap Display Area */}
        <div className="lg:col-span-2 bg-slate-900/30 border border-slate-800 rounded-xl p-5 min-h-[300px] flex flex-col justify-between">
          {activeRoadmap ? (
            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-rose-400 font-bold uppercase tracking-widest">
                    <Compass className="w-4 h-4" />
                    <span>Target Roadmap Directive</span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-1">{activeRoadmap.career_goal}</h3>
                </div>
                <span className="text-[10px] text-slate-500">Generated: {new Date(activeRoadmap.generated_at).toLocaleDateString()}</span>
              </div>

              {/* Printable Roadmap Document */}
              <div className="prose prose-invert prose-xs text-slate-300 leading-relaxed max-h-[350px] overflow-y-auto pr-1">
                <div className="space-y-3 whitespace-pre-wrap text-xs">
                  {activeRoadmap.roadmap_details}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-500 py-12 space-y-3">
              <Compass className="w-16 h-16 text-slate-800 animate-spin" style={{ animationDuration: '10s' }} />
              <h4 className="font-bold text-slate-400">Career Milestone Timelines</h4>
              <p className="text-xs max-w-xs text-slate-600 leading-relaxed">
                Provide a career dream target on the left panel (e.g. "Data Scientist" or "Software Engineer"). The digital twin will write out semester projects and certification lists to ensure success.
              </p>
            </div>
          )}

          <div className="border-t border-slate-800/80 pt-4 mt-4 text-[10px] text-slate-500 leading-relaxed flex gap-2 items-center">
            <FileText className="w-4 h-4 text-slate-600 shrink-0" />
            <span>Roadmaps automatically integrate your current stats (CGPA: {profile?.cgpa}, weak subject: {profile?.weak_subject}) to personalize Phase 1 recommendations.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
