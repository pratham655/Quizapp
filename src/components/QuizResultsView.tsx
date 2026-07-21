import React, { useEffect, useState } from "react";
import { 
  Trophy, Award, CheckCircle2, XCircle, ArrowRight, Bookmark, 
  HelpCircle, Sparkles, TrendingUp, AlertCircle, BookOpen, Clock 
} from "lucide-react";
import { Question, AIRecommendation } from "../types";

interface QuizResultsViewProps {
  category: string;
  subject: string;
  topic: string;
  difficulty: string;
  questions: Question[];
  selectedAnswers: { [key: number]: string };
  xpEarned: number;
  bookmarkedQuestions: Question[];
  onToggleBookmark: (q: Question) => void;
  onGoHome: () => void;
  quizType: string;
}

export default function QuizResultsView({
  category,
  subject,
  topic,
  difficulty,
  questions,
  selectedAnswers,
  xpEarned,
  bookmarkedQuestions,
  onToggleBookmark,
  onGoHome,
  quizType
}: QuizResultsViewProps) {
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState<boolean>(true);
  const [recError, setRecError] = useState<string | null>(null);

  const totalQuestions = questions.length;
  const score = questions.filter((q, idx) => selectedAnswers[idx] === q.correctAnswer).length;
  const accuracy = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  // Calculate weak areas to feed recommendations
  const weakAreas: string[] = [];
  questions.forEach((q, idx) => {
    if (selectedAnswers[idx] !== q.correctAnswer && q.topic) {
      if (!weakAreas.includes(q.topic)) {
        weakAreas.push(q.topic);
      }
    }
  });

  // Call recommendation API on mount
  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoadingRecommendations(true);
        const res = await fetch("/api/recommend-topics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category,
            subject,
            topic,
            score,
            totalQuestions,
            weakAreas
          })
        });

        if (!res.ok) {
          throw new Error("Failed to load custom recommendations.");
        }

        const data = await res.json();
        setRecommendations(data.recommendations || []);
      } catch (err: any) {
        console.error("Failed to load recommendations:", err);
        setRecError(err.message || "Something went wrong.");
      } finally {
        setLoadingRecommendations(false);
      }
    };

    fetchRecommendations();
  }, [category, subject, topic, score, totalQuestions]);

  const isBookmarked = (q: Question) => {
    return bookmarkedQuestions.some(item => item.question === q.question);
  };

  return (
    <div id="results-view-root" className="py-6 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-left">
      
      {/* Upper Score & Metric Board */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-violet-900 via-indigo-950 to-gray-950 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/15 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="space-y-4 text-center md:text-left relative z-10 max-w-md">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-violet-200 text-[10px] font-extrabold uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5 text-yellow-400" />
            <span>Challenge Evaluation Summary</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-sans font-extrabold tracking-tight">
            Prep Session Finished!
          </h2>
          <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">
            Excellent focus. Your responses have been processed through Gemini's evaluation matrix and mapped to your permanent history.
          </p>
          <div className="flex flex-wrap gap-2 justify-center md:justify-start pt-1 text-[11px] font-semibold text-gray-300">
            <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg uppercase">{category}</span>
            <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg uppercase">{difficulty}</span>
            <span className="bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg uppercase">{quizType}</span>
          </div>
        </div>

        {/* Big Metrics Row */}
        <div className="flex gap-6 sm:gap-10 items-center justify-center relative z-10 shrink-0 font-mono">
          <div className="text-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Score</span>
            <span className="text-4xl font-extrabold font-sans text-white">{score} <span className="text-lg text-gray-500">/ {totalQuestions}</span></span>
          </div>
          <div className="h-10 w-[1px] bg-white/10"></div>
          <div className="text-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Accuracy</span>
            <span className="text-4xl font-extrabold font-sans text-emerald-400">{accuracy}%</span>
          </div>
          <div className="h-10 w-[1px] bg-white/10"></div>
          <div className="text-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">XP Earned</span>
            <span className="text-4xl font-extrabold font-sans text-violet-400">+{xpEarned}</span>
          </div>
        </div>
      </div>

      {/* AI Next Steps & Recommendations */}
      <div className="p-6 rounded-3xl border border-violet-100 dark:border-violet-900/40 bg-violet-50/20 dark:bg-violet-950/5 space-y-4">
        <h3 className="font-sans font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">
          <Sparkles className="w-5 h-5 text-violet-500" />
          <span>Gemini AI Recommended Next Prep Steps</span>
        </h3>

        {loadingRecommendations ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 animate-pulse space-y-3">
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-2/3"></div>
                <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-full"></div>
                <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-5/6"></div>
              </div>
            ))}
          </div>
        ) : recError ? (
          <div className="text-center py-4 text-xs text-rose-500 font-mono">
            Could not compile automatic recommendations. Focus on studying incorrect topics.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendations.map((rec, idx) => (
              <div key={idx} className="p-4 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold font-mono text-violet-600 dark:text-violet-400 uppercase bg-violet-50 dark:bg-violet-950/30 px-2.5 py-1 rounded-lg">
                    Recommended Study
                  </span>
                  <h4 className="font-sans font-bold text-sm text-gray-950 dark:text-white pt-1">
                    {rec.topic}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                    <span className="font-semibold text-gray-700 dark:text-gray-300">Reason:</span> {rec.reason}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-50 dark:border-gray-800/60 text-xs text-gray-600 dark:text-gray-400 leading-relaxed italic bg-gray-50 dark:bg-gray-950/20 p-2 rounded-lg">
                  <span className="font-bold text-gray-800 dark:text-gray-200 font-mono block not-italic text-[10px] uppercase mb-1">Strategy</span>
                  "{rec.strategy}"
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detailed Question Review List */}
      <div className="space-y-4">
        <h3 className="font-sans font-extrabold text-sm text-gray-900 dark:text-white uppercase tracking-wider font-mono">
          Question Evaluation & Answers
        </h3>

        <div className="space-y-4">
          {questions.map((q, idx) => {
            const userAns = selectedAnswers[idx];
            const isCorrect = userAns === q.correctAnswer;
            
            return (
              <div 
                key={idx}
                className={`p-6 rounded-3xl border bg-white dark:bg-gray-900 shadow-sm space-y-4 text-left relative ${
                  isCorrect 
                    ? "border-emerald-100 dark:border-emerald-950/30" 
                    : "border-rose-100 dark:border-rose-950/30"
                }`}
              >
                
                {/* Header indicators */}
                <div className="flex justify-between items-start gap-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold font-mono text-gray-400">QUESTION {idx + 1}</span>
                    <span className={`text-[10px] font-extrabold font-mono uppercase px-2 py-0.5 rounded flex items-center gap-1 ${
                      isCorrect 
                        ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400" 
                        : "bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400"
                    }`}>
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          <span>Correct</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3 text-rose-500" />
                          <span>Incorrect</span>
                        </>
                      )}
                    </span>
                  </div>

                  <button
                    onClick={() => onToggleBookmark(q)}
                    className={`p-1.5 rounded-lg border text-xs transition-all ${
                      isBookmarked(q)
                        ? "bg-amber-50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800 text-amber-600 dark:text-amber-400"
                        : "bg-transparent border-gray-100 dark:border-gray-800 text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isBookmarked(q) ? "fill-amber-500 stroke-amber-500 text-amber-500" : ""}`} />
                  </button>
                </div>

                {/* Question title */}
                <h4 className="font-sans font-bold text-sm sm:text-base text-gray-950 dark:text-white leading-relaxed">
                  {q.question}
                </h4>

                {/* Options Review */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, oIdx) => {
                    const isCorrectOption = opt === q.correctAnswer;
                    const isSelectedOption = opt === userAns;
                    
                    let bgBorderClass = "bg-gray-50 dark:bg-gray-950/20 border-gray-100 dark:border-gray-800/80 text-gray-600 dark:text-gray-400";
                    if (isCorrectOption) {
                      bgBorderClass = "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-semibold";
                    } else if (isSelectedOption && !isCorrect) {
                      bgBorderClass = "bg-rose-50/60 dark:bg-rose-950/20 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300 font-semibold";
                    }

                    return (
                      <div 
                        key={oIdx} 
                        className={`p-3 rounded-2xl border text-xs flex justify-between items-center ${bgBorderClass}`}
                      >
                        <span>{opt}</span>
                        {isCorrectOption && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                        {isSelectedOption && !isCorrect && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                      </div>
                    );
                  })}
                </div>

                {/* Explanation block */}
                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-950/20 border border-gray-100 dark:border-gray-800/60 space-y-1.5 text-xs">
                  <span className="font-mono text-[10px] font-extrabold text-violet-600 dark:text-violet-400 uppercase block tracking-wider">
                    Gemini AI Detailed Explanation
                  </span>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed italic">
                    {q.explanation}
                  </p>
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Button footer */}
      <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-center">
        <button
          id="results-go-home-btn"
          onClick={onGoHome}
          className="inline-flex items-center justify-center gap-2 bg-gray-950 dark:bg-white text-white dark:text-gray-950 hover:bg-gray-800 dark:hover:bg-gray-100 px-6 py-3 rounded-2xl font-bold transition-all text-xs uppercase tracking-wider active:scale-95 shadow-lg shadow-gray-950/10"
        >
          <span>Return to Dashboard</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
