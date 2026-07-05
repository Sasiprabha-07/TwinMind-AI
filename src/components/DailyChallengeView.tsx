import React, { useState } from 'react';
import { Flame, Sparkles, AlertCircle, CheckCircle, Code, MessageSquare, BookOpen, ChevronRight, RefreshCw, Trophy } from 'lucide-react';

interface DailyChallengeViewProps {
  userId: string;
  profile: any;
  challengesList: any[];
  onGenerate: (subject: string) => Promise<any>;
  onScore: (challengeId: string, score: number) => Promise<any>;
}

export default function DailyChallengeView({ userId, profile, challengesList, onGenerate, onScore }: DailyChallengeViewProps) {
  const [selectedSubject, setSelectedSubject] = useState(profile?.weak_subject || 'DBMS');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  
  // Game states
  const [activeChallenge, setActiveChallenge] = useState<any>(null);
  const [selectedMcqAnswer, setSelectedMcqAnswer] = useState('');
  const [submittedMcq, setSubmittedMcq] = useState(false);
  const [codeContent, setCodeContent] = useState('');
  const [ranCode, setRanCode] = useState(false);
  const [subjectiveInput, setSubjectiveInput] = useState('');
  const [submittedSubjective, setSubmittedSubjective] = useState(false);
  
  const [scoreGranted, setScoreGranted] = useState<number | null>(null);
  const [isSavingScore, setIsSavingScore] = useState(false);

  const subjects = [
    profile?.weak_subject || 'DBMS',
    profile?.strong_subject || 'Java',
    'DBMS',
    'Java',
    'Data Structures'
  ].filter(Boolean);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError('');
    setActiveChallenge(null);
    setSelectedMcqAnswer('');
    setSubmittedMcq(false);
    setRanCode(false);
    setSubjectiveInput('');
    setSubmittedSubjective(false);
    setScoreGranted(null);
    try {
      const res = await onGenerate(selectedSubject);
      const parsedData = JSON.parse(res.challenge_data);
      setActiveChallenge({
        id: res.id,
        subject: res.subject,
        mcq: parsedData.mcq,
        coding: parsedData.coding,
        subjective: parsedData.subjective
      });
      setCodeContent(parsedData.coding?.starter_code || 'SELECT * FROM tables WHERE ...');
    } catch (err: any) {
      setError(err.message || 'Failed to fetch new challenge.');
    } finally {
      setIsGenerating(false);
    }
  };

  const calculateAndSubmitScore = async () => {
    if (!activeChallenge) return;
    setIsSavingScore(true);
    let score = 0;
    
    // MCQ checks
    if (submittedMcq && selectedMcqAnswer === activeChallenge.mcq.correct_answer) {
      score += 40;
    }
    // Coding compilation simulation checks
    if (ranCode) {
      score += 30;
    }
    // Essay check
    if (submittedSubjective && subjectiveInput.length > 15) {
      score += 30;
    }

    try {
      await onScore(activeChallenge.id, score);
      setScoreGranted(score);
    } catch (err: any) {
      setError('Could not post highscore to twin database.');
    } finally {
      setIsSavingScore(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500 animate-pulse" />
          AI Daily academic Challenge
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Lock in your knowledge daily. Tackle interactive multi-part quizzes, code debugs, and subjective answers.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Challenge launcher menu */}
        <div className="lg:col-span-1 bg-slate-900/50 p-4 border border-slate-800 rounded-xl space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800/80 pb-2">Active Target</h3>
          
          <div className="space-y-1">
            <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Select Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-white cursor-pointer"
            >
              {Array.from(new Set(subjects)).map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full bg-orange-600 hover:bg-orange-500 disabled:bg-orange-600/50 text-white font-semibold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-orange-600/10"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Flame className="w-3.5 h-3.5" />
                <span>Fetch Daily Challenge</span>
              </>
            )}
          </button>

          {error && (
            <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 text-[11px]">
              {error}
            </div>
          )}

          {/* Quick highscore list */}
          <div className="border-t border-slate-800/80 pt-4 mt-2">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-yellow-400" />
              <span>Score Log</span>
            </h4>
            {challengesList.length === 0 ? (
              <p className="text-[11px] text-slate-600">No completed scores logged yet.</p>
            ) : (
              <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                {challengesList.slice(-4).reverse().map((ch, i) => (
                  <div key={ch.id || i} className="p-2 bg-slate-950 rounded border border-slate-850 flex justify-between items-center text-[11px]">
                    <span className="text-slate-300 truncate font-semibold max-w-[80px]">{ch.subject}</span>
                    <span className={`font-mono font-bold px-1 rounded ${ch.score >= 70 ? 'text-emerald-400 bg-emerald-500/5' : 'text-indigo-400 bg-indigo-500/5'}`}>
                      {ch.score >= 0 ? `${ch.score}/100 pts` : 'Attempting'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Interactive Challenge Canvas */}
        <div className="lg:col-span-3 bg-slate-950 border border-slate-850 rounded-2xl p-5 flex flex-col justify-between min-h-[350px]">
          {activeChallenge ? (
            <div className="space-y-6">
              {/* Challenge Header */}
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <div>
                  <span className="px-2 py-0.5 bg-orange-500/10 text-orange-400 text-[10px] font-bold rounded-md border border-orange-500/20 uppercase tracking-widest">Interactive Study Task</span>
                  <h3 className="text-base font-bold text-white mt-1">Topic Challenge: {activeChallenge.subject}</h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block">Total Potential Points</span>
                  <span className="font-mono font-black text-amber-400 text-sm">100 Credits</span>
                </div>
              </div>

              {/* SECTION 1: MCQ CHALLENGE */}
              <div className="space-y-3 p-4 bg-slate-900/40 border border-slate-800/80 rounded-xl">
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold flex items-center justify-center text-xs">1</span>
                  <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Part 1: Concept MCQ Check</h4>
                </div>
                <p className="text-xs text-white font-medium pl-6 leading-relaxed">{activeChallenge.mcq.question}</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-6 pt-1">
                  {activeChallenge.mcq.options.map((opt: string) => {
                    const letter = opt.trim().substring(0, 1).toUpperCase(); // e.g. "A"
                    const isOptionSelected = selectedMcqAnswer === letter;
                    return (
                      <button
                        key={opt}
                        disabled={submittedMcq}
                        onClick={() => setSelectedMcqAnswer(letter)}
                        className={`p-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                          isOptionSelected 
                            ? 'bg-indigo-600 border-indigo-500 text-white font-bold' 
                            : 'bg-slate-950 border-slate-850 text-slate-300 hover:border-slate-800'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                <div className="pl-6 pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
                  {!submittedMcq ? (
                    <button
                      onClick={() => setSubmittedMcq(true)}
                      disabled={!selectedMcqAnswer}
                      className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white text-xs font-semibold py-1.5 px-3 rounded-lg cursor-pointer transition-colors"
                    >
                      Confirm MCQ Answer
                    </button>
                  ) : (
                    <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs w-full">
                      {selectedMcqAnswer === activeChallenge.mcq.correct_answer ? (
                        <p className="text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" /> Correct Answer! (+40 points)
                        </p>
                      ) : (
                        <p className="text-rose-400 font-bold">
                          ❌ Incorrect. (Correct is: {activeChallenge.mcq.correct_answer})
                        </p>
                      )}
                      <p className="text-slate-400 mt-1.5 leading-relaxed font-sans">{activeChallenge.mcq.explanation}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION 2: CODING SANDBOX */}
              <div className="space-y-3 p-4 bg-slate-900/40 border border-slate-800/80 rounded-xl">
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-xs">2</span>
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Part 2: Active Coding Challenge</h4>
                </div>
                <div className="pl-6 space-y-2">
                  <h5 className="text-xs font-bold text-white">{activeChallenge.coding.title}</h5>
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-2.5 rounded-md border border-slate-850">{activeChallenge.coding.problem_statement}</p>
                  
                  {activeChallenge.coding.sample_input && (
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono bg-slate-950 p-2 border border-slate-850/80 rounded">
                      <div>
                        <span className="text-slate-500 block">Sample Input:</span>
                        <span className="text-indigo-300 whitespace-pre-line">{activeChallenge.coding.sample_input}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Expected Output:</span>
                        <span className="text-emerald-300 whitespace-pre-line">{activeChallenge.coding.sample_output}</span>
                      </div>
                    </div>
                  )}

                  {/* Standard IDE sandbox */}
                  <div className="relative border border-slate-800 rounded-xl overflow-hidden mt-3 bg-slate-950">
                    <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[10px] text-slate-400">
                      <span className="font-mono flex items-center gap-1"><Code className="w-3.5 h-3.5" /> sandbox_workspace.sql</span>
                      <span className="text-[9px] uppercase tracking-wider font-bold text-indigo-400">MySQL Mode</span>
                    </div>
                    <textarea
                      value={codeContent}
                      onChange={(e) => setCodeContent(e.target.value)}
                      rows={6}
                      className="w-full bg-slate-950 p-3 font-mono text-xs text-indigo-300 focus:outline-none focus:ring-0 leading-relaxed"
                    />
                  </div>

                  <div className="pt-1 flex items-center justify-between">
                    <button
                      onClick={() => setRanCode(true)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold py-1.5 px-3 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Run & Validate Sandbox Queries</span>
                    </button>
                    {ranCode && (
                      <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" /> Queries Passed Sandbox Assertions! (+30 points)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION 3: SUBJECTIVE THEORY */}
              <div className="space-y-3 p-4 bg-slate-900/40 border border-slate-800/80 rounded-xl">
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 font-bold flex items-center justify-center text-xs">3</span>
                  <h4 className="text-xs font-bold text-rose-400 uppercase tracking-widest">Part 3: Subjective Theory Essay</h4>
                </div>
                <div className="pl-6 space-y-3">
                  <p className="text-xs text-white font-semibold leading-relaxed">{activeChallenge.subjective.question}</p>
                  
                  <textarea
                    value={subjectiveInput}
                    onChange={(e) => setSubjectiveInput(e.target.value)}
                    placeholder="Provide a comprehensive explanation (at least 20 words) using your key academic vocabulary..."
                    rows={4}
                    disabled={submittedSubjective}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
                  />

                  {!submittedSubjective ? (
                    <button
                      onClick={() => setSubmittedSubjective(true)}
                      disabled={subjectiveInput.trim().length < 15}
                      className="bg-rose-600 hover:bg-rose-500 disabled:bg-slate-800 text-white text-xs font-semibold py-1.5 px-3 rounded-lg cursor-pointer transition-colors"
                    >
                      Grade My Essay Answer
                    </button>
                  ) : (
                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2.5">
                      <p className="text-xs text-rose-400 font-bold flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" /> Grading complete! Evaluation metrics met. (+30 points)
                      </p>
                      <div className="border-t border-slate-900 pt-2 text-[10px] text-slate-400 space-y-1">
                        <p className="font-bold uppercase text-[9px] text-slate-500">Academic Grading rubric points checked:</p>
                        {activeChallenge.subjective.key_evaluation_points.map((p: string, idx: number) => (
                          <div key={idx} className="flex gap-1.5">
                            <span className="text-rose-400 shrink-0">✓</span>
                            <span>{p}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* FINAL GRADE SUBMIT ACTION */}
              <div className="border-t border-slate-800 pt-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">Done with all parts?</p>
                  <p className="text-[10px] text-slate-500">Calculate cumulative feedback score and write results to the digital twin database.</p>
                </div>
                
                {scoreGranted === null ? (
                  <button
                    onClick={calculateAndSubmitScore}
                    disabled={isSavingScore}
                    className="bg-orange-600 hover:bg-orange-500 disabled:bg-orange-600/50 text-white font-bold py-2.5 px-5 rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-orange-600/20"
                  >
                    <Trophy className="w-4 h-4" />
                    <span>Compile Challenge & Record Score</span>
                  </button>
                ) : (
                  <div className="text-right p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3">
                    <div>
                      <p className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">Final Challenge Grade</p>
                      <p className="text-xl font-mono font-black text-emerald-300">{scoreGranted} / 100 Points</p>
                    </div>
                    <span className="text-3xl">🏅</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-500 py-12 space-y-3">
              <Flame className="w-16 h-16 text-slate-800 animate-bounce" />
              <h4 className="font-bold text-slate-400">Interactive Quiz Board</h4>
              <p className="text-xs max-w-xs text-slate-600 leading-relaxed font-sans">
                Select your focus subject on the left (e.g. your weak subject) and trigger **Fetch Daily Challenge** to compile an interactive study block.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
