import React, { useState } from 'react';
import { BookOpen, Sparkles, AlertCircle, Plus, Trash2, ExternalLink, Bookmark, Video, FileText, Award } from 'lucide-react';

interface LearningResourcesViewProps {
  userId: string;
  profile: any;
  resourcesList: any[];
  onGenerate: () => Promise<any>;
  onDelete: (id: string) => Promise<any>;
}

export default function LearningResourcesView({ userId, profile, resourcesList, onGenerate, onDelete }: LearningResourcesViewProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError('');
    setSuccess('');
    try {
      await onGenerate();
      setSuccess('Successfully compiled 2 highly tailored resource pathways!');
    } catch (err: any) {
      setError(err.message || 'Failed to generate recommendations.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDelete(id);
    } catch (err: any) {
      setError('Could not remove recommended reference.');
    }
  };

  const getResourceIcon = (type: string) => {
    if (type.toLowerCase().includes('video') || type.toLowerCase().includes('youtube')) return <Video className="w-4 h-4 text-rose-400" />;
    if (type.toLowerCase().includes('cheat') || type.toLowerCase().includes('notes')) return <FileText className="w-4 h-4 text-amber-400" />;
    if (type.toLowerCase().includes('doc')) return <BookOpen className="w-4 h-4 text-cyan-400" />;
    return <Award className="w-4 h-4 text-indigo-400" />;
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            AI Learning Resource Recommendation
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Dynamic database recommendations compiled specifically to patch gaps in your weak subject: <span className="font-bold text-rose-400">{profile?.weak_subject}</span>.
          </p>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-600/50 text-white font-semibold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-600/10 self-start sm:self-auto"
        >
          {isGenerating ? (
            <>
              <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
              <span>Scanning Library...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Recommend Weak Subject Resources</span>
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

      {success && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 text-xs flex gap-2">
          <Bookmark className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{success}</span>
        </div>
      )}

      {/* Grid view */}
      {resourcesList.length === 0 ? (
        <div className="text-center p-12 bg-slate-900/20 border border-slate-800 rounded-2xl space-y-3 flex flex-col items-center justify-center">
          <BookOpen className="w-16 h-16 text-slate-800 animate-pulse" />
          <h4 className="font-bold text-slate-400">Resource Library Empty</h4>
          <p className="text-xs text-slate-600 max-w-sm leading-relaxed">
            There are currently no active links cataloged for **{profile?.weak_subject}**. Click the generator button in the top right to crawl Wikipedia, GeeksforGeeks, and YouTube databases for learning paths!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resourcesList.map((res) => (
            <div
              key={res.id}
              className="bg-slate-900/50 border border-slate-800/80 p-5 rounded-2xl shadow-xl flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all group"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 bg-slate-950 text-slate-400 text-[9px] font-bold font-mono rounded border border-slate-850 uppercase">
                    {res.subject}
                  </span>
                  <span className="p-1.5 bg-slate-950 rounded-lg border border-slate-850 group-hover:bg-slate-900 transition-colors">
                    {getResourceIcon(res.resource_type)}
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-100 group-hover:text-white transition-colors line-clamp-1">{res.title}</h4>
                  <p className="text-[10px] text-slate-500 font-medium">Type: {res.resource_type}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between">
                <a
                  href={res.resource_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Open Resource</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  onClick={() => handleDelete(res.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/5 transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
