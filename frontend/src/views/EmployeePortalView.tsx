import React, { useState } from 'react';
import {
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  Clock,
  Coins,
  MessageSquare,
  Bell,
  FileText,
  Lock,
  User,
  PlusCircle,
  CheckCircle,
  AlertCircle,
  XCircle,
  Download,
  Send,
  Upload,
  Briefcase,
  Layers,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Student, Course, Batch, Teacher, Employee, Lecture, NotificationAnnouncement, AttendanceCorrection, DailyWorkNote } from '../types';

interface EmployeePortalViewProps {
  teachers: Teacher[];
  employees: Employee[];
  students: Student[];
  courses: Course[];
  batches: Batch[];
  lectures: Lecture[];
  notifications: NotificationAnnouncement[];
  corrections: AttendanceCorrection[];
  onApproveCorrection: (id: string) => void;
  onRejectCorrection: (id: string) => void;
  onAddLecture: (newLec: Omit<Lecture, 'id'>) => void;
  onAddNotification: (newNotif: Omit<NotificationAnnouncement, 'id' | 'timestamp' | 'sender'>) => void;
  onMarkAttendance: (studentId: string, status: 'Present' | 'Absent' | 'Late') => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
  currentUser?: any;
  onUpdateEmployee?: (id: string, updates: Partial<Employee>) => void;
  dailyWorkNotes?: DailyWorkNote[];
  onAddDailyWorkNote?: (note: DailyWorkNote) => void;
}

