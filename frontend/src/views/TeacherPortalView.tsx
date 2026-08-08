import React, { useState } from 'react';
import {
  GraduationCap, BookOpen, Calendar, Clock, MessageSquare,
  Bell, User, CheckCircle, XCircle, Send, Users, BarChart2,
  ClipboardList, Video, FileText, AlertCircle, Layers,
  PlusCircle, TrendingUp, Award, Loader2, RefreshCw,
  ChevronRight, Star, Mic, Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  useTeacherProfile,
  useTeacherStudents,
  useTeacherLectures,
  useTeacherDoubts,
  useTeacherBatches,
  useTeacherAttendanceRequests,
  useCourses,
  useCreateLecture,
  useMarkAttendance,
  useAnswerDoubt,
  useCreateNotification,
  useApproveCorrection,
  useRejectCorrection,
} from '../hooks/usePortalData';

// ── Skeleton loader component ───────────────────────────────────────────────
const Skeleton = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse bg-slate-200 rounded-lg ${className}`} />
);

const SkeletonCard = () => (
  <div className="bg-white rounded-2xl p-5 border border-slate-100 space-y-3">
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="h-8 w-1/2" />
    <Skeleton className="h-3 w-2/3" />
  </div>
);

// ── Tab definitions ─────────────────────────────────────────────────────────
type TeacherTab = 'dashboard' | 'my-classes' | 'student-attendance' | 'doubts' | 'materials' | 'announcements' | 'profile';

const TABS: { id: TeacherTab; label: string; icon: React.FC<any> }[] = [
  { id: 'dashboard', label: 'Faculty Dashboard', icon: BarChart2 },
  { id: 'my-classes', label: 'My Classes & Schedule', icon: Calendar },
  { id: 'student-attendance', label: 'Student Attendance', icon: ClipboardList },
  { id: 'doubts', label: 'Answer Doubts', icon: MessageSquare },
  { id: 'materials', label: 'Lecture Materials', icon: BookOpen },
  { id: 'announcements', label: 'Announcements', icon: Bell },
  { id: 'profile', label: 'My Profile', icon: User },
];

// ── Props ────────────────────────────────────────────────────────────────────
interface TeacherPortalViewProps {
  currentUser?: any;
  showToast?: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
  // Legacy props — kept for backward compat but not used (data comes from hooks)
  teachers?: any[];
  students?: any[];
  courses?: any[];
  batches?: any[];
  lectures?: any[];
  notifications?: any[];
  corrections?: any[];
  onApproveCorrection?: (id: string) => void;
  onRejectCorrection?: (id: string) => void;
  onAddLecture?: (l: any) => void;
  onAddNotification?: (n: any) => void;
  onMarkAttendance?: (id: string, status: string) => void;
}

export const TeacherPortalView: React.FC<TeacherPortalViewProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<TeacherTab>('dashboard');

  // ── React Query Data Hooks ──────────────────────────────────────────────
  const profileQuery = useTeacherProfile();
  const studentsQuery = useTeacherStudents();
  const lecturesQuery = useTeacherLectures();
  const doubtsQuery = useTeacherDoubts();
  const batchesQuery = useTeacherBatches();
  const correctionsQuery = useTeacherAttendanceRequests();
  const coursesQuery = useCourses();

  // ── Mutations ───────────────────────────────────────────────────────────
  const createLectureMutation = useCreateLecture();
  const markAttendanceMutation = useMarkAttendance();
  const answerDoubtMutation = useAnswerDoubt();
  const createNotifMutation = useCreateNotification();
  const approveMutation = useApproveCorrection();
  const rejectMutation = useRejectCorrection();

  // ── Derived Data ────────────────────────────────────────────────────────
  const teacher = profileQuery.data || currentUser;
  const students = studentsQuery.data?.students || [];
  const lectures = lecturesQuery.data || [];
  const doubts = doubtsQuery.data || [];
  const batches = batchesQuery.data || [];
  const corrections = correctionsQuery.data || [];
  const courses = coursesQuery.data || [];

  const openDoubts = doubts.filter((d: any) => !d.isAnswered);
  const pendingCorrections = corrections.filter((c: any) => c.status === 'Pending');

  // ── Attendance State ────────────────────────────────────────────────────
  const [attendanceMarks, setAttendanceMarks] = useState<Record<string, 'Present' | 'Absent' | 'Late'>>({});

  const handleSaveAttendance = () => {
    const records = Object.entries(attendanceMarks).map(([studentId, status]) => ({ studentId, status }));
    if (records.length === 0) { toast.error('Mark at least one student first.'); return; }
    markAttendanceMutation.mutate(records, {
      onSuccess: () => setAttendanceMarks({})
    });
  };

  // ── Doubt Reply State ───────────────────────────────────────────────────
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const handleDoubtReply = (id: string) => {
    if (!replyText.trim()) { toast.error('Please type an answer.'); return; }
    answerDoubtMutation.mutate({ doubtId: id, answer: replyText }, {
      onSuccess: () => { setReplyText(''); setReplyingId(null); }
    });
  };

  // ── Lecture Scheduling State ────────────────────────────────────────────
  const [lectureTitle, setLectureTitle] = useState('');
  const [lectureSubject, setLectureSubject] = useState(teacher?.subject || 'Neural Networks');
  const [lectureTime, setLectureTime] = useState('09:00 AM - 10:30 AM');
  const [lectureDay, setLectureDay] = useState('Monday');
  const [lectureRoom, setLectureRoom] = useState('Hall A (Ground Floor)');
  const [lectureMeetLink, setLectureMeetLink] = useState('https://zoom.us/j/9842103289');

  const handleScheduleLecture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lectureTitle.trim()) { toast.error('Please enter a lecture title.'); return; }
    createLectureMutation.mutate({
      title: lectureTitle, subject: lectureSubject,
      teacherName: teacher?.name || currentUser?.name || '',
      meetingLink: lectureMeetLink, classroom: lectureRoom,
      time: lectureTime, day: lectureDay, materials: []
    }, { onSuccess: () => setLectureTitle('') });
  };

  // ── Materials State (local — no backend endpoint for upload yet) ─────────
  const [matTitle, setMatTitle] = useState('');
  const [matType, setMatType] = useState('Lecture PDF');
  const [uploadedMaterials, setUploadedMaterials] = useState([
    { id: 'M-1', name: 'Transformer_Attention_Mechanics_Handout.pdf', course: 'Advanced AI & Deep Learning', type: 'Lecture PDF', date: '2026-07-14' },
    { id: 'M-2', name: 'PPO_Reinforcement_Fundamentals.pdf', course: 'Advanced AI & Deep Learning', type: 'Assignment', date: '2026-07-15' },
  ]);

  const handleUploadMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matTitle.trim()) { toast.error('Please specify a document name.'); return; }
    setUploadedMaterials(prev => [{
      id: `M-${Date.now()}`, name: matTitle,
      course: courses[0]?.name || 'General', type: matType,
      date: format(new Date(), 'yyyy-MM-dd')
    }, ...prev]);
    setMatTitle('');
    toast.success('Material published to student portals!');
  };

  // ── Announcement State ──────────────────────────────────────────────────
  const [announceTitle, setAnnounceTitle] = useState('');
  const [announceContent, setAnnounceContent] = useState('');
  const [announceTarget, setAnnounceTarget] = useState<'Students' | 'Teachers' | 'All'>('Students');

  const handleSendAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announceTitle.trim() || !announceContent.trim()) { toast.error('Please fill in title and content.'); return; }
    createNotifMutation.mutate({
      title: announceTitle, content: announceContent,
      target: announceTarget, channels: ['In-App'],
      sender: teacher?.name || currentUser?.name || 'Teacher'
    }, { onSuccess: () => { setAnnounceTitle(''); setAnnounceContent(''); } });
  };

  // ── Stats Banner ─────────────────────────────────────────────────────────
  const stats = [
    { label: 'My Students', value: students.length, icon: Users, color: 'from-violet-500 to-purple-600' },
    { label: 'My Lectures', value: lectures.length, icon: Video, color: 'from-blue-500 to-cyan-500' },
    { label: 'Pending Doubts', value: openDoubts.length, icon: MessageSquare, color: 'from-amber-500 to-orange-500' },
    { label: 'Batches', value: batches.length, icon: Layers, color: 'from-emerald-500 to-teal-500' },
  ];

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* ── Header Banner ────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-purple-950 to-indigo-900 p-6 text-white shadow-xl"
      >
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        <div className="relative flex flex-col md:flex-row items-start md:items-center gap-5">
          {/* Avatar + Info */}
          <div className="flex items-center gap-4 flex-1">
            <div className="relative">
              {profileQuery.isLoading ? (
                <div className="w-16 h-16 rounded-2xl bg-white/20 animate-pulse" />
              ) : (
                <img src={teacher?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher?.name || 'Teacher')}&background=6366f1&color=fff`}
                  alt="Teacher" className="w-16 h-16 rounded-2xl object-cover ring-4 ring-white/30 shadow-lg" />
              )}
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full border-2 border-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs px-2 py-0.5 bg-white/20 backdrop-blur rounded-full">FACULTY PORTAL</span>
                <span className="text-xs px-2 py-0.5 bg-emerald-400/30 text-emerald-300 rounded-full">● Active Session</span>
              </div>
              {profileQuery.isLoading ? (
                <div className="space-y-1"><Skeleton className="h-7 w-48 bg-white/20" /><Skeleton className="h-4 w-64 bg-white/20" /></div>
              ) : (
                <>
                  <h1 className="text-2xl font-bold">{teacher?.name || currentUser?.name || 'Faculty'}</h1>
                  <p className="text-white/70 text-sm">{teacher?.subject || 'Faculty'} · {teacher?.department || 'Academic Department'}</p>
                  <p className="text-white/50 text-xs mt-0.5">{teacher?.email || currentUser?.email}</p>
                </>
              )}
            </div>
          </div>
          {/* Stats Pills */}
          <div className="flex gap-3 flex-wrap">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="text-center bg-white/10 backdrop-blur rounded-xl px-4 py-2 min-w-[70px]">
                  {studentsQuery.isLoading || lecturesQuery.isLoading ? (
                    <Skeleton className="h-6 w-8 mx-auto mb-1 bg-white/20" />
                  ) : (
                    <p className="text-xl font-bold">{s.value}</p>
                  )}
                  <p className="text-white/60 text-xs">{s.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* ── Tab Navigation ───────────────────────────────────────── */}
      <div className="flex items-center overflow-x-auto gap-1 border-b border-slate-200 pb-px scrollbar-none">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${isActive ? 'border-violet-600 text-violet-600' : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'}`}>
              <Icon className="w-3.5 h-3.5" />{tab.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>

          {/* ══════════════════════════════════════════════════════
              TAB: DASHBOARD
          ══════════════════════════════════════════════════════ */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {stats.map((s) => {
                  const Icon = s.icon;
                  return (
                    <motion.div key={s.label} whileHover={{ y: -3 }}
                      className={`bg-gradient-to-br ${s.color} rounded-2xl p-5 text-white shadow-lg`}>
                      <Icon className="w-7 h-7 opacity-80 mb-3" />
                      {studentsQuery.isLoading ? <Skeleton className="h-8 w-12 mb-1 bg-white/30" /> : <p className="text-3xl font-bold">{s.value}</p>}
                      <p className="text-white/80 text-sm mt-1">{s.label}</p>
                    </motion.div>
                  );
                })}
              </div>

              {/* Today's Schedule + My Students */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Today's Schedule */}
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Calendar className="w-4 h-4 text-violet-500" />Today's Schedule</h3>
                    <button onClick={() => setActiveTab('my-classes')} className="text-xs text-violet-600 hover:underline">Manage →</button>
                  </div>
                  {lecturesQuery.isLoading ? (
                    <div className="space-y-3">{[1, 2].map(i => <Skeleton key={i} className="h-16" />)}</div>
                  ) : lectures.length === 0 ? (
                    <div className="text-center py-8 text-slate-400"><Calendar className="w-8 h-8 mx-auto mb-2 opacity-40" /><p className="text-sm">No lectures scheduled</p></div>
                  ) : (
                    <div className="space-y-3">
                      {lectures.slice(0, 3).map((l: any) => (
                        <div key={l.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-violet-200 transition-colors">
                          <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0"><Mic className="w-4 h-4 text-violet-600" /></div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-800 truncate">{l.title}</p>
                            <p className="text-xs text-slate-500">{l.day} · {l.time}</p>
                            <p className="text-xs text-slate-400">{l.classroom}</p>
                          </div>
                          <span className="text-xs px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full font-medium">Active</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* My Students */}
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Users className="w-4 h-4 text-violet-500" />My Students</h3>
                    <button onClick={() => setActiveTab('student-attendance')} className="text-xs text-violet-600 hover:underline">Mark Attendance →</button>
                  </div>
                  {studentsQuery.isLoading ? (
                    <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-14" />)}</div>
                  ) : students.length === 0 ? (
                    <div className="text-center py-8 text-slate-400"><Users className="w-8 h-8 mx-auto mb-2 opacity-40" /><p className="text-sm">No students assigned yet</p></div>
                  ) : (
                    <div className="space-y-2">
                      {students.slice(0, 5).map((s: any) => (
                        <div key={s.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                          <img src={s.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(s.name)}&background=6366f1&color=fff`}
                            alt={s.name} className="w-9 h-9 rounded-lg object-cover" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-800 truncate">{s.name}</p>
                            <p className="text-xs text-slate-400">{s.rollNumber || s.studentId}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-emerald-600">{s.attendancePercentage ?? 95}%</p>
                            <p className="text-xs text-slate-400">Attendance</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Pending Doubts Alert */}
              {openDoubts.length > 0 && (
                <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
                  className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-5 h-5 text-amber-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-amber-800">{openDoubts.length} unanswered doubt{openDoubts.length > 1 ? 's' : ''} waiting</p>
                    <p className="text-sm text-amber-600">Your students are waiting for your guidance.</p>
                  </div>
                  <button onClick={() => setActiveTab('doubts')}
                    className="text-xs px-4 py-2 bg-amber-500 text-white rounded-xl font-medium hover:bg-amber-600 transition-colors">
                    Answer Now
                  </button>
                </motion.div>
              )}

              {/* Pending Corrections */}
              {pendingCorrections.length > 0 && (
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><ClipboardList className="w-4 h-4 text-violet-500" />Pending Correction Requests</h3>
                  <div className="space-y-2">
                    {pendingCorrections.map((c: any) => (
                      <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-800">{c.name}</p>
                          <p className="text-xs text-slate-500">{c.date} — {c.reason}</p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => approveMutation.mutate(c.id)} disabled={approveMutation.isPending}
                            className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors disabled:opacity-50">
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button onClick={() => rejectMutation.mutate(c.id)} disabled={rejectMutation.isPending}
                            className="p-1.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors disabled:opacity-50">
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════
              TAB: MY CLASSES & SCHEDULE
          ══════════════════════════════════════════════════════ */}
          {activeTab === 'my-classes' && (
            <div className="grid md:grid-cols-2 gap-6">
              {/* Schedule lecture form */}
              <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2"><PlusCircle className="w-4 h-4 text-violet-500" />Schedule New Lecture</h3>
                <form onSubmit={handleScheduleLecture} className="space-y-4">
                  {[
                    { label: 'Lecture Title', value: lectureTitle, setter: setLectureTitle, placeholder: 'e.g. Transformer Attention Mechanics' },
                    { label: 'Subject / Topic', value: lectureSubject, setter: setLectureSubject, placeholder: 'Subject name' },
                    { label: 'Classroom / Lab', value: lectureRoom, setter: setLectureRoom, placeholder: 'e.g. Hall A (Ground Floor)' },
                    { label: 'Meeting Link (Zoom/Meet)', value: lectureMeetLink, setter: setLectureMeetLink, placeholder: 'https://...' },
                  ].map((f) => (
                    <div key={f.label}>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">{f.label}</label>
                      <input value={f.value} onChange={(e) => f.setter(e.target.value)}
                        placeholder={f.placeholder}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition" />
                    </div>
                  ))}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Day</label>
                      <select value={lectureDay} onChange={(e) => setLectureDay(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(d => (
                          <option key={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Time Slot</label>
                      <select value={lectureTime} onChange={(e) => setLectureTime(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
                        {['09:00 AM - 10:30 AM', '10:45 AM - 12:15 PM', '01:00 PM - 02:30 PM', '02:45 PM - 04:15 PM'].map(t => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button type="submit" disabled={createLectureMutation.isPending}
                    className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl font-semibold text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                    {createLectureMutation.isPending ? <><Loader2 className="w-4 h-4 animate-spin" />Scheduling...</> : <><PlusCircle className="w-4 h-4" />Schedule Lecture</>}
                  </button>
                </form>
              </div>

              {/* Lecture list */}
              <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800">All My Lectures</h3>
                  <span className="text-xs px-2 py-1 bg-violet-100 text-violet-700 rounded-full">{lectures.length} total</span>
                </div>
                {lecturesQuery.isLoading ? (
                  <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-20" />)}</div>
                ) : lectures.length === 0 ? (
                  <div className="text-center py-12 text-slate-400"><Video className="w-10 h-10 mx-auto mb-3 opacity-30" /><p>No lectures yet — schedule your first one!</p></div>
                ) : (
                  <div className="space-y-3">
                    {lectures.map((l: any) => (
                      <div key={l.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50 hover:border-violet-200 hover:bg-violet-50/30 transition-all">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-slate-800 text-sm">{l.title}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{l.subject}</p>
                            <p className="text-xs text-violet-600 mt-1 font-medium">{l.day} · {l.time}</p>
                            <p className="text-xs text-slate-400">{l.classroom}</p>
                          </div>
                          {l.meetingLink && (
                            <a href={l.meetingLink} target="_blank" rel="noopener noreferrer"
                              className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors font-medium whitespace-nowrap">
                              Join →
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* My Batches */}
              {batches.length > 0 && (
                <div className="md:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Layers className="w-4 h-4 text-violet-500" />Assigned Batches</h3>
                  <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {batches.map((b: any) => (
                      <div key={b.id} className="p-4 rounded-xl border border-violet-100 bg-violet-50/40 hover:bg-violet-50 transition-colors">
                        <p className="font-semibold text-slate-800">{b.name}</p>
                        <p className="text-xs text-violet-600 mt-1">{b.code}</p>
                        <p className="text-xs text-slate-500 mt-1">{b.schedule}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-xs text-slate-600">{b.studentsCount || students.length} students</span>
                          <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-medium ${b.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{b.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════
              TAB: STUDENT ATTENDANCE
          ══════════════════════════════════════════════════════ */}
          {activeTab === 'student-attendance' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Mark Attendance</h2>
                  <p className="text-sm text-slate-500">Session: {format(new Date(), 'EEEE, d MMMM yyyy')}</p>
                </div>
                <button onClick={handleSaveAttendance} disabled={markAttendanceMutation.isPending || Object.keys(attendanceMarks).length === 0}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl text-sm font-semibold shadow hover:shadow-md hover:-translate-y-0.5 transition-all disabled:opacity-50">
                  {markAttendanceMutation.isPending ? <><Loader2 className="w-4 h-4 animate-spin" />Saving...</> : <><CheckCircle className="w-4 h-4" />Save Attendance</>}
                </button>
              </div>

              {studentsQuery.isLoading ? (
                <div className="space-y-3">{[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-20" />)}</div>
              ) : students.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                  <Users className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  <p className="text-slate-500">No students in your batches yet.</p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  {students.map((s: any, idx: number) => {
                    const mark = attendanceMarks[s.id];
                    return (
                      <div key={s.id} className={`flex items-center gap-4 p-4 ${idx < students.length - 1 ? 'border-b border-slate-100' : ''}`}>
                        <img src={s.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(s.name)}&background=6366f1&color=fff`}
                          alt={s.name} className="w-10 h-10 rounded-xl object-cover" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-800 text-sm truncate">{s.name}</p>
                          <p className="text-xs text-slate-400">{s.rollNumber || s.studentId} · {s.attendancePercentage ?? 95}% overall</p>
                        </div>
                        <div className="flex gap-2">
                          {(['Present', 'Late', 'Absent'] as const).map((status) => (
                            <button key={status} onClick={() => setAttendanceMarks(p => ({ ...p, [s.id]: status }))}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${mark === status
                                ? status === 'Present' ? 'bg-emerald-500 text-white shadow-md'
                                  : status === 'Late' ? 'bg-amber-500 text-white shadow-md'
                                    : 'bg-red-500 text-white shadow-md'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                              {status}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Correction Requests */}
              {corrections.length > 0 && (
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-violet-500" />Correction Requests
                    {pendingCorrections.length > 0 && <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded-full">{pendingCorrections.length} pending</span>}
                  </h3>
                  <div className="space-y-3">
                    {corrections.map((c: any) => (
                      <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50">
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-slate-800">{c.name}</p>
                          <p className="text-xs text-slate-500">{c.date} · Requested: <strong>{c.requestedStatus}</strong></p>
                          <p className="text-xs text-slate-400 italic mt-0.5">"{c.reason}"</p>
                        </div>
                        {c.status === 'Pending' ? (
                          <div className="flex gap-2">
                            <button onClick={() => approveMutation.mutate(c.id)} disabled={approveMutation.isPending}
                              className="p-2 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors disabled:opacity-50">
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button onClick={() => rejectMutation.mutate(c.id)} disabled={rejectMutation.isPending}
                              className="p-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors disabled:opacity-50">
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <span className={`text-xs px-3 py-1 rounded-full font-medium ${c.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{c.status}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════
              TAB: ANSWER DOUBTS
          ══════════════════════════════════════════════════════ */}
          {activeTab === 'doubts' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Student Doubts</h2>
                  <p className="text-sm text-slate-500">{openDoubts.length} unanswered, {doubts.length - openDoubts.length} resolved</p>
                </div>
                <button onClick={() => doubtsQuery.refetch()} className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition">
                  <RefreshCw className={`w-3.5 h-3.5 ${doubtsQuery.isFetching ? 'animate-spin' : ''}`} />Refresh
                </button>
              </div>

              {doubtsQuery.isLoading ? (
                <div className="space-y-4">{[1, 2, 3].map(i => <Skeleton key={i} className="h-32" />)}</div>
              ) : doubts.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                  <p className="text-slate-500">No doubts yet — students haven't submitted any queries.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {doubts.map((d: any) => {
                    const doubtId = d._id || d.id;
                    return (
                      <motion.div key={doubtId} layout className={`bg-white rounded-2xl border ${d.isAnswered ? 'border-slate-100' : 'border-amber-200 shadow-amber-50 shadow-md'} p-5`}>
                        <div className="flex items-start gap-3 mb-3">
                          <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(d.student || 'S')}&background=6366f1&color=fff`}
                            alt={d.student} className="w-9 h-9 rounded-lg" />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold text-sm text-slate-800">{d.student}</p>
                              <span className="text-xs px-2 py-0.5 bg-violet-100 text-violet-700 rounded-full">{d.course}</span>
                              {!d.isAnswered && <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full ml-auto">Awaiting Answer</span>}
                            </div>
                            <p className="text-sm text-slate-700 leading-relaxed">{d.query}</p>
                          </div>
                        </div>

                        {d.isAnswered && d.answer && (
                          <div className="ml-12 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                            <p className="text-xs font-semibold text-emerald-700 mb-1">✓ Your Answer</p>
                            <p className="text-sm text-slate-700">{d.answer}</p>
                          </div>
                        )}

                        {!d.isAnswered && (
                          replyingId === doubtId ? (
                            <div className="ml-12 space-y-2">
                              <textarea value={replyText} onChange={(e) => setReplyText(e.target.value)}
                                placeholder="Type your detailed answer here..."
                                rows={4} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-400 transition" />
                              <div className="flex gap-2">
                                <button onClick={() => handleDoubtReply(doubtId)} disabled={answerDoubtMutation.isPending}
                                  className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg text-xs font-semibold hover:bg-violet-700 transition disabled:opacity-60">
                                  {answerDoubtMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}Publish Answer
                                </button>
                                <button onClick={() => { setReplyingId(null); setReplyText(''); }}
                                  className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold hover:bg-slate-200 transition">Cancel</button>
                              </div>
                            </div>
                          ) : (
                            <div className="ml-12">
                              <button onClick={() => { setReplyingId(doubtId); setReplyText(''); }}
                                className="flex items-center gap-1.5 text-xs px-4 py-2 bg-violet-600 text-white rounded-lg font-semibold hover:bg-violet-700 transition">
                                <Send className="w-3.5 h-3.5" />Write Answer
                              </button>
                            </div>
                          )
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════
              TAB: LECTURE MATERIALS
          ══════════════════════════════════════════════════════ */}
          {activeTab === 'materials' && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2"><Upload className="w-4 h-4 text-violet-500" />Upload Study Material</h3>
                <form onSubmit={handleUploadMaterial} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Document Title</label>
                    <input value={matTitle} onChange={(e) => setMatTitle(e.target.value)}
                      placeholder="e.g. Week 3 Transformer Notes.pdf"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Document Type</label>
                    <select value={matType} onChange={(e) => setMatType(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
                      {['Lecture PDF', 'Assignment', 'Reference Book', 'Video Link', 'Quiz Sheet', 'Project Brief'].map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Target Course</label>
                    {coursesQuery.isLoading ? <Skeleton className="h-10" /> : (
                      <select className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
                        {courses.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    )}
                  </div>
                  <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-violet-300 transition-colors cursor-pointer">
                    <Upload className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="text-xs text-slate-500">Drag & drop file here, or click to select</p>
                    <p className="text-xs text-slate-400 mt-1">PDF, DOC, PPTX — max 50MB</p>
                  </div>
                  <button type="submit"
                    className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl font-semibold text-sm shadow hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2">
                    <Upload className="w-4 h-4" />Publish to Students
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800">Published Materials</h3>
                  <span className="text-xs px-2 py-1 bg-violet-100 text-violet-700 rounded-full">{uploadedMaterials.length} files</span>
                </div>
                <div className="space-y-3">
                  {uploadedMaterials.map((m) => (
                    <div key={m.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-violet-200 transition-colors">
                      <div className="w-9 h-9 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-4 h-4 text-violet-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">{m.name}</p>
                        <p className="text-xs text-slate-400">{m.course} · {m.type} · {m.date}</p>
                      </div>
                      <span className="text-xs px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full">Live</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════
              TAB: ANNOUNCEMENTS
          ══════════════════════════════════════════════════════ */}
          {activeTab === 'announcements' && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2"><Bell className="w-4 h-4 text-violet-500" />Post Announcement</h3>
                <form onSubmit={handleSendAnnouncement} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Title</label>
                    <input value={announceTitle} onChange={(e) => setAnnounceTitle(e.target.value)}
                      placeholder="Announcement title..."
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Message</label>
                    <textarea value={announceContent} onChange={(e) => setAnnounceContent(e.target.value)}
                      placeholder="Type your announcement content here..." rows={5}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-400 transition" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Target Audience</label>
                    <div className="flex gap-2">
                      {(['Students', 'Teachers', 'All'] as const).map((t) => (
                        <button key={t} type="button" onClick={() => setAnnounceTarget(t)}
                          className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${announceTarget === t ? 'bg-violet-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button type="submit" disabled={createNotifMutation.isPending}
                    className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl font-semibold text-sm shadow hover:shadow-md hover:-translate-y-0.5 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                    {createNotifMutation.isPending ? <><Loader2 className="w-4 h-4 animate-spin" />Sending...</> : <><Send className="w-4 h-4" />Send Announcement</>}
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-4">Recent Announcements</h3>
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-violet-50 border border-violet-100">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold text-sm text-slate-800">Mid-Term Exam Schedule Posted</p>
                      <span className="text-xs text-violet-500">Students</span>
                    </div>
                    <p className="text-xs text-slate-500">Detailed schedule and syllabus for the upcoming mid-term exams has been posted.</p>
                    <p className="text-xs text-slate-400 mt-2">{format(new Date(), 'd MMM yyyy')}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold text-sm text-slate-800">Assignment Deadline Extended</p>
                      <span className="text-xs text-slate-500">Students</span>
                    </div>
                    <p className="text-xs text-slate-500">The RLHF assignment deadline has been extended by 3 days.</p>
                    <p className="text-xs text-slate-400 mt-2">18 Jul 2026</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════
              TAB: MY PROFILE
          ══════════════════════════════════════════════════════ */}
          {activeTab === 'profile' && (
            <div className="max-w-xl mx-auto">
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="h-24 bg-gradient-to-r from-violet-600 to-purple-600" />
                <div className="px-6 pb-6 -mt-12">
                  {profileQuery.isLoading ? (
                    <div className="space-y-4 pt-4">
                      <Skeleton className="w-20 h-20 rounded-2xl" />
                      <Skeleton className="h-6 w-48" />
                      <Skeleton className="h-4 w-64" />
                    </div>
                  ) : (
                    <>
                      <img src={teacher?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher?.name || 'Teacher')}&background=6366f1&color=fff`}
                        alt="Teacher" className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white shadow-lg" />
                      <div className="mt-3">
                        <h2 className="text-xl font-bold text-slate-800">{teacher?.name || currentUser?.name}</h2>
                        <p className="text-slate-500 text-sm">{teacher?.subject || 'Faculty'} · {teacher?.department || 'Academic Department'}</p>
                        <p className="text-slate-400 text-xs mt-1">{teacher?.email || currentUser?.email}</p>
                      </div>
                      <div className="mt-6 grid grid-cols-2 gap-4">
                        {[
                          { label: 'Phone', value: teacher?.phone || '—' },
                          { label: 'Department', value: teacher?.department || '—' },
                          { label: 'Specialization', value: teacher?.subject || teacher?.specialization || '—' },
                          { label: 'Status', value: teacher?.status || 'Active' },
                          { label: 'Students', value: students.length },
                          { label: 'Lectures', value: lectures.length },
                        ].map((item) => (
                          <div key={item.label} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                            <p className="text-xs text-slate-400">{item.label}</p>
                            <p className="font-semibold text-slate-800 text-sm mt-0.5">{item.value}</p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

        </motion.div>
      </AnimatePresence>
    </div>
  );
};
