'use client';

import { useState } from 'react';
import { Calendar as CalendarIcon, Download, Plus, Clock, BookOpen, CheckCircle } from 'lucide-react';

export default function CalendarPage() {
  const [events, setEvents] = useState([
    { title: 'CSE2503: Algorithms Lab Submission', date: '2026-07-22', time: '11:00 AM', type: 'Lab', room: 'DSL02' },
    { title: 'MAT2605: Discrete Math Quiz 2', date: '2026-07-24', time: '02:35 PM', type: 'Quiz', room: 'N502' },
    { title: 'CSE2264: Computer Networks Assignment Due', date: '2026-07-27', time: '11:59 PM', type: 'Assignment', room: 'Online' },
    { title: 'Semester 4 Mid-Term Examinations Begin', date: '2026-08-05', time: '09:15 AM', type: 'Exam', room: 'Main Examination Hall' }
  ]);

  const exportToICS = () => {
    let icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Learnify AI Engineering Portal//EN\n`;
    
    events.forEach(ev => {
      icsContent += `BEGIN:VEVENT\nSUMMARY:${ev.title}\nDESCRIPTION:${ev.type} at ${ev.room}\nLOCATION:${ev.room}\nEND:VEVENT\n`;
    });
    
    icsContent += `END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Learnify_Academic_Schedule.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-orange-500 uppercase tracking-widest font-mono">Academic Schedule Hub</span>
            <span className="text-zinc-600">•</span>
            <span className="text-xs font-semibold text-zinc-400">Calendar &amp; iCal Export</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Academic Calendar &amp; Deadlines</h1>
        </div>

        <button
          onClick={exportToICS}
          className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-xl text-xs shadow-lg flex items-center gap-2 transition-all cursor-pointer"
        >
          <Download className="h-4 w-4" /> Export Schedule to Google Calendar (.ics)
        </button>
      </div>

      {/* Events List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {events.map((ev, i) => (
          <div key={i} className="glass-card rounded-2xl p-6 border border-zinc-800 bg-zinc-900/40 space-y-3 hover:border-orange-500/30 transition-all">
            <div className="flex justify-between items-center">
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                ev.type === 'Exam' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                ev.type === 'Lab' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                'bg-blue-500/10 text-blue-400 border-blue-500/20'
              }`}>
                {ev.type}
              </span>
              <span className="text-xs font-bold text-zinc-400 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-orange-400" /> {ev.time}
              </span>
            </div>

            <h3 className="font-bold text-white text-lg">{ev.title}</h3>
            
            <div className="flex justify-between items-center text-xs text-zinc-400 pt-2 border-t border-zinc-800/80 font-medium">
              <span>Date: <strong className="text-white">{ev.date}</strong></span>
              <span>Room: <strong className="text-zinc-300">{ev.room}</strong></span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
