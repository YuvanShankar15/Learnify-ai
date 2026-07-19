'use client';

import { useAuthStore } from '@/store/authStore';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LayoutDashboard, Calendar, FileText, Brain, LogOut, Settings, ListTodo, Sparkles, Timer, Layers, Target, GraduationCap, Code, Mic, Trophy, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Timetable', href: '/dashboard/timetable', icon: Calendar },
  { name: 'Tasks', href: '/dashboard/tasks', icon: ListTodo },
  { name: 'Smart Notes', href: '/dashboard/notes', icon: FileText },
  { name: 'AI Tutor', href: '/dashboard/chat', icon: Brain },
  { name: 'Pomodoro Timer', href: '/dashboard/pomodoro', icon: Timer },
  { name: 'AI Flashcards', href: '/dashboard/flashcards', icon: Layers },
  { name: 'Exam Prep Plan', href: '/dashboard/exam-prep', icon: Target },
  { name: 'GPA Calculator', href: '/dashboard/gpa', icon: GraduationCap },
  { name: 'PDF Analyzer', href: '/dashboard/pdf-analyzer', icon: BookOpen },
  { name: 'Code Workbench', href: '/dashboard/code-workbench', icon: Code },
  { name: 'Academic Calendar', href: '/dashboard/calendar', icon: Calendar },
  { name: 'Voice Notes', href: '/dashboard/voice-notes', icon: Mic },
  { name: 'Achievements', href: '/dashboard/achievements', icon: Trophy }
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !isAuthenticated) {
      router.push('/login');
    }
  }, [mounted, isAuthenticated, router]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-orange-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">Loading Learnify AI...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-zinc-950 flex text-white font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-zinc-900/80 border-r border-zinc-800 flex flex-col p-4 fixed h-full z-10 backdrop-blur-xl">
        <div className="flex items-center gap-3 px-2 mb-10 mt-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-500/20">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-extrabold tracking-tight text-white">
              Learnify<span className="text-orange-500">.ai</span>
            </span>
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Engineering Portal</span>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <div className={`relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all font-semibold text-sm ${
                  isActive 
                    ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20 shadow-md' 
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
                }`}>
                  <item.icon className={`h-4 w-4 ${isActive ? 'text-orange-400' : 'text-zinc-500'}`} />
                  <span>{item.name}</span>
                  {isActive && (
                    <motion.div 
                      layoutId="activeNav" 
                      className="absolute left-0 w-1 h-5 bg-orange-500 rounded-r-full" 
                    />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        <button 
          onClick={() => {
            logout();
            router.push('/login');
          }}
          className="flex items-center gap-3 px-3.5 py-2.5 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all font-semibold text-sm cursor-pointer mt-auto"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-64 p-8 relative overflow-y-auto">
        <div className="absolute top-0 right-0 w-full h-96 bg-gradient-to-b from-orange-500/5 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          {children}
        </div>
      </main>
    </div>
  );
}
