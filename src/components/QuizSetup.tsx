import React, { useState, useEffect } from "react";
import { 
  Cpu, Code, Award, Building, BookOpen, Globe, Briefcase, Sparkles, 
  Settings, Check, ChevronRight, Timer, AlertTriangle, ArrowRight, Play, Info
} from "lucide-react";
import { CATEGORIES, Category, Subject } from "../data/categories";

// Helper function to resolve icon name to Lucide Component
function getCategoryIcon(iconName: string) {
  switch (iconName) {
    case "Cpu": return <Cpu className="w-5 h-5" />;
    case "Code": return <Code className="w-5 h-5" />;
    case "Briefcase": return <Briefcase className="w-5 h-5" />;
    case "Building": return <Building className="w-5 h-5" />;
    case "Award": return <Award className="w-5 h-5" />;
    case "Globe": return <Globe className="w-5 h-5" />;
    default: return <BookOpen className="w-5 h-5" />;
  }
}

interface QuizSetupProps {
  onGenerateQuiz: (config: {
    category: string;
    subject: string;
    topic: string;
    difficulty: "Easy" | "Medium" | "Hard";
    questionCount: number;
    timerMinutes: number | null;
    quizType: "general" | "coding" | "scenario" | "numerical" | "interview";
  }) => void;
  onCancel: () => void;
  isGenerating: boolean;
  preselectedConfig?: any; // To allow daily challenge shortcut trigger
}

