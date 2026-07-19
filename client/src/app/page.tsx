'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Brain, Sparkles, Target, ArrowRight, Shield } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col relative overflow-hidden text-white font-sans">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="max-w-6xl mx-auto w-full px-6 py-6 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Brain className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
            Mentor.ai
          </span>
        </div>
        <div className="flex gap-4">
          <Link href="/login" className="px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white transition-colors">
            Log In
          </Link>
          <Link href="/register" className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-lg shadow-indigo-900/20">
            Sign Up
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 relative z-10 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full text-xs text-indigo-400">
            <Sparkles className="h-3 w-3" /> Introducing Custom RAG Memory
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-none bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-400">
            Your Personal AI <br className="hidden md:block"/> Academic Companion.
          </h1>

          <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            A secure workspace with a dedicated AI mentor that understands your syllabus, timetable, strengths, and weaknesses to guide your path.
          </p>

          <div className="flex justify-center gap-4 pt-4">
            <Link href="/register" className="group bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2 shadow-lg shadow-indigo-900/20">
              Start Studying Free
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </motion.div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 w-full">
          {[
            { title: 'Personalized Plans', desc: 'Schedules and revisions adapted continuously to your assignments and results.', icon: Target },
            { title: 'Chat & RAG Learning', desc: 'Upload documents or lecture notes and clarify doubts instantly with contextual answers.', icon: Brain },
            { title: 'Private & Secure', desc: 'Your private learning space. No cross-user access, completely isolated data.', icon: Shield },
          ].map((feature, idx) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 * idx }}
              className="bg-zinc-900/50 border border-zinc-900 rounded-2xl p-6 text-left"
            >
              <div className="h-10 h-10 w-10 rounded-xl bg-indigo-600/10 flex items-center justify-center mb-4">
                <feature.icon className="h-5 w-5 text-indigo-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
