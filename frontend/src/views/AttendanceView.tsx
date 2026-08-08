import React, { useState } from 'react';
import { Check, X, Clock, Calendar, UserCheck, HelpCircle, UserX, Send, RefreshCw, Layers, Users, Briefcase, ShieldCheck } from 'lucide-react';
import { Student, Course, Batch, AttendanceCorrection, Employee, Teacher } from '../types';
import { motion } from 'motion/react';

interface AttendanceViewProps {
  students: Student[];
  courses: Course[];
  batches: Batch[];
  employees?: Employee[];
  teachers?: Teacher[];
  corrections: AttendanceCorrection[];
  onApproveCorrection: (id: string) => void;
  onRejectCorrection: (id: string) => void;
  onSubmitCorrectionRequest: (name: string, date: string, status: 'Present' | 'Absent' | 'Late', reason: string) => void;
  onMarkAttendance: (studentId: string, status: 'Present' | 'Absent' | 'Late') => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  students,
  courses,
  batches,
  employees = [],
  teachers = [],
  corrections,
  onApproveCorrection,
  onRejectCorrection,
  onSubmitCorrectionRequest,
  onMarkAttendance,
  showToast
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'students-mark' | 'employees-mark' | 'calendar-view' | 'approvals'>('students-mark');

  // Student Marking screen selection
  const [selectedCourse, setSelectedCourse] = useState(courses[0]?.id || '');
  const [selectedBatch, setSelectedBatch] = useState(batches[0]?.id || '');

  // Employee/Teacher Marking states
  const [empCategory, setEmpCategory] = useState<'all' | 'staff' | 'faculty'>('all');
  const [staffAttendanceStatus, setStaffAttendanceStatus] = useState<Record<string, 'Present' | 'Absent' | 'Late'>>({});

  // Attendance Calendar Selection
  const [personType, setPersonType] = useState<'student' | 'employee'>('student');
  const [selectedPersonId, setSelectedPersonId] = useState<string>(students[0]?.id || '');

  // Correction Request input states
  const [reqPersonName, setReqPersonName] = useState('');
  const [reqPersonRole, setReqPersonRole] = useState<'Student' | 'Employee' | 'Teacher'>('Student');
  const [reqDate, setReqDate] = useState(new Date().toISOString().split('T')[0]);
  const [reqStatus, setReqStatus] = useState<'Present' | 'Absent' | 'Late'>('Present');
  const [reqReason, setReqReason] = useState('');

  // Filter students for selected course/batch
  const classStudents = students.filter(
    (s) => s.courseId === selectedCourse && s.batchId === selectedBatch
  );

  // Combine staff and faculty for Employee attendance tracking
  const allStaffList = [
    ...employees.map(e => ({ id: e.id, name: e.name, role: e.role, dept: e.department, avatar: e.avatar, type: 'staff' as const })),
    ...teachers.map(t => ({ id: t.id, name: t.name, role: 'Faculty Teacher', dept: 'Academic Faculty', avatar: t.avatar, type: 'faculty' as const }))
  ].filter(emp => empCategory === 'all' || emp.type === empCategory);