export default function QuizSetup({ onGenerateQuiz, onCancel, isGenerating, preselectedConfig }: QuizSetupProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category>(CATEGORIES[0]);
  const [selectedSubject, setSelectedSubject] = useState<Subject>(CATEGORIES[0].subjects[0]);
  const [customTopic, setCustomTopic] = useState<string>("");
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [hasTimer, setHasTimer] = useState<boolean>(true);
  const [timerMinutes, setTimerMinutes] = useState<number>(15);
  const [quizType, setQuizType] = useState<"general" | "coding" | "scenario" | "numerical" | "interview">("general");

  // Apply preselected configuration if present (for Daily Challenge shortcuts)
  useEffect(() => {
    if (preselectedConfig) {
      const categoryObj = CATEGORIES.find(c => c.name.toLowerCase() === preselectedConfig.category.toLowerCase()) || CATEGORIES[0];
      setSelectedCategory(categoryObj);
      const subjectObj = categoryObj.subjects.find(s => s.name.toLowerCase() === preselectedConfig.subject.toLowerCase()) || categoryObj.subjects[0];
      setSelectedSubject(subjectObj);
      setCustomTopic(preselectedConfig.topic || "");
      setDifficulty(preselectedConfig.difficulty || "Medium");
      setQuestionCount(preselectedConfig.questionCount || 10);
      setQuizType(preselectedConfig.quizType || "general");
    }
  }, [preselectedConfig]);

  // Sync default subject when category changes
  const handleCategoryChange = (cat: Category) => {
    setSelectedCategory(cat);
    setSelectedSubject(cat.subjects[0]);
    setCustomTopic("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerateQuiz({
      category: selectedCategory.name,
      subject: selectedSubject.name,
      topic: customTopic.trim() || selectedSubject.defaultTopics[0],
      difficulty,
      questionCount,
      timerMinutes: hasTimer ? timerMinutes : null,
      quizType
    });
  };

  return (
    <form id="quiz-setup-form" onSubmit={handleSubmit} className="space-y-8 py-4 text-left max-w-4xl mx-auto px-4">
      
      {/* Header */}
      <div id="setup-header" className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-5">
        <div>
          <h2 className="font-sans font-extrabold text-2xl text-gray-950 dark:text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-violet-500 animate-spin-slow" />
            <span>Customize Dynamic AI Prep</span>
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 font-sans leading-relaxed">
            Configure subjects, topics, and styles. Gemini AI will craft completely fresh questions in real-time.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-xs font-semibold text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all"
        >
          Cancel
        </button>
      </div>

      {/* 1. Category Selection */}
      <div id="setup-section-category" className="space-y-3">
        <label className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 font-mono block">
          Step 1: Choose Domain / Category
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory.id === cat.id;
            return (
              <div
                key={cat.id}
                onClick={() => handleCategoryChange(cat)}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                  isSelected
                    ? "bg-violet-50/50 dark:bg-violet-950/20 border-violet-500 dark:border-violet-800 shadow-md shadow-violet-500/5 text-violet-950 dark:text-white"
                    : "bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800/80 text-gray-700 dark:text-gray-300 hover:border-gray-200 dark:hover:border-gray-700"
                }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-3 ${
                  isSelected ? "bg-violet-500 text-white" : "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
                }`}>
                  {getCategoryIcon(cat.iconName)}
                </div>
                <h4 className="font-sans font-bold text-sm leading-tight">{cat.name}</h4>
                <p className="text-[10px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                  {cat.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Subject Selection & Topic */}
      <div id="setup-section-subject" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Subject dropdown */}
        <div className="space-y-3">
          <label className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 font-mono block">
            Step 2: Select Subject
          </label>
          <div className="space-y-2 max-h-[220px] overflow-y-auto border border-gray-100 dark:border-gray-800 p-3 rounded-2xl bg-white dark:bg-gray-900">
            {selectedCategory.subjects.map((sub) => {
              const isSelected = selectedSubject.name === sub.name;
              return (
                <div
                  key={sub.name}
                  onClick={() => {
                    setSelectedSubject(sub);
                    setCustomTopic("");
                  }}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all text-xs font-semibold ${
                    isSelected
                      ? "bg-indigo-50/60 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-900 text-indigo-700 dark:text-indigo-400"
                      : "bg-transparent border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  }`}
                >
                  <span>{sub.name}</span>
                  {isSelected && <Check className="w-4 h-4" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Custom Topic selection */}
        <div className="space-y-3">
          <label className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 font-mono block">
            Step 3: Define Specific Topic
          </label>
          <div className="p-5 border border-gray-100 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900 space-y-4">
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder={`e.g. ${selectedSubject.defaultTopics[0]} (or leave empty)`}
              className="w-full px-4 py-3 rounded-xl border border-gray-100 dark:border-gray-800 text-xs font-medium placeholder-gray-400 dark:placeholder-gray-500 bg-gray-50/50 dark:bg-gray-950/20 focus:outline-none focus:border-violet-500 dark:focus:border-violet-800 dark:text-white"
            />
            
            <div>
              <span className="text-[10px] font-bold font-mono text-gray-400 uppercase block mb-2">
                Quick Suggested Topics
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto">
                {selectedSubject.defaultTopics.map((topic) => {
                  const isSelected = customTopic === topic || (!customTopic && selectedSubject.defaultTopics[0] === topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setCustomTopic(topic)}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${
                        isSelected
                          ? "bg-violet-600 border-violet-600 text-white"
                          : "bg-gray-50 dark:bg-gray-800/60 border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* 3. Difficulty, count, and timer */}
      <div id="setup-section-parameters" className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Difficulty Selector */}
        <div className="space-y-3">
          <label className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 font-mono block">
            Step 4: Difficulty Level
          </label>
          <div className="flex flex-col gap-2 p-4 border border-gray-100 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900">
            {["Easy", "Medium", "Hard"].map((lvl) => {
              const isSelected = difficulty === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl as any)}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-between ${
                    isSelected
                      ? lvl === "Easy" ? "bg-emerald-50 dark:bg-emerald-950/10 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-400" :
                        lvl === "Medium" ? "bg-amber-50 dark:bg-amber-950/10 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-400" :
                        "bg-rose-50 dark:bg-rose-950/10 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-400"
                      : "bg-transparent border-gray-50 dark:border-gray-800/80 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                  }`}
                >
                  <span>{lvl}</span>
                  {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-current" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Count Selector */}
        <div className="space-y-3">
          <label className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 font-mono block">
            Step 5: Question Count
          </label>
          <div className="p-4 border border-gray-100 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900 flex flex-wrap gap-2.5 justify-center items-center h-[146px]">
            {[5, 10, 20, 30, 50].map((num) => {
              const isSelected = questionCount === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setQuestionCount(num)}
                  className={`w-11 h-11 rounded-xl text-xs font-bold font-mono transition-all border ${
                    isSelected
                      ? "bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-500/20"
                      : "bg-gray-50 dark:bg-gray-800/80 border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </div>

        {/* Timer Config */}
        <div className="space-y-3">
          <label className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 font-mono block">
            Step 6: Exam Timer
          </label>
          <div className="p-4 border border-gray-100 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900 space-y-4 h-[146px] flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                <Timer className="w-4 h-4 text-violet-500" />
                <span>Timed Challenge?</span>
              </span>
              <input
                type="checkbox"
                checked={hasTimer}
                onChange={(e) => setHasTimer(e.target.checked)}
                className="w-4.5 h-4.5 text-violet-600 border-gray-300 rounded focus:ring-violet-500 accent-violet-600 cursor-pointer"
              />
            </div>
            
            {hasTimer ? (
              <div className="space-y-2">
                <div className="flex justify-between text-[11px] font-bold font-mono text-gray-400">
                  <span>Duration:</span>
                  <span className="text-violet-600 dark:text-violet-400">{timerMinutes} Minutes</span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="120"
                  value={timerMinutes}
                  onChange={(e) => setTimerMinutes(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-violet-600"
                />
              </div>
            ) : (
              <p className="text-[10px] text-gray-400 italic leading-relaxed text-center pb-2">
                Untimed practice. Answer questions at your own leisure.
              </p>
            )}
          </div>
        </div>

      </div>

      {/* 4. Specialized Quiz Style */}
      <div id="setup-section-quiz-type" className="space-y-3">
        <label className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 font-mono block">
          Step 7: AI Challenge Specialization Mode
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {[
            { id: "general", label: "General MCQ", desc: "Balanced conceptual QA" },
            { id: "coding", label: "Coding MCQ", desc: "Code snippet analysis" },
            { id: "scenario", label: "Scenario", desc: "Situation & decision" },
            { id: "numerical", label: "Numerical", desc: "Calculation heavy Qs" },
            { id: "interview", label: "Interview", desc: "Evaluation grade conceptual" }
          ].map((type) => {
            const isSelected = quizType === type.id;
            return (
              <div
                key={type.id}
                onClick={() => setQuizType(type.id as any)}
                className={`p-3.5 rounded-2xl border text-center cursor-pointer transition-all ${
                  isSelected
                    ? "bg-indigo-50/60 dark:bg-indigo-950/25 border-indigo-500 dark:border-indigo-800 text-indigo-950 dark:text-white font-bold"
                    : "bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800/80 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-850"
                }`}
              >
                <span className="text-xs font-bold block leading-tight">{type.label}</span>
                <span className="text-[9px] text-gray-400 dark:text-gray-500 block mt-0.5 leading-snug">{type.desc}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Notice / Submission */}
      <div id="setup-submit" className="pt-4 border-t border-gray-100 dark:border-gray-800">
        
        {/* API warning informational box */}
        <div className="p-4 rounded-2xl bg-indigo-50/40 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-900/20 text-xs text-gray-600 dark:text-gray-400 flex gap-3 items-start mb-6">
          <Info className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            By compiling this custom setup, Gemini AI will evaluate thousands of curriculum templates and synthesize <span className="font-semibold text-gray-950 dark:text-white">completely customized questions</span>. Each request avoids repeating questions previously attempted.
          </p>
        </div>

        <button
          id="generate-quiz-action-btn"
          type="submit"
          disabled={isGenerating}
          className="w-full inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 active:scale-98 text-white px-6 py-4 rounded-2xl font-bold shadow-lg shadow-indigo-500/10 transition-all text-sm uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Generating Fresh Questions...</span>
            </>
          ) : (
            <>
              <Play className="w-4.5 h-4.5 fill-white stroke-none" />
              <span>Synthesize AI Questions</span>
            </>
          )}
        </button>
      </div>

    </form>
  );
}
