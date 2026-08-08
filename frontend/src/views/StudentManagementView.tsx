import React, { useState } from 'react';
import {
  GraduationCap, Plus, Search, CalendarCheck, BookOpen,
  FileText, CheckCircle2, User, KeyRound, Upload, Trash2, X,
  IndianRupee, CreditCard, ChevronLeft, ChevronRight,
  Mail, Phone, Shield, Clock, History, BookMarked, ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Student, Course, Batch } from '../types';

interface StudentManagementViewProps {
  students: Student[];
  courses: Course[];
  batches: Batch[];
  onAddStudent: (newStu: Omit<Student, 'id' | 'rollNumber' | 'timeline' | 'documents' | 'feeHistory' | 'attendancePercentage'>) => void;
  onUpdateStudentStatus: (studentId: string, status: Student['status']) => void;
  onDeleteStudent: (studentId: string) => void;
  onAddStudentTimeline?: (studentId: string, action: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
  onUploadStudentDocument?: (studentId: string, fileName: string, size: string) => void;
  onMarkAttendance?: (studentId: string, status: 'Present' | 'Absent' | 'Late') => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

type ProfileTab = 'overview' | 'course' | 'admission' | 'attendance' | 'fees' | 'history';

export const StudentManagementView: React.FC<StudentManagementViewProps> = ({
  students,
  courses,
  batches,
  onAddStudent,
  onUpdateStudentStatus,
  onDeleteStudent,
  onAddStudentTimeline,
  onUploadStudentDocument,
  onMarkAttendance,
  showToast
}) => {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [profileTab, setProfileTab] = useState<ProfileTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('All');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('All');
  const [isRegisterFormOpen, setIsRegisterFormOpen] = useState(false);

  // New Student Registration Form State
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regParentName, setRegParentName] = useState('');
  const [regParentEmail, setRegParentEmail] = useState('');
  const [regParentPhone, setRegParentPhone] = useState('');
  const [regCourseId, setRegCourseId] = useState(courses[0]?.id || 'CRS-001');
  const [regBatchId, setRegBatchId] = useState(batches[0]?.id || 'BAT-001');
  const [regAdmissionDate, setRegAdmissionDate] = useState(new Date().toISOString().split('T')[0]);

  // Fee payment state inside profile
  const [isPayFeeFormOpen, setIsPayFeeFormOpen] = useState(false);
  const [payFeeAmount, setPayFeeAmount] = useState(15000);
  const [payFeeMethod, setPayFeeMethod] = useState('UPI / QR Code');

  // Document uploader state
  const [uploadDocName, setUploadDocName] = useState('');

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.rollNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCourse = selectedCourseFilter === 'All' || s.courseId === selectedCourseFilter;
    const matchesStatus = selectedStatusFilter === 'All' || s.status === selectedStatusFilter;
    return matchesSearch && matchesCourse && matchesStatus;
  });

  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'Active').length;
  const avgAttendance = parseFloat(
    (students.reduce((acc, curr) => acc + curr.attendancePercentage, 0) / (students.length || 1)).toFixed(1)
  );

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail) {
      showToast('Validation Error', 'Student Full Name and Email are required.', 'error');
      return;
    }
    onAddStudent({
      name: regName,
      email: regEmail,
      phone: regPhone || '+91 98765 00000',
      admissionDate: regAdmissionDate,
      status: 'Active',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      parentName: regParentName || 'N/A',
      parentEmail: regParentEmail || regEmail,
      parentPhone: regParentPhone || regPhone || '+91 98765 00000',
      courseId: regCourseId,
      batchId: regBatchId
    });
    setIsRegisterFormOpen(false);
    setRegName(''); setRegEmail(''); setRegPhone('');
    setRegParentName(''); setRegParentEmail(''); setRegParentPhone('');
    showToast('Registration Complete', `Admitted ${regName} into cohort batch.`, 'success');
  };

  const handleRecordFeePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    const newPayment = {
      id: `F-${Date.now().toString().slice(-4)}`,
      amount: Number(payFeeAmount),
      date: new Date().toISOString().split('T')[0],
      paymentMethod: payFeeMethod,
      status: 'Paid' as const,
      invoiceNumber: `INV-2026-${Math.floor(100 + Math.random() * 900)}`
    };
    const updatedFeeHistory = [newPayment, ...(selectedStudent.feeHistory || [])];
    setSelectedStudent({ ...selectedStudent, feeHistory: updatedFeeHistory });
    if (onAddStudentTimeline) {
      onAddStudentTimeline(selectedStudent.id, `Fee payment of ₹${payFeeAmount.toLocaleString()} via ${payFeeMethod}`, 'success');
    }
    setIsPayFeeFormOpen(false);
    showToast('Payment Recorded', `Logged ₹${payFeeAmount.toLocaleString()} for ${selectedStudent.name}.`, 'success');
  };

  const handleDocUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !uploadDocName) return;
    if (onUploadStudentDocument) onUploadStudentDocument(selectedStudent.id, uploadDocName, '1.4 MB');
    const newDoc = { id: Date.now().toString(), name: uploadDocName, type: 'pdf', size: '1.4 MB', uploadedAt: new Date().toISOString().split('T')[0] };
    setSelectedStudent({ ...selectedStudent, documents: [...(selectedStudent.documents || []), newDoc] });
    setUploadDocName('');
    showToast('Document Uploaded', `"${uploadDocName}" uploaded for ${selectedStudent.name}.`, 'success');
  };

  const getStatusBadgeClass = (status: Student['status']) => {
    switch (status) {
      case 'Active': return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
      case 'Suspended': return 'bg-rose-50 text-rose-700 border-rose-200/80';
      case 'Graduated': return 'bg-purple-50 text-purple-700 border-purple-200/80';
      case 'Pending': return 'bg-amber-50 text-amber-700 border-amber-200/80';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const profileTabDefs: { id: ProfileTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'course', label: 'Course Details' },
    { id: 'admission', label: 'Admission Info' },
    { id: 'attendance', label: 'Attendance' },
    { id: 'fees', label: 'Fees & Payments' },
    { id: 'history', label: 'History & Login' },
  ];

  return (
    <div className="space-y-5 text-xs animate-fade-in">

      {/* ── HEADER BANNER ── */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-800">Student Management</h1>
            <p className="text-slate-500 text-[11px] mt-0.5">
              Register students · Profiles · Attendance · Fee records · Portal login
            </p>
          </div>
        </div>
        <button
          onClick={() => { setIsRegisterFormOpen(v => !v); setSelectedStudent(null); }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5"
        >
          {isRegisterFormOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isRegisterFormOpen ? 'Cancel Registration' : 'New Student Registration'}
        </button>
      </div>

      {/* ── KPI CARDS ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Enrolled', value: totalStudents, sub: 'All registrations', icon: <User className="w-4 h-4 text-blue-600" />, color: 'text-slate-800' },
          { label: 'Active Candidates', value: activeStudents, sub: 'Currently attending', icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />, color: 'text-emerald-600' },
          { label: 'Avg Attendance', value: `${avgAttendance}%`, sub: 'Institution-wide', icon: <CalendarCheck className="w-4 h-4 text-purple-600" />, color: 'text-purple-600' },
          { label: 'Active Programs', value: courses.length, sub: `${batches.length} cohort batches`, icon: <BookOpen className="w-4 h-4 text-amber-600" />, color: 'text-slate-800' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm">
            <div className="flex justify-between items-start text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              <span>{kpi.label}</span>
              {kpi.icon}
            </div>
            <div className={`text-2xl font-extrabold mt-2 ${kpi.color}`}>{kpi.value}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* ── REGISTER STUDENT INLINE FORM ── */}
      <AnimatePresence>
        {isRegisterFormOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="bg-white border border-blue-200/60 rounded-2xl shadow-sm p-6 space-y-4"
          >
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <GraduationCap className="w-5 h-5 text-blue-600" />
              <h2 className="font-bold text-sm text-slate-800">Student Registration & Admission Form</h2>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Full Name *</label>
                  <input type="text" required placeholder="e.g. Sarah Jenkins" value={regName}
                    onChange={e => setRegName(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold text-slate-800 bg-slate-50" />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Email Address *</label>
                  <input type="email" required placeholder="sarah.j@vellisii.edu" value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono bg-slate-50" />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Phone Number</label>
                  <input type="text" placeholder="+91 98765 43210" value={regPhone}
                    onChange={e => setRegPhone(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono bg-slate-50" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Enrol Program Course *</label>
                  <select value={regCourseId} onChange={e => setRegCourseId(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold bg-slate-50">
                    {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Assign Cohort Batch *</label>
                  <select value={regBatchId} onChange={e => setRegBatchId(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold bg-slate-50">
                    {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Admission Date *</label>
                  <input type="date" value={regAdmissionDate} onChange={e => setRegAdmissionDate(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono bg-slate-50" />
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3">
                <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider">Guardian / Parent Information</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input type="text" placeholder="Guardian Full Name" value={regParentName}
                    onChange={e => setRegParentName(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none bg-white" />
                  <input type="email" placeholder="Guardian Email Address" value={regParentEmail}
                    onChange={e => setRegParentEmail(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono bg-white" />
                  <input type="text" placeholder="Guardian Phone Number" value={regParentPhone}
                    onChange={e => setRegParentPhone(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono bg-white" />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setIsRegisterFormOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition-colors">
                  Complete Registration
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MAIN CONTENT: FULL WIDTH LIST OR FULL WIDTH PROFILE ── */}
      <AnimatePresence mode="wait">
        {!selectedStudent ? (
          <motion.div
            key="student-list"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="w-full space-y-4"
          >
            {/* Filters */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search student by name, roll number, or email..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <select value={selectedCourseFilter} onChange={e => setSelectedCourseFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl px-3 py-2 focus:outline-none">
                    <option value="All">All Courses</option>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  {['All', 'Active', 'Suspended', 'Graduated'].map(s => (
                    <button key={s} onClick={() => setSelectedStatusFilter(s)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${selectedStatusFilter === s ? 'bg-slate-900 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Student Cards Grid */}
            {filteredStudents.length === 0 ? (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-400 shadow-sm">
                No students match your search filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredStudents.map(s => {
                  const courseObj = courses.find(c => c.id === s.courseId);
                  return (
                    <div
                      key={s.id}
                      onClick={() => { setSelectedStudent(s); setProfileTab('overview'); setIsRegisterFormOpen(false); }}
                      className="bg-white border border-slate-200/80 hover:border-blue-400 rounded-2xl p-4 shadow-sm hover:shadow-md cursor-pointer transition-all flex flex-col justify-between space-y-3 group"
                    >
                      <div className="flex items-start gap-3">
                        <img src={s.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} alt={s.name}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0 group-hover:scale-105 transition-transform" />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-slate-800 text-xs truncate group-hover:text-blue-600 transition-colors">{s.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">Roll: {s.rollNumber}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5 truncate">{courseObj?.name || 'Computer Science AI Track'}</div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${getStatusBadgeClass(s.status)}`}>
                          {s.status}
                        </span>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                          <span>View Details</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="student-profile"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full space-y-4"
          >
            {/* Profile Header Card */}
            <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 relative overflow-hidden shadow-lg">
              <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-400 via-indigo-500 to-transparent pointer-events-none" />
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setSelectedStudent(null)}
                    className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center border border-white/10 shrink-0 cursor-pointer"
                    title="Back to Student List"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <img
                    src={selectedStudent.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                    alt={selectedStudent.name}
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-white/20 shadow-lg shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-extrabold text-white">{selectedStudent.name}</h2>
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${getStatusBadgeClass(selectedStudent.status)}`}>
                        {selectedStudent.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-slate-300">
                      <span className="font-mono bg-white/10 px-2 py-0.5 rounded">Roll: {selectedStudent.rollNumber}</span>
                      <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-slate-400" />{selectedStudent.email}</span>
                      <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" />{selectedStudent.phone}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    onClick={() => setSelectedStudent(null)}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition-all border border-white/10 flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to All Students
                  </button>
                  <button onClick={() => setSelectedStudent(null)} className="text-slate-400 hover:text-white p-1 z-10 ml-1">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

              {/* Sub-Tab Navigation */}
              <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
                <div className="flex bg-slate-50 border-b border-slate-200/80 overflow-x-auto">
                  {profileTabDefs.map(t => (
                    <button
                      key={t.id}
                      onClick={() => setProfileTab(t.id)}
                      className={`px-4 py-3 text-xs font-bold whitespace-nowrap transition-all cursor-pointer border-b-2 ${profileTab === t.id ? 'border-blue-500 text-blue-600 bg-white' : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-white/60'}`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {/* Tab Content */}
                <div className="p-5 space-y-4 max-h-[calc(100vh-26rem)] overflow-y-auto">

                  {/* ── TAB: OVERVIEW ── */}
                  {profileTab === 'overview' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-2.5">
                          <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider block">Candidate Details</span>
                          {[
                            ['Full Name', selectedStudent.name],
                            ['Student Email', selectedStudent.email],
                            ['Phone Number', selectedStudent.phone],
                            ['Admission Date', selectedStudent.admissionDate],
                          ].map(([label, val]) => (
                            <div key={label} className="flex justify-between text-xs">
                              <span className="text-slate-500">{label}:</span>
                              <span className="font-bold text-slate-800 text-right max-w-[60%] break-all">{val}</span>
                            </div>
                          ))}
                        </div>
                        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-2.5">
                          <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider block">Guardian / Parent</span>
                          {[
                            ['Guardian Name', selectedStudent.parentName],
                            ['Guardian Email', selectedStudent.parentEmail],
                            ['Guardian Phone', selectedStudent.parentPhone],
                          ].map(([label, val]) => (
                            <div key={label} className="flex justify-between text-xs">
                              <span className="text-slate-500">{label}:</span>
                              <span className="font-bold text-slate-800 text-right max-w-[60%] break-all">{val}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3">
                        <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider block">Enrolment Status</span>
                        <div className="flex gap-2">
                          {['Active', 'Suspended', 'Graduated'].map(st => (
                            <button key={st}
                              onClick={() => {
                                onUpdateStudentStatus(selectedStudent.id, st as any);
                                setSelectedStudent({ ...selectedStudent, status: st as any });
                                showToast('Status Updated', `Student status set to ${st}.`, 'info');
                              }}
                              className={`flex-1 py-2 rounded-xl font-bold border text-xs transition-all cursor-pointer ${selectedStudent.status === st ? 'bg-slate-900 text-white border-slate-800' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex justify-end pt-1 border-t border-slate-100">
                        <button
                          onClick={() => { onDeleteStudent(selectedStudent.id); setSelectedStudent(null); showToast('Student Removed', 'Student record deleted.', 'info'); }}
                          className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-xl flex items-center gap-1.5 cursor-pointer text-xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete Student
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ── TAB: COURSE DETAILS ── */}
                  {profileTab === 'course' && (() => {
                    const cObj = courses.find(c => c.id === selectedStudent.courseId) || courses[0];
                    const bObj = batches.find(b => b.id === selectedStudent.batchId) || batches[0];
                    return (
                      <div className="space-y-4">
                        <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded">Enrolled Course</span>
                              <h3 className="text-sm font-extrabold text-slate-800 mt-2">{cObj?.name || 'Computer Science AI Track'}</h3>
                              <p className="text-slate-500 text-[11px] mt-0.5 leading-relaxed">{cObj?.description || 'Core Artificial Intelligence & Software Systems'}</p>
                            </div>
                            <span className="font-mono text-xs font-bold text-slate-500 bg-white px-2 py-1 rounded-lg border border-slate-200">{cObj?.code || 'CRS-001'}</span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-200/60">
                            <div><span className="text-[10px] text-slate-400 block">Batch Cohort:</span><strong className="text-slate-800 text-xs">{bObj?.name || 'Batch Alpha 2026'}</strong></div>
                            <div><span className="text-[10px] text-slate-400 block">Duration:</span><strong className="text-slate-800 text-xs">{cObj?.duration || '12 Months'}</strong></div>
                            <div><span className="text-[10px] text-slate-400 block">Tuition Fees:</span><strong className="text-emerald-700 font-mono text-xs">₹{(cObj?.fees || 15000).toLocaleString()}</strong></div>
                            <div><span className="text-[10px] text-slate-400 block">Progress:</span><strong className="text-blue-600 text-xs">{cObj?.progress || 45}%</strong></div>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Enrolled Subjects</span>
                            <div className="flex flex-wrap gap-1.5">
                              {(cObj?.subjects || ['Artificial Intelligence', 'Full Stack Development', 'Database Systems']).map((sub, i) => (
                                <span key={i} className="bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg text-xs font-medium">{sub}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* ── TAB: ADMISSION INFO ── */}
                  {profileTab === 'admission' && (
                    <div className="space-y-4">
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3">
                        <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider block">Admission Record</span>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          {[
                            ['Admission Ref ID', `ADM-${selectedStudent.id}`],
                            ['Official Date', selectedStudent.admissionDate],
                            ['Academic Term', 'Summer 2026'],
                            ['Enrolment Type', 'Regular Full-Time'],
                          ].map(([label, val]) => (
                            <div key={label}>
                              <span className="text-slate-400 block text-[10px]">{label}:</span>
                              <strong className="text-slate-800 font-mono">{val}</strong>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider">Uploaded Documents ({selectedStudent.documents?.length || 0})</span>
                        </div>
                        <div className="space-y-2">
                          {selectedStudent.documents && selectedStudent.documents.length > 0 ? (
                            selectedStudent.documents.map(doc => (
                              <div key={doc.id} className="flex justify-between items-center bg-white p-3 rounded-lg border border-slate-200">
                                <div className="flex items-center gap-2">
                                  <FileText className="w-4 h-4 text-blue-500" />
                                  <span className="font-bold text-slate-800 text-xs">{doc.name}</span>
                                </div>
                                <span className="text-slate-400 font-mono text-[10px]">{doc.size} · {doc.uploadedAt}</span>
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-4 text-slate-400 text-xs">No documents uploaded yet.</div>
                          )}
                        </div>
                        <form onSubmit={handleDocUpload} className="flex gap-2 pt-2 border-t border-slate-200">
                          <input type="text" required placeholder="Document title (e.g. Identity Proof)" value={uploadDocName}
                            onChange={e => setUploadDocName(e.target.value)}
                            className="flex-1 border border-slate-200 rounded-xl px-3 py-2 bg-white outline-none text-xs" />
                          <button type="submit" className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-1 text-xs cursor-pointer">
                            <Upload className="w-3.5 h-3.5" /> Upload
                          </button>
                        </form>
                      </div>
                    </div>
                  )}

                  {/* ── TAB: ATTENDANCE ── */}
                  {profileTab === 'attendance' && (
                    <div className="space-y-4">
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Attendance Rate</span>
                            <div className={`text-3xl font-extrabold mt-1 ${selectedStudent.attendancePercentage >= 75 ? 'text-emerald-600' : 'text-rose-600'}`}>
                              {selectedStudent.attendancePercentage}%
                            </div>
                            <span className="text-[11px] text-slate-500">Institutional minimum is 75%</span>
                          </div>
                          <div className="w-16 h-16 rounded-full flex items-center justify-center border-4 font-extrabold text-sm"
                            style={{ borderColor: selectedStudent.attendancePercentage >= 75 ? '#10b981' : '#f43f5e', color: selectedStudent.attendancePercentage >= 75 ? '#10b981' : '#f43f5e' }}>
                            {selectedStudent.attendancePercentage}%
                          </div>
                        </div>
                      </div>
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3">
                        <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider block">Mark Today's Attendance</span>
                        <div className="flex gap-3">
                          {['Present', 'Absent', 'Late'].map(st => (
                            <button key={st}
                              onClick={() => { if (onMarkAttendance) onMarkAttendance(selectedStudent.id, st as any); showToast('Attendance Marked', `${selectedStudent.name} marked as ${st}.`, 'success'); }}
                              className={`flex-1 py-2.5 rounded-xl font-bold border text-xs transition-all cursor-pointer ${st === 'Present' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' : st === 'Absent' ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100' : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'}`}>
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── TAB: FEES & PAYMENTS ── */}
                  {profileTab === 'fees' && (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider">Tuition Fee History</span>
                        <button onClick={() => setIsPayFeeFormOpen(v => !v)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-1 cursor-pointer text-xs">
                          <CreditCard className="w-3.5 h-3.5" />
                          {isPayFeeFormOpen ? 'Cancel' : 'Record Fee Receipt'}
                        </button>
                      </div>

                      <AnimatePresence>
                        {isPayFeeFormOpen && (
                          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                            className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-3">
                            <form onSubmit={handleRecordFeePayment} className="space-y-3">
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="block font-bold text-slate-600 mb-1 text-[11px]">Amount (₹ INR) *</label>
                                  <input type="number" required value={payFeeAmount} onChange={e => setPayFeeAmount(Number(e.target.value))}
                                    className="w-full border border-emerald-200 rounded-xl px-3 py-2 outline-none font-mono font-bold bg-white text-xs" />
                                </div>
                                <div>
                                  <label className="block font-bold text-slate-600 mb-1 text-[11px]">Payment Method *</label>
                                  <select value={payFeeMethod} onChange={e => setPayFeeMethod(e.target.value)}
                                    className="w-full border border-emerald-200 rounded-xl px-3 py-2 outline-none font-bold bg-white text-xs">
                                    <option>UPI / QR Code</option>
                                    <option>Bank Transfer / NEFT</option>
                                    <option>Cash Desk Entry</option>
                                    <option>Credit / Debit Card</option>
                                  </select>
                                </div>
                              </div>
                              <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setIsPayFeeFormOpen(false)}
                                  className="px-3 py-1.5 border border-slate-200 rounded-xl font-bold bg-white text-slate-600 hover:bg-slate-50 text-xs">Cancel</button>
                                <button type="submit"
                                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs cursor-pointer">
                                  Save Payment
                                </button>
                              </div>
                            </form>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="space-y-2">
                        {selectedStudent.feeHistory && selectedStudent.feeHistory.length > 0 ? (
                          selectedStudent.feeHistory.map(fee => (
                            <div key={fee.id} className="flex justify-between items-center bg-slate-50 border border-slate-100 p-3.5 rounded-xl">
                              <div>
                                <div className="font-bold text-slate-800 text-xs">Invoice: {fee.invoiceNumber}</div>
                                <div className="text-slate-400 text-[10px]">{fee.date} · {fee.paymentMethod}</div>
                              </div>
                              <div className="text-right">
                                <div className="font-mono font-extrabold text-emerald-600">₹{fee.amount.toLocaleString()}</div>
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">{fee.status}</span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8 text-slate-400 text-xs">No fee payment history logged yet.</div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ── TAB: HISTORY & LOGIN ── */}
                  {profileTab === 'history' && (
                    <div className="space-y-4">
                      <div className="bg-slate-900 text-white rounded-xl p-4 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider">Student Portal Login</span>
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full font-bold">Portal Active</span>
                        </div>
                        <div>
                          <div className="text-slate-400 text-[10px]">Portal Login Email:</div>
                          <div className="font-mono font-bold text-white text-sm">{selectedStudent.email}</div>
                        </div>
                        <button
                          onClick={() => showToast('Password Reset', `Sent password reset link to ${selectedStudent.email}.`, 'info')}
                          className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-lg flex items-center gap-1.5 text-xs cursor-pointer w-full justify-center">
                          <KeyRound className="w-3.5 h-3.5" /> Send Password Reset Email
                        </button>
                      </div>

                      <div className="space-y-2">
                        <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider block">Activity Timeline</span>
                        {selectedStudent.timeline && selectedStudent.timeline.length > 0 ? (
                          selectedStudent.timeline.map(item => (
                            <div key={item.id} className="flex justify-between items-center bg-slate-50 border border-slate-100 p-3.5 rounded-xl">
                              <div>
                                <div className="font-bold text-slate-800 text-xs">{item.action}</div>
                                <div className="text-slate-400 text-[10px]">By {item.by}</div>
                              </div>
                              <span className="font-mono text-slate-400 text-[10px] text-right">{item.date}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-6 text-slate-400 text-xs">No activity history recorded yet.</div>
                        )}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

    </div>
  );
};