  const handleMarkStaffAttendance = (id: string, name: string, status: 'Present' | 'Absent' | 'Late') => {
    setStaffAttendanceStatus(prev => ({ ...prev, [id]: status }));
    showToast('Attendance Logged', `Marked ${name} (${status}) for today.`, status === 'Present' ? 'success' : status === 'Late' ? 'info' : 'error');
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqPersonName || !reqReason) {
      showToast('Validation Error', 'Please complete the person name and reason details.', 'error');
      return;
    }
    onSubmitCorrectionRequest(reqPersonName, reqDate, reqStatus, reqReason);
    setReqPersonName('');
    setReqReason('');
    showToast('Correction Submitted', `Attendance correction request for ${reqPersonName} (${reqPersonRole}) sent to manager.`, 'success');
  };

  // Mock Calendar days for attendance audit
  const mockCalendarDays = Array.from({ length: 31 }, (_, i) => {
    const day = i + 1;
    let status: 'Present' | 'Absent' | 'Late' | 'None' = 'Present';
    if (day % 10 === 0) status = 'Absent';
    else if (day % 13 === 0) status = 'Late';
    else if (day > 16) status = 'None';
    return { day, status };
  });

  return (
    <div className="space-y-6 text-xs animate-fade-in">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-800">
            Attendance & Correction Management Hub
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Real-time daily attendance tracking and discrepancy approvals for <strong>Students, Teachers, and Employees</strong>.
          </p>
        </div>

        <div className="flex gap-2 text-xs">
          <div className="bg-emerald-50 text-emerald-700 font-bold px-3 py-1.5 rounded-xl border border-emerald-200">
            Students Registered: {students.length}
          </div>
          <div className="bg-blue-50 text-blue-700 font-bold px-3 py-1.5 rounded-xl border border-blue-200">
            Total Staff & Faculty: {employees.length + teachers.length}
          </div>
        </div>
      </div>

      {/* Sub-Tabs Row */}
      <div className="flex bg-slate-100 p-1 rounded-xl w-full overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('students-mark')}
          className={`flex-1 py-2 px-3 text-center rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeSubTab === 'students-mark' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Student Class Attendance
        </button>
        <button
          onClick={() => setActiveSubTab('employees-mark')}
          className={`flex-1 py-2 px-3 text-center rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeSubTab === 'employees-mark' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Employee & Staff Attendance ({allStaffList.length})
        </button>
        <button
          onClick={() => setActiveSubTab('calendar-view')}
          className={`flex-1 py-2 px-3 text-center rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeSubTab === 'calendar-view' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Attendance Calendar & Audit
        </button>
        <button
          onClick={() => setActiveSubTab('approvals')}
          className={`flex-1 py-2 px-3 text-center rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeSubTab === 'approvals' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Correction Approvals ({corrections.filter((c) => c.status === 'Pending').length})
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════
          SUBTAB 1: STUDENT CLASS ATTENDANCE
      ══════════════════════════════════════════════════════ */}
      {activeSubTab === 'students-mark' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <h4 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              <span>Select Lecture Program & Batch Track</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-500 mb-1">Select Program Course</label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 outline-none font-medium"
                >
                  {courses.map((crs) => (
                    <option key={crs.id} value={crs.id}>{crs.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Select Active Batch</label>
                <select
                  value={selectedBatch}
                  onChange={(e) => setSelectedBatch(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 outline-none font-medium"
                >
                  {batches.filter((b) => b.courseId === selectedCourse).map((bat) => (
                    <option key={bat.id} value={bat.id}>{bat.name} ({bat.timing})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <span className="font-bold text-slate-800">Student Roll Registry ({classStudents.length} candidates)</span>
              <span className="text-[10px] text-slate-400 font-mono">Date: {new Date().toISOString().split('T')[0]}</span>
            </div>

            <div className="divide-y divide-slate-100">
              {classStudents.length === 0 ? (
                <div className="p-12 text-center text-slate-400">No students registered in this batch track.</div>
              ) : (
                classStudents.map((student) => (
                  <div key={student.id} className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={student.avatar}
                        alt={student.name}
                        className="h-9 w-9 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <p className="font-bold text-slate-800">{student.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">Roll: {student.rollNumber}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          onMarkAttendance(student.id, 'Present');
                          showToast('Attendance Logged', `Marked ${student.name} Present.`, 'success');
                        }}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Present</span>
                      </button>
                      <button
                        onClick={() => {
                          onMarkAttendance(student.id, 'Late');
                          showToast('Attendance Logged', `Marked ${student.name} Late.`, 'info');
                        }}
                        className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>Late</span>
                      </button>
                      <button
                        onClick={() => {
                          onMarkAttendance(student.id, 'Absent');
                          showToast('Attendance Logged', `Marked ${student.name} Absent.`, 'error');
                        }}
                        className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Absent</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          SUBTAB 2: EMPLOYEE & STAFF ATTENDANCE
      ══════════════════════════════════════════════════════ */}
      {activeSubTab === 'employees-mark' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-wrap justify-between items-center gap-4">
            <div>
              <h4 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-emerald-600" />
                <span>Daily Employee & Faculty Attendance Registry</span>
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Mark daily check-in attendance and status for staff employees and faculty teachers.</p>
            </div>

            <div className="flex bg-slate-100 p-1 rounded-xl text-xs">
              <button
                onClick={() => setEmpCategory('all')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${empCategory === 'all' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600'}`}
              >
                All Staff ({employees.length + teachers.length})
              </button>
              <button
                onClick={() => setEmpCategory('staff')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${empCategory === 'staff' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600'}`}
              >
                Employees ({employees.length})
              </button>
              <button
                onClick={() => setEmpCategory('faculty')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${empCategory === 'faculty' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600'}`}
              >
                Faculty Teachers ({teachers.length})
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <span className="font-bold text-slate-800">Staff Roll List ({allStaffList.length} staff)</span>
              <span className="text-[10px] text-slate-400 font-mono">Date: {new Date().toISOString().split('T')[0]}</span>
            </div>

            <div className="divide-y divide-slate-100">
              {allStaffList.map((emp) => {
                const currentStatus = staffAttendanceStatus[emp.id];
                return (
                  <div key={emp.id} className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <img
                        src={emp.avatar}
                        alt={emp.name}
                        className="h-10 w-10 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-slate-800 text-sm">{emp.name}</p>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                            emp.type === 'faculty' ? 'bg-purple-50 text-purple-700 border-purple-200' : 'bg-blue-50 text-blue-700 border-blue-200'
                          }`}>
                            {emp.type === 'faculty' ? 'Faculty Teacher' : 'Staff Employee'}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500">{emp.role} · {emp.dept}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleMarkStaffAttendance(emp.id, emp.name, 'Present')}
                        className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                          currentStatus === 'Present'
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Present</span>
                      </button>
                      <button
                        onClick={() => handleMarkStaffAttendance(emp.id, emp.name, 'Late')}
                        className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                          currentStatus === 'Late'
                            ? 'bg-amber-600 text-white shadow-xs'
                            : 'bg-amber-50 hover:bg-amber-100 text-amber-700'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span>Late</span>
                      </button>
                      <button
                        onClick={() => handleMarkStaffAttendance(emp.id, emp.name, 'Absent')}
                        className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                          currentStatus === 'Absent'
                            ? 'bg-rose-600 text-white shadow-xs'
                            : 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                        }`}
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Absent</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          SUBTAB 3: CALENDAR VIEW & AUDIT
      ══════════════════════════════════════════════════════ */}
      {activeSubTab === 'calendar-view' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-5 space-y-4 lg:col-span-2">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-bold text-sm text-slate-800">Attendance Calendar & Audit View</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Audit monthly log for Students or Staff Employees.</p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={personType}
                  onChange={(e) => {
                    const t = e.target.value as any;
                    setPersonType(t);
                    setSelectedPersonId(t === 'student' ? students[0]?.id || '' : employees[0]?.id || '');
                  }}
                  className="bg-slate-100 border border-slate-200 rounded-xl px-2.5 py-1 text-xs outline-none font-bold text-slate-800"
                >
                  <option value="student">Student Audit</option>
                  <option value="employee">Staff & Faculty Audit</option>
                </select>

                <select
                  value={selectedPersonId}
                  onChange={(e) => setSelectedPersonId(e.target.value)}
                  className="bg-white border border-slate-200 rounded-xl px-3 py-1 text-xs outline-none text-slate-700 font-semibold"
                >
                  {personType === 'student'
                    ? students.map((stu) => <option key={stu.id} value={stu.id}>{stu.name}</option>)
                    : [
                        ...employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.role})</option>),
                        ...teachers.map(t => <option key={t.id} value={t.id}>{t.name} (Faculty)</option>)
                      ]
                  }
                </select>
              </div>
            </div>

            <div>
              <h5 className="font-bold text-slate-800 mb-3 text-center text-xs">July 2026 Monthly Log</h5>
              <div className="grid grid-cols-7 gap-2.5 text-center font-bold text-slate-400 text-[10px] uppercase mb-1">
                <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
              </div>
              
              <div className="grid grid-cols-7 gap-2">
                <div className="h-9 border border-transparent" />
                <div className="h-9 border border-transparent" />
                <div className="h-9 border border-transparent" />
                
                {mockCalendarDays.map(({ day, status }) => (
                  <div
                    key={day}
                    className={`h-9 flex flex-col items-center justify-center rounded-lg border text-xs relative group cursor-pointer ${
                      status === 'Present'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        : status === 'Absent'
                        ? 'bg-red-50 text-red-700 border-red-100'
                        : status === 'Late'
                        ? 'bg-amber-50 text-amber-700 border-amber-100'
                        : 'bg-slate-50 text-slate-400 border-slate-100'
                    }`}
                  >
                    <span>{day}</span>
                    {status !== 'None' && (
                      <span className={`h-1 w-1 rounded-full absolute bottom-1 ${
                        status === 'Present' ? 'bg-emerald-500' : status === 'Absent' ? 'bg-red-500' : 'bg-amber-500'
                      }`} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center gap-6 pt-3.5 border-t border-slate-100 text-[10px] text-slate-500">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Present (92%)</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500" /> Late (4%)</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-red-500" /> Absent (4%)</span>
            </div>
          </div>

          {/* Request Form */}
          <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-5 space-y-4">
            <div>
              <h4 className="font-bold text-sm text-slate-800">Attendance Correction Request</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Submit discrepancy for Students or Staff Employees.</p>
            </div>

            <form onSubmit={handleSubmitRequest} className="space-y-3.5">
              <div>
                <label className="block font-bold text-slate-500 mb-1">Target Person Role</label>
                <select
                  value={reqPersonRole}
                  onChange={(e) => setReqPersonRole(e.target.value as any)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold text-slate-800"
                >
                  <option value="Student">Student Candidate</option>
                  <option value="Employee">Staff Employee</option>
                  <option value="Teacher">Faculty Teacher</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sarah Jenkins / Helen Clark"
                  value={reqPersonName}
                  onChange={(e) => setReqPersonName(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={reqDate}
                    onChange={(e) => setReqDate(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 mb-1">Claimed Status</label>
                  <select
                    value={reqStatus}
                    onChange={(e) => setReqStatus(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold"
                  >
                    <option value="Present">Present</option>
                    <option value="Late">Late</option>
                    <option value="Absent">Absent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">Reason for Exception *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Explain discrepancy reason or missing card swipe..."
                  value={reqReason}
                  onChange={(e) => setReqReason(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Submit Exception Request
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          SUBTAB 4: MANAGER APPROVALS (Correction Requests)
      ══════════════════════════════════════════════════════ */}
      {activeSubTab === 'approvals' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Manager Discrepancy Approval Registry</span>
            </h4>
            <span className="text-[10px] text-slate-400 font-mono">{corrections.length} total history records</span>
          </div>

          <div className="divide-y divide-slate-100">
            {corrections.length === 0 ? (
              <div className="p-12 text-center text-slate-400">No attendance exception requests pending.</div>
            ) : (
              corrections.map((item) => (
                <div key={item.id} className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-800">{item.name}</span>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {item.role || 'Student'}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        item.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        item.status === 'Rejected' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                        'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {item.status}
                      </span>
                    </div>

                    <p className="text-slate-600 text-xs">
                      Requested Date: <strong className="font-mono text-slate-800">{item.date}</strong> · Claimed Status: <strong className="text-blue-600">{item.requestedStatus}</strong>
                    </p>
                    <p className="text-slate-500 text-xs italic bg-slate-50 p-2 rounded-lg border border-slate-100 max-w-2xl">
                      "{item.reason}"
                    </p>
                  </div>

                  {item.status === 'Pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onApproveCorrection(item.id)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold cursor-pointer transition-colors flex items-center gap-1 shadow-xs"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve Log
                      </button>
                      <button
                        onClick={() => onRejectCorrection(item.id)}
                        className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold cursor-pointer transition-colors flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Deny
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
