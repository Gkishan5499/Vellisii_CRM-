import React, { useState } from 'react';
import { BookOpen, Layers, Users, Clock, IndianRupee, Calendar, Plus, PlusCircle, ArrowRight, CheckCircle, ChevronDown } from 'lucide-react';
import { Course, Batch } from '../types';
import { motion } from 'motion/react';

interface CoursesViewProps {
  currentView?: string;
  courses: Course[];
  batches: Batch[];
  onAddCourse: (newCourse: Omit<Course, 'id' | 'batchesCount' | 'progress'>) => void;
  onAddBatch: (newBatch: Omit<Batch, 'id'>) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const CoursesView: React.FC<CoursesViewProps> = ({
  currentView,
  courses,
  batches,
  onAddCourse,
  onAddBatch,
  showToast
}) => {
  const getInitialTab = (view?: string): 'courses' | 'batches' | 'exams' => {
    if (view === 'batches') return 'batches';
    if (view === 'exams') return 'exams';
    return 'courses';
  };

  const [activeTab, setActiveTab] = useState<'courses' | 'batches' | 'exams'>(() => getInitialTab(currentView));

  React.useEffect(() => {
    if (currentView) {
      setActiveTab(getInitialTab(currentView));
    }
  }, [currentView]);
  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
  const [isAddBatchOpen, setIsAddBatchOpen] = useState(false);

  // Form states
  const [cName, setCName] = useState('');
  const [cCode, setCCode] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cFees, setCFees] = useState(1500);
  const [cDuration, setCDuration] = useState('6 Months');
  const [cSubjects, setCSubjects] = useState('');

