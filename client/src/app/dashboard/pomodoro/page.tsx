'use client';

import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Coffee, Zap, Volume2, VolumeX, CheckCircle, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PomodoroPage() {
  const [mode, setMode] = useState<'work' | 'shortBreak' | 'longBreak'>('work');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(3);
  const [totalFocusMinutes, setTotalFocusMinutes] = useState(75);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [ambientSound, setAmbientSound] = useState<'none' | 'rain' | 'lofi' | 'noise'>('none');

  const modeTimes = {
    work: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60
  };

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((t) => t - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      if (mode === 'work') {
        setCompletedSessions((s) => s + 1);
        setTotalFocusMinutes((m) => m + 25);
        alert('🎉 Focus block completed! Time for a well-deserved break.');
        setMode('shortBreak');
        setTimeLeft(modeTimes.shortBreak);
      } else {
        alert('Break over! Ready to jump back into deep work?');
        setMode('work');
        setTimeLeft(modeTimes.work);
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode]);

  const switchMode = (newMode: 'work' | 'shortBreak' | 'longBreak') => {
    setMode(newMode);
    setIsActive(false);
    setTimeLeft(modeTimes[newMode]);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercentage = ((modeTimes[mode] - timeLeft) / modeTimes[mode]) * 100;

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-20">
      
      {/* Header */}
      <div className="flex justify-between items-start md:items-center">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-orange-500 uppercase tracking-widest">Focus Productivity Engine</span>
            <span className="text-zinc-600">•</span>
            <span className="text-xs font-semibold text-zinc-400">Pomodoro Technique</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Pomodoro Focus Timer</h1>
        </div>

        <div className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-2xl">
          <Zap className="h-5 w-5 text-orange-400" />
          <div>
            <span className="text-xs text-zinc-400 block font-semibold">Today's Focus</span>
            <span className="text-sm font-extrabold text-white">{totalFocusMinutes} mins ({completedSessions} blocks)</span>
          </div>
        </div>
      </div>

      {/* Main Timer Container */}
      <div className="glass-card rounded-3xl p-8 border border-zinc-800 bg-zinc-900/50 text-center relative overflow-hidden space-y-8 shadow-2xl">
        
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Mode Switcher */}
        <div className="inline-flex p-1.5 bg-zinc-950 rounded-2xl border border-zinc-800 gap-2">
          <button
            onClick={() => switchMode('work')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              mode === 'work' ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg' : 'text-zinc-400 hover:text-white'
            }`}
          >
            🔥 25m Focus Work
          </button>
          <button
            onClick={() => switchMode('shortBreak')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              mode === 'shortBreak' ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg' : 'text-zinc-400 hover:text-white'
            }`}
          >
            ☕ 5m Short Break
          </button>
          <button
            onClick={() => switchMode('longBreak')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              mode === 'longBreak' ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg' : 'text-zinc-400 hover:text-white'
            }`}
          >
            🌴 15m Long Break
          </button>
        </div>

        {/* Timer Display */}
        <div className="relative max-w-sm mx-auto my-6">
          <div className="text-7xl md:text-8xl font-black text-white font-mono tracking-wider bg-zinc-950 py-8 px-6 rounded-3xl border border-zinc-800 shadow-2xl">
            {formatTime(timeLeft)}
          </div>
          
          <div className="w-full h-2 bg-zinc-800 rounded-full mt-6 overflow-hidden">
            <motion.div 
              animate={{ width: `${progressPercentage}%` }}
              className={`h-full rounded-full ${
                mode === 'work' ? 'bg-orange-500' : mode === 'shortBreak' ? 'bg-emerald-500' : 'bg-blue-500'
              }`}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center items-center gap-4 pt-2">
          <button
            onClick={() => setIsActive(!isActive)}
            className={`px-8 py-4 rounded-2xl text-sm font-extrabold shadow-xl flex items-center gap-3 transition-all transform hover:scale-105 cursor-pointer ${
              isActive 
                ? 'bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700' 
                : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white'
            }`}
          >
            {isActive ? <Pause className="h-5 w-5 fill-white" /> : <Play className="h-5 w-5 fill-white" />}
            <span>{isActive ? 'Pause Session' : 'Start Focus Session'}</span>
          </button>

          <button
            onClick={() => {
              setIsActive(false);
              setTimeLeft(modeTimes[mode]);
            }}
            className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
            title="Reset Timer"
          >
            <RotateCcw className="h-5 w-5" />
          </button>
        </div>

        {/* Ambient Sounds bar */}
        <div className="pt-6 border-t border-zinc-800/80 flex flex-wrap justify-center items-center gap-4 text-xs font-semibold">
          <span className="text-zinc-500">Ambient Background Audio:</span>
          {[
            { id: 'none', label: '🔇 Silent' },
            { id: 'rain', label: '🌧️ Lofi Rain' },
            { id: 'lofi', label: '🎧 Deep Focus Beats' },
            { id: 'noise', label: '🌊 White Noise' }
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => setAmbientSound(s.id as any)}
              className={`px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                ambientSound === s.id 
                  ? 'bg-orange-500/10 border-orange-500/30 text-orange-400 font-bold' 
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

      </div>

    </div>
  );
}
