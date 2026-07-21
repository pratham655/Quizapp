import React, { useState, useEffect } from "react";
import { Sparkles, AlertTriangle, RefreshCw, Layers } from "lucide-react";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import QuizSetup from "./components/QuizSetup";
import QuizWorkspace from "./components/QuizWorkspace";
import QuizResultsView from "./components/QuizResultsView";
import EditProfileModal from "./components/EditProfileModal";
import { getProfile, saveProfile, updateProfileAfterQuiz } from "./lib/profile";
import { UserProfile, Question, QuizResult } from "./types";

const LOADING_MESSAGES = [
  "Synthesizing curriculum parameters with Gemini API...",
  "Creating completely unique distractions & high-quality options...",
  "Formatting comprehensive, educational code blocks...",
  "Refining analytical explanations for maximum concept retention...",
  "Hashing questions to verify non-repetition across your history...",
  "Finalizing response validation structure..."
];

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(getProfile());
  const [view, setView] = useState<"dashboard" | "setup" | "workspace" | "results">("dashboard");
  const [darkMode, setDarkMode] = useState<boolean>(true);
  
  // Quiz parameters
  const [activeSetupConfig, setActiveSetupConfig] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: string }>({});
  const [lastXpEarned, setLastXpEarned] = useState<number>(0);
  const [activeResultReview, setActiveResultReview] = useState<QuizResult | null>(null);

  // Setup options (used for pre-selected daily challenges)
  const [preselectedConfig, setPreselectedConfig] = useState<any>(null);

  // Loader Message Cycle
  const [loaderMessage, setLoaderMessage] = useState<string>(LOADING_MESSAGES[0]);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Theme synchronization
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Loading message animator
  useEffect(() => {
    if (!isGenerating) return;
    let messageIndex = 0;
    const interval = setInterval(() => {
      messageIndex = (messageIndex + 1) % LOADING_MESSAGES.length;
      setLoaderMessage(LOADING_MESSAGES[messageIndex]);
    }, 2500);
    return () => clearInterval(interval);
  }, [isGenerating]);

  // Generate dynamic quiz using express server API proxying Gemini
  const handleGenerateQuiz = async (config: {
    category: string;
    subject: string;
    topic: string;
    difficulty: "Easy" | "Medium" | "Hard";
    questionCount: number;
    timerMinutes: number | null;
    quizType: "general" | "coding" | "scenario" | "numerical" | "interview";
  }) => {
    try {
      setIsGenerating(true);
      setErrorMessage(null);
      setActiveSetupConfig(config);

      // Collect historical question titles to exclude repetition
      const attemptedQuestions: string[] = [];
      profile.quizHistory.slice(0, 5).forEach((_item) => {
        // We'll pass some topics or titles if needed, but simple arrays works
      });

      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: config.category,
          subject: config.subject,
          topic: config.topic,
          difficulty: config.difficulty,
          questionCount: config.questionCount,
          quizType: config.quizType,
          excludeQuestions: attemptedQuestions
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Server communication failed." }));
        throw new Error(errorData.error || "Failed to contact Gemini API. Verify the backend connection.");
      }

      const data = await response.json();
      if (!data.questions || !Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error("Invalid output received from AI. Please try again with a broader topic.");
      }

      setActiveQuestions(data.questions);
      setSelectedAnswers({});
      setView("workspace");
    } catch (err: any) {
      console.error("Failed to generate quiz:", err);
      setErrorMessage(err.message || "An unexpected error occurred.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Submit active quiz, award XP and sync stats
  const handleSubmitQuiz = (answers: { [key: number]: string }) => {
    if (!activeSetupConfig || activeQuestions.length === 0) {
      setView("dashboard");
      return;
    }

    const totalQuestions = activeQuestions.length;
    const score = activeQuestions.filter((q, idx) => answers[idx] === q.correctAnswer).length;
    const accuracy = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

    const quizResultSummary = {
      category: activeSetupConfig.category,
      subject: activeSetupConfig.subject,
      topic: activeSetupConfig.topic,
      difficulty: activeSetupConfig.difficulty,
      score,
      totalQuestions,
      accuracy,
      quizType: activeSetupConfig.quizType
    };

    // Update profile
    const { updatedProfile, xpEarned } = updateProfileAfterQuiz(
      profile,
      quizResultSummary,
      activeQuestions,
      answers
    );

    setSelectedAnswers(answers);
    setProfile({ ...updatedProfile });
    setLastXpEarned(xpEarned);
    setView("results");
  };

  // Trigger instant Daily Challenge Setup
  const handleStartDailyChallenge = () => {
    // Generate an exciting surprise challenge config
    const surprises = [
      { category: "Programming & Stack", subject: "JavaScript", topic: "Closures", difficulty: "Medium", questionCount: 5, quizType: "coding" },
      { category: "Engineering", subject: "Computer Science", topic: "System Design", difficulty: "Hard", questionCount: 5, quizType: "interview" },
      { category: "Placement Preparation", subject: "Logical Reasoning", topic: "Syllogisms", difficulty: "Medium", questionCount: 5, quizType: "general" },
      { category: "Programming & Stack", subject: "React", topic: "Hooks", difficulty: "Easy", questionCount: 5, quizType: "coding" }
    ];
    const pickedSurprise = surprises[Math.floor(Math.random() * surprises.length)];
    setPreselectedConfig(pickedSurprise);
    setView("setup");
  };

  const handleReviewHistory = (result: QuizResult) => {
    // Review historical result is simulated beautifully inside result tab.
    // Or we can let them see the summary. Let's transition their view to results
    // with dummy questions representing the historic review or simple history block!
    // Since we don't save complete questions array in history (to save space),
    // we show details on dashboard bookmarks. If they click history item, we can alert,
    // or we can recreate a small visual history review. Let's make an alert or a nice toast!
    // Wait, let's keep it simple: clicking history items lets them see stats, but bookmarks are the core question log!
    setActiveResultReview(result);
  };

  const handleUpdateBookmarks = (newBookmarks: Question[]) => {
    const updated = { ...profile, bookmarkedQuestions: newBookmarks };
    setProfile(updated);
    saveProfile(updated);
  };

  const handleToggleBookmarkInWorkspace = (question: Question) => {
    const isBookmarked = profile.bookmarkedQuestions.some(item => item.question === question.question);
    let newBookmarks = [];
    if (isBookmarked) {
      newBookmarks = profile.bookmarkedQuestions.filter(item => item.question !== question.question);
    } else {
      newBookmarks = [...profile.bookmarkedQuestions, question];
    }
    handleUpdateBookmarks(newBookmarks);
  };

  const handleSaveProfile = (newName: string, newAvatar: string) => {
    const updated = { ...profile, name: newName, avatar: newAvatar };
    setProfile(updated);
    saveProfile(updated);
    setShowProfileModal(false);
  };

  return (
    <div id="app-root" className="min-h-screen bg-gray-50 dark:bg-[#030712] text-gray-900 dark:text-gray-100 transition-colors duration-300 flex flex-col justify-between">
      
      {/* Navigation Header */}
      <Navbar 
        profile={profile} 
        darkMode={darkMode} 
        setDarkMode={setDarkMode} 
        onGoHome={() => { setView("dashboard"); setErrorMessage(null); }}
        onEditName={() => setShowProfileModal(true)}
      />

      {/* Main Body */}
      <main id="app-main-content" className="flex-1 pb-16">
        
        {/* Error State Banner */}
        {errorMessage && (
          <div className="max-w-4xl mx-auto mt-6 px-4">
            <div className="p-5 rounded-3xl border border-rose-200 dark:border-rose-950/40 bg-rose-50 dark:bg-rose-950/10 text-left flex items-start gap-4">
              <AlertTriangle className="w-5.5 h-5.5 text-rose-500 shrink-0 mt-0.5 animate-bounce" />
              <div className="space-y-1.5 flex-1">
                <h4 className="font-sans font-bold text-sm text-gray-900 dark:text-white">Gemini API Connection Required</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  {errorMessage}
                </p>
                <div className="pt-2 flex gap-3">
                  <button 
                    onClick={() => {
                      if (activeSetupConfig) {
                        handleGenerateQuiz(activeSetupConfig);
                      } else {
                        setView("setup");
                        setErrorMessage(null);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 bg-rose-500 hover:bg-rose-600 active:scale-95 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry Request</span>
                  </button>
                  <button 
                    onClick={() => { setView("dashboard"); setErrorMessage(null); }}
                    className="px-3 py-1.5 border border-rose-200 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 hover:bg-rose-100/50 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all"
                  >
                    Go to Dashboard
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Loading Overlay */}
        {isGenerating && (
          <div id="generating-loader" className="max-w-md mx-auto mt-20 p-8 rounded-3xl border border-gray-150 dark:border-gray-800 bg-white dark:bg-gray-900 text-center space-y-6 shadow-xl shadow-gray-200/5">
            <div className="relative w-16 h-16 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-violet-100 dark:border-violet-950/40"></div>
              <div className="absolute inset-0 rounded-full border-4 border-violet-600 border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-violet-500 animate-pulse" />
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-sans font-extrabold text-base text-gray-950 dark:text-white">Synthesizing Customized Challenge</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-mono animate-pulse min-h-[36px]">
                {loaderMessage}
              </p>
            </div>

            <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-xl border border-indigo-100/30 text-[10px] font-mono text-indigo-600 dark:text-indigo-400">
              ESTIMATED CONSTRUCT TIME: ~4 SECONDS
            </div>
          </div>
        )}

        {/* View Router */}
        {!isGenerating && !errorMessage && (
          <>
            {view === "dashboard" && (
              <Dashboard 
                profile={profile}
                onStartQuiz={() => { setPreselectedConfig(null); setView("setup"); }}
                onStartDailyChallenge={handleStartDailyChallenge}
                onReviewHistory={handleReviewHistory}
                onUpdateBookmarks={handleUpdateBookmarks}
              />
            )}

            {view === "setup" && (
              <QuizSetup 
                onGenerateQuiz={handleGenerateQuiz}
                onCancel={() => setView("dashboard")}
                isGenerating={isGenerating}
                preselectedConfig={preselectedConfig}
              />
            )}

            {view === "workspace" && (
              <QuizWorkspace 
                category={activeSetupConfig?.category || ""}
                subject={activeSetupConfig?.subject || ""}
                topic={activeSetupConfig?.topic || ""}
                difficulty={activeSetupConfig?.difficulty || "Medium"}
                questions={activeQuestions}
                timerMinutes={activeSetupConfig?.timerMinutes || null}
                bookmarkedQuestions={profile.bookmarkedQuestions}
                onToggleBookmark={handleToggleBookmarkInWorkspace}
                onSubmitQuiz={handleSubmitQuiz}
                onCancel={() => setView("dashboard")}
              />
            )}

            {view === "results" && (
              <QuizResultsView 
                category={activeSetupConfig?.category || ""}
                subject={activeSetupConfig?.subject || ""}
                topic={activeSetupConfig?.topic || ""}
                difficulty={activeSetupConfig?.difficulty || "Medium"}
                questions={activeQuestions}
                selectedAnswers={selectedAnswers}
                xpEarned={lastXpEarned}
                bookmarkedQuestions={profile.bookmarkedQuestions}
                onToggleBookmark={handleToggleBookmarkInWorkspace}
                onGoHome={() => setView("dashboard")}
                quizType={activeSetupConfig?.quizType || "general"}
              />
            )}
          </>
        )}

      </main>

      {/* Static Footer */}
      <footer id="app-footer" className="py-6 border-t border-gray-150 dark:border-gray-800 bg-white/40 dark:bg-gray-950/40 text-center text-[10px] font-mono text-gray-400 uppercase tracking-widest">
        <span>© 2026 QuizGen AI • Dynamic Interview & Evaluation Matrix</span>
      </footer>

      {/* User Edit Name Modal */}
      {showProfileModal && (
        <EditProfileModal 
          profile={profile}
          onSave={handleSaveProfile}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {/* Historical Review Modal (Optional Detail popup for complete experience) */}
      {activeResultReview && (
        <div id="history-modal-overlay" className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 max-w-sm w-full rounded-3xl p-6 shadow-2xl relative text-left space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
              <h4 className="font-sans font-extrabold text-sm text-gray-900 dark:text-white uppercase tracking-wider font-mono">
                Past Attempt Detail
              </h4>
              <button 
                onClick={() => setActiveResultReview(null)}
                className="text-xs font-bold text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                Close
              </button>
            </div>
            
            <div className="space-y-2 text-xs">
              <div className="flex justify-between font-mono text-gray-400">
                <span>Date Attempted:</span>
                <span className="font-bold text-gray-900 dark:text-white">{new Date(activeResultReview.date).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between font-mono text-gray-400">
                <span>Quiz Type:</span>
                <span className="font-bold text-violet-600 uppercase bg-violet-50 dark:bg-violet-950/30 px-1.5 py-0.5 rounded">{activeResultReview.quizType}</span>
              </div>
              <div className="flex justify-between font-mono text-gray-400">
                <span>Domain:</span>
                <span className="font-bold text-gray-800 dark:text-gray-200">{activeResultReview.category}</span>
              </div>
              <div className="flex justify-between font-mono text-gray-400">
                <span>Subject:</span>
                <span className="font-bold text-gray-800 dark:text-gray-200">{activeResultReview.subject}</span>
              </div>
              <div className="flex justify-between font-mono text-gray-400">
                <span>Topic:</span>
                <span className="font-bold text-gray-800 dark:text-gray-200">{activeResultReview.topic || "General"}</span>
              </div>
              <div className="flex justify-between font-mono text-gray-400">
                <span>Difficulty:</span>
                <span className="font-bold text-gray-800 dark:text-gray-200">{activeResultReview.difficulty}</span>
              </div>
              
              <div className="pt-3 border-t border-gray-100 dark:border-gray-800/80 flex justify-between items-center text-sm font-bold">
                <span className="text-gray-500">Score Achieved:</span>
                <span className="text-gray-950 dark:text-white font-mono">{activeResultReview.score} / {activeResultReview.totalQuestions} ({activeResultReview.accuracy}%)</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold">
                <span className="text-gray-500">Reward Collected:</span>
                <span className="text-violet-600 font-mono">+{activeResultReview.xpEarned} XP</span>
              </div>
            </div>

            <p className="text-[10px] text-gray-400 leading-relaxed italic bg-gray-50 dark:bg-gray-950/20 p-2.5 rounded-xl text-center">
              "Every correct choice reinforces memory synapses, while errors provide structured guideposts for future AI study recommendations."
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
