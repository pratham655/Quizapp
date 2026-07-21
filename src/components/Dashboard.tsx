import React, { useState } from "react";
import { 
  Flame, Award, Trophy, CheckCircle2, History, AlertCircle, 
  ChevronRight, Sparkles, Star, Bookmark, Trash2, HelpCircle, ArrowRight
} from "lucide-react";
import { UserProfile, LeaderboardUser, QuizResult, Question } from "../types";
import { getLeaderboard, getDailyChallengeText } from "../lib/profile";

interface DashboardProps {
  profile: UserProfile;
  onStartQuiz: () => void;
  onStartDailyChallenge: () => void;
  onReviewHistory: (result: QuizResult) => void;
  onUpdateBookmarks: (newBookmarks: Question[]) => void;
}

export default function Dashboard({ 
  profile, 
  onStartQuiz, 
  onStartDailyChallenge, 
  onReviewHistory,
  onUpdateBookmarks
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<"stats" | "bookmarks" | "history">("stats");
  const [selectedBookmark, setSelectedBookmark] = useState<Question | null>(null);

  // Derive global metrics
  const totalQuizzes = profile.quizHistory.length;
  const totalCorrect = profile.quizHistory.reduce((sum, item) => sum + item.score, 0);
  const totalQuestions = profile.quizHistory.reduce((sum, item) => sum + item.totalQuestions, 0);
  const overallAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  
  const xpInCurrentLevel = profile.xp % 150;
  const xpNeededForNextLevel = 150 - xpInCurrentLevel;
  const levelProgressPercent = Math.min(Math.round((xpInCurrentLevel / 150) * 100), 100);

  const leaderboard = getLeaderboard(profile);
  const dailyChallenge = getDailyChallengeText(profile);

  const strongTopicsList = Object.entries(profile.strongTopics)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const weakTopicsList = Object.entries(profile.weakTopics)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const handleRemoveBookmark = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    const newBookmarks = [...profile.bookmarkedQuestions];
    newBookmarks.splice(index, 1);
    onUpdateBookmarks(newBookmarks);
    if (selectedBookmark === profile.bookmarkedQuestions[index]) {
      setSelectedBookmark(null);
    }
  };

  return (
    <div id="dashboard-root" className="space-y-8 py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Welcome Banner */}
      <div 
        id="dashboard-hero"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 via-indigo-600 to-indigo-700 text-white p-6 sm:p-8 md:p-10 shadow-xl shadow-indigo-500/10"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-violet-500/20 rounded-full blur-2xl -ml-20 -mb-20 pointer-events-none"></div>
        
        <div className="relative z-10 md:flex items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-violet-100 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Prep Platform Active</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-sans font-bold tracking-tight">
              Welcome back, {profile.name}!
            </h2>
            <p className="text-indigo-100 text-sm sm:text-base leading-relaxed">
              Dynamically generate targeted quizzes, custom interview question lists, and interactive programming sets. Level up your prep with Gemini AI.
            </p>
          </div>

          <div className="mt-6 md:mt-0 shrink-0">
            <button
              id="start-custom-prep-btn"
              onClick={onStartQuiz}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-indigo-700 hover:bg-indigo-50 active:scale-95 px-6 py-4 rounded-2xl font-semibold shadow-lg shadow-indigo-950/25 transition-all text-sm uppercase tracking-wider"
            >
              <span>Create Custom Quiz</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div id="stats-summary-grid" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* XP Progress Card */}
        <div className="p-6 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider font-mono">XP & Rank Progress</span>
              <Award className="w-5 h-5 text-violet-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-sans text-gray-900 dark:text-white">Level {profile.level}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">({profile.xp} total XP)</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Earn {xpNeededForNextLevel} XP more to reach Level {profile.level + 1}
            </p>
          </div>
          <div className="mt-6">
            <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2.5 overflow-hidden">
              <div 
                className="bg-violet-600 h-2.5 rounded-full transition-all duration-500" 
                style={{ width: `${levelProgressPercent}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[10px] text-gray-400 font-mono mt-1.5">
              <span>{profile.xp - xpInCurrentLevel} XP</span>
              <span>{levelProgressPercent}% Completed</span>
              <span>{(profile.level) * 150} XP</span>
            </div>
          </div>
        </div>

        {/* Global Streak / Performance */}
        <div className="p-6 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider font-mono">Daily Streak Tracker</span>
              <Flame className="w-5 h-5 text-amber-500 fill-amber-500/20" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-sans text-gray-900 dark:text-white">{profile.streak} Days</span>
              <span className="text-xs text-emerald-500 font-semibold">Active Streak</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Attempt one AI quiz every day to grow your learning streak!
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800/80 flex items-center gap-3">
            <div className="flex gap-1.5">
              {[...Array(7)].map((_, i) => (
                <div 
                  key={i} 
                  className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold ${
                    i < profile.streak 
                      ? "bg-amber-500 text-white" 
                      : "bg-gray-100 dark:bg-gray-800 text-gray-400"
                  }`}
                >
                  S
                </div>
              ))}
            </div>
            <span className="text-xs font-mono text-gray-400">Week track</span>
          </div>
        </div>

        {/* Overall Accuracy Card */}
        <div className="p-6 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider font-mono">Average Accuracy</span>
              <Trophy className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-sans text-gray-900 dark:text-white">{overallAccuracy}%</span>
              <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">({totalQuizzes} quizzes)</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              A higher accuracy represents solid concept-retention on difficult questions.
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800/80 flex justify-between items-center text-xs">
            <span className="text-gray-500 dark:text-gray-400 font-mono">Total Attempted:</span>
            <span className="font-bold text-gray-900 dark:text-white">{totalQuestions} Questions</span>
          </div>
        </div>

      </div>

      {/* Main Dashboard Panel Layout */}
      <div id="main-panel-layout" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Multi-Tab Panel */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Navigation Tabs */}
          <div className="flex border-b border-gray-200 dark:border-gray-800">
            <button
              onClick={() => setActiveTab("stats")}
              className={`pb-4 px-4 font-sans font-semibold text-sm transition-colors border-b-2 -mb-[2px] ${
                activeTab === "stats" 
                  ? "border-violet-600 text-violet-600 dark:text-violet-400" 
                  : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              Weak & Strong Topics
            </button>
            <button
              onClick={() => setActiveTab("bookmarks")}
              className={`pb-4 px-4 font-sans font-semibold text-sm transition-colors border-b-2 -mb-[2px] ${
                activeTab === "bookmarks" 
                  ? "border-violet-600 text-violet-600 dark:text-violet-400" 
                  : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              Saved Bookmarks ({profile.bookmarkedQuestions.length})
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`pb-4 px-4 font-sans font-semibold text-sm transition-colors border-b-2 -mb-[2px] ${
                activeTab === "history" 
                  ? "border-violet-600 text-violet-600 dark:text-violet-400" 
                  : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              Quiz History ({totalQuizzes})
            </button>
          </div>

          {/* Tab Contents */}
          <div className="min-h-[300px]">
            {activeTab === "stats" && (
              <div id="stats-tab-content" className="space-y-6 animate-fade-in">
                
                {/* Strengths & Weaknesses Grids */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Strong Topics */}
                  <div className="p-6 rounded-2xl border border-gray-100 dark:border-gray-800/80 bg-white dark:bg-gray-900 shadow-sm">
                    <h3 className="font-sans font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                      <span>Verified Strengths</span>
                    </h3>
                    {strongTopicsList.length > 0 ? (
                      <div className="space-y-3.5">
                        {strongTopicsList.map(([topic, count], idx) => (
                          <div key={idx} className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate pr-4">{topic}</span>
                            <span className="text-xs font-bold font-mono px-2.5 py-1 rounded bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400">
                              +{count} correct
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-400 dark:text-gray-500 text-xs font-mono">
                        No strength metrics yet. Correctly answer questions to see statistics.
                      </div>
                    )}
                  </div>

                  {/* Weak Topics */}
                  <div className="p-6 rounded-2xl border border-gray-100 dark:border-gray-800/80 bg-white dark:bg-gray-900 shadow-sm">
                    <h3 className="font-sans font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                      <span>Weak Areas</span>
                    </h3>
                    {weakTopicsList.length > 0 ? (
                      <div className="space-y-3.5">
                        {weakTopicsList.map(([topic, count], idx) => (
                          <div key={idx} className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate pr-4">{topic}</span>
                            <span className="text-xs font-bold font-mono px-2.5 py-1 rounded bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400">
                              {count} errors
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-400 dark:text-gray-500 text-xs font-mono">
                        Excellent! No recurring incorrect topics in history yet.
                      </div>
                    )}
                  </div>

                </div>

                {/* Dashboard Recommendations Hint */}
                <div className="p-5 rounded-2xl border border-violet-100 dark:border-violet-950/30 bg-violet-50/50 dark:bg-violet-950/10 flex gap-4 items-start">
                  <AlertCircle className="w-5 h-5 text-violet-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-sans font-semibold text-sm text-gray-900 dark:text-white">Need direction?</h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed mt-1">
                      Our Gemini recommendation engine calculates your weak areas and dynamically recommends prep strategies instantly at the end of each quiz session.
                    </p>
                  </div>
                </div>

              </div>
            )}

            {activeTab === "bookmarks" && (
              <div id="bookmarks-tab-content" className="space-y-4 animate-fade-in">
                {profile.bookmarkedQuestions.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Bookmark List */}
                    <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-2">
                      {profile.bookmarkedQuestions.map((bookmark, index) => (
                        <div 
                          key={index}
                          onClick={() => setSelectedBookmark(bookmark)}
                          className={`p-3.5 rounded-xl border transition-all cursor-pointer text-left space-y-1 ${
                            selectedBookmark === bookmark
                              ? "bg-violet-50 dark:bg-violet-950/20 border-violet-300 dark:border-violet-800"
                              : "bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/50 border-gray-100 dark:border-gray-800"
                          }`}
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold font-mono text-gray-400 uppercase">
                            <span>{bookmark.category} / {bookmark.topic}</span>
                            <button 
                              onClick={(e) => handleRemoveBookmark(e, index)}
                              className="p-1 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-sm font-sans font-semibold text-gray-800 dark:text-gray-200 line-clamp-2">
                            {bookmark.question}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Bookmark Detailed View */}
                    <div className="p-5 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-950/20 flex flex-col justify-between min-h-[250px]">
                      {selectedBookmark ? (
                        <div className="space-y-3 text-left">
                          <span className="inline-block text-[10px] font-bold font-mono bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 px-2 py-0.5 rounded">
                            {selectedBookmark.difficulty}
                          </span>
                          <h4 className="text-sm font-sans font-bold text-gray-900 dark:text-white leading-relaxed">
                            {selectedBookmark.question}
                          </h4>
                          <div className="space-y-1.5 pt-2">
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider font-mono">Options</span>
                            {selectedBookmark.options.map((opt, idx) => (
                              <div 
                                key={idx} 
                                className={`text-xs p-2.5 rounded-lg border text-left ${
                                  opt === selectedBookmark.correctAnswer
                                    ? "bg-emerald-50 dark:bg-emerald-950/10 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-medium"
                                    : "bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-400"
                                }`}
                              >
                                {opt}
                              </div>
                            ))}
                          </div>
                          <div className="pt-3 border-t border-gray-200 dark:border-gray-800">
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider font-mono block mb-1">Explanation</span>
                            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed italic bg-white dark:bg-gray-900/40 p-2.5 rounded-lg border border-gray-100 dark:border-gray-800/80">
                              {selectedBookmark.explanation}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center text-center my-auto text-gray-400 p-4">
                          <HelpCircle className="w-10 h-10 mb-2 stroke-1 text-gray-300 dark:text-gray-600" />
                          <span className="text-sm font-semibold">Review Bookmark Detail</span>
                          <p className="text-xs text-gray-400 mt-1 max-w-xs">
                            Select a saved question bookmark on the left to review options and dynamic explanations anytime.
                          </p>
                        </div>
                      )}
                    </div>

                  </div>
                ) : (
                  <div className="text-center py-16 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900">
                    <Bookmark className="w-10 h-10 mx-auto text-gray-300 dark:text-gray-700 stroke-1 mb-2" />
                    <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300">No Bookmarked Questions</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto mt-1">
                      During an active quiz session, click the bookmark icon on any question to save it for offline review.
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "history" && (
              <div id="history-tab-content" className="space-y-3.5 animate-fade-in max-h-[450px] overflow-y-auto pr-1">
                {profile.quizHistory.length > 0 ? (
                  profile.quizHistory.map((result, idx) => (
                    <div 
                      key={result.id || idx}
                      onClick={() => onReviewHistory(result)}
                      className="p-4 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-violet-300 dark:hover:border-violet-900 hover:shadow-sm cursor-pointer transition-all flex items-center justify-between"
                    >
                      <div className="space-y-1 text-left min-w-0 pr-4">
                        <div className="flex flex-wrap gap-1.5 items-center">
                          <span className="text-[10px] font-bold font-mono text-violet-600 dark:text-violet-400 uppercase bg-violet-50 dark:bg-violet-950/40 px-2 py-0.5 rounded">
                            {result.quizType || "general"}
                          </span>
                          <span className="text-[10px] font-bold font-mono text-gray-400 uppercase">
                            {new Date(result.date).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="font-sans font-bold text-sm text-gray-900 dark:text-white truncate">
                          {result.subject} › {result.topic || "General"}
                        </h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Difficulty: <span className="font-medium text-gray-700 dark:text-gray-300">{result.difficulty}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-4 shrink-0 font-mono">
                        <div className="text-right">
                          <div className="text-sm font-bold text-gray-900 dark:text-white">
                            {result.score}/{result.totalQuestions}
                          </div>
                          <div className="text-[10px] text-gray-500 dark:text-gray-400">
                            {result.accuracy}% Acc
                          </div>
                        </div>
                        <div className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 font-bold text-xs">
                          +{result.xpEarned} XP
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-16 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900">
                    <History className="w-10 h-10 mx-auto text-gray-300 dark:text-gray-700 stroke-1 mb-2" />
                    <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300">No Attempts Recorded</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto mt-1">
                      Start your very first dynamic quiz using our Gemini generator to build up history.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

        {/* Right 1 Column: Daily Challenge & Leaderboard */}
        <div className="space-y-6">
          
          {/* Daily Challenge Card */}
          <div className="p-6 rounded-3xl border border-amber-200/60 dark:border-amber-950/30 bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/10 dark:to-amber-900/10 text-left shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="flex items-center gap-1.5 text-xs font-extrabold text-amber-700 dark:text-amber-400 uppercase tracking-wider font-mono">
                <Flame className="w-4 h-4 text-amber-500 fill-amber-500/20" />
                <span>Daily Challenge</span>
              </span>
              {dailyChallenge.completed ? (
                <span className="text-[10px] font-bold uppercase bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-200/50">
                  Completed
                </span>
              ) : (
                <span className="text-[10px] font-bold uppercase bg-amber-200/70 dark:bg-amber-900/40 text-amber-800 dark:text-amber-400 px-2 py-0.5 rounded-full">
                  Active
                </span>
              )}
            </div>
            <h4 className="font-sans font-bold text-base text-gray-900 dark:text-white leading-snug">
              Earn Daily Reward
            </h4>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1.5 leading-relaxed">
              {dailyChallenge.description}
            </p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-bold font-mono text-amber-600 dark:text-amber-400">
                Reward: +{dailyChallenge.xp} XP
              </span>
              {!dailyChallenge.completed && (
                <button
                  id="start-daily-challenge-btn"
                  onClick={onStartDailyChallenge}
                  className="inline-flex items-center gap-1 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white text-xs font-bold px-3 py-2 rounded-xl shadow-md shadow-amber-500/20 transition-all uppercase tracking-wide"
                >
                  <span>Solve Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Social Leaderboard Card */}
          <div className="p-6 rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 text-left shadow-sm">
            <h3 className="font-sans font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-2 mb-4 uppercase tracking-wider">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span>Leaderboard Division</span>
            </h3>
            
            <div id="leaderboard-list" className="space-y-3">
              {leaderboard.map((user, idx) => {
                const isUser = user.isCurrentUser;
                return (
                  <div 
                    key={idx} 
                    className={`flex items-center justify-between p-2.5 rounded-xl transition-colors ${
                      isUser 
                        ? "bg-violet-50/80 dark:bg-violet-950/20 border border-violet-100 dark:border-violet-900/30" 
                        : "border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Rank number badge */}
                      <span className={`w-5 text-center font-mono text-xs font-bold ${
                        idx === 0 ? "text-yellow-500 text-sm" :
                        idx === 1 ? "text-gray-400" :
                        idx === 2 ? "text-amber-600" : "text-gray-400"
                      }`}>
                        {idx + 1}
                      </span>
                      {/* Avatar */}
                      <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 flex items-center justify-center text-sm shadow-sm">
                        {user.avatar}
                      </div>
                      {/* Name */}
                      <span className={`text-xs font-sans ${isUser ? "font-bold text-violet-700 dark:text-violet-400" : "font-medium text-gray-700 dark:text-gray-300"}`}>
                        {user.name}
                      </span>
                    </div>
                    {/* XP display */}
                    <div className="text-right">
                      <span className="text-xs font-bold font-mono text-gray-900 dark:text-white">{user.xp} XP</span>
                      <p className="text-[9px] text-gray-400 font-mono">Lv {user.level}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
