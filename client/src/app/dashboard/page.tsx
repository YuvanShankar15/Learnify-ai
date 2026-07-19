'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/lib/api';
import { useRouter } from 'next/navigation';
import { 
  Clock, BookOpen, Target, Zap, Play, Calendar, Sparkles, Plus, Search, Filter, 
  BookOpenCheck, Bookmark, Flame, Award, HelpCircle, Activity, ChevronRight, 
  CheckSquare, Square, RefreshCw, Star, ArrowRight, Bell, Settings, LogOut,
  Sparkle, Brain, Check, X, FileText, Code, Layers, User, PlusCircle, AlertCircle,
  ExternalLink, Lightbulb, Rocket, GraduationCap, Trophy, RotateCcw
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const router = useRouter();
  
  // Dashboard states
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [checklist, setChecklist] = useState<any[]>([]);
  const [streak, setStreak] = useState(5);
  
  // Interactive mini widgets
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState<number | null>(null);
  const [showQuizExplanation, setShowQuizExplanation] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [hasAnsweredQuiz, setHasAnsweredQuiz] = useState(false);
  
  const [bookmarkedResources, setBookmarkedResources] = useState<string[]>([]);
  const [addedTextbooks, setAddedTextbooks] = useState<string[]>([]);

  // Focus Timer State
  const [showFocusTimer, setShowFocusTimer] = useState(false);
  const [focusTimeLeft, setFocusTimeLeft] = useState(1500); // 25 mins
  const [focusActive, setFocusActive] = useState(false);

  // Next Features Modal
  const [showNextFeaturesModal, setShowNextFeaturesModal] = useState(false);

  // Load Streak & Saved Missions on Mount
  useEffect(() => {
    // 1. Dynamic Streak Tracker
    const savedStreak = localStorage.getItem('learnify_streak');
    const lastLogin = localStorage.getItem('learnify_last_login');
    const today = new Date().toDateString();

    if (savedStreak) {
      let numStreak = parseInt(savedStreak, 10) || 5;
      if (lastLogin && lastLogin !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if (lastLogin === yesterday.toDateString()) {
          numStreak += 1;
        }
        localStorage.setItem('learnify_streak', numStreak.toString());
        localStorage.setItem('learnify_last_login', today);
      }
      setStreak(numStreak);
    } else {
      localStorage.setItem('learnify_streak', '5');
      localStorage.setItem('learnify_last_login', today);
      setStreak(5);
    }

    // 2. Fetch Dashboard Data
    async function fetchDashboard() {
      try {
        const response = await api.get('/profile/dashboard');
        setDashboardData(response.data);
        
        // Check saved missions in localStorage
        const savedMissions = localStorage.getItem('learnify_missions');
        if (savedMissions) {
          try {
            setChecklist(JSON.parse(savedMissions));
          } catch (e) {
            setChecklist(response.data?.aiData?.todayMission || []);
          }
        } else if (response.data?.aiData?.todayMission) {
          setChecklist(response.data.aiData.todayMission);
        }
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  // Timer Effect
  useEffect(() => {
    let interval: any = null;
    if (focusActive && focusTimeLeft > 0) {
      interval = setInterval(() => {
        setFocusTimeLeft(t => t - 1);
      }, 1000);
    } else if (focusTimeLeft === 0) {
      setFocusActive(false);
      alert("Great job! Focus block completed.");
      setFocusTimeLeft(1500);
    }
    return () => clearInterval(interval);
  }, [focusActive, focusTimeLeft]);

  // Format timer text
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Increment Streak manually & save
  const handleIncrementStreak = () => {
    setStreak(prev => {
      const next = prev + 1;
      localStorage.setItem('learnify_streak', next.toString());
      return next;
    });
  };

  // Toggle mission items & persist to localStorage
  const toggleMissionItem = (idx: number) => {
    setChecklist(prev => {
      const updated = prev.map((item, i) => i === idx ? { ...item, isCompleted: !item.isCompleted } : item);
      localStorage.setItem('learnify_missions', JSON.stringify(updated));
      return updated;
    });
  };

  // Reschedule / Skip missions
  const handleRescheduleMissions = () => {
    const branch = dashboardData?.profile?.branch || 'Computer Science Engineering';
    const newMissions = [
      { text: `Review Chapter 4 of ${branch.includes('ECE') ? 'Signals & Systems' : 'Design & Analysis of Algorithms'}`, isCompleted: false },
      { text: "Solve 5 practice numerical problems on weak topics", isCompleted: false },
      { text: "Watch lab demonstration & review code examples", isCompleted: false },
      { text: "Review SQL & Database Flashcards", isCompleted: false }
    ];
    setChecklist(newMissions);
    localStorage.setItem('learnify_missions', JSON.stringify(newMissions));
  };

  const handleAskAITutor = () => {
    const topicSummary = checklist.filter(c => !c.isCompleted).map(c => c.text).join('; ');
    const query = topicSummary 
      ? `Help me study today's learning objectives: ${topicSummary}`
      : `Explain key concepts for ${dashboardData?.profile?.branch || 'my enrolled courses'}`;
    router.push(`/dashboard/chat?prompt=${encodeURIComponent(query)}`);
  };

  const completedMissionCount = checklist.filter(item => item.isCompleted).length;
  const missionProgress = checklist.length > 0 ? (completedMissionCount / checklist.length) * 100 : 0;

  // Toggle bookmarks
  const toggleBookmark = (resName: string) => {
    setBookmarkedResources(prev => 
      prev.includes(resName) ? prev.filter(r => r !== resName) : [...prev, resName]
    );
  };

  // Toggle textbook library
  const toggleTextbook = (bookName: string) => {
    setAddedTextbooks(prev => 
      prev.includes(bookName) ? prev.filter(b => b !== bookName) : [...prev, bookName]
    );
  };

  // Handle Quiz answer
  const handleQuizAnswer = (idx: number, correctIdx: number) => {
    if (hasAnsweredQuiz) return;
    setSelectedQuizAnswer(idx);
    setHasAnsweredQuiz(true);
    setShowQuizExplanation(true);
    if (idx === correctIdx) {
      setQuizScore(1);
    }
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse p-4">
        <div className="h-16 bg-zinc-900 border border-zinc-800 rounded-2xl w-2/3"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="h-32 bg-zinc-900 border border-zinc-800 rounded-2xl"></div>
          <div className="h-32 bg-zinc-900 border border-zinc-800 rounded-2xl"></div>
          <div className="h-32 bg-zinc-900 border border-zinc-800 rounded-2xl"></div>
          <div className="h-32 bg-zinc-900 border border-zinc-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  const data = dashboardData || {
    stats: {
      studyGoal: { goalHours: 4, completedHours: 1.2, remainingHours: 2.8 },
      productivity: { score: 72, weeklyComparison: "+12.4% vs last week", trend: "up" },
      knowledgeScore: [
        { subject: "Algorithms", score: 88 },
        { subject: "Networks", score: 82 },
        { subject: "OS", score: 75 }
      ],
      tasks: { total: 12, pending: 4, highPriority: 2, dueToday: 1 }
    },
    aiData: {
      todayMission: [
        { text: "Read Chapter 3 of Introduction to Algorithms by Cormen", isCompleted: false },
        { text: "Practice Dynamic Programming problems on LeetCode", isCompleted: false },
        { text: "Review notes on Fourier Series and Compiler Design", isCompleted: false }
      ],
      recommendedTextbook: {
        title: "Introduction to Algorithms (CLRS)",
        author: "Thomas H. Cormen, Charles E. Leiserson",
        difficulty: "Intermediate",
        rating: 4.8,
        reason: "Covers fundamental algorithms, recursion, and dynamic programming essential for your branch.",
        coverUrl: "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=400"
      },
      learningPackage: {
        book: { name: "CLRS Introduction to Algorithms", url: "https://mitpress.mit.edu/books/introduction-algorithms" },
        documentation: { name: "C++ & Java Standard Template Library Specs", url: "https://cppreference.com" },
        videoPlaylist: { name: "NPTEL Design & Analysis of Algorithms", url: "https://nptel.ac.in" },
        practiceWebsite: { name: "LeetCode Algorithms Workbench", url: "https://leetcode.com" },
        quiz: { name: "Daily Algorithms & Networks Quiz", url: "#" },
        flashcards: { name: "Spaced Repetition Computer Science Cards", url: "#" }
      },
      learningRoadmap: {
        subject: dashboardData?.profile?.branch || "Computer Science Engineering",
        completed: ["Core Programming", "Digital Logic", "Basic Data Structures"],
        current: "Design & Analysis of Algorithms",
        upcoming: ["Web Technologies", "Operating Systems", "Electives"],
        progress: 78,
        estimatedCompletion: "End of Semester"
      },
      weakTopics: [
        { name: "Dynamic Programming", confidence: 42, action: "Practice interactive numerical exercises", time: "45m" },
        { name: "Subnet Masking", confidence: 55, action: "Watch visualization & solve routing tasks", time: "40m" },
        { name: "Process Deadlocks", confidence: 68, activity: "Review Peterson's algorithm code", time: "30m" }
      ],
      insights: {
        bestStudyTime: "8:00 PM - 10:00 PM",
        mostProductiveDay: "Tuesday",
        averageFocusScore: 86,
        averageDailyStudyTime: 120,
        estimatedGoalCompletionDate: "Nov 30, 2026",
        learningSpeed: "Optimal"
      },
      upcomingSessions: [
        { subject: "CSE2503: Algorithms", topic: "Divide and Conquer & DP", time: "Today, 6:00 PM", duration: "60m" },
        { subject: "MAT2605: Discrete Math", topic: "Graph Theory proofs", time: "Tomorrow, 10:00 AM", duration: "45m" }
      ],
      quickQuiz: {
        type: "MCQ",
        question: "What is the worst-case time complexity of QuickSort algorithm?",
        options: [
          "O(n log n)",
          "O(n²)",
          "O(n)",
          "O(log n)"
        ],
        correctAnswerIndex: 1,
        explanation: "QuickSort exhibits O(n²) worst-case performance when the pivot selected is consistently the smallest or largest element."
      }
    }
  };

  const ai = data.aiData;
  const studentBranch = dashboardData?.profile?.branch || 'Computer Science Engineering';

  return (
    <div className="space-y-8 pb-20 relative">
      
      {/* Header Widget */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-6 glass-card rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-orange-500 uppercase tracking-widest">
              {dashboardData?.profile?.university || dashboardData?.profile?.school || 'Presidency University'}
            </span>
            <span className="text-zinc-600">•</span>
            <span className="text-xs font-semibold text-zinc-400">
              {studentBranch} (Semester {dashboardData?.profile?.semester || 4})
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            Welcome Back, {dashboardData?.profile?.firstName || user?.email?.split('@')[0] || 'Scholar'}! 👋
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Goal: <span className="text-orange-400 font-semibold">{dashboardData?.profile?.careerGoals?.[0] || 'Academic Excellence & Placements'}</span> • <span className="text-zinc-300">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Dynamic Streak Badge */}
          <div 
            onClick={handleIncrementStreak}
            title="Click to add streak day!"
            className="flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-full px-4 py-2 hover:bg-orange-500/25 transition-all cursor-pointer group"
          >
            <Flame className="h-5 w-5 text-orange-500 fill-orange-500 group-hover:scale-110 transition-transform" />
            <span className="text-sm font-bold text-orange-400">{streak} Day Streak</span>
          </div>

          <button 
            onClick={() => setShowNextFeaturesModal(true)}
            className="px-3.5 py-2 glass-card border border-orange-500/20 hover:border-orange-500/40 text-orange-400 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Rocket className="h-4 w-4" /> Next Features Roadmap
          </button>
        </div>
      </div>

      {/* Row 1: Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Card 1: Today's Study Goal */}
        <div className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Study Goal</span>
            <Clock className="h-5 w-5 text-orange-500" />
          </div>
          
          <div className="flex items-center gap-4 my-3">
            <div className="relative h-16 w-16 shrink-0">
              <svg className="h-full w-full" viewBox="0 0 36 36">
                <path
                  className="text-zinc-800"
                  strokeWidth="3"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <motion.path
                  className="text-orange-500"
                  strokeWidth="3.5"
                  strokeDasharray={`${(data.stats.studyGoal.completedHours / data.stats.studyGoal.goalHours) * 100}, 100`}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-white">
                  {Math.round((data.stats.studyGoal.completedHours / data.stats.studyGoal.goalHours) * 100)}%
                </span>
              </div>
            </div>
            <div>
              <div className="text-2xl font-black text-white">
                {data.stats.studyGoal.completedHours}h <span className="text-sm font-medium text-zinc-500">/ {data.stats.studyGoal.goalHours}h</span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">Time Completed</p>
            </div>
          </div>
          
          <div className="text-xs text-zinc-400">
            Remaining: <span className="text-orange-400 font-bold">{data.stats.studyGoal.remainingHours.toFixed(1)} hrs</span>
          </div>
        </div>

        {/* Card 2: Productivity Score */}
        <div className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Productivity Score</span>
            <Activity className="h-5 w-5 text-emerald-500" />
          </div>
          
          <div className="my-2">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white">{data.stats.productivity.score}%</span>
              <span className="text-xs text-emerald-400 font-semibold flex items-center">
                <ChevronRight className="-rotate-90 h-3 w-3" /> +12.4%
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1">Optimal focus consistency</p>
          </div>

          <div className="h-8 w-full mt-2">
            <svg className="w-full h-full" viewBox="0 0 100 30">
              <path
                d="M0,25 Q15,10 30,22 T60,5 T90,15 T100,10"
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        {/* Card 3: Knowledge Score */}
        <div className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Enrolled Course Mastery</span>
            <BookOpenCheck className="h-5 w-5 text-blue-500" />
          </div>
          
          <div className="space-y-2.5 my-1">
            {data.stats.knowledgeScore.map((subject: any) => (
              <div key={subject.subject} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-zinc-300">{subject.subject}</span>
                  <span className="text-white">{subject.score}%</span>
                </div>
                <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${subject.score}%` }}
                    transition={{ duration: 1 }}
                    className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full" 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card 4: Pending Tasks */}
        <div className="glass-card glass-card-hover rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Pending Tasks</span>
            <Target className="h-5 w-5 text-rose-500" />
          </div>
          
          <div className="my-2">
            <span className="text-3xl font-black text-white">{data.stats.tasks.pending}</span>
            <span className="text-xs text-zinc-500 font-semibold ml-2">/ {data.stats.tasks.total} Total</span>
            <p className="text-xs text-zinc-400 mt-1">Ready for study action</p>
          </div>

          <div className="flex gap-2 pt-2 border-t border-white/5 text-[10px] text-zinc-400 font-semibold">
            <span className="bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded-full">
              {data.stats.tasks.highPriority} High Priority
            </span>
            <span className="bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full">
              {data.stats.tasks.dueToday} Due Today
            </span>
          </div>
        </div>

      </div>

      {/* Main Grid: Core Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Today's Learning Mission (Fully Working) */}
          <div className="glass-card rounded-3xl p-6 relative overflow-hidden border border-white/5">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-2xl pointer-events-none" />
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="text-orange-500 h-5 w-5" /> Today's Learning Mission
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">Adaptable AI-generated roadmap objectives for you</p>
              </div>
              <div className="h-2 w-24 bg-zinc-800 rounded-full overflow-hidden shrink-0">
                <motion.div 
                  animate={{ width: `${missionProgress}%` }}
                  className="h-full bg-orange-500 rounded-full" 
                />
              </div>
            </div>

            {/* Checklist items */}
            <div className="space-y-3 mb-6">
              {checklist.map((item, idx) => (
                <div 
                  key={idx} 
                  onClick={() => toggleMissionItem(idx)}
                  className={`flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer ${
                    item.isCompleted 
                      ? 'bg-zinc-900/30 border-orange-500/20 text-zinc-500' 
                      : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 text-white'
                  }`}
                >
                  <button className="mt-0.5 shrink-0 transition-all">
                    {item.isCompleted ? (
                      <CheckSquare className="h-5 w-5 text-orange-500" />
                    ) : (
                      <Square className="h-5 w-5 text-zinc-500 hover:text-orange-500" />
                    )}
                  </button>
                  <div>
                    <p className={`text-sm font-medium ${item.isCompleted ? 'line-through' : ''}`}>
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Working Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/5">
              <button 
                onClick={() => {
                  setShowFocusTimer(true);
                  setFocusActive(true);
                }}
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white shadow-lg flex items-center gap-2 cursor-pointer transition-all hover:scale-105"
              >
                <Play className="h-4 w-4 fill-white" /> Start Learning Session
              </button>
              
              <button 
                onClick={handleAskAITutor}
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-white/5 border border-white/10 text-white hover:bg-white/10 flex items-center gap-2 cursor-pointer transition-all"
              >
                <Brain className="h-4 w-4 text-orange-400" /> Ask AI Tutor
              </button>
              
              <button 
                onClick={handleRescheduleMissions}
                className="px-4 py-2.5 text-sm font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Skip / Reschedule
              </button>
            </div>
          </div>

          {/* Active Enrolled Courses (Helpful Topic Courses) */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest block">ACTIVE ENROLLED COURSES</span>
                <h3 className="text-xl font-bold text-white mt-0.5">Helpful Courses For Your Curriculum</h3>
              </div>
              <span className="text-xs font-semibold text-zinc-400 bg-zinc-800 px-3 py-1 rounded-full">
                Semester {dashboardData?.profile?.semester || 4}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Course Card 1 */}
              <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-5 hover:border-orange-500/30 transition-all flex flex-col justify-between space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-orange-500/10 text-orange-400 border border-orange-500/20">
                    CORE MAJOR
                  </span>
                  <h4 className="font-bold text-white text-base mt-2">
                    {studentBranch.includes('ECE') ? 'EC301: Signals & Systems Masterclass' : 'CSE2503: Design & Analysis of Algorithms'}
                  </h4>
                  <p className="text-xs text-zinc-400">
                    Module: <span className="text-zinc-200 font-semibold">{studentBranch.includes('ECE') ? 'Fourier & Laplace Transforms' : 'Dynamic Programming & Recurrence Trees'}</span>
                  </p>
                </div>
                <div>
                  <div className="flex justify-between items-center text-xs font-bold text-zinc-400 mb-1.5">
                    <span>Course Progress</span>
                    <span className="text-white">78%</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mb-4">
                    <div className="h-full bg-orange-500 rounded-full" style={{ width: '78%' }} />
                  </div>
                  <button 
                    onClick={handleAskAITutor}
                    className="w-full py-2.5 rounded-xl text-xs font-bold bg-white text-zinc-950 hover:bg-zinc-200 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Resume Learning <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Course Card 2 */}
              <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-5 hover:border-orange-500/30 transition-all flex flex-col justify-between space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    SYSTEMS CORE
                  </span>
                  <h4 className="font-bold text-white text-base mt-2">
                    {studentBranch.includes('ECE') ? 'EC302: Analog Electronics & Circuits' : 'CSE2264: Computer Networks & Protocols'}
                  </h4>
                  <p className="text-xs text-zinc-400">
                    Module: <span className="text-zinc-200 font-semibold">{studentBranch.includes('ECE') ? 'Op-Amp Biasing & Frequency Response' : 'TCP/IP Architecture & Subnetting'}</span>
                  </p>
                </div>
                <div>
                  <div className="flex justify-between items-center text-xs font-bold text-zinc-400 mb-1.5">
                    <span>Course Progress</span>
                    <span className="text-white">64%</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mb-4">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: '64%' }} />
                  </div>
                  <button 
                    onClick={handleAskAITutor}
                    className="w-full py-2.5 rounded-xl text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Resume Learning <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* AI Recommended Textbook (Fixed Book Cover Card) */}
          <div className="glass-card rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Styled Book Jacket Card */}
            <div className="relative aspect-[3/4] bg-gradient-to-br from-orange-950 via-zinc-900 to-zinc-950 border border-orange-500/30 rounded-xl p-4 flex flex-col justify-between shadow-xl overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-xl pointer-events-none" />
              <div className="flex justify-between items-start">
                <span className="bg-orange-500 text-white font-bold text-[9px] px-2 py-0.5 rounded shadow">
                  AI PICK
                </span>
                <GraduationCap className="h-6 w-6 text-orange-400" />
              </div>
              <div>
                <span className="text-[9px] font-bold text-orange-400 uppercase tracking-widest block">Reference Textbook</span>
                <h4 className="font-extrabold text-white text-base leading-tight mt-1">
                  {ai.recommendedTextbook.title}
                </h4>
                <p className="text-[11px] text-zinc-400 mt-1 font-medium">By {ai.recommendedTextbook.author}</p>
              </div>
              <div className="pt-2 border-t border-white/10 flex justify-between items-center text-[10px] text-zinc-400 font-semibold">
                <span>Presidency Curriculum</span>
                <span className="text-amber-400 font-bold">★ {ai.recommendedTextbook.rating}</span>
              </div>
            </div>
            
            <div className="md:col-span-2 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest">Recommended Reference Book</span>
                <h3 className="text-xl font-bold text-white mt-1">{ai.recommendedTextbook.title}</h3>
                <p className="text-sm text-zinc-400">By {ai.recommendedTextbook.author} • {ai.recommendedTextbook.difficulty}</p>
                
                <div className="flex items-center gap-1.5 my-2">
                  <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                  <span className="text-xs font-bold text-white">{ai.recommendedTextbook.rating}</span>
                  <span className="text-xs text-zinc-500">(1,248 ratings)</span>
                </div>

                <div className="bg-orange-500/5 border border-orange-500/10 rounded-xl p-3 mt-3">
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    <span className="font-bold text-orange-400">Why recommended:</span> {ai.recommendedTextbook.reason}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <a 
                  href={ai.learningPackage.book.url || "https://mitpress.mit.edu"} 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex-1"
                >
                  <button className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white border-none rounded-xl text-sm font-bold cursor-pointer transition-all flex items-center justify-center gap-2">
                    View Specs <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </a>
                <button 
                  onClick={() => toggleTextbook(ai.recommendedTextbook.title)}
                  className={`px-5 py-3 border border-zinc-800 rounded-xl text-sm font-bold text-white hover:bg-white/5 flex-1 transition-all cursor-pointer ${
                    addedTextbooks.includes(ai.recommendedTextbook.title) ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' : ''
                  }`}
                >
                  {addedTextbooks.includes(ai.recommendedTextbook.title) ? 'Added to Library ✓' : 'Add to Library'}
                </button>
              </div>
            </div>
          </div>

          {/* Today's Learning Resources */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Today's Study Package</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { type: "Book", item: ai.learningPackage.book },
                { type: "Documentation", item: ai.learningPackage.documentation },
                { type: "Video Playlist", item: ai.learningPackage.videoPlaylist },
                { type: "Practice Site", item: ai.learningPackage.practiceWebsite },
                { type: "Interactive Quiz", item: ai.learningPackage.quiz },
                { type: "Flashcards", item: ai.learningPackage.flashcards }
              ].map((res, i) => (
                <div key={i} className="flex justify-between items-center bg-zinc-900/40 p-4 rounded-xl border border-white/5 group hover:border-zinc-700 transition-all">
                  <div>
                    <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest block">{res.type}</span>
                    <span className="text-sm font-semibold text-white truncate max-w-[200px] block mt-0.5">{res.item.name}</span>
                  </div>
                  <div className="flex gap-2">
                    <a href={res.item.url} target="_blank" rel="noreferrer">
                      <button className="h-8 w-8 rounded-lg bg-zinc-800 flex items-center justify-center hover:bg-orange-500 hover:text-white transition-all cursor-pointer text-zinc-400">
                        <ExternalLink className="h-4 w-4" />
                      </button>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Sidebar Column */}
        <div className="space-y-8">
          
          {/* Daily Practice Mini Quiz */}
          <div className="glass-card rounded-2xl p-6 relative overflow-hidden border border-white/5">
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest">Daily Knowledge Quiz</span>
              <span className="text-xs text-zinc-400 font-bold bg-zinc-800 px-2.5 py-0.5 rounded-full">Score: {quizScore}/1</span>
            </div>

            <h3 className="font-bold text-white text-base mb-4 leading-snug">
              {ai.quickQuiz.question}
            </h3>

            <div className="space-y-2.5 mb-4">
              {ai.quickQuiz.options.map((opt: string, idx: number) => {
                const isSelected = selectedQuizAnswer === idx;
                const isCorrect = idx === ai.quickQuiz.correctAnswerIndex;
                let btnStyle = 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 text-zinc-300';
                
                if (hasAnsweredQuiz) {
                  if (isCorrect) btnStyle = 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-bold';
                  else if (isSelected) btnStyle = 'bg-rose-500/15 border-rose-500/40 text-rose-300 font-bold';
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleQuizAnswer(idx, ai.quickQuiz.correctAnswerIndex)}
                    disabled={hasAnsweredQuiz}
                    className={`w-full text-left p-3 rounded-xl border text-xs transition-all flex justify-between items-center cursor-pointer ${btnStyle}`}
                  >
                    <span>{opt}</span>
                    {hasAnsweredQuiz && isCorrect && <Check className="h-4 w-4 text-emerald-400" />}
                  </button>
                );
              })}
            </div>

            {showQuizExplanation && (
              <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs text-zinc-300">
                <p className="font-bold text-orange-400 mb-1">Explanation:</p>
                <p>{ai.quickQuiz.explanation}</p>
              </motion.div>
            )}
          </div>

          {/* Weak Topics Focus */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-bold text-white text-base mb-4 flex items-center justify-between">
              <span>Weak Topics Focus</span>
              <Target className="h-4 w-4 text-rose-500" />
            </h3>

            <div className="space-y-4">
              {ai.weakTopics.map((topic: any, idx: number) => (
                <div key={idx} className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-3.5 space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-white">{topic.name}</span>
                    <span className="text-rose-400">{topic.confidence}% Confidence</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="h-full bg-rose-500 rounded-full" style={{ width: `${topic.confidence}%` }} />
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-tight pt-1">
                    Action: {topic.action} ({topic.time})
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Focus Timer Modal */}
      <AnimatePresence>
        {showFocusTimer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-sm w-full relative text-center shadow-2xl"
            >
              <button 
                onClick={() => setShowFocusTimer(false)}
                className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="w-16 h-16 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center mx-auto mb-4 text-orange-400">
                <Clock className="h-8 w-8" />
              </div>

              <h3 className="text-xl font-extrabold text-white mb-1">Pomodoro Focus Timer</h3>
              <p className="text-xs text-zinc-400 mb-6">Stay focused on your active study objective</p>

              <div className="text-5xl font-black text-white font-mono tracking-wider mb-6 bg-zinc-950 py-4 rounded-2xl border border-zinc-800">
                {formatTime(focusTimeLeft)}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setFocusActive(!focusActive)}
                  className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl font-bold text-xs cursor-pointer shadow-lg"
                >
                  {focusActive ? 'Pause Session' : 'Start Session'}
                </button>
                <button
                  onClick={() => setFocusTimeLeft(1500)}
                  className="px-4 py-3 bg-zinc-800 text-zinc-300 rounded-xl font-bold text-xs hover:bg-zinc-700 cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Next Features Roadmap Modal */}
      <AnimatePresence>
        {showNextFeaturesModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-xl w-full relative shadow-2xl space-y-6"
            >
              <button 
                onClick={() => setShowNextFeaturesModal(false)}
                className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400">
                  <Rocket className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-white">Recommended Next Features</h3>
                  <p className="text-xs text-zinc-400">High-impact engineering student tools you can add next</p>
                </div>
              </div>

              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                {[
                  {
                    title: "1. GPA & SGPA Target Calculator",
                    desc: "Calculate semester GPA, subject credit weights, and projected CGPA goals based on completed courses."
                  },
                  {
                    title: "2. AI Exam Preparation & Revision Schedule",
                    desc: "Generates day-by-day revision timetables 2 weeks prior to mid-term and end-term exams."
                  },
                  {
                    title: "3. Spaced Repetition AI Flashcards",
                    desc: "Converts lecture notes & course codes into active recall flashcards with spaced repetition algorithms."
                  },
                  {
                    title: "4. Deadlines & Calendar Sync (Google / iCal)",
                    desc: "Export your timetable classes, lab submissions, and exam dates directly to Google Calendar."
                  },
                  {
                    title: "5. Peer Collaborative Study Groups & Forum",
                    desc: "Join course-specific channels with classmates to share notes, solve past papers, and ask questions."
                  }
                ].map((feat, idx) => (
                  <div key={idx} className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-4 space-y-1">
                    <h4 className="font-bold text-white text-sm text-orange-400">{feat.title}</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">{feat.desc}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setShowNextFeaturesModal(false)}
                className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-xl text-xs cursor-pointer"
              >
                Close Roadmap
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
