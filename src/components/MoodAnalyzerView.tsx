import React, { useState } from 'react';
import { Sparkles, Calendar, Heart, MessageSquare, AlertCircle } from 'lucide-react';

interface MoodAnalyzerViewProps {
  userId: string;
  moodLogs: any[];
  onSaveMood: (mood: string) => Promise<any>;
}

export default function MoodAnalyzerView({ userId, moodLogs, onSaveMood }: MoodAnalyzerViewProps) {
  const [activeMood, setActiveMood] = useState<'Happy' | 'Normal' | 'Stressed' | 'Tired'>('Normal');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [advisorRecommendation, setAdvisorRecommendation] = useState('');

  const moods = [
    { value: 'Happy', emoji: '🚀', desc: 'Energized & Focused', color: 'hover:border-emerald-500 hover:bg-emerald-500/5 border-emerald-500/10 text-emerald-400 bg-emerald-500/5' },
    { value: 'Normal', emoji: '😌', desc: 'Calm & Steady', color: 'hover:border-indigo-500 hover:bg-indigo-500/5 border-indigo-500/10 text-indigo-400 bg-indigo-500/5' },
    { value: 'Stressed', emoji: '🤯', desc: 'Overwhelmed', color: 'hover:border-rose-500 hover:bg-rose-500/5 border-rose-500/10 text-rose-400 bg-rose-500/5' },
    { value: 'Tired', emoji: '😴', desc: 'Fatigued & Slow', color: 'hover:border-amber-500 hover:bg-amber-500/5 border-amber-500/10 text-amber-400 bg-amber-500/5' }
  ];

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');
    setAdvisorRecommendation('');
    try {
      const res = await onSaveMood(activeMood);
      setAdvisorRecommendation(res.recommendation);
    } catch (err: any) {
      setError(err.message || 'Failed to submit mood rating.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
          <Heart className="w-5 h-5 text-rose-400 fill-rose-400/20" />
          Mood & Motivation Analyzer
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Log your emotional and cognitive focus state daily. TwinMind AI will respond with custom motivation and wellness study tips.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Interaction Panel */}
        <div className="lg:col-span-3 bg-slate-900/50 p-5 border border-slate-800 rounded-xl space-y-5">
          <h3 className="text-sm font-semibold text-white">How are you feeling right now?</h3>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {moods.map((m) => {
              const isSelected = activeMood === m.value;
              return (
                <button
                  key={m.value}
                  onClick={() => setActiveMood(m.value as any)}
                  className={`p-4 rounded-xl border text-center transition-all flex flex-col items-center gap-2 cursor-pointer ${
                    isSelected 
                      ? 'bg-indigo-600 border-indigo-500 shadow-lg shadow-indigo-600/15 scale-[1.03] text-white' 
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span className="text-2xl">{m.emoji}</span>
                  <div>
                    <p className="font-bold text-xs">{m.value}</p>
                    <p className={`text-[9px] ${isSelected ? 'text-indigo-200' : 'text-slate-500'} mt-0.5`}>{m.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
                <span>Syncing Emotional Twin State...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Submit Mood & Request AI Guidance</span>
              </>
            )}
          </button>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 text-xs flex gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Render Active Advisory Recommendation */}
          {advisorRecommendation && (
            <div className="p-5 bg-gradient-to-tr from-indigo-950/20 to-slate-900 border border-indigo-500/20 rounded-xl space-y-2 relative">
              <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-full blur-xl"></div>
              <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                TwinMind Advisor Prescription
              </h4>
              <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">{advisorRecommendation}</p>
            </div>
          )}
        </div>

        {/* History / Timeline Timeline */}
        <div className="lg:col-span-2 bg-slate-900/30 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800/80 pb-2 mb-3">Mood History Logs</h3>
            {moodLogs.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No logs logged today. Be the first to track!</p>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {moodLogs.slice().reverse().map((ml, index) => {
                  const matchingEmoji = moods.find(m => m.value === ml.mood)?.emoji || '😌';
                  return (
                    <div key={ml.id || index} className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 font-bold text-slate-200">
                          <span className="text-base">{matchingEmoji}</span>
                          <span>{ml.mood}</span>
                        </div>
                        <span className="text-[10px] text-slate-500">{new Date(ml.logged_at).toLocaleString([], {hour: '2-digit', minute:'2-digit', month: 'short', day: 'numeric'})}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2 italic">"{ml.recommendation}"</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="border-t border-slate-800/80 pt-4 mt-4 text-[10px] text-slate-500 leading-relaxed">
            🎓 **Digital Twin Advice:** Aligning study challenges with active mental readiness prevents burnout. If you are stressed or tired, consider taking a shorter reading task.
          </div>
        </div>
      </div>
    </div>
  );
}
