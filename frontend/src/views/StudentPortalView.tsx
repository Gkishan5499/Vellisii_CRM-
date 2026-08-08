import React, { useState, useEffect } from 'react';
import {
  GraduationCap, BookOpen, Calendar, Clock, Coins,
  MessageSquare, FileText, User, PlusCircle, CheckCircle,
  AlertCircle, XCircle, Download, Send, Play, Loader2,
  TrendingUp, Award, Bell, RefreshCw, ChevronRight, Megaphone
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  useStudentProfile, useStudentInvoices, useStudentAttendance,
  useStudentDoubts, useStudentSchedule, useCourses,
  useSubmitDoubt, useSubmitCorrection, useUpdateStudentProfile
} from '../hooks/usePortalData';

// ── Skeleton ────────────────────────────────────────────────────────────────
const Skeleton = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse bg-slate-200 rounded-lg ${className}`} />
);

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return format(d, 'MMM d, yyyy · h:mm a');
  } catch {
    return dateStr;
  }
};

// ── Props — legacy kept for backward compat ─────────────────────────────────
interface StudentPortalViewProps {
  currentUser?: any;
  showToast?: (title: string, message: string, type: string) => void;
  students?: any[];
  courses?: any[];
  lectures?: any[];
  invoices?: any[];
  notifications?: any[];
  corrections?: any[];
  onSubmitCorrectionRequest?: (name: string, date: string, status: string, reason: string) => void;
}

type StudentTab = 'dashboard' | 'courses' | 'schedule' | 'attendance' | 'doubts' | 'finance' | 'profile';

export const StudentPortalView: React.FC<StudentPortalViewProps> = ({ currentUser, notifications = [] }) => {
  const [studentTab, setStudentTab] = useState<StudentTab>('dashboard');
  const [activeVideo, setActiveVideo] = useState<{ title: string; videoUrl: string } | null>(null);

  // ── Data Hooks ──────────────────────────────────────────────────────────
  const profileQuery = useStudentProfile();
  const invoicesQuery = useStudentInvoices();
  const attendanceQuery = useStudentAttendance();
  const doubtsQuery = useStudentDoubts();
  const scheduleQuery = useStudentSchedule();
  const coursesQuery = useCourses();

  // ── Mutations ───────────────────────────────────────────────────────────
  const submitDoubtMutation = useSubmitDoubt();
  const submitCorrectionMutation = useSubmitCorrection();
  const updateProfileMutation = useUpdateStudentProfile();

  // ── Derived ─────────────────────────────────────────────────────────────
  const student = profileQuery.data || currentUser;
  const invoices = invoicesQuery.data || [];
  const attendance = attendanceQuery.data;
  const logs = attendance?.logs || [];
  const corrections = attendance?.corrections || [];
  const doubts = doubtsQuery.data || [];
  const schedule = scheduleQuery.data || [];
  const courses = coursesQuery.data || [];

  const answeredDoubts = doubts.filter((d: any) => d.isAnswered);
  const openDoubts = doubts.filter((d: any) => !d.isAnswered);
  const presentDays = logs.filter((l: any) => l.status === 'Present').length;
  const attendancePct = logs.length > 0 ? Math.round((presentDays / logs.length) * 100) : (student?.attendancePercentage ?? 95);
  const paidInvoices = invoices.filter((i: any) => i.status === 'Paid');
  const pendingInvoices = invoices.filter((i: any) => i.status === 'Pending' || i.status === 'Overdue');

  // ── Form State ──────────────────────────────────────────────────────────
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState('');

  useEffect(() => {
    if (student) {
      setProfileName(student.name || '');
      setProfileEmail(student.email || '');
      setProfilePhone(student.phone || '');
    }
  }, [student]);

  // Doubt form
  const [newDoubtTitle, setNewDoubtTitle] = useState('');
  const [newDoubtCourse, setNewDoubtCourse] = useState('');
  const [newDoubtDesc, setNewDoubtDesc] = useState('');

  const handleCreateDoubt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoubtTitle.trim() || !newDoubtDesc.trim()) { toast.error('Please fill in all fields.'); return; }
    submitDoubtMutation.mutate({
      student: student?.name || currentUser?.name || 'Student',
      course: newDoubtCourse || courses[0]?.name || 'General',
      query: `${newDoubtTitle}\n\n${newDoubtDesc}`
    }, { onSuccess: () => { setNewDoubtTitle(''); setNewDoubtDesc(''); } });
  };

  // Correction request form
  const [correctionDate, setCorrectionDate] = useState('');
  const [correctionStatus, setCorrectionStatus] = useState<'Present' | 'Absent' | 'Late'>('Present');
  const [correctionReason, setCorrectionReason] = useState('');

  const handleCorrectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionDate || !correctionReason.trim()) { toast.error('Please fill in all correction details.'); return; }
    submitCorrectionMutation.mutate({
      name: student?.name || currentUser?.name || 'Student',
      date: correctionDate,
      requestedStatus: correctionStatus,
      reason: correctionReason
    }, { onSuccess: () => { setCorrectionDate(''); setCorrectionReason(''); } });
  };

  // Profile update
  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!student?.id && !student?.studentId) { toast.error('Profile ID not found.'); return; }
    updateProfileMutation.mutate({
      id: student.id || student.studentId,
      updateData: { name: profileName, email: profileEmail, phone: profilePhone }
    });
  };

  // Sample video curriculum (linked to real lectures from backend)
  const lectureVideos = schedule.length > 0 ? schedule.map((l: any, idx: number) => ({
    id: l.id, title: l.title, duration: '45 mins',
    instructor: l.teacherName || 'Faculty',
    videoUrl: 'https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4',
    subject: l.subject
  })) : [
    { id: 'v1', title: 'Session 1: Neural Architecture Foundations', duration: '42 mins', instructor: 'Prof. Helen Clark', videoUrl: 'https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4', subject: 'AI' },
    { id: 'v2', title: 'Session 2: Transformer Architecture Deep Dive', duration: '58 mins', instructor: 'Prof. Helen Clark', videoUrl: 'https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4', subject: 'AI' },
    { id: 'v3', title: 'Session 3: Fine-Tuning Large Language Models', duration: '1hr 12 mins', instructor: 'Prof. Helen Clark', videoUrl: 'https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4', subject: 'AI' },
  ];

  return (
    <div className="space-y-6">
      {/* ── Student Header Banner ──────────────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 p-6 text-white shadow-xl">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        <div className="relative flex flex-col md:flex-row items-start md:items-center gap-5">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative">
              {profileQuery.isLoading ? (
                <div className="w-16 h-16 rounded-2xl bg-white/20 animate-pulse" />
              ) : (
                <img src={student?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(student?.name || 'Student')}&background=3b82f6&color=fff`}
                  alt="Student" className="w-16 h-16 rounded-2xl object-cover ring-4 ring-white/30 shadow-lg" />
              )}
              <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full border-2 border-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs px-2 py-0.5 bg-white/20 backdrop-blur rounded-full">STUDENT PORTAL</span>
                <span className="text-xs px-2 py-0.5 bg-emerald-400/30 text-emerald-300 rounded-full">● Active</span>
              </div>
              {profileQuery.isLoading ? (
                <div className="space-y-1">
                  <Skeleton className="h-7 w-48 bg-white/20" />
                  <Skeleton className="h-4 w-64 bg-white/20" />
                </div>
              ) : (
                <>
                  <h1 className="text-2xl font-bold">{student?.name || currentUser?.name || 'Student'}</h1>
                  <p className="text-white/70 text-sm">{student?.rollNumber || student?.studentId} · {student?.status || 'Active'}</p>
                  <p className="text-white/50 text-xs mt-0.5">{student?.email || currentUser?.email}</p>
                </>
              )}
            </div>
          </div>
          <div className="flex gap-3 flex-wrap">
            {[
              { label: 'Attendance', value: `${attendancePct}%` },
              { label: 'Doubts', value: doubts.length },
              { label: 'Invoices', value: invoices.length },
              { label: 'Lectures', value: schedule.length || lectureVideos.length },
            ].map((s) => (
              <div key={s.label} className="text-center bg-white/10 backdrop-blur rounded-xl px-4 py-2 min-w-[70px]">
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-white/60 text-xs">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── Tab Navigation ─────────────────────────────────────────────────── */}
      <div className="flex items-center overflow-x-auto gap-1 border-b border-slate-200 pb-px scrollbar-none">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: GraduationCap },
          { id: 'courses', label: 'Courses & Videos', icon: BookOpen },
          { id: 'schedule', label: "Today's Schedule", icon: Calendar },
          { id: 'attendance', label: 'Attendance', icon: Clock },
          { id: 'doubts', label: 'Doubts & Q&A', icon: MessageSquare },
          { id: 'finance', label: 'Fees & Invoices', icon: Coins },
          { id: 'profile', label: 'My Profile', icon: User },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = studentTab === tab.id;
          return (
            <button key={tab.id} onClick={() => { setStudentTab(tab.id as StudentTab); setActiveVideo(null); }}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${isActive ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'}`}>
              <Icon className="w-3.5 h-3.5" />{tab.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={studentTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>

          {/* ══════════════════════════════════════════════════════
              TAB: DASHBOARD
          ══════════════════════════════════════════════════════ */}
          {studentTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Official Admin Broadcast Bulletins */}
              {notifications.filter((n: any) => n.target === 'Students' || n.target === 'All').length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                    <Megaphone className="w-4 h-4 text-blue-600 animate-bounce" />
                    <span>Official Campus Broadcasts</span>
                  </h3>
                  <div className="space-y-2.5">
                    {notifications
                      .filter((n: any) => n.target === 'Students' || n.target === 'All')
                      .sort((a: any, b: any) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime())
                      .slice(0, 3)
                      .map((notif: any) => (
                        <div key={notif.id} className="bg-gradient-to-r from-blue-50/80 to-indigo-50/50 border border-blue-200/70 rounded-2xl p-4 space-y-1 shadow-xs">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-blue-900 text-xs">{notif.title}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{formatDate(notif.timestamp)}</span>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed">{notif.content}</p>
                          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1.5 border-t border-blue-100">
                            <span className="font-semibold text-blue-600">Dispatched by: {notif.sender || 'Academic Office'}</span>
                            <span className="bg-white border border-blue-200 text-blue-700 px-2 py-0.5 rounded-full text-[9px] font-bold">In-App Broadcast</span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Attendance', value: `${attendancePct}%`, icon: Clock, color: 'from-blue-500 to-indigo-600', sub: `${presentDays}/${logs.length} days` },
                  { label: 'Open Doubts', value: openDoubts.length, icon: MessageSquare, color: 'from-amber-500 to-orange-500', sub: `${answeredDoubts.length} answered` },
                  { label: 'Fees Due', value: pendingInvoices.length, icon: Coins, color: 'from-red-500 to-rose-500', sub: pendingInvoices.length > 0 ? 'Action required' : 'All paid' },
                  { label: 'Courses', value: courses.length, icon: BookOpen, color: 'from-emerald-500 to-teal-500', sub: 'Enrolled' },
                ].map((s) => {
                  const Icon = s.icon;
                  return (
                    <motion.div key={s.label} whileHover={{ y: -3 }}
                      className={`bg-gradient-to-br ${s.color} rounded-2xl p-5 text-white shadow-lg`}>
                      <Icon className="w-7 h-7 opacity-80 mb-3" />
                      <p className="text-3xl font-bold">{s.value}</p>
                      <p className="text-white/80 text-sm mt-1">{s.label}</p>
                      <p className="text-white/60 text-xs mt-0.5">{s.sub}</p>
                    </motion.div>
                  );
                })}
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Today's Schedule Preview */}
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Calendar className="w-4 h-4 text-blue-500" />Today's Classes</h3>
                    <button onClick={() => setStudentTab('schedule')} className="text-xs text-blue-600 hover:underline">View All →</button>
                  </div>
                  {scheduleQuery.isLoading ? (
                    <div className="space-y-3">{[1, 2].map(i => <Skeleton key={i} className="h-16" />)}</div>
                  ) : (
                    <div className="space-y-3">
                      {lectureVideos.slice(0, 3).map((l) => (
                        <div key={l.id} className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 border border-blue-100">
                          <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <Play className="w-4 h-4 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-800 truncate">{l.title}</p>
                            <p className="text-xs text-slate-500">{l.instructor} · {l.duration}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Q&A */}
                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-800 flex items-center gap-2"><MessageSquare className="w-4 h-4 text-blue-500" />My Doubts</h3>
                    <button onClick={() => setStudentTab('doubts')} className="text-xs text-blue-600 hover:underline">Ask Doubt →</button>
                  </div>
                  {doubtsQuery.isLoading ? (
                    <div className="space-y-3">{[1, 2].map(i => <Skeleton key={i} className="h-16" />)}</div>
                  ) : doubts.length === 0 ? (
                    <div className="text-center py-6 text-slate-400">
                      <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      <p className="text-sm">No doubts submitted yet</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {doubts.slice(0, 3).map((d: any) => (
                        <div key={d.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <p className="text-sm text-slate-800 truncate">{d.query?.split('\n')[0] || d.query}</p>
                          <p className="text-xs mt-1">{d.isAnswered
                            ? <span className="text-emerald-600">✓ Answered by teacher</span>
                            : <span className="text-amber-600">⏳ Waiting for answer</span>}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Fee Alert */}
              {pendingInvoices.length > 0 && (
                <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-red-800">{pendingInvoices.length} invoice{pendingInvoices.length > 1 ? 's' : ''} pending payment</p>
                    <p className="text-sm text-red-600">Please clear dues before the deadline to avoid late fees.</p>
                  </div>
                  <button onClick={() => setStudentTab('finance')}
                    className="text-xs px-4 py-2 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition">Pay Now</button>
                </motion.div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════
              TAB: COURSES & VIDEOS
          ══════════════════════════════════════════════════════ */}
          {studentTab === 'courses' && (
            <div className="space-y-5">
              {activeVideo ? (
                <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="bg-black rounded-2xl overflow-hidden">
                  <video controls autoPlay className="w-full max-h-[480px]" src={activeVideo.videoUrl}>
                    <source src={activeVideo.videoUrl} type="video/mp4" />
                  </video>
                  <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{activeVideo.title}</p>
                    </div>
                    <button onClick={() => setActiveVideo(null)} className="text-xs px-3 py-1.5 bg-white/10 rounded-lg hover:bg-white/20 transition">✕ Close</button>
                  </div>
                </motion.div>
              ) : null}

              <div className="grid md:grid-cols-2 gap-5">
                {/* Enrolled Courses */}
                {coursesQuery.isLoading ? (
                  <div className="space-y-3 md:col-span-2">{[1, 2].map(i => <Skeleton key={i} className="h-28" />)}</div>
                ) : courses.map((course: any) => (
                  <div key={course.id} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:border-blue-200 hover:shadow-md transition-all">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">{course.category}</span>
                        <h3 className="font-bold text-slate-800 mt-2">{course.name}</h3>
                        <p className="text-xs text-slate-500 mt-1">{course.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
                      <span>👨‍🏫 {course.teacherName}</span>
                      <span>· {course.duration}</span>
                    </div>
                    <div className="mb-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-slate-500">Progress</span>
                        <span className="text-xs font-bold text-blue-600">{course.progress || 65}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all" style={{ width: `${course.progress || 65}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Video List */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Play className="w-4 h-4 text-blue-500" />Course Lectures</h3>
                <div className="divide-y divide-slate-100">
                  {lectureVideos.map((v, i) => (
                    <div key={v.id} className="flex items-center gap-3 py-3 hover:bg-slate-50 rounded-xl px-2 transition cursor-pointer group" onClick={() => setActiveVideo(v)}>
                      <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-500 transition-colors">
                        <Play className="w-4 h-4 text-blue-600 group-hover:text-white transition-colors" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">{v.title}</p>
                        <p className="text-xs text-slate-500">{v.instructor} · {v.duration}</p>
                      </div>
                      <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full">{v.duration}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════
              TAB: TODAY'S SCHEDULE
          ══════════════════════════════════════════════════════ */}
          {studentTab === 'schedule' && (
            <div className="space-y-4">
              <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100">
                <p className="text-sm font-semibold text-blue-800">{format(new Date(), 'EEEE, d MMMM yyyy')}</p>
                <p className="text-xs text-blue-600 mt-0.5">{lectureVideos.length} sessions scheduled today</p>
              </div>
              {scheduleQuery.isLoading ? (
                <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-24" />)}</div>
              ) : (
                <div className="space-y-3">
                  {lectureVideos.map((l, i) => (
                    <div key={l.id} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex items-start gap-4">
                      <div className="text-center min-w-[60px]">
                        <p className="text-xs text-slate-400">Session</p>
                        <p className="text-2xl font-bold text-blue-600">{i + 1}</p>
                      </div>
                      <div className="w-px h-12 bg-slate-100" />
                      <div className="flex-1">
                        <p className="font-semibold text-slate-800">{l.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">👨‍🏫 {l.instructor} · {l.duration}</p>
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => setActiveVideo(l)} className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition font-medium">▶ Watch</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════
              TAB: ATTENDANCE
          ══════════════════════════════════════════════════════ */}
          {studentTab === 'attendance' && (
            <div className="space-y-5">
              {/* Stats */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Overall', value: `${attendancePct}%`, color: attendancePct >= 75 ? 'text-emerald-600' : 'text-red-500', bg: attendancePct >= 75 ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100' },
                  { label: 'Present Days', value: presentDays, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
                  { label: 'Pending Requests', value: corrections.filter((c: any) => c.status === 'Pending').length, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100' },
                ].map((s) => (
                  <div key={s.label} className={`rounded-2xl p-4 border text-center ${s.bg}`}>
                    <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-slate-500 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Attendance Log */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2"><Clock className="w-4 h-4 text-blue-500" />Attendance History</h3>
                  <button onClick={() => attendanceQuery.refetch()} className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg hover:bg-slate-200 transition">
                    <RefreshCw className={`w-3.5 h-3.5 ${attendanceQuery.isFetching ? 'animate-spin' : ''}`} />Refresh
                  </button>
                </div>
                {attendanceQuery.isLoading ? (
                  <div className="space-y-2">{[1, 2, 3].map(i => <Skeleton key={i} className="h-12" />)}</div>
                ) : logs.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">No attendance records yet</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {logs.map((l: any, i: number) => (
                      <div key={l.id || i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${l.status === 'Present' ? 'bg-emerald-100 text-emerald-700' : l.status === 'Late' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>{l.status}</span>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-800">{l.date}</p>
                          <p className="text-xs text-slate-400">{l.remarks}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Correction Request Form */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-4">Request Attendance Correction</h3>
                <form onSubmit={handleCorrectionSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
                      <input type="date" value={correctionDate} onChange={e => setCorrectionDate(e.target.value)}
                        max={new Date().toISOString().split('T')[0]}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Requested Status</label>
                      <select value={correctionStatus} onChange={e => setCorrectionStatus(e.target.value as any)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                        <option>Present</option><option>Late</option><option>Absent</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Reason</label>
                    <textarea value={correctionReason} onChange={e => setCorrectionReason(e.target.value)}
                      placeholder="Explain why you are requesting this correction..." rows={3}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400 transition" />
                  </div>
                  <button type="submit" disabled={submitCorrectionMutation.isPending}
                    className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold text-sm shadow hover:shadow-md hover:-translate-y-0.5 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                    {submitCorrectionMutation.isPending ? <><Loader2 className="w-4 h-4 animate-spin" />Submitting...</> : <><Send className="w-4 h-4" />Submit Correction Request</>}
                  </button>
                </form>

                {/* Pending corrections list */}
                {corrections.length > 0 && (
                  <div className="mt-5">
                    <h4 className="text-sm font-semibold text-slate-700 mb-3">My Requests</h4>
                    <div className="space-y-2">
                      {corrections.map((c: any, i: number) => (
                        <div key={c.id || i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="flex-1">
                            <p className="text-sm text-slate-800">{c.date} — <strong>{c.requestedStatus}</strong></p>
                            <p className="text-xs text-slate-400">{c.reason}</p>
                          </div>
                          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${c.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : c.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{c.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════
              TAB: DOUBTS & Q&A
          ══════════════════════════════════════════════════════ */}
          {studentTab === 'doubts' && (
            <div className="space-y-5">
              {/* Submit Doubt Form */}
              <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><PlusCircle className="w-4 h-4 text-blue-500" />Ask a Doubt</h3>
                <form onSubmit={handleCreateDoubt} className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Doubt Title</label>
                      <input value={newDoubtTitle} onChange={e => setNewDoubtTitle(e.target.value)}
                        placeholder="e.g. Attention scaling factor in Transformers"
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Course</label>
                      {coursesQuery.isLoading ? <Skeleton className="h-10" /> : (
                        <select value={newDoubtCourse} onChange={e => setNewDoubtCourse(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                          {courses.map((c: any) => <option key={c.id} value={c.name}>{c.name}</option>)}
                        </select>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Describe Your Doubt</label>
                    <textarea value={newDoubtDesc} onChange={e => setNewDoubtDesc(e.target.value)}
                      placeholder="Explain your doubt in detail..." rows={4}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400 transition" />
                  </div>
                  <button type="submit" disabled={submitDoubtMutation.isPending}
                    className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold text-sm shadow hover:shadow-md hover:-translate-y-0.5 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                    {submitDoubtMutation.isPending ? <><Loader2 className="w-4 h-4 animate-spin" />Submitting...</> : <><Send className="w-4 h-4" />Submit Doubt</>}
                  </button>
                </form>
              </div>

              {/* Doubts List */}
              {doubtsQuery.isLoading ? (
                <div className="space-y-4">{[1, 2].map(i => <Skeleton key={i} className="h-36" />)}</div>
              ) : doubts.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-slate-100">
                  <MessageSquare className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                  <p className="text-slate-500">No doubts submitted yet. Ask your first question!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {doubts.map((d: any) => {
                    const doubtId = d._id || d.id;
                    return (
                      <div key={doubtId} className={`bg-white rounded-2xl p-5 border ${d.isAnswered ? 'border-slate-100' : 'border-amber-200'} shadow-sm`}>
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <MessageSquare className="w-4 h-4 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">{d.course}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full ml-auto ${d.isAnswered ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                {d.isAnswered ? '✓ Answered' : '⏳ Pending'}
                              </span>
                            </div>
                            <p className="text-sm text-slate-700 mt-1">{d.query}</p>
                            {d.isAnswered && d.answer && (
                              <div className="mt-3 p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                                <p className="text-xs font-semibold text-emerald-700 mb-1">Teacher's Answer:</p>
                                <p className="text-sm text-slate-700">{d.answer}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════
              TAB: FEES & INVOICES
          ══════════════════════════════════════════════════════ */}
          {studentTab === 'finance' && (
            <div className="space-y-5">
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Total Invoices', value: invoices.length, bg: 'bg-blue-50 border-blue-100 text-blue-600' },
                  { label: 'Paid', value: paidInvoices.length, bg: 'bg-emerald-50 border-emerald-100 text-emerald-600' },
                  { label: 'Pending', value: pendingInvoices.length, bg: 'bg-red-50 border-red-100 text-red-600' },
                ].map((s) => (
                  <div key={s.label} className={`rounded-2xl p-4 border text-center ${s.bg}`}>
                    <p className="text-3xl font-bold">{s.value}</p>
                    <p className="text-xs text-slate-500 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>

              {invoicesQuery.isLoading ? (
                <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-28" />)}</div>
              ) : invoices.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                  <Coins className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                  <p className="text-slate-500">No invoices found for your account.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {invoices.map((inv: any) => (
                    <div key={inv.id} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:border-blue-200 transition-all">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-bold text-slate-800">{inv.invoiceNumber}</p>
                          <p className="text-sm text-slate-600 mt-0.5">{inv.courseName}</p>
                          <p className="text-xs text-slate-400 mt-1">Due: {inv.dueDate}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-slate-800">₹{inv.totalDue?.toLocaleString() || inv.amount?.toLocaleString()}</p>
                          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{inv.status}</span>
                        </div>
                      </div>
                      {inv.status === 'Pending' && (
                        <button className="mt-3 w-full py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-xs font-semibold hover:shadow-md transition-all">
                          Pay Now →
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════
              TAB: MY PROFILE
          ══════════════════════════════════════════════════════ */}
          {studentTab === 'profile' && (
            <div className="max-w-xl mx-auto">
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="h-24 bg-gradient-to-r from-blue-600 to-indigo-600" />
                <div className="px-6 pb-6 -mt-12">
                  {profileQuery.isLoading ? (
                    <div className="space-y-4 pt-4"><Skeleton className="w-20 h-20 rounded-2xl" /><Skeleton className="h-6 w-48" /></div>
                  ) : (
                    <>
                      <img src={student?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(student?.name || 'S')}&background=3b82f6&color=fff`}
                        alt="Student" className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white shadow-lg" />
                      <div className="mt-3 mb-5">
                        <h2 className="text-xl font-bold text-slate-800">{student?.name || currentUser?.name}</h2>
                        <p className="text-slate-500 text-sm">{student?.rollNumber || student?.studentId} · {student?.status}</p>
                      </div>
                      <form onSubmit={handleUpdateProfile} className="space-y-4">
                        {[
                          { label: 'Full Name', value: profileName, setter: setProfileName, type: 'text' },
                          { label: 'Email', value: profileEmail, setter: setProfileEmail, type: 'email' },
                          { label: 'Phone', value: profilePhone, setter: setProfilePhone, type: 'tel' },
                        ].map((f) => (
                          <div key={f.label}>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">{f.label}</label>
                            <input type={f.type} value={f.value} onChange={e => f.setter(e.target.value)}
                              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition" />
                          </div>
                        ))}
                        <button type="submit" disabled={updateProfileMutation.isPending}
                          className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold text-sm shadow hover:shadow-md hover:-translate-y-0.5 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
                          {updateProfileMutation.isPending ? <><Loader2 className="w-4 h-4 animate-spin" />Saving...</> : 'Save Profile'}
                        </button>
                      </form>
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
