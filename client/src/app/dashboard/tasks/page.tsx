'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Plus, Trash2, Calendar, CheckSquare, Clock } from 'lucide-react';

export default function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('Assignment');
  const [priority, setPriority] = useState('Medium');
  const [deadline, setDeadline] = useState('');

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    try {
      const response = await api.post('/tasks', {
        title,
        description,
        type,
        priority,
        deadline: deadline || null
      });
      setTasks([response.data, ...tasks]);
      setTitle('');
      setDescription('');
      setDeadline('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Pending' ? 'Completed' : 'Pending';
    try {
      const response = await api.patch(`/tasks/${id}`, { status: nextStatus });
      setTasks(tasks.map((t) => (t.id === id ? response.data : t)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter((t) => t.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Task Management</h1>
        <p className="text-zinc-400">Keep track of your academic deadlines, homework, and exams. Your AI tutor uses this to plan sessions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Creation Form */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 h-fit space-y-6">
          <h2 className="text-xl font-semibold text-white">Create New Task</h2>
          <form onSubmit={handleCreateTask} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Task Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
                placeholder="e.g. Solve Math HW sheet 3"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-white text-sm focus:outline-none focus:border-indigo-500 min-h-[80px]"
                placeholder="Details about submission or topics..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
                >
                  <option>Assignment</option>
                  <option>Project</option>
                  <option>Revision</option>
                  <option>Lab Work</option>
                  <option>Exam Prep</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
                >
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Deadline</label>
              <input
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="h-4 w-4" /> Add Task
            </button>
          </form>
        </div>

        {/* Task List */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold text-white">Active Tasks</h2>
          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`bg-zinc-900 border ${task.status === 'Completed' ? 'border-zinc-850 opacity-60' : 'border-zinc-800'} rounded-xl p-4 flex justify-between items-center`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleUpdateStatus(task.id, task.status)}
                    className={`mt-1 h-5 w-5 rounded border ${task.status === 'Completed' ? 'bg-indigo-600 border-indigo-600' : 'border-zinc-700'} flex items-center justify-center`}
                  >
                    {task.status === 'Completed' && <CheckSquare className="h-4 w-4 text-white" />}
                  </button>
                  <div>
                    <h3 className={`font-medium ${task.status === 'Completed' ? 'line-through text-zinc-500' : 'text-white'}`}>{task.title}</h3>
                    {task.description && <p className="text-sm text-zinc-500 mt-1">{task.description}</p>}
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="bg-zinc-800 text-zinc-400 text-xs px-2.5 py-0.5 rounded-full font-medium">{task.type}</span>
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${task.priority === 'High' ? 'bg-red-500/10 text-red-400' : task.priority === 'Medium' ? 'bg-amber-500/10 text-amber-400' : 'bg-green-500/10 text-green-400'}`}>
                        {task.priority} Priority
                      </span>
                      {task.deadline && (
                        <span className="flex items-center gap-1 text-zinc-500 text-xs">
                          <Clock className="h-3 w-3" /> {new Date(task.deadline).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteTask(task.id)}
                  className="text-zinc-500 hover:text-red-400 p-2 hover:bg-zinc-800 rounded-lg transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}

            {tasks.length === 0 && (
              <div className="text-center py-12 border border-zinc-800 rounded-xl bg-zinc-900/30">
                <p className="text-zinc-500">No tasks created yet. Use the sidebar form to add your first deadline.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
