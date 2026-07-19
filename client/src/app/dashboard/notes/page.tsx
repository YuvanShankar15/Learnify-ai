'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Plus, Pin, FileText, Trash2 } from 'lucide-react';

export default function NotesPage() {
  const [notes, setNotes] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');

  const fetchNotes = async () => {
    try {
      const response = await api.get('/notes');
      setNotes(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    try {
      const response = await api.post('/notes', {
        title,
        content,
        tags: tags ? tags.split(',').map((t) => t.trim()) : []
      });
      setNotes([response.data, ...notes]);
      setTitle('');
      setContent('');
      setTags('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      await api.delete(`/notes/${id}`);
      setNotes(notes.filter((n) => n.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePin = async (note: any) => {
    try {
      const response = await api.put(`/notes/${note.id}`, {
        ...note,
        isPinned: !note.isPinned
      });
      setNotes(notes.map((n) => (n.id === note.id ? response.data : n)).sort((a, b) => Number(b.isPinned) - Number(a.isPinned)));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Smart Notes</h1>
        <p className="text-zinc-400">Save notes, chapter summaries, and doubts. AI helper can help translate, simplify, or generate mindmaps from them.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Creation Form */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 h-fit space-y-6">
          <h2 className="text-xl font-semibold text-white">New Note</h2>
          <form onSubmit={handleCreateNote} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
                placeholder="e.g. Database Indexing basics"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Content</label>
              <textarea
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-white text-sm focus:outline-none focus:border-indigo-500 min-h-[150px]"
                placeholder="Write your notes here..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Tags (comma separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
                placeholder="e.g. computer science, db"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="h-4 w-4" /> Save Note
            </button>
          </form>
        </div>

        {/* Notes Grid */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold text-white">Your Saved Notes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {notes.map((note) => (
              <div
                key={note.id}
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between hover:border-zinc-700 transition-all relative group"
              >
                <div>
                  <div className="flex justify-between items-start gap-4 mb-2">
                    <h3 className="font-semibold text-white group-hover:text-indigo-400 transition-colors flex items-center gap-2">
                      <FileText className="h-4 w-4 text-indigo-400" />
                      {note.title}
                    </h3>
                    <button
                      onClick={() => handleTogglePin(note)}
                      className={`text-zinc-500 hover:text-indigo-400 transition-colors ${note.isPinned ? 'text-indigo-400' : ''}`}
                    >
                      <Pin className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-zinc-400 text-sm line-clamp-4 whitespace-pre-wrap">{note.content}</p>
                </div>

                <div className="mt-6 flex justify-between items-center">
                  <div className="flex flex-wrap gap-1">
                    {note.tags.map((tag: string) => (
                      <span key={tag} className="bg-zinc-800 text-zinc-500 text-[10px] px-2 py-0.5 rounded-md">
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => handleDeleteNote(note.id)}
                    className="text-zinc-600 hover:text-red-400 p-1 rounded-lg transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}

            {notes.length === 0 && (
              <div className="col-span-2 text-center py-16 border border-zinc-800 rounded-xl bg-zinc-900/30">
                <p className="text-zinc-500">No notes found. Create your first note above!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
