'use client';

import { useState } from 'react';
import api from '@/lib/api';
import { Mic, MicOff, Sparkles, Loader2, FileText, CheckCircle, Volume2 } from 'lucide-react';

export default function VoiceNotesPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("In today's algorithms lecture, Professor Joseph explained dynamic programming state transitions for the 0/1 Knapsack problem. The key formula is dp[i][w] = max(dp[i-1][w], val[i-1] + dp[i-1][w-wt[i-1]]). We must remember that space complexity can be optimized from O(N*W) to O(W) using 1D array space.");
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [voiceSummary, setVoiceSummary] = useState<any>({
    title: "CSE2503: 0/1 Knapsack Dynamic Programming Notes",
    keyFormula: "dp[i][w] = max(dp[i-1][w], val[i-1] + dp[i-1][w-wt[i-1]])",
    takeaways: [
      "0/1 Knapsack items cannot be divided; either take the whole item or leave it.",
      "Time complexity is O(N * W) pseudo-polynomial time.",
      "Space complexity can be reduced from 2D matrix O(N * W) to 1D vector O(W)."
    ]
  });

  const handleToggleRecord = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      setTimeout(() => {
        setTranscript("Dictated Lecture Audio: Professor discussed TCP/IP 3-Way Handshake (SYN, SYN-ACK, ACK) and sliding window protocol flow control.");
        setIsRecording(false);
      }, 3000);
    }
  };

  const handleSummarizeVoice = async () => {
    setIsSummarizing(true);
    try {
      const res = await api.post('/chat/session/voice-summary', { transcript }).catch(() => null);
      if (res?.data) {
        setVoiceSummary(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-20">
      
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold text-orange-500 uppercase tracking-widest font-mono">Audio Intelligence Engine</span>
          <span className="text-zinc-600">•</span>
          <span className="text-xs font-semibold text-zinc-400">Groq 70B Voice Summarizer</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">AI Voice Notes &amp; Lecture Dictation</h1>
      </div>

      {/* Voice Recording Control */}
      <div className="glass-card rounded-3xl p-8 border border-zinc-800 bg-zinc-900/50 text-center space-y-6 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={handleToggleRecord}
          className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto transition-all shadow-2xl cursor-pointer transform hover:scale-105 ${
            isRecording 
              ? 'bg-rose-500 text-white animate-pulse ring-8 ring-rose-500/20' 
              : 'bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-orange-500/20'
          }`}
        >
          {isRecording ? <MicOff className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
        </button>

        <div>
          <h3 className="text-xl font-bold text-white mb-1">
            {isRecording ? 'Listening & Transcribing Lecture Audio...' : 'Click Microphone to Dictate Lecture Notes'}
          </h3>
          <p className="text-xs text-zinc-400">Speak your study doubts or lecture summary aloud</p>
        </div>

        {/* Transcript Box */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-left space-y-2">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Live Transcript</span>
          <p className="text-xs text-zinc-300 leading-relaxed font-mono">{transcript}</p>
        </div>

        <button
          onClick={handleSummarizeVoice}
          disabled={isSummarizing || !transcript}
          className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-xl text-xs shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          {isSummarizing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Generate Structured Lecture Notes with Groq 70B
        </button>
      </div>

      {/* Structured Notes Output */}
      {voiceSummary && (
        <div className="glass-card rounded-2xl p-6 border border-zinc-800 bg-zinc-900/40 space-y-4">
          <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest block">AI-Generated Lecture Notes</span>
          <h3 className="text-xl font-bold text-white">{voiceSummary.title}</h3>

          <div className="bg-orange-500/5 border border-orange-500/20 p-3.5 rounded-xl text-xs font-mono text-orange-300">
            Key Formula / Rule: {voiceSummary.keyFormula}
          </div>

          <div className="space-y-2 pt-2">
            {voiceSummary.takeaways?.map((t: string, i: number) => (
              <div key={i} className="flex items-start gap-3 bg-zinc-950 border border-zinc-800 p-3.5 rounded-xl text-xs text-zinc-300">
                <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{t}</span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
