import React, { useState } from 'react';
import { Tv, Clock, User, BookOpen, ExternalLink, Download, Plus, X, Calendar } from 'lucide-react';
import { Lecture } from '../types';
import { motion } from 'motion/react';

interface LecturesViewProps {
  lectures: Lecture[];
  onAddLecture: (newLec: Omit<Lecture, 'id'>) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const LecturesView: React.FC<LecturesViewProps> = ({
  lectures,
  onAddLecture,
  showToast
}) => {
  const [selectedDayFilter, setSelectedDayFilter] = useState<string>('Monday');
  const [isAddLectureOpen, setIsAddLectureOpen] = useState(false);

  // Form states
  const [lecTitle, setLecTitle] = useState('');
  const [lecSubject, setLecSubject] = useState('');
  const [lecTeacher, setLecTeacher] = useState('');
  const [lecTime, setLecTime] = useState('09:00 AM - 10:30 AM');
  const [lecDay, setLecDay] = useState('Monday');
  const [lecClassroom, setLecClassroom] = useState('Hall A (Ground Floor)');
  const [lecLink, setLecLink] = useState('https://zoom.us/j/1234567890');
  const [lecMaterials, setLecMaterials] = useState('');

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  const filteredLectures = lectures.filter((l) => l.day === selectedDayFilter);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lecTitle || !lecTeacher || !lecSubject) {
      showToast('Validation Error', 'Please complete the lecture title, teacher and subject details.', 'error');
      return;
    }
    onAddLecture({
      title: lecTitle,
      subject: lecSubject,
      teacherName: lecTeacher,
      time: lecTime,
      day: lecDay,
      classroom: lecClassroom,
      meetingLink: lecLink,
      materials: lecMaterials ? lecMaterials.split(',').map((m) => m.trim()) : ['lecture_outline.pdf']
    });
    showToast('Lecture Scheduled', `Successfully scheduled lecture: ${lecTitle}.`, 'success');
    
    // Reset Form
    setLecTitle('');
    setLecTeacher('');
    setLecSubject('');
    setLecMaterials('');
    setIsAddLectureOpen(false);
  };

  return (
    <div className="space-y-6 text-xs">
      
      {/* Title & Filter bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Academic Lecture Schedule</h2>
          <p className="text-xs text-slate-400 mt-1">Check daily rosters, access virtual classrooms, and distribute study content.</p>
        </div>

        <button
          onClick={() => setIsAddLectureOpen(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-colors flex items-center gap-1.5"
        >
          <Plus className="h-4 w-4" />
          <span>Schedule Lecture</span>
        </button>
      </div>

      {/* Days of Week Tab Buttons */}
      <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl w-full max-w-xl">
        {daysOfWeek.map((day) => (
          <button
            key={day}
            onClick={() => setSelectedDayFilter(day)}
            className={`flex-1 min-w-[80px] py-2 text-center rounded-lg font-bold transition-all cursor-pointer ${
              selectedDayFilter === day ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Lectures Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredLectures.length === 0 ? (
          <div className="md:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-400">
            No active lectures scheduled for {selectedDayFilter}.
          </div>
        ) : (
          filteredLectures.map((lec) => (
            <div key={lec.id} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4 hover:shadow-md transition-all">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                    <Clock className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 text-xs">{lec.time}</span>
                    <p className="text-[10px] text-slate-400 mt-0.5">{lec.classroom}</p>
                  </div>
                </div>
                <span className="text-[10px] text-slate-500 font-mono bg-slate-100 px-2.5 py-0.5 rounded-full">
                  ID: {lec.id}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-sm text-slate-800 leading-tight">{lec.title}</h3>
                <div className="flex items-center gap-4 mt-3 text-slate-500">
                  <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5 text-slate-400" />{lec.subject}</span>
                  <span className="flex items-center gap-1"><User className="h-3.5 w-3.5 text-slate-400" />{lec.teacherName}</span>
                </div>
              </div>

              {/* Study Materials Distributed */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <h5 className="font-bold text-[9px] text-slate-400 uppercase tracking-wider mb-2">Classroom Materials</h5>
                <div className="space-y-1.5">
                  {lec.materials.map((mat, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-white border border-slate-100 px-2.5 py-1.5 rounded-lg text-[11px]">
                      <span className="font-medium text-slate-600 truncate max-w-[200px]">{mat}</span>
                      <button
                        onClick={() => showToast('Download Started', `Downloading files: ${mat}`, 'info')}
                        className="text-slate-400 hover:text-blue-600 transition-colors cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Attendance & Class Actions */}
              <div className="flex gap-3 pt-1">
                <a
                  href={lec.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => showToast('Virtual Classroom Connect', `Redirecting securely to ${lec.meetingLink}`, 'info')}
                  className="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/15"
                >
                  <Tv className="h-3.5 w-3.5" />
                  <span>Launch Zoom Session</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Lecture Modal Dialog */}
      {isAddLectureOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsAddLectureOpen(false)} />
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 relative z-10 space-y-4">
            <h3 className="font-bold text-sm text-slate-800">Schedule Lecture Slot</h3>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block font-bold text-slate-500 mb-1">Lecture Topic / Title</label>
                <input
                  type="text"
                  required
                  placeholder="Attention Networks mechanics"
                  value={lecTitle}
                  onChange={(e) => setLecTitle(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Academic Subject</label>
                  <input
                    type="text"
                    required
                    placeholder="Deep Learning"
                    value={lecSubject}
                    onChange={(e) => setLecSubject(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Faculty Teacher Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Prof. Helen Clark"
                    value={lecTeacher}
                    onChange={(e) => setLecTeacher(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Roster Day</label>
                  <select
                    value={lecDay}
                    onChange={(e) => setLecDay(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 outline-none"
                  >
                    {daysOfWeek.map((day) => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Timing Slots</label>
                  <input
                    type="text"
                    value={lecTime}
                    onChange={(e) => setLecTime(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Classroom Location / Hall</label>
                <input
                  type="text"
                  value={lecClassroom}
                  onChange={(e) => setLecClassroom(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Classroom Material Downloads (Comma separated)</label>
                <input
                  type="text"
                  placeholder="attention_paper.pdf, alignment_guide.zip"
                  value={lecMaterials}
                  onChange={(e) => setLecMaterials(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddLectureOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl">
                  Schedule Lecture
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
