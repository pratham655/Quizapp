import React, { useState, useEffect } from "react";
import { 
  ChevronLeft, ChevronRight, Bookmark, Timer, AlertCircle, Sparkles, CheckCircle2 
} from "lucide-react";
import { Question } from "../types";

interface QuizWorkspaceProps {
  category: string;
  subject: string;
  topic: string;
  difficulty: string;
  questions: Question[];
  timerMinutes: number | null;
  bookmarkedQuestions: Question[];
  onToggleBookmark: (q: Question) => void;
  onSubmitQuiz: (selectedAnswers: { [key: number]: string }) => void;
  onCancel: () => void;
}

export default function QuizWorkspace({
  category,
  subject,
  topic,
  difficulty,
  questions,
  timerMinutes,
  bookmarkedQuestions,
  onToggleBookmark,
  onSubmitQuiz,
  onCancel
}: QuizWorkspaceProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: string }>({});
  const [randomizedOptions, setRandomizedOptions] = useState<{ [questionIndex: number]: string[] }>({});
  
  // Timer States
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState<boolean>(false);

  // Randomize/Stable options ordering on mount
  useEffect(() => {
    if (questions.length > 0) {
      const mapping: { [key: number]: string[] } = {};
      questions.forEach((q, idx) => {
        // If options don't exist or empty, skip
        if (!q.options || q.options.length === 0) {
          mapping[idx] = [];
          return;
        }
        // Shuffle options
        const shuffled = [...q.options].sort(() => Math.random() - 0.5);
        mapping[idx] = shuffled;
      });
      setRandomizedOptions(mapping);
    }
  }, [questions]);

  // Set up timer countdown
  useEffect(() => {
    if (timerMinutes !== null) {
      setTimeLeft(timerMinutes * 60);
    }
  }, [timerMinutes]);

  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft <= 0) {
      // Auto Submit!
      handleSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleSelectOption = (option: string) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [currentIndex]: option
    }));
  };

  const isBookmarked = (q: Question) => {
    return bookmarkedQuestions.some(item => item.question === q.question);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleSubmit = () => {
    onSubmitQuiz(selectedAnswers);
  };

  const activeQuestion = questions[currentIndex];
  const activeOptions = randomizedOptions[currentIndex] || activeQuestion?.options || [];

  // Determine timer status color
  const getTimerColorClass = () => {
    if (timeLeft === null) return "text-gray-500 bg-gray-100 dark:bg-gray-800";
    if (timeLeft < 60) return "text-rose-500 bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900 animate-pulse";
    if (timeLeft < 180) return "text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900";
    return "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-900";
  };

  if (!activeQuestion) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-6">
        <AlertCircle className="w-12 h-12 text-rose-500 animate-bounce mb-3" />
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Failed to load quiz workspace</h3>
        <p className="text-xs text-gray-500 mt-1">Please try re-generating or adjusting your topic definition.</p>
        <button onClick={onCancel} className="mt-4 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-xs font-bold rounded-xl text-gray-600 dark:text-gray-400">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div id="quiz-workspace-container" className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
      
      {/* Banner / Navigation Bar */}
      <div className="md:flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-5 mb-6 gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-bold font-mono text-violet-600 dark:text-violet-400 uppercase bg-violet-50 dark:bg-violet-950/30 px-2 py-0.5 rounded">
              {category}
            </span>
            <span className="text-[10px] font-bold font-mono text-gray-400 uppercase">
              {subject} › {topic}
            </span>
          </div>
          <h3 className="font-sans font-extrabold text-lg text-gray-950 dark:text-white">
            Active Study Prep & Evaluation
          </h3>
        </div>

        <div className="flex items-center gap-3 mt-4 md:mt-0">
          {/* Timer element */}
          {timeLeft !== null && (
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${getTimerColorClass()}`}>
              <Timer className="w-4 h-4" />
              <span className="font-mono">{formatTime(timeLeft)}</span>
            </div>
          )}

          <button
            onClick={() => onToggleBookmark(activeQuestion)}
            className={`p-2.5 rounded-xl border text-xs font-semibold transition-all flex items-center gap-1.5 active:scale-95 ${
              isBookmarked(activeQuestion)
                ? "bg-amber-50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800 text-amber-600 dark:text-amber-400"
                : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked(activeQuestion) ? "fill-amber-500 stroke-amber-500 text-amber-500" : ""}`} />
            <span className="hidden sm:inline">
              {isBookmarked(activeQuestion) ? "Bookmarked" : "Bookmark Question"}
            </span>
          </button>
        </div>
      </div>

      {/* Main Workspace Layout (2 Columns on Desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Column (3/4 widths): Active Question Card */}
        <div className="lg:col-span-3 space-y-6">
          
          <div className="p-6 md:p-8 rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-6">
            
            {/* Question Label */}
            <div className="flex justify-between items-center text-xs font-bold text-gray-400 font-mono">
              <span>QUESTION {currentIndex + 1} OF {questions.length}</span>
              <span className="bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded uppercase">
                {difficulty}
              </span>
            </div>

            {/* Question Title */}
            <h4 className="font-sans font-bold text-base md:text-lg text-gray-950 dark:text-white leading-relaxed whitespace-pre-line">
              {activeQuestion.question}
            </h4>

            {/* Options list */}
            <div className="space-y-3.5">
              {activeOptions.map((opt, idx) => {
                const isSelected = selectedAnswers[currentIndex] === opt;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(opt)}
                    className={`w-full p-4 rounded-2xl border text-left text-xs font-semibold transition-all flex items-center justify-between group active:scale-99 ${
                      isSelected
                        ? "bg-violet-50/50 dark:bg-violet-950/20 border-violet-500 dark:border-violet-800 text-violet-950 dark:text-white shadow-md shadow-violet-500/5"
                        : "bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-850 hover:border-gray-200 dark:hover:border-gray-750"
                    }`}
                  >
                    <div className="flex items-center gap-3 pr-4">
                      {/* Circle icon marker */}
                      <span className={`w-6 h-6 shrink-0 rounded-lg flex items-center justify-center font-mono text-[10px] font-bold border transition-colors ${
                        isSelected 
                          ? "bg-violet-500 text-white border-violet-500" 
                          : "bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-800 text-gray-400 group-hover:bg-violet-100 dark:group-hover:bg-violet-950 group-hover:text-violet-600 dark:group-hover:text-violet-400"
                      }`}>
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{opt}</span>
                    </div>
                    {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-violet-600" />}
                  </button>
                );
              })}
            </div>

          </div>

          {/* Previous / Next buttons */}
          <div className="flex justify-between items-center">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="px-5 py-3 rounded-2xl border border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 font-sans font-bold text-xs text-gray-600 dark:text-gray-400 transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            {currentIndex === questions.length - 1 ? (
              <button
                onClick={() => setShowConfirmSubmit(true)}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 font-sans font-bold text-xs text-white shadow-lg shadow-emerald-500/10 transition-all flex items-center gap-1.5 active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Submit Challenge</span>
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="px-5 py-3 rounded-2xl bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-sans font-bold text-xs transition-all flex items-center gap-1.5 active:scale-95"
              >
                <span>Next Question</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

        </div>

        {/* Right Column (1/4 widths): Palette & Palette Navigation */}
        <div className="space-y-6">
          
          {/* Question Palette */}
          <div className="p-5 rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-4">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 font-mono block">
              Question Palette
            </span>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((_, idx) => {
                const isCurrent = currentIndex === idx;
                const isAnswered = selectedAnswers[idx] !== undefined;
                const isQuestBookmarked = isBookmarked(questions[idx]);
                
                return (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-10 rounded-xl text-xs font-bold font-mono transition-all flex flex-col items-center justify-center relative border ${
                      isCurrent 
                        ? "bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-500/20" 
                        : isAnswered 
                          ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400" 
                          : "bg-gray-50 dark:bg-gray-800/80 border-gray-100 dark:border-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                    }`}
                  >
                    <span>{idx + 1}</span>
                    {isQuestBookmarked && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-500" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend info */}
            <div className="pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2 text-[10px] font-mono text-gray-400">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-violet-600 block"></span>
                <span>Current Active</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 block"></span>
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md bg-gray-50 dark:bg-gray-800/80 border border-gray-100 block"></span>
                <span>Unanswered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 block"></span>
                <span>Has Bookmarked</span>
              </div>
            </div>
          </div>

          {/* Quick Submit card */}
          <div className="p-5 rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm space-y-3">
            <h4 className="font-sans font-bold text-xs text-gray-900 dark:text-white uppercase tracking-wider font-mono">
              Actions
            </h4>
            <p className="text-[10px] text-gray-400 leading-relaxed">
              You've answered <span className="font-semibold text-gray-800 dark:text-gray-200">{Object.keys(selectedAnswers).length}</span> of <span className="font-semibold text-gray-800 dark:text-gray-200">{questions.length}</span> questions. You can submit at any time to evaluate.
            </p>
            <button
              onClick={() => setShowConfirmSubmit(true)}
              className="w-full py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-750 text-xs font-bold text-gray-700 dark:text-gray-300 transition-all flex items-center justify-center gap-1.5"
            >
              <span>Submit Early</span>
            </button>
            <button
              onClick={onCancel}
              className="w-full py-2.5 rounded-xl bg-transparent text-xs font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all flex items-center justify-center"
            >
              <span>Abandon Session</span>
            </button>
          </div>

        </div>

      </div>

      {/* Elegant Confirmation Modal Popup */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 max-w-sm w-full rounded-3xl p-6 shadow-2xl text-center space-y-5">
            <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6 animate-pulse" />
            </div>
            
            <div className="space-y-1.5">
              <h4 className="font-sans font-extrabold text-lg text-gray-950 dark:text-white">Submit Prep Evaluation?</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                You have answered <span className="font-bold text-gray-900 dark:text-white">{Object.keys(selectedAnswers).length}</span> out of <span className="font-bold text-gray-900 dark:text-white">{questions.length}</span> questions. Are you ready to submit and calculate your XP?
              </p>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setShowConfirmSubmit(false)}
                className="flex-1 py-3 text-xs font-semibold text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all"
              >
                Go Back
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 py-3 text-xs font-bold text-white bg-violet-600 hover:bg-violet-700 rounded-xl transition-all shadow-md shadow-violet-500/10"
              >
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
