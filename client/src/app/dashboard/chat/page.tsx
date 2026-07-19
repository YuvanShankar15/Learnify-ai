'use client';

import { useState, useEffect, useRef } from 'react';
import api from '@/lib/api';
import { Send, Sparkles, Brain, Loader2 } from 'lucide-react';

export default function ChatPage() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeSession, setActiveSession] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchConversations = async () => {
    try {
      const response = await api.get('/chat');
      setConversations(response.data);
      if (response.data.length > 0) {
        handleSelectSession(response.data[0]);
      } else {
        // Create initial session if none exist
        const initResp = await api.post('/chat', { title: 'First Session' });
        setConversations([initResp.data]);
        handleSelectSession(initResp.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSelectSession = async (session: any) => {
    setActiveSession(session);
    try {
      const response = await api.get(`/chat/${session.id}/messages`);
      setMessages(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleNewSession = async () => {
    try {
      const response = await api.post('/chat', { title: `Session ${conversations.length + 1}` });
      setConversations([response.data, ...conversations]);
      handleSelectSession(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeSession) return;

    const userMsg = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    try {
      const response = await api.post(`/chat/${activeSession.id}/messages`, { content: userMsg.content });
      setMessages((prev) => [...prev, response.data.aiMessage]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6">
      {/* Session Sidebar */}
      <div className="w-64 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between">
        <div className="space-y-4 flex-1 overflow-y-auto">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-white">Study Sessions</h2>
            <button
              onClick={handleNewSession}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
            >
              + New Session
            </button>
          </div>

          <div className="space-y-1">
            {conversations.map((session) => (
              <button
                key={session.id}
                onClick={() => handleSelectSession(session)}
                className={`w-full text-left px-3 py-2 rounded-xl transition-all text-sm truncate ${activeSession?.id === session.id ? 'bg-zinc-800 text-white font-medium border border-zinc-700' : 'text-zinc-400 hover:text-white hover:bg-zinc-800/30'}`}
              >
                {session.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 flex items-center justify-center">
              <Brain className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="font-semibold text-white">AI Mentor</h3>
              <p className="text-xs text-zinc-400">Connected & Personalizing explanations</p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role !== 'user' && (
                <div className="h-8 w-8 rounded-full bg-indigo-600/10 flex items-center justify-center shrink-0 border border-indigo-500/10">
                  <Sparkles className="h-4 w-4 text-indigo-400" />
                </div>
              )}

              <div
                className={`max-w-xl rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-zinc-800/50 text-zinc-350 border border-zinc-800'}`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {isSending && (
            <div className="flex gap-4 justify-start">
              <div className="h-8 w-8 rounded-full bg-indigo-600/10 flex items-center justify-center shrink-0 animate-pulse">
                <Sparkles className="h-4 w-4 text-indigo-400" />
              </div>
              <div className="bg-zinc-800/30 border border-zinc-800 rounded-2xl px-4 py-3 text-sm flex items-center gap-2 text-zinc-500">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
                AI is thinking...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-zinc-800 flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me a question or ask me to explain a concept..."
            className="flex-1 bg-zinc-950 border border-zinc-850 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-xl transition-colors disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