export const EmployeePortalView: React.FC<EmployeePortalViewProps> = ({
  teachers,
  employees,
  students,
  courses,
  batches,
  lectures,
  notifications,
  corrections,
  onApproveCorrection,
  onRejectCorrection,
  onAddLecture,
  onAddNotification,
  onMarkAttendance,
  showToast,
  currentUser,
  onUpdateEmployee,
  dailyWorkNotes,
  onAddDailyWorkNote
}) => {
  const loggedInTeacher = teachers.find(t =>
    t.email?.toLowerCase() === currentUser?.email?.toLowerCase() ||
    (currentUser?.name && t.name.toLowerCase() === currentUser.name.toLowerCase())
  );
  const loggedInEmployee = employees.find(e =>
    e.email?.toLowerCase() === currentUser?.email?.toLowerCase() ||
    e.id?.toLowerCase() === currentUser?.id?.toLowerCase() ||
    (currentUser?.name && e.name.toLowerCase() === currentUser.name.toLowerCase()) ||
    (currentUser?.name && (e.name.toLowerCase().includes(currentUser.name.toLowerCase()) || currentUser.name.toLowerCase().includes(e.name.toLowerCase())))
  );

  const isTeacherMode = !!loggedInTeacher || currentUser?.role === 'Teacher';
  
  const activeTeacher = loggedInTeacher || teachers[0];
  const activeEmployee = loggedInEmployee || (currentUser ? {
    id: currentUser.id || 'EMP-DYNAMIC',
    empCode: currentUser.id || 'EMP-DYNAMIC',
    name: currentUser.name || 'Staff Member',
    email: currentUser.email || '',
    phone: currentUser.phone || '',
    role: currentUser.role || 'Academic Counselor',
    department: currentUser.department || 'Operations',
    salary: 45000,
    joinDate: new Date().toISOString().split('T')[0],
    workShift: 'Morning (09:00 AM - 05:00 PM)',
    systemRole: currentUser.role || 'Employee',
    emergencyContactName: 'Primary Contact',
    emergencyContactPhone: currentUser.phone || '',
    status: 'Active',
    avatar: currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    leaveRequests: [],
    dailyWorkNotes: []
  } as Employee : employees[0]);

  // Active user details depending on logged-in currentUser or role selection
  const userDisplayName = currentUser?.name || (isTeacherMode ? activeTeacher.name : activeEmployee.name);
  const userEmail = currentUser?.email || (isTeacherMode ? activeTeacher.email : activeEmployee.email);
  const userPhone = currentUser?.phone || (isTeacherMode ? activeTeacher.phone : activeEmployee.phone);
  const userDepartment = currentUser?.department || (isTeacherMode ? activeTeacher.department : activeEmployee.department);
  const userRoleTitle = currentUser?.role || (isTeacherMode ? 'Teacher' : activeEmployee.role);
  const userSalary = (isTeacherMode ? activeTeacher.salary : activeEmployee.salary) || '$45,000/yr';
  const numericSalary = typeof userSalary === 'number' ? userSalary : parseInt(String(userSalary).replace(/[^0-9]/g, '') || '45000', 10);
  const userAvatar = currentUser?.avatar || (isTeacherMode ? activeTeacher.avatar : activeEmployee.avatar);

  // Tab state for Employee view
  const [employeeTab, setEmployeeTab] = useState<'dashboard' | 'attendance' | 'leave' | 'salary' | 'materials' | 'student-attendance' | 'doubts' | 'work-notes' | 'profile'>('dashboard');

  // Attendance Check-In / Check-Out Punch State
  const [dutyNotes, setDutyNotes] = useState('');
  const [attendanceLogs, setAttendanceLogs] = useState<Array<{
    id: string;
    date: string;
    checkIn: string;
    checkOut: string;
    status: 'Present' | 'Late' | 'Absent';
    notes: string;
  }>>([]);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayLog = attendanceLogs.find(l => l.date === todayStr);

  const handlePunchIn = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const isLate = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 15);
    const newLog = {
      id: `ATT-${Date.now().toString().slice(-4)}`,
      date: todayStr,
      checkIn: timeStr,
      checkOut: '--:--',
      status: isLate ? ('Late' as const) : ('Present' as const),
      notes: dutyNotes || (isLate ? 'Checked in after 09:15 AM threshold.' : 'Normal shift check-in.')
    };

    setAttendanceLogs(prev => [newLog, ...prev.filter(l => l.date !== todayStr)]);
    showToast('Attendance Checked In', `Check-in recorded at ${timeStr} [Status: ${isLate ? 'Late' : 'Present'}].`, isLate ? 'info' : 'success');
  };

  const handlePunchOut = () => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setAttendanceLogs(prev => prev.map(l => {
      if (l.date === todayStr) {
        return {
          ...l,
          checkOut: timeStr,
          notes: l.notes ? `${l.notes} (Checked out at ${timeStr})` : `Checked out at ${timeStr}`
        };
      }
      return l;
    }));
    showToast('Attendance Checked Out', `Check-out recorded at ${timeStr}. Duty cycle completed!`, 'success');
  };

  // Form States
  // Daily Work Notes State
  const [noteDate, setNoteDate] = useState(new Date().toISOString().split('T')[0]);
  const [noteTasks, setNoteTasks] = useState('');
  const [noteHours, setNoteHours] = useState(8);
  const [noteBlockers, setNoteBlockers] = useState('');
  const [localWorkNotes, setLocalWorkNotes] = useState<DailyWorkNote[]>(activeEmployee?.dailyWorkNotes || []);

  // Form States
  // Apply Leave
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveStart, setLeaveStart] = useState('');
  const [leaveEnd, setLeaveEnd] = useState('');
  const [leaveDays, setLeaveDays] = useState(1);
  const [localLeaves, setLocalLeaves] = useState<Array<{ id: string; reason: string; start: string; end: string; days: number; status: string }>>([]);

  // Upload Materials
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialType, setMaterialType] = useState('Lecture PDF');
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || 'CRS-001');
  const [uploadedFilesList, setUploadedFilesList] = useState<Array<{ id: string; name: string; course: string; type: string; date: string }>>([]);

  // Schedule Lecture
  const [newLectureTitle, setNewLectureTitle] = useState('');
  const [newLectureSubject, setNewLectureSubject] = useState('Deep Neural Networks');
  const [newLectureTime, setNewLectureTime] = useState('09:00 AM - 10:30 AM');
  const [newLectureDay, setNewLectureDay] = useState('Monday');
  const [newLectureClassroom, setNewLectureClassroom] = useState('Hall A (Ground Floor)');

  // Send announcement state
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementContent, setAnnouncementContent] = useState('');
  const [announcementTarget, setAnnouncementTarget] = useState<'Students' | 'Teachers' | 'Employees' | 'All'>('Students');

  // Interactive Doubts answering list
  const [doubtList, setDoubtList] = useState([
    { id: 'D-1', student: 'Sarah Jenkins', course: 'Advanced AI & Deep Learning', query: 'Why do we divide by the square root of key dimension in dot-product attention?', isAnswered: true, answer: 'Yes, exactly! As d_k grows large, the softmax function gets pushed into regions with extremely small gradients.' },
    { id: 'D-2', student: 'Marcus Chen', course: 'Advanced AI & Deep Learning', query: 'Is learning rate decay critical when training with AdamW, or does its internal adaptive momentum handle optimization sufficiently?', isAnswered: false, answer: '' }
  ]);
  const [currentDoubtReply, setCurrentDoubtReply] = useState('');
  const [replyingDoubtId, setReplyingDoubtId] = useState<string | null>(null);

  // Profile Form state
  const [profileName, setProfileName] = useState(userDisplayName);
  const [profileEmail, setProfileEmail] = useState(userEmail);
  const [profilePhone, setProfilePhone] = useState(userPhone);

  // Sync profile forms when switching active employee/teacher
  React.useEffect(() => {
    setProfileName(userDisplayName);
    setProfileEmail(userEmail);
    setProfilePhone(userPhone);
  }, [userDisplayName, userEmail, userPhone]);

  // Tasks dataset
  const employeeTasks = [
    { id: 1, text: 'Perform course vetting interviews for Sarah Jenkins', status: 'Completed', deadline: 'Today 11:00 AM' },
    { id: 2, text: 'Review academic grading distribution curves', status: 'Pending', deadline: 'Tomorrow 05:00 PM' },
    { id: 3, text: 'Validate monthly staff salary payroll dispatch receipts', status: 'Pending', deadline: 'Jul 20' }
  ];

  const handleDailyNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTasks.trim()) {
      showToast('Error', 'Please describe the tasks completed today.', 'error');
      return;
    }
    const targetEmpId = activeEmployee?.id || loggedInEmployee?.id || 'EMP-001';
    const newNote: DailyWorkNote = {
      id: `DWN-${Date.now()}`,
      employeeId: targetEmpId,
      employeeName: userDisplayName,
      date: noteDate,
      tasksCompleted: noteTasks,
      hoursWorked: Number(noteHours) || 8,
      blockers: noteBlockers.trim() || 'None',
      status: 'Submitted',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    const currentNotes = activeEmployee?.dailyWorkNotes || localWorkNotes;
    const updatedNotes = [newNote, ...currentNotes.filter(n => n.id !== newNote.id)];
    setLocalWorkNotes(updatedNotes);
    if (activeEmployee) {
      activeEmployee.dailyWorkNotes = updatedNotes;
    }
    if (onAddDailyWorkNote) {
      onAddDailyWorkNote(newNote);
    }
    if (onUpdateEmployee) {
      onUpdateEmployee(targetEmpId, { dailyWorkNotes: updatedNotes });
    }
    setNoteTasks('');
    setNoteBlockers('');
    showToast('Work Notes Logged', `Daily work note for ${noteDate} submitted for manager review.`, 'success');
  };

  const handleApplyLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveReason.trim() || !leaveStart || !leaveEnd) {
      showToast('Error', 'Please fill in all leave request inputs.', 'error');
      return;
    }
    const newLeave = {
      id: `LR-${Date.now()}`,
      reason: leaveReason,
      start: leaveStart,
      end: leaveEnd,
      days: leaveDays || 1,
      status: 'Pending'
    };
    setLocalLeaves([newLeave, ...localLeaves]);
    setLeaveReason('');
    setLeaveStart('');
    setLeaveEnd('');
    setLeaveDays(1);
    showToast('Leave Applied', 'Your leave request is queued for Super Admin review.', 'success');
  };

  const handleUploadMaterialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!materialTitle.trim()) {
      showToast('Error', 'Please specify a study document name.', 'error');
      return;
    }
    const targetCourse = courses.find(c => c.id === selectedCourseId);
    const newFile = {
      id: `FL-${Date.now()}`,
      name: materialTitle,
      course: targetCourse?.name || 'Advanced AI',
      type: materialType,
      date: '2026-07-16'
    };
    setUploadedFilesList([newFile, ...uploadedFilesList]);
    setMaterialTitle('');
    showToast('Document Synced', 'Lecture materials uploaded to student download lockers.', 'success');
  };

  const handleAddLectureSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLectureTitle.trim()) {
      showToast('Error', 'Please enter a valid lecture title.', 'error');
      return;
    }
    onAddLecture({
      title: newLectureTitle,
      subject: newLectureSubject,
      teacherName: userDisplayName,
      meetingLink: 'https://zoom.us/j/9842103289',
      classroom: newLectureClassroom,
      time: newLectureTime,
      day: newLectureDay,
      materials: []
    });
    setNewLectureTitle('');
    showToast('Lecture Scheduled', 'Syllabus schedule updated and synced on student calendars.', 'success');
  };

  const handleSendAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle.trim() || !announcementContent.trim()) {
      showToast('Error', 'Please enter a title and content.', 'error');
      return;
    }
    onAddNotification({
      title: announcementTitle,
      content: announcementContent,
      target: announcementTarget,
      channels: ['In-App']
    });
    setAnnouncementTitle('');
    setAnnouncementContent('');
    showToast('Announcement Posted', `Sent in-app message to targeted ${announcementTarget} list.`, 'success');
  };

  const handleDoubtReplySubmit = (id: string) => {
    if (!currentDoubtReply.trim()) return;
    setDoubtList(prev => prev.map(d => {
      if (d.id === id) {
        return { ...d, isAnswered: true, answer: currentDoubtReply };
      }
      return d;
    }));
    setCurrentDoubtReply('');
    setReplyingDoubtId(null);
    showToast('Answer Published', 'Your answer is now visible in student discussion boards.', 'success');
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (isTeacherMode) {
      activeTeacher.name = profileName;
      activeTeacher.email = profileEmail;
      activeTeacher.phone = profilePhone;
    } else {
      activeEmployee.name = profileName;
      activeEmployee.email = profileEmail;
      activeEmployee.phone = profilePhone;
    }
    showToast('Profile Saved', 'Your workspace profile demographics have been saved.', 'success');
  };

  // Find lectures assigned to the acting teacher
  const assignedLectures = lectures.filter(l => l.teacherName === userDisplayName);
  // Find batches assigned to the acting teacher (e.g., Prof. Helen Clark teaches BAT-001)
  const assignedBatches = batches.filter(b => b.teacherName === userDisplayName);
  // Find students in teacher's batches
  const studentList = students.filter(s => assignedBatches.some(b => b.id === s.batchId));

  return (
    <div className="space-y-6">

      {/* Employee Sub-navigation tab headers */}
      <div className="flex items-center overflow-x-auto gap-1 border-b border-slate-200 pb-px scrollbar-none">
        {[
          { id: 'dashboard', label: 'Dashboard Overview', icon: Briefcase, visible: true },
          { id: 'attendance', label: 'My Attendance Logs', icon: Clock, visible: true },
          { id: 'work-notes', label: 'Daily Work Notes', icon: FileText, visible: true },
          { id: 'leave', label: 'Leave Planner', icon: Calendar, visible: true },
          { id: 'salary', label: 'Salary Slips', icon: Coins, visible: true },
          
          // Teacher Specific Features
          { id: 'student-attendance', label: 'Student Check-Ins', icon: Users, visible: isTeacherMode },
          { id: 'materials', label: 'Lecture Materials & schedule', icon: BookOpen, visible: isTeacherMode },
          { id: 'doubts', label: 'Answer doubts', icon: MessageSquare, visible: isTeacherMode },
          
          { id: 'profile', label: 'Profile Settings', icon: User, visible: true }
        ].map((tab) => {
          if (!tab.visible) return null;
          const Icon = tab.icon;
          const isActive = employeeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setEmployeeTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'border-emerald-600 text-emerald-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="min-h-[400px]">
        {employeeTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Row 1: Welcome banner & basic details */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 relative overflow-hidden border border-slate-800 shadow-md">
                <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-15 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-400 via-teal-500 to-transparent" />
                
                <div className="relative z-10 space-y-4">
                  <div className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 font-bold text-[9px] px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Staff Dashboard
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold tracking-tight">Welcome, {userDisplayName}!</h2>
                  <p className="text-slate-300 text-xs leading-relaxed max-w-lg">
                    You are logged in under the role <strong className="text-white font-semibold">{userRoleTitle}</strong> inside the <strong className="text-white font-semibold">{userDepartment}</strong> department. 
                    Review your assigned duties, watch schedule updates, and file leaves in the panels below.
                  </p>
                  
                  <div className="pt-2 flex flex-wrap gap-2 text-[11px]">
                    <span className="bg-slate-800 border border-slate-700/80 px-2.5 py-1 rounded-lg">
                      Department: <strong className="text-emerald-400">{userDepartment}</strong>
                    </span>
                    <span className="bg-slate-800 border border-slate-700/80 px-2.5 py-1 rounded-lg">
                      Basic Salary: ${userSalary.toLocaleString()}/mo
                    </span>
                    <span className="bg-slate-800 border border-slate-700/80 px-2.5 py-1 rounded-lg text-emerald-300 font-medium">
                      Core Session: Active
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick profile overview */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={userAvatar}
                      alt={userDisplayName}
                      className="h-12 w-12 rounded-full object-cover border border-slate-200"
                    />
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">{userDisplayName}</h3>
                      <p className="text-[10px] text-slate-400">{userEmail}</p>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Mobile Phone:</span>
                      <span className="font-semibold text-slate-700">{userPhone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Role level:</span>
                      <span className="font-semibold text-slate-700">{userRoleTitle}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Payroll:</span>
                      <span className="font-semibold text-emerald-600">Settled (June)</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setEmployeeTab('profile')}
                  className="w-full mt-4 text-center py-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-semibold text-slate-700 block transition-all"
                >
                  Manage Profile
                </button>
              </div>

            </div>

            {/* Row 2: Assigned duties & actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Daily tasks / Assigned lectures */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span>{isTeacherMode ? 'Today\'s Assigned Lectures' : 'Core Assigned Duties'}</span>
                  <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[9px] font-bold">Active</span>
                </h4>

                {isTeacherMode ? (
                  <div className="space-y-3.5">
                    {assignedLectures.map((lec) => (
                      <div key={lec.id} className="p-3 bg-slate-50 rounded-xl border border-slate-150 space-y-1">
                        <p className="font-bold text-slate-800 text-xs">{lec.title}</p>
                        <p className="text-[10px] text-slate-400">{lec.time} | Room: {lec.classroom}</p>
                        <p className="text-[10px] text-blue-600 font-semibold">{lec.subject}</p>
                      </div>
                    ))}

                    {assignedLectures.length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-6 italic">No lectures scheduled today.</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {employeeTasks.map((t) => (
                      <div key={t.id} className="flex justify-between items-start gap-2 text-xs p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="space-y-0.5">
                          <p className="font-medium text-slate-700">{t.text}</p>
                          <p className="text-[10px] text-slate-400">Due: {t.deadline}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold whitespace-nowrap ${
                          t.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {t.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Leave summary and apply */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-3">Leave Balance Status</h4>
                  <div className="grid grid-cols-2 gap-4 py-2 text-center text-xs">
                    <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl">
                      <p className="text-[10px] font-semibold text-slate-400 uppercase">Paid Leaves</p>
                      <p className="text-lg font-bold text-slate-800 mt-1">14 days</p>
                    </div>
                    <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl">
                      <p className="text-[10px] font-semibold text-slate-400 uppercase">Medical Leaves</p>
                      <p className="text-lg font-bold text-slate-800 mt-1">8 days</p>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-3 leading-normal">
                    Leaves require early approvals. Vacation cycles should be scheduled at least 15 days in advance.
                  </p>
                </div>

                <button
                  onClick={() => setEmployeeTab('leave')}
                  className="w-full mt-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-xl text-center transition-all"
                >
                  Apply For Leave / Track Status
                </button>
              </div>

              {/* Salary Payslip overview */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-3">Salary & Remuneration</h4>
                  
                  <div className="p-3.5 bg-slate-50 border border-slate-150 rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between items-center text-slate-500 font-medium">
                      <span>Monthly Base Pay:</span>
                      <span className="font-bold text-slate-700">₹{userSalary.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-500 font-medium">
                      <span>Incentive / Bonuses:</span>
                      <span className="font-bold text-slate-700">₹450</span>
                    </div>
                    <div className="border-t border-slate-200 pt-2 flex justify-between items-baseline">
                      <span className="font-bold text-slate-600">Dispatched:</span>
                      <span className="text-base font-extrabold text-emerald-600">₹{(numericSalary + 450).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setEmployeeTab('salary')}
                  className="w-full mt-4 py-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl text-center transition-all"
                >
                  Download Salary Receipts
                </button>
              </div>

            </div>

            {/* Row 3: Teacher specific dashboard components - Student Attendance Correction Approval & Announcements */}
            {isTeacherMode && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                
                {/* Student Attendance corrections pending list */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-slate-400 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-emerald-500" />
                      <span>Pending Student Attendance Corrections</span>
                    </h4>
                    <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full text-[9px] font-extrabold">
                      {corrections.filter(c => c.status === 'Pending').length} Pending
                    </span>
                  </div>

                  <div className="space-y-3.5 max-h-60 overflow-y-auto">
                    {corrections
                      .filter(c => c.status === 'Pending')
                      .map((corr) => (
                        <div key={corr.id} className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-2 text-xs">
                          <div className="flex justify-between">
                            <span className="font-bold text-slate-700">{corr.name} (Student)</span>
                            <span className="text-slate-400">Ref: {corr.id}</span>
                          </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                            <span>Date: <strong>{corr.date}</strong></span>
                            <span>Requested Status: <strong className="text-blue-600">{corr.requestedStatus}</strong></span>
                          </div>
                          <p className="text-[11px] text-slate-600 bg-white p-2 border border-slate-100 rounded-lg italic">
                            "{corr.reason}"
                          </p>
                          <div className="flex gap-2 justify-end pt-1">
                            <button
                              onClick={() => {
                                onRejectCorrection(corr.id);
                                showToast('Correction Rejected', 'The student correction has been declined.', 'info');
                              }}
                              className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-[10px] font-bold rounded-lg transition-colors"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => {
                                onApproveCorrection(corr.id);
                                showToast('Correction Approved', 'Attendance status successfully reconciled in registrar log.', 'success');
                              }}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-lg transition-colors"
                            >
                              Approve & Reconcile
                            </button>
                          </div>
                        </div>
                      ))}

                    {corrections.filter(c => c.status === 'Pending').length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-8 italic">No student correction audits pending.</p>
                    )}
                  </div>
                </div>

                {/* Send announcements form */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-slate-400 flex items-center gap-2">
                    <Bell className="h-4 w-4 text-emerald-500" />
                    <span>Send Announcement to Cohorts</span>
                  </h4>

                  <form onSubmit={handleSendAnnouncement} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Target Audience</label>
                        <select
                          value={announcementTarget}
                          onChange={(e) => setAnnouncementTarget(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                        >
                          <option value="Students">All Students</option>
                          <option value="Teachers">Faculty Staff</option>
                          <option value="All">All Portal Users</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Notice Title</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Code Review workshop timing change"
                          value={announcementTitle}
                          onChange={(e) => setAnnouncementTitle(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Announcement Content</label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Type announcements, assignments, or billing alerts..."
                        value={announcementContent}
                        onChange={(e) => setAnnouncementContent(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-md shadow-emerald-600/10 transition-colors"
                    >
                      Post Notice Broadcast
                    </button>
                  </form>
                </div>

              </div>
            )}

          </div>
        )}

        {/* Tab: Attendance history & Punch In/Out for staff */}
        {employeeTab === 'attendance' && (
          <div className="space-y-6 animate-fade-in">
            {/* Header & Interactive Punch In/Out Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 bg-blue-500/20 text-blue-300 font-mono text-[10px] font-bold rounded-lg border border-blue-400/30 uppercase tracking-wider">
                    Official ESS Attendance Portal
                  </span>
                  <span className="text-slate-400 font-mono text-xs">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}</span>
                </div>
                <h3 className="text-xl font-extrabold text-white">Daily Attendance Check-In & Duty Clock</h3>
                <p className="text-xs text-slate-300 max-w-xl">
                  Mark your daily shift arrival (Punch In) and departure (Punch Out). Attendance is automatically logged & audited for shift compliance.
                </p>
              </div>

              {/* Interactive Punch Action Box */}
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                {!todayLog ? (
                  <div className="flex flex-col gap-2 w-full sm:w-auto">
                    <input
                      type="text"
                      placeholder="Optional duty note / location..."
                      value={dutyNotes}
                      onChange={(e) => setDutyNotes(e.target.value)}
                      className="px-3.5 py-2 bg-slate-800/90 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 outline-none focus:border-blue-400 w-full"
                    />
                    <button
                      onClick={handlePunchIn}
                      className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Mark Check-In (Punch In Now)</span>
                    </button>
                  </div>
                ) : todayLog.checkOut === '--:--' ? (
                  <div className="flex flex-col gap-2 w-full sm:w-auto">
                    <div className="text-xs text-emerald-300 font-bold flex items-center gap-2 bg-emerald-500/20 px-3 py-1.5 rounded-lg border border-emerald-400/30">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                      <span>Checked In Today at {todayLog.checkIn} [{todayLog.status}]</span>
                    </div>
                    <button
                      onClick={handlePunchOut}
                      className="px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-rose-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Mark Check-Out (Punch Out Now)</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-500/20 border border-emerald-400/30 rounded-xl text-center">
                    <p className="text-xs font-bold text-emerald-300 flex items-center justify-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-emerald-400" /> Today's Shift Completed
                    </p>
                    <p className="text-[11px] text-slate-300 font-mono mt-1">In: {todayLog.checkIn} | Out: {todayLog.checkOut}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Attendance Summary KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Days Completed</p>
                <p className="text-2xl font-extrabold text-slate-800 mt-1">{attendanceLogs.length + 18} Days</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Current Month Cycle</p>
              </div>
              <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
                <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wider">Late Check-Ins</p>
                <p className="text-2xl font-extrabold text-amber-600 mt-1">{attendanceLogs.filter(l => l.status === 'Late').length} Day(s)</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Shift Threshold: 09:15 AM</p>
              </div>
              <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
                <p className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">Paid Leaves Taken</p>
                <p className="text-2xl font-extrabold text-blue-600 mt-1">2 Days</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Approved Paid Leaves</p>
              </div>
              <div className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
                <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Hours Compiled</p>
                <p className="text-2xl font-extrabold text-emerald-600 mt-1">{(attendanceLogs.length + 18) * 8} Hours</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Verified Working Hours</p>
              </div>
            </div>

            {/* Attendance Ledger Table */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">My Attendance Check-In Ledger</h4>
                <span className="text-[10px] font-mono text-slate-400">Total Logs: {attendanceLogs.length}</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 text-[10px] uppercase tracking-wider">
                      <th className="p-3.5 px-4">Date</th>
                      <th className="p-3.5 px-4">Check-In Time</th>
                      <th className="p-3.5 px-4">Check-Out Time</th>
                      <th className="p-3.5 px-4">Status</th>
                      <th className="p-3.5 px-4">Operational Duty Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {attendanceLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3.5 px-4 font-mono font-bold text-slate-800">{log.date}</td>
                        <td className="p-3.5 px-4 font-mono text-blue-600 font-bold">{log.checkIn}</td>
                        <td className="p-3.5 px-4 font-mono text-slate-600 font-bold">{log.checkOut}</td>
                        <td className="p-3.5 px-4">
                          <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] border ${
                            log.status === 'Present' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            log.status === 'Late' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            'bg-rose-50 text-rose-700 border-rose-200'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="p-3.5 px-4 text-slate-500">{log.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Daily Work Notes */}
        {employeeTab === 'work-notes' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-wrap justify-between items-center gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-600" />
                  <span>Daily Work Notes & Activity Logger</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">Record end-of-day task progress, logged hours, and highlight operational blockers for manager review.</p>
              </div>

              <div className="flex gap-2 text-xs font-bold">
                <span className="px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl">
                  {localWorkNotes.length} Reports Filed
                </span>
                <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl">
                  {localWorkNotes.filter(n => n.status === 'Approved').length} Approved
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form Card */}
              <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h4 className="font-bold text-slate-800 text-sm">Log Today's Work Report</h4>
                  <p className="text-[11px] text-slate-400">Submit your daily task summary before shift conclusion.</p>
                </div>

                <form onSubmit={handleDailyNoteSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-600 mb-1">Work Date</label>
                      <input
                        type="date"
                        required
                        value={noteDate}
                        onChange={(e) => setNoteDate(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-600 mb-1">Hours Logged</label>
                      <input
                        type="number"
                        required
                        min="1"
                        max="16"
                        step="0.5"
                        value={noteHours}
                        onChange={(e) => setNoteHours(Number(e.target.value))}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Tasks & Deliverables Completed *</label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Detail key activities, calls made, leads updated, or tickets resolved..."
                      value={noteTasks}
                      onChange={(e) => setNoteTasks(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Blockers / Needed Assistance (Optional)</label>
                    <textarea
                      rows={2}
                      placeholder="Mention any pending approvals, missing info, or tech issues..."
                      value={noteBlockers}
                      onChange={(e) => setNoteBlockers(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-600/10 cursor-pointer transition-colors flex items-center justify-center gap-1.5 text-xs"
                  >
                    <Send className="w-4 h-4" /> Submit Work Notes Log
                  </button>
                </form>
              </div>

              {/* History List */}
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex justify-between items-center">
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-slate-500">Submitted Daily Logs History</h4>
                  <span className="text-[11px] text-slate-400">Showing recent activity reports</span>
                </div>

                <div className="space-y-3">
                  {(() => {
                    const userNotes = [
                      ...(dailyWorkNotes || []).filter(n =>
                        n.employeeName?.toLowerCase() === userDisplayName?.toLowerCase() ||
                        n.employeeId === activeEmployee?.id ||
                        (userDisplayName && n.employeeName?.toLowerCase().includes(userDisplayName.toLowerCase()))
                      ),
                      ...(activeEmployee?.dailyWorkNotes || []),
                      ...localWorkNotes
                    ];
                    const noteMap = new Map<string, DailyWorkNote>();
                    userNotes.forEach(n => { if (n && n.id) noteMap.set(n.id, n); });
                    const finalNotesList = Array.from(noteMap.values());

                    if (finalNotesList.length === 0) {
                      return (
                        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 text-xs italic">
                          No daily work notes logged yet. Use the form on the left to file your daily task updates.
                        </div>
                      );
                    }

                    return finalNotesList.map((note) => (
                      <div key={note.id} className="bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl p-4 shadow-xs space-y-3 transition-all">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-slate-900 text-xs">{note.date}</span>
                              <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-md border border-slate-200">
                                {note.hoursWorked} Hours Logged
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-0.5">Submitted at: {note.createdAt}</p>
                          </div>
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            note.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            note.status === 'Reviewed' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {note.status}
                          </span>
                        </div>

                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 space-y-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Tasks Completed:</span>
                          <p className="leading-relaxed font-medium">{note.tasksCompleted}</p>
                        </div>

                        {note.blockers && note.blockers !== 'None' && (
                          <div className="p-2.5 bg-rose-50/60 border border-rose-100 rounded-xl text-xs text-rose-800 flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                            <div>
                              <strong className="text-[10px] uppercase font-bold block">Flagged Blocker / Issue:</strong>
                              <p className="text-[11px]">{note.blockers}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Apply Leave */}
        {employeeTab === 'leave' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Apply Form */}
            <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <h3 className="font-bold text-slate-800 text-sm">Apply for Leave</h3>
              
              <form onSubmit={handleApplyLeaveSubmit} className="space-y-4 text-xs">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Reason / Subject</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Scheduled annual dentist checkup"
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Start Date</label>
                    <input
                      type="date"
                      required
                      value={leaveStart}
                      onChange={(e) => setLeaveStart(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">End Date</label>
                    <input
                      type="date"
                      required
                      value={leaveEnd}
                      onChange={(e) => setLeaveEnd(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Total Days</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={leaveDays}
                    onChange={(e) => setLeaveDays(parseInt(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-md"
                >
                  Submit Leave Request
                </button>
              </form>
            </div>

            {/* Leave History List */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-bold text-slate-800 text-sm">Leave History Status Logs</h3>
              
              <div className="space-y-3.5 max-h-96 overflow-y-auto">
                {[
                  ...(activeEmployee?.leaveRequests || []).map(r => ({ id: r.id, reason: r.reason, start: r.startDate, end: r.endDate, days: r.days || 1, status: r.status })),
                  ...localLeaves.filter(l => !(activeEmployee?.leaveRequests || []).some(r => r.id === l.id))
                ].map((item) => (
                  <div key={item.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center text-xs">
                    <div className="space-y-1">
                      <p className="font-bold text-slate-800">{item.reason}</p>
                      <p className="text-slate-400">Duration: {item.start} to {item.end} ({item.days} day{item.days > 1 ? 's' : ''})</p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full font-bold text-[9px] ${
                      item.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                      item.status === 'Rejected' ? 'bg-rose-100 text-rose-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                ))}

                {(activeEmployee?.leaveRequests || []).length === 0 && localLeaves.length === 0 && (
                  <div className="p-8 text-center text-slate-400 text-xs italic bg-white border border-slate-200 rounded-2xl">
                    No leave requests filed yet. Submit a request on the left.
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* Tab: Salary slips */}
        {employeeTab === 'salary' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-800">Payroll Payslips Library</h3>
              <p className="text-xs text-slate-400 mt-1">Download official monthly payout slips and review tax filings.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                    <th className="p-4">Cycle Period</th>
                    <th className="p-4">Basic Pay</th>
                    <th className="p-4">Allowances</th>
                    <th className="p-4">Deductions</th>
                    <th className="p-4">Net Dispatched</th>
                    <th className="p-4 text-right">Receipts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  <tr className="hover:bg-slate-50/50">
                    <td className="p-4 font-semibold text-slate-700">June 2026</td>
                    <td className="p-4">₹{numericSalary.toLocaleString()}</td>
                    <td className="p-4">₹450.00</td>
                    <td className="p-4">₹180.00</td>
                    <td className="p-4 font-bold text-emerald-600">₹{(numericSalary + 270).toLocaleString()}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => showToast('Slips Downloaded', 'June Payslip dispatch archived.', 'success')}
                        className="text-blue-600 hover:text-blue-800 hover:underline font-bold"
                      >
                        Download PDF
                      </button>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50/50">
                    <td className="p-4 font-semibold text-slate-700">May 2026</td>
                    <td className="p-4">₹{numericSalary.toLocaleString()}</td>
                    <td className="p-4">₹300.00</td>
                    <td className="p-4">₹180.00</td>
                    <td className="p-4 font-bold text-emerald-600">₹{(numericSalary + 120).toLocaleString()}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => showToast('Slips Downloaded', 'May Payslip dispatch archived.', 'success')}
                        className="text-blue-600 hover:text-blue-800 hover:underline font-bold"
                      >
                        Download PDF
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab: Teacher's uploading Materials & Scheduling Lectures */}
        {employeeTab === 'materials' && isTeacherMode && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
            
            {/* Left Col: Upload Materials & Schedule Lecture Forms */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Form 1: Upload study materials */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-slate-400">Upload Course Material</h3>
                
                <form onSubmit={handleUploadMaterialSubmit} className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Select Target Course</label>
                    <select
                      value={selectedCourseId}
                      onChange={(e) => setSelectedCourseId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                    >
                      {courses.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Material Topic Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Attention mechanics mathematical proof"
                      value={materialTitle}
                      onChange={(e) => setMaterialTitle(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Document Class type</label>
                    <select
                      value={materialType}
                      onChange={(e) => setMaterialType(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                    >
                      <option value="Lecture PDF">Lecture PDF Handout</option>
                      <option value="Homework Assignment">Homework Assignment</option>
                      <option value="Code Notebook">Code Notebook (.ipynb)</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/10 transition-colors"
                  >
                    <Upload className="h-4 w-4" />
                    <span>Upload Document File</span>
                  </button>
                </form>
              </div>

              {/* Form 2: Schedule a Lecture */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-slate-400">Schedule New Lecture</h3>
                
                <form onSubmit={handleAddLectureSubmit} className="space-y-3.5 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Lecture Subject Topic</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Deep Neural Architectures"
                      value={newLectureTitle}
                      onChange={(e) => setNewLectureTitle(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Subject Topic</label>
                    <select
                      value={newLectureSubject}
                      onChange={(e) => setNewLectureSubject(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                    >
                      <option value="Deep Neural Networks">Deep Neural Networks</option>
                      <option value="LLM Alignment">LLM Alignment</option>
                      <option value="React Systems & Architecture">React Systems & Architecture</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Weekday</label>
                      <select
                        value={newLectureDay}
                        onChange={(e) => setNewLectureDay(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                      >
                        <option value="Monday">Monday</option>
                        <option value="Tuesday">Tuesday</option>
                        <option value="Wednesday">Wednesday</option>
                        <option value="Thursday">Thursday</option>
                        <option value="Friday">Friday</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Timing Span</label>
                      <input
                        type="text"
                        required
                        value={newLectureTime}
                        onChange={(e) => setNewLectureTime(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Classroom Venue</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Lab 3 (Second floor)"
                      value={newLectureClassroom}
                      onChange={(e) => setNewLectureClassroom(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl"
                  >
                    Publish Calendar Schedule
                  </button>
                </form>
              </div>

            </div>

            {/* Right Col: Uploaded documents list */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-bold text-slate-800 text-sm">Course Study Materials Directory</h3>
              
              <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                      <th className="p-4">Material File</th>
                      <th className="p-4">Associated Course</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Date Posted</th>
                      <th className="p-4 text-right">Downloads</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600">
                    {uploadedFilesList.map((file) => (
                      <tr key={file.id} className="hover:bg-slate-50/50">
                        <td className="p-4 font-semibold text-slate-700">{file.name}</td>
                        <td className="p-4">{file.course}</td>
                        <td className="p-4">
                          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">
                            {file.type}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500">{file.date}</td>
                        <td className="p-4 text-right font-bold text-slate-400">Synced</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* Tab: Teacher's Mark Student Attendance */}
        {employeeTab === 'student-attendance' && isTeacherMode && (
          <div className="space-y-6 animate-fade-in">
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-800">Assigned Student Attendance Manager</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Select and mark attendance averages for candidates enrolled in your active cohorts. Updates trigger real-time progress calculations.
                </p>
              </div>

              {assignedBatches.length > 0 && (
                <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-xl font-bold border border-emerald-100 text-xs">
                  Active Batch: {assignedBatches[0].name}
                </span>
              )}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-55 border-b border-slate-200 text-slate-500 font-bold">
                      <th className="p-4">Enrolled Student</th>
                      <th className="p-4">Roll Reference</th>
                      <th className="p-4">Contact</th>
                      <th className="p-4">Attendance Average</th>
                      <th className="p-4 text-right">Quick Mark Attendance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-600">
                    {studentList.map((stu) => (
                      <tr key={stu.id} className="hover:bg-slate-50/50">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={stu.avatar}
                              alt={stu.name}
                              className="h-9 w-9 rounded-full object-cover border border-slate-100 shadow-inner"
                            />
                            <div>
                              <p className="font-bold text-slate-800">{stu.name}</p>
                              <p className="text-[10px] text-slate-400">{stu.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 font-mono font-bold text-slate-500">{stu.rollNumber}</td>
                        <td className="p-4">{stu.phone}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <span className={`font-bold ${
                              stu.attendancePercentage >= 90 ? 'text-emerald-600' :
                              stu.attendancePercentage >= 75 ? 'text-blue-600' :
                              'text-rose-600'
                            }`}>
                              {stu.attendancePercentage}%
                            </span>
                            <div className="h-1.5 w-16 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  stu.attendancePercentage >= 90 ? 'bg-emerald-500' :
                                  stu.attendancePercentage >= 75 ? 'bg-blue-500' :
                                  'bg-rose-500'
                                }`}
                                style={{ width: `${stu.attendancePercentage}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => {
                                onMarkAttendance(stu.id, 'Absent');
                                showToast('Absent Logged', `Marked ${stu.name} absent today.`, 'info');
                              }}
                              className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-bold rounded-lg transition-colors border border-rose-100"
                            >
                              Absent
                            </button>
                            <button
                              onClick={() => {
                                onMarkAttendance(stu.id, 'Late');
                                showToast('Late Logged', `Marked ${stu.name} late today.`, 'info');
                              }}
                              className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 text-[10px] font-bold rounded-lg transition-colors border border-amber-100"
                            >
                              Late
                            </button>
                            <button
                              onClick={() => {
                                onMarkAttendance(stu.id, 'Present');
                                showToast('Present Logged', `Marked ${stu.name} present today.`, 'success');
                              }}
                              className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-150 text-emerald-700 text-[10px] font-bold rounded-lg transition-colors border border-emerald-100"
                            >
                              Present
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {studentList.length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-400 italic">No students enrolled under your scheduled batches.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* Tab: Teacher's resolving Course doubts */}
        {employeeTab === 'doubts' && isTeacherMode && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h3 className="text-base font-bold text-slate-800">Student Academic Doubt Panel</h3>
              <p className="text-xs text-slate-400 mt-1">Answer questions posted by active student enrollees related to course subjects.</p>
            </div>

            <div className="space-y-4">
              {doubtList.map((doubt) => (
                <div key={doubt.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                  <div className="flex justify-between items-start border-b border-slate-100 pb-2 text-xs">
                    <div>
                      <p className="font-bold text-slate-800">From Student: <strong className="text-blue-600">{doubt.student}</strong></p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{doubt.course}</p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      doubt.isAnswered ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800 animate-pulse'
                    }`}>
                      {doubt.isAnswered ? 'Answered' : 'Pending Answer'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 font-medium bg-slate-50 p-3.5 rounded-xl border border-slate-100 leading-relaxed italic">
                    "{doubt.query}"
                  </p>

                  {doubt.isAnswered ? (
                    <div className="bg-emerald-50/40 p-3 rounded-xl border border-emerald-100 text-xs">
                      <p className="font-bold text-emerald-800 uppercase text-[9px] mb-1">Your Answer:</p>
                      <p className="text-slate-700 leading-normal">{doubt.answer}</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {replyingDoubtId === doubt.id ? (
                        <div className="space-y-2">
                          <textarea
                            rows={3}
                            placeholder="Type details and guidelines to resolve the student's conceptual blocker..."
                            value={currentDoubtReply}
                            onChange={(e) => setCurrentDoubtReply(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                          <div className="flex gap-2 justify-end text-xs">
                            <button
                              onClick={() => {
                                setReplyingDoubtId(null);
                                setCurrentDoubtReply('');
                              }}
                              className="px-3 py-1 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold rounded-lg"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleDoubtReplySubmit(doubt.id)}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg"
                            >
                              Submit Answer
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setReplyingDoubtId(doubt.id)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Compose Answer Response</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

          </div>
        )}

        {/* Tab: Profile settings */}
        {employeeTab === 'profile' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
            <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-2">Personal Demographics & Profile Settings</h3>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    required
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Mobile Phone</label>
                  <input
                    type="text"
                    required
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password Passcode</label>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      disabled
                      value="••••••••••••"
                      className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-400 cursor-not-allowed"
                    />
                    <button
                      type="button"
                      onClick={() => showToast('Password Screen', 'Submit password change via Super Admin portal.', 'info')}
                      className="bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 rounded-xl text-xs font-semibold text-slate-700 whitespace-nowrap transition-colors"
                    >
                      Change Pass
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-colors shadow-md"
              >
                Save Demographics Details
              </button>
            </form>
          </div>
        )}
      </div>

    </div>
  );
};
