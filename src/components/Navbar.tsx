import React from "react";
import { Sparkles, Sun, Moon, Flame, Award, BookOpen } from "lucide-react";
import { UserProfile } from "../types";

interface NavbarProps {
  profile: UserProfile;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  onGoHome: () => void;
  onEditName: () => void;
}

export default function Navbar({ profile, darkMode, setDarkMode, onGoHome, onEditName }: NavbarProps) {
  return (
    <header id="nav-header" className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <div 
          id="logo-container"
          onClick={onGoHome} 
          className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 active:scale-95 transition-transform"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Sparkles className="w-5.5 h-5.5 animate-pulse" />
          </div>
          <div>
            <h1 className="font-sans font-bold text-lg leading-tight text-gray-950 dark:text-white flex items-center gap-1.5">
              <span>QuizGen</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-400 font-semibold tracking-wider uppercase">AI</span>
            </h1>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 font-mono tracking-tight">QUIZ & INTERVIEW INTELLIGENCE</p>
          </div>
        </div>

        {/* Action Items */}
        <div id="nav-actions" className="flex items-center gap-4">
          
          {/* Streak Indicator */}
          <div id="streak-indicator" className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 px-3 py-1.5 rounded-full text-xs font-semibold border border-amber-200/50 dark:border-amber-900/30">
            <Flame className="w-4 h-4 fill-amber-500 stroke-amber-500 text-amber-500 animate-bounce" />
            <span>{profile.streak} Day Streak</span>
          </div>

          {/* User Level Indicator */}
          <div id="level-indicator" className="hidden sm:flex items-center gap-1.5 bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 px-3 py-1.5 rounded-full text-xs font-semibold border border-violet-200/50 dark:border-violet-900/30">
            <Award className="w-4 h-4" />
            <span>Level {profile.level}</span>
          </div>

          {/* Theme Toggle */}
          <button
            id="theme-toggle-btn"
            onClick={() => setDarkMode(!darkMode)}
            className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all active:scale-95"
            aria-label="Toggle Theme"
          >
            {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>

          {/* User Profile Action */}
          <div 
            id="user-profile-trigger"
            onClick={onEditName}
            className="flex items-center gap-2 pl-2 border-l border-gray-200 dark:border-gray-800 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-lg border border-gray-200 dark:border-gray-700 shadow-sm group-hover:scale-105 transition-transform duration-200">
              {profile.avatar}
            </div>
            <div className="hidden md:block text-left">
              <div className="text-xs font-semibold text-gray-950 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                {profile.name}
              </div>
              <div className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                {profile.xp} XP
              </div>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}