  const [bName, setBName] = useState('');
  const [bCourseId, setBCourseId] = useState(courses[0]?.id || '');
  const [bStrength, setBStrength] = useState(25);
  const [bTiming, setBTiming] = useState('09:00 AM - 12:00 PM (Mon-Wed)');
  const [bTeacher, setBTeacher] = useState('');

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName || !cCode) {
      showToast('Validation Error', 'Course Name and Code are mandatory.', 'error');
      return;
    }
    onAddCourse({
      name: cName,
      code: cCode,
      description: cDesc,
      subjects: cSubjects ? cSubjects.split(',').map((s) => s.trim()) : ['General'],
      teachers: ['Faculty Lead'],
      duration: cDuration,
      fees: Number(cFees),
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400'
    });
    showToast('Course Created', `${cName} program added successfully.`, 'success');
    setCName('');
    setCCode('');
    setCDesc('');
    setCSubjects('');
    setIsAddCourseOpen(false);
  };

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bName || !bTeacher) {
      showToast('Validation Error', 'Batch Name and assigned Teacher are mandatory.', 'error');
      return;
    }
    onAddBatch({
      name: bName,
      courseId: bCourseId,
      strength: Number(bStrength),
      startDate: '2026-07-20',
      endDate: '2027-01-20',
      timing: bTiming,
      teacherName: bTeacher
    });
    showToast('Batch Scheduled', `${bName} successfully created.`, 'success');
    setBName('');
    setBTeacher('');
    setIsAddBatchOpen(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Tab Switcher and Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('courses')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'courses' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Course Programs ({(courses || []).length})
          </button>
          <button
            onClick={() => setActiveTab('batches')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'batches' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Academic Batches ({(batches || []).length})
          </button>
        </div>

        {activeTab === 'courses' ? (
          <button
            onClick={() => setIsAddCourseOpen(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-colors flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" />
            <span>Add Course</span>
          </button>
        ) : (
          <button
            onClick={() => setIsAddBatchOpen(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-colors flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" />
            <span>Add Batch</span>
          </button>
        )}
      </div>

      {activeTab === 'courses' ? (
        /* Course Cards Section */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
          {(courses || []).map((crs) => {
            const courseSubjects = crs.subjects || (crs.modules ? crs.modules.map((m) => m.title || 'Module') : null) || ['General Track', 'Core Curriculum'];
            return (
              <div key={crs.id} className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <img
                    src={crs.image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400'}
                    alt={crs.name}
                    referrerPolicy="no-referrer"
                    className="h-40 w-full object-cover border-b border-slate-100"
                  />
                  <div className="p-5 space-y-3.5">
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{crs.code}</span>
                      <span className="text-slate-400 font-medium flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {crs.duration || '6 Months'}</span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-800 leading-tight">{crs.name}</h3>
                    <p className="text-slate-500 leading-relaxed line-clamp-2">{crs.description}</p>

                    <div className="border-t border-slate-100 pt-3.5">
                      <h5 className="font-bold text-slate-400 uppercase tracking-wider text-[9px] mb-2">Subjects included</h5>
                      <div className="flex flex-wrap gap-1.5">
                        {courseSubjects.map((sub, idx) => (
                          <span key={idx} className="bg-slate-50 text-slate-600 border border-slate-100 px-2 py-0.5 rounded font-medium">
                            {sub}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Course Footer metrics */}
                <div className="bg-slate-50 px-5 py-3.5 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400">Tuition Fees</span>
                    <p className="font-bold text-slate-800 text-sm">₹{(crs.fees || 0).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400">Syllabus Progress</span>
                    <div className="flex items-center gap-1.5 mt-0.5 justify-end">
                      <div className="w-12 bg-slate-200 h-1 rounded-full overflow-hidden">
                        <div className="bg-blue-600 h-full rounded-full" style={{ width: `${crs.progress || 0}%` }} />
                      </div>
                      <span className="font-bold text-slate-700">{crs.progress || 0}%</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Batches Table Section */
        <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm text-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="p-4">Batch Name</th>
                  <th className="p-4">Program Course</th>
                  <th className="p-4">Faculty Advisor</th>
                  <th className="p-4">Timing Specs</th>
                  <th className="p-4">Assigned Strength</th>
                  <th className="p-4">Duration Range</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(batches || []).map((bat) => {
                  const course = (courses || []).find((c) => c.id === bat.courseId);
                  return (
                    <tr key={bat.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 font-bold text-slate-800">{bat.name}</td>
                      <td className="p-4 text-slate-600">{course ? course.name : 'N/A'}</td>
                      <td className="p-4 font-medium text-slate-700">{bat.teacherName}</td>
                      <td className="p-4 font-mono text-[11px] text-slate-500">{bat.timing}</td>
                      <td className="p-4 font-bold text-slate-800">{bat.strength} students</td>
                      <td className="p-4 text-slate-400 font-mono text-[10px]">
                        {bat.startDate} to {bat.endDate}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Course Modal */}
      {isAddCourseOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsAddCourseOpen(false)} />
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 relative z-10 space-y-4 text-xs">
            <h3 className="font-bold text-sm text-slate-800">Create Course Curriculum</h3>
            <form onSubmit={handleCreateCourse} className="space-y-3.5">
              <div>
                <label className="block font-bold text-slate-500 mb-1">Course Title</label>
                <input
                  type="text"
                  required
                  placeholder="Advanced Deep Learning"
                  value={cName}
                  onChange={(e) => setCName(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Course Code</label>
                <input
                  type="text"
                  required
                  placeholder="AI-401"
                  value={cCode}
                  onChange={(e) => setCCode(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Tuition Fees (₹)</label>
                <input
                  type="number"
                  placeholder="3200"
                  value={cFees}
                  onChange={(e) => setCFees(Number(e.target.value))}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Subjects (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="Linear Algebra, Transformers, RLHF"
                  value={cSubjects}
                  onChange={(e) => setCSubjects(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Description Brief</label>
                <textarea
                  placeholder="Master advanced architectures and LLM aligning pipelines."
                  value={cDesc}
                  onChange={(e) => setCDesc(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 h-16 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddCourseOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl">
                  Create Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Batch Modal */}
      {isAddBatchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsAddBatchOpen(false)} />
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 relative z-10 space-y-4 text-xs">
            <h3 className="font-bold text-sm text-slate-800">Launch New Student Batch</h3>
            <form onSubmit={handleCreateBatch} className="space-y-3.5">
              <div>
                <label className="block font-bold text-slate-500 mb-1">Batch Name</label>
                <input
                  type="text"
                  required
                  placeholder="Batch D Delta"
                  value={bName}
                  onChange={(e) => setBName(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Target Course Program</label>
                <select
                  value={bCourseId}
                  onChange={(e) => setBCourseId(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 outline-none"
                >
                  {(courses || []).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Faculty Advisor Name</label>
                <input
                  type="text"
                  required
                  placeholder="Dr. Andrew Ng"
                  value={bTeacher}
                  onChange={(e) => setBTeacher(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Schedule Timing Specs</label>
                <input
                  type="text"
                  placeholder="10:00 AM - 01:00 PM (Sat-Sun)"
                  value={bTiming}
                  onChange={(e) => setBTiming(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddBatchOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl">
                  Schedule Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
