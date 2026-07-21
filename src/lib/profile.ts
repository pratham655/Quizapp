import { UserProfile, QuizResult, Question, LeaderboardUser } from "../types";

const PROFILE_KEY = "quiz_prep_user_profile";

const DEFAULT_PROFILE: UserProfile = {
  name: "Prep Scholar",
  avatar: "🎓",
  xp: 120,
  level: 1,
  streak: 3,
  lastActiveDate: new Date().toISOString().split('T')[0],
  dailyChallengeCompleted: false,
  bookmarkedQuestions: [],
  weakTopics: { "Data Structures": 2, "Verbal Ability": 1 },
  strongTopics: { "React": 4, "Git": 3 },
  quizHistory: [
    {
      id: "hist-1",
      date: new Date(Date.now() - 24 * 3600 * 1000 * 2).toISOString(),
      category: "Programming & Stack",
      subject: "React",
      topic: "Hooks",
      difficulty: "Easy",
      score: 5,
      totalQuestions: 5,
      xpEarned: 50,
      accuracy: 100,
      quizType: "general"
    },
    {
      id: "hist-2",
      date: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      category: "Programming & Stack",
      subject: "Git",
      topic: "Branching & Merging",
      difficulty: "Medium",
      score: 4,
      totalQuestions: 5,
      xpEarned: 40,
      accuracy: 80,
      quizType: "general"
    }
  ]
};

const SIMULATED_COMPETITORS: LeaderboardUser[] = [
  { name: "CodeNinja 🚀", avatar: "🤖", xp: 1250, level: 12 },
  { name: "SaaS_Founder", avatar: "💼", xp: 950, level: 9 },
  { name: "AptitudePro", avatar: "🧠", xp: 720, level: 7 },
  { name: "InterviewerX", avatar: "🤵", xp: 580, level: 5 },
  { name: "Algorist", avatar: "⚡", xp: 440, level: 4 },
  { name: "TechIntern", avatar: "🥑", xp: 210, level: 2 }
];

export function getProfile(): UserProfile {
  const stored = localStorage.getItem(PROFILE_KEY);
  if (!stored) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(DEFAULT_PROFILE));
    return DEFAULT_PROFILE;
  }
  try {
    const profile = JSON.parse(stored) as UserProfile;
    // Check if streak needs checking or resetting
    const today = new Date().toISOString().split('T')[0];
    if (profile.lastActiveDate !== today) {
      // Check if they missed a day
      const lastActive = new Date(profile.lastActiveDate);
      const current = new Date(today);
      const diffTime = Math.abs(current.getTime() - lastActive.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 1) {
        // Streak broken!
        profile.streak = 0;
      }
      // Reset daily challenge for new day
      profile.dailyChallengeCompleted = false;
    }
    return profile;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: UserProfile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function updateProfileAfterQuiz(
  profile: UserProfile,
  result: Omit<QuizResult, "id" | "date" | "xpEarned">,
  questions: Question[],
  selectedAnswers: { [key: number]: string }
): { updatedProfile: UserProfile; xpEarned: number } {
  const today = new Date().toISOString().split('T')[0];
  
  // XP calculation
  // Base XP: 10 XP per correct answer. 
  // Difficulty multiplier: Easy x1, Medium x1.5, Hard x2.
  // Perfect score bonus: +30 XP.
  const baseXP = result.score * 10;
  let multiplier = 1;
  if (result.difficulty === "Medium") multiplier = 1.5;
  if (result.difficulty === "Hard") multiplier = 2;
  
  let xpEarned = Math.round(baseXP * multiplier);
  if (result.score === result.totalQuestions) {
    xpEarned += 30; // Perfect score bonus
  }

  // Handle Streaks
  if (profile.lastActiveDate !== today) {
    const lastActive = new Date(profile.lastActiveDate);
    const current = new Date(today);
    const diffTime = Math.abs(current.getTime() - lastActive.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      profile.streak += 1;
    } else if (diffDays > 1) {
      profile.streak = 1;
    }
  } else if (profile.streak === 0) {
    profile.streak = 1;
  }

  profile.lastActiveDate = today;

  // Add history item
  const fullResult: QuizResult = {
    ...result,
    id: `hist-${Date.now()}`,
    date: new Date().toISOString(),
    xpEarned
  };
  profile.quizHistory.unshift(fullResult);

  // Update total XP & Level
  profile.xp += xpEarned;
  // 150 XP per level
  profile.level = Math.floor(profile.xp / 150) + 1;

  // Track strong and weak topics
  questions.forEach((q, idx) => {
    const isCorrect = selectedAnswers[idx] === q.correctAnswer;
    const topicKey = q.topic || result.topic || "General";
    
    if (isCorrect) {
      profile.strongTopics[topicKey] = (profile.strongTopics[topicKey] || 0) + 1;
      // reduce failure impact if any
      if (profile.weakTopics[topicKey] && profile.weakTopics[topicKey] > 0) {
        profile.weakTopics[topicKey] -= 1;
        if (profile.weakTopics[topicKey] === 0) delete profile.weakTopics[topicKey];
      }
    } else {
      profile.weakTopics[topicKey] = (profile.weakTopics[topicKey] || 0) + 1;
    }
  });

  // Daily Challenge trigger
  if (!profile.dailyChallengeCompleted) {
    // Say daily challenge is to complete at least one quiz with score > 0
    if (result.score > 0) {
      profile.dailyChallengeCompleted = true;
      profile.xp += 50; // Daily challenge bonus!
      xpEarned += 50;
    }
  }

  saveProfile(profile);
  return { updatedProfile: profile, xpEarned };
}

export function getLeaderboard(userProfile: UserProfile): LeaderboardUser[] {
  const userEntry: LeaderboardUser = {
    name: userProfile.name + " (You)",
    avatar: userProfile.avatar,
    xp: userProfile.xp,
    level: userProfile.level,
    isCurrentUser: true
  };

  const combined = [...SIMULATED_COMPETITORS, userEntry];
  // Sort descending by XP
  return combined.sort((a, b) => b.xp - a.xp);
}

export function getDailyChallengeText(profile: UserProfile): { description: string; xp: number; completed: boolean } {
  return {
    description: "Complete any customized AI quiz today with a score of 1 or more to earn bonus XP!",
    xp: 50,
    completed: profile.dailyChallengeCompleted
  };
}
