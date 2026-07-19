'use client';

import { useState } from 'react';
import { Layers, RotateCw, CheckCircle, Brain, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FlashcardsPage() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);

  const flashcards = [
    {
      subject: "CSE2503: Algorithms",
      question: "What is the worst-case time complexity of QuickSort and how can it be avoided?",
      answer: "Worst-case time complexity is O(n²), occurring when the array is already sorted and the extreme element is picked as pivot. It can be avoided by selecting a Randomized Pivot or Median-of-Three pivot."
    },
    {
      subject: "CSE2264: Computer Networks",
      question: "What are the four necessary conditions for a Deadlock in an Operating System?",
      answer: "1. Mutual Exclusion\n2. Hold and Wait\n3. No Preemption\n4. Circular Wait (Coffman Conditions)."
    },
    {
      subject: "MAT2605: Discrete Math",
      question: "State Euler's Formula for connected planar graphs.",
      answer: "V - E + F = 2, where V is the number of vertices, E is the number of edges, and F is the number of faces."
    },
    {
      subject: "CSE2269: Web Technologies",
      question: "What is the difference between SQL JOIN types (INNER vs LEFT JOIN)?",
      answer: "INNER JOIN returns only matching rows from both tables. LEFT JOIN returns all rows from the left table and matched rows from the right table (filling NULLs for un-matched)."
    }
  ];

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIdx((prev) => (prev + 1) % flashcards.length);
    setReviewedCount((c) => c + 1);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIdx((prev) => (prev - 1 + flashcards.length) % flashcards.length);
  };

  const currentCard = flashcards[currentIdx];

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-20">
      
      {/* Header */}
      <div className="flex justify-between items-start md:items-center">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-orange-500 uppercase tracking-widest">Active Recall Learning</span>
            <span className="text-zinc-600">•</span>
            <span className="text-xs font-semibold text-zinc-400">Spaced Repetition System</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">AI Spaced Repetition Flashcards</h1>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-2xl text-xs font-bold text-zinc-300">
          Reviewed Today: <span className="text-orange-400 font-extrabold text-sm">{reviewedCount}</span> cards
        </div>
      </div>

      {/* Interactive Flip Flashcard */}
      <div className="space-y-6">
        
        <div className="flex justify-between items-center text-xs font-bold text-zinc-400 px-2">
          <span>Card {currentIdx + 1} of {flashcards.length}</span>
          <span className="text-orange-400 bg-orange-500/10 px-3 py-1 rounded-full border border-orange-500/20">{currentCard.subject}</span>
        </div>

        {/* 3D Flip Card */}
        <div 
          onClick={() => setIsFlipped(!isFlipped)}
          className="glass-card rounded-3xl p-10 min-h-[320px] border border-zinc-800 bg-zinc-900/60 flex flex-col justify-between items-center text-center cursor-pointer shadow-2xl relative overflow-hidden transition-all hover:border-orange-500/40"
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="w-full flex justify-between items-center text-xs font-bold text-zinc-500">
            <span>{isFlipped ? '💡 ANSWER' : '❓ QUESTION (Click card to flip)'}</span>
            <RotateCw className="h-4 w-4 text-orange-400" />
          </div>

          <div className="my-auto max-w-xl">
            <h3 className="text-xl md:text-2xl font-bold text-white leading-relaxed">
              {isFlipped ? currentCard.answer : currentCard.question}
            </h3>
          </div>

          <div className="text-xs font-semibold text-zinc-500">
            {isFlipped ? 'Click to view question' : 'Click anywhere on card to reveal answer'}
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center pt-2">
          <button
            onClick={handlePrev}
            className="px-5 py-2.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" /> Previous Card
          </button>

          <div className="flex items-center gap-2">
            {['Easy', 'Medium', 'Hard'].map((diff) => (
              <button
                key={diff}
                onClick={handleNext}
                className="px-4 py-2.5 bg-zinc-950 border border-zinc-800 hover:border-orange-500/30 text-xs font-bold text-white rounded-xl transition-all cursor-pointer"
              >
                {diff}
              </button>
            ))}
          </div>

          <button
            onClick={handleNext}
            className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-lg"
          >
            Next Card <ChevronRight className="h-4 w-4" />
          </button>
        </div>

      </div>

    </div>
  );
}
