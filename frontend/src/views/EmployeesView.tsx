import React, { useState, useEffect } from 'react';
import {
  Users, Briefcase, Mail, Phone, IndianRupee, Calendar, Plus, ShieldCheck, Check, X, UserMinus, Lock,
  Search, Filter, Download, Printer, UserCheck, Sparkles, Building, Clock, Award, FileText, CheckCircle2,
  AlertCircle, ChevronRight, Eye, MoreVertical, LayoutGrid, List, Pencil, Trash2, AlertTriangle
} from 'lucide-react';
import { Teacher, Employee, LeaveRequest, DailyWorkNote } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface EmployeesViewProps {
  currentView?: string;
  teachers: Teacher[];
  employees: Employee[];
  dailyWorkNotes?: DailyWorkNote[];
  onUpdateWorkNoteStatus?: (noteId: string, status: 'Submitted' | 'Reviewed' | 'Approved') => void;
  onApproveLeave: (employeeId: string, requestId: string) => void;
  onRejectLeave: (employeeId: string, requestId: string) => void;
  onAddLeaveRequest?: (employeeId: string, request: Omit<LeaveRequest, 'id'>) => void;
  onAddEmployee: (newEmp: Omit<Employee, 'id' | 'leaveRequests'>) => void;
  onUpdateEmployee?: (id: string, updates: Partial<Employee>) => void;
  onDeleteEmployee?: (id: string) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const EmployeesView: React.FC<EmployeesViewProps> = ({
  currentView,
  teachers,
  employees,
  dailyWorkNotes,
  onUpdateWorkNoteStatus,
  onApproveLeave,
  onRejectLeave,
  onAddLeaveRequest,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
  showToast
}) => {
  const getInitialTab = (view?: string): 'faculty' | 'staff' | 'leaves' | 'payroll' | 'onboard' | 'work-notes' => {
    if (view === 'teachers') return 'faculty';
    if (view === 'hr-leave') return 'leaves';
    if (view === 'hr-payroll') return 'payroll';
    if (view === 'hr-onboard' || view === 'onboard') return 'onboard';
    if (view === 'hr-work-notes' || view === 'work-notes') return 'work-notes';
    return 'staff';
  };

  const [activeTab, setActiveTab] = useState<'faculty' | 'staff' | 'leaves' | 'payroll' | 'onboard' | 'work-notes'>(() => getInitialTab(currentView));

  useEffect(() => {
    if (currentView) {
      setActiveTab(getInitialTab(currentView));
    }
  }, [currentView]);

  // View state & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedLeaveStatus, setSelectedLeaveStatus] = useState('All');
  const [selectedNoteStatus, setSelectedNoteStatus] = useState('All');
  const [selectedDateFilter, setSelectedDateFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isApplyLeaveOpen, setIsApplyLeaveOpen] = useState(false);
  const [selectedStaffPaySlip, setSelectedStaffPaySlip] = useState<any | null>(null);
  const [isPaySlipModalOpen, setIsPaySlipModalOpen] = useState(false);

  // Edit & Delete Staff States
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [deletingEmpId, setDeletingEmpId] = useState<string | null>(null);

  // Edit Form Fields
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editSalary, setEditSalary] = useState(45000);
  const [editJoinDate, setEditJoinDate] = useState('');
  const [editWorkShift, setEditWorkShift] = useState('');
  const [editSystemRole, setEditSystemRole] = useState('Employee');
  const [editStatus, setEditStatus] = useState<'Active' | 'On Leave' | 'Inactive'>('Active');
  const [editEmergencyName, setEditEmergencyName] = useState('');
  const [editEmergencyPhone, setEditEmergencyPhone] = useState('');

  const handleOpenEdit = (emp: Employee) => {
    setEditingEmp(emp);
    setEditName(emp.name);
    setEditEmail(emp.email);
    setEditPhone(emp.phone);
    setEditRole(emp.role);
    setEditDept(emp.department);
    setEditSalary(emp.salary || 45000);
    setEditJoinDate(emp.joinDate || '2026-01-15');
    setEditWorkShift(emp.workShift || 'Morning (09:00 AM - 05:00 PM)');
    setEditSystemRole(emp.systemRole || 'Employee');
    setEditStatus((emp.status as any) || 'Active');
    setEditEmergencyName(emp.emergencyContactName || '');
    setEditEmergencyPhone(emp.emergencyContactPhone || '');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmp) return;
    if (onUpdateEmployee) {
      onUpdateEmployee(editingEmp.id, {
        name: editName,
        email: editEmail,
        phone: editPhone,
        role: editRole,
        department: editDept,
        salary: Number(editSalary),
        joinDate: editJoinDate,
        workShift: editWorkShift,
        systemRole: editSystemRole,
        status: editStatus,
        emergencyContactName: editEmergencyName,
        emergencyContactPhone: editEmergencyPhone
      });
    }
    setEditingEmp(null);
  };

  const handleConfirmDelete = () => {
    if (deletingEmpId && onDeleteEmployee) {
      onDeleteEmployee(deletingEmpId);
    }
    setDeletingEmpId(null);
  };

  // Onboard Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Academic Counselor');
  const [dept, setDept] = useState('Administration');
  const [salary, setSalary] = useState(45000);
  const [workShift, setWorkShift] = useState('Morning (09:00 AM - 05:00 PM)');
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().split('T')[0]);
  const [systemRole, setSystemRole] = useState('Employee');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [tempPassword, setTempPassword] = useState('Welcome@123');

  // Apply Leave Form states
  const [leaveStaffId, setLeaveStaffId] = useState(employees[0]?.id || '');
  const [leaveType, setLeaveType] = useState<'Casual Leave' | 'Sick Leave' | 'Annual Leave' | 'Emergency'>('Casual Leave');
  const [leaveStartDate, setLeaveStartDate] = useState('2026-08-01');
  const [leaveEndDate, setLeaveEndDate] = useState('2026-08-03');
  const [leaveReason, setLeaveReason] = useState('');

  // Payroll Processed State
  const [processedPayroll, setProcessedPayroll] = useState<Record<string, boolean>>({
    'EMP-001': true,
    'TCH-001': true
  });

  const handleOnboardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone) {
      showToast('Validation Error', 'Full Name, Email, and Phone fields are required.', 'error');
      return;
    }
    const newEmpCode = `EMP-00${employees.length + 1}`;
    onAddEmployee({
      name,
      email,
      phone: phone || '+91 98765 00000',
      role,
      department: dept,
      salary: Number(salary),
      joinDate: joiningDate,
      status: 'Active',
      avatar: `https://images.unsplash.com/photo-${1534528741775 + Math.floor(Math.random() * 50000)}?w=150`,
      empCode: newEmpCode,
      workShift,
      systemRole,
      emergencyContactName: emergencyContactName || 'Primary Contact',
      emergencyContactPhone: emergencyContactPhone || phone,
      dailyWorkNotes: []
    });
    showToast('Employee Onboarded', `${name} (${newEmpCode}) joined as ${role} [Access: ${systemRole}]. Credentials set!`, 'success');
    setName('');
    setEmail('');
    setPhone('');
    setEmergencyContactName('');
    setEmergencyContactPhone('');
    setIsAddOpen(false);
    setActiveTab('staff');
  };

  const handleApplyLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveReason) {
      showToast('Validation Error', 'Please describe the reason for leave request.', 'error');
      return;
    }
    const targetEmp = employees.find(e => e.id === leaveStaffId);
    const startDateObj = new Date(leaveStartDate);
    const endDateObj = new Date(leaveEndDate);
    const diffTime = Math.abs(endDateObj.getTime() - startDateObj.getTime());
    const diffDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1);

    if (onAddLeaveRequest) {
      onAddLeaveRequest(leaveStaffId, {
        startDate: leaveStartDate,
        endDate: leaveEndDate,
        days: diffDays,
        reason: `${leaveType}: ${leaveReason}`,
        status: 'Pending',
        requestedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
      });
    } else {
      showToast('Leave Request Dispatched', `Applied for ${leaveType} (${leaveStartDate} to ${leaveEndDate}) for ${targetEmp?.name || 'Staff'}.`, 'info');
    }
    setIsApplyLeaveOpen(false);
    setLeaveReason('');
  };

  const handleProcessPayrollBatch = () => {
    const updated: Record<string, boolean> = {};
    employees.forEach(e => { updated[e.id] = true; });
    teachers.forEach(t => { updated[t.id] = true; });
    setProcessedPayroll(updated);
    showToast('Payroll Processed', 'Monthly salary disbursed for all active employees & faculty teachers.', 'success');
  };

  // Filtered lists
  const filteredEmployees = employees.filter(e => {
    const matchesSearch = e.name.toLowerCase().includes(searchQuery.toLowerCase()) || e.email.toLowerCase().includes(searchQuery.toLowerCase()) || e.role.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = selectedDept === 'All' || e.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  const filteredTeachers = teachers.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.email.toLowerCase().includes(searchQuery.toLowerCase()) || (t.subject || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  // Extract all leave requests across employees
  const allLeaveRequests = employees.flatMap((emp) =>
    (emp.leaveRequests || []).map((req) => ({
      employeeId: emp.id,
      employeeName: emp.name,
      avatar: emp.avatar,
      role: emp.role,
      department: emp.department,
      ...req
    }))
  );

  const filteredLeaves = allLeaveRequests.filter(req => {
    const matchesStatus = selectedLeaveStatus === 'All' || req.status === selectedLeaveStatus;
    const matchesSearch = req.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) || req.reason.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Calculate HR Metrics
  const totalEmployeesCount = employees.length;
  const totalFacultyCount = teachers.length;
  const pendingLeavesCount = allLeaveRequests.filter(l => l.status === 'Pending').length;
  const totalPayrollBudget = [...employees.map(e => e.salary || 38000), ...teachers.map(t => t.salary || 45000)].reduce((a, c) => a + c, 0);

  // Aggregated Daily Work Notes across central dailyWorkNotes state & all employees
  const combinedNotes = [
    ...(dailyWorkNotes || []),
    ...employees.flatMap(emp => emp.dailyWorkNotes || [])
  ];
  const noteMap = new Map<string, DailyWorkNote>();
  combinedNotes.forEach(n => {
    if (n && n.id) {
      noteMap.set(n.id, n);
    }
  });
  const rawNotesList = Array.from(noteMap.values());

  const allDailyWorkNotes = rawNotesList.map(note => {
    const matchedEmp = employees.find(e =>
      e.id === note.employeeId ||
      e.name?.toLowerCase() === note.employeeName?.toLowerCase() ||
      (note.employeeName && e.name?.toLowerCase().includes(note.employeeName.toLowerCase()))
    );
    return {
      ...note,
      employeeId: note.employeeId || matchedEmp?.id || 'EMP-001',
      employeeName: note.employeeName || matchedEmp?.name || 'Staff Member',
      department: note.department || matchedEmp?.department || 'Operations',
      role: note.role || matchedEmp?.role || 'Employee',
      avatar: note.avatar || matchedEmp?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
    };
  }).sort((a, b) => new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime());

  const nowObj = new Date();
  const todayStr = `${nowObj.getFullYear()}-${String(nowObj.getMonth() + 1).padStart(2, '0')}-${String(nowObj.getDate()).padStart(2, '0')}`;
  const availableNoteDates = Array.from(new Set(allDailyWorkNotes.map(n => n.date))).sort().reverse();

  const filteredDailyWorkNotes = allDailyWorkNotes.filter(note => {
    const matchesStatus = selectedNoteStatus === 'All' || note.status === selectedNoteStatus;
    const matchesDept = selectedDept === 'All' || note.department === selectedDept;
    const matchesDate = selectedDateFilter === 'All' || note.date === selectedDateFilter;
    const matchesSearch = note.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.tasksCompleted.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (note.blockers && note.blockers.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesDept && matchesDate && matchesSearch;
  });

  const pendingNotesCount = allDailyWorkNotes.filter(n => n.status === 'Submitted').length;

  const handleReviewNote = (employeeId: string, noteId: string, newStatus: 'Reviewed' | 'Approved') => {
    if (onUpdateWorkNoteStatus) {
      onUpdateWorkNoteStatus(noteId, newStatus);
    }
    const targetEmp = employees.find(e => e.id === employeeId || e.name?.toLowerCase() === employeeId?.toLowerCase());
    if (targetEmp && onUpdateEmployee) {
      const updatedNotes = (targetEmp.dailyWorkNotes || []).map(note =>
        note.id === noteId ? { ...note, status: newStatus } : note
      );
      onUpdateEmployee(targetEmp.id, { dailyWorkNotes: updatedNotes });
    }
    showToast(
      `Task Note ${newStatus}`,
      `Marked daily work note as ${newStatus}.`,
      'success'
    );
  };

  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'staff': return 'Administrative Staff Directory & HRMS';
      case 'faculty': return 'Academic Faculty & Educator Registry';
      case 'leaves': return 'Leave Management & Exception Portal';
      case 'payroll': return 'Monthly Payroll & Compensation Processing';
      case 'onboard': return 'New Employee Onboarding & Credentials Provisioning';
      case 'work-notes': return 'Employee Daily Task Notes & Work Logs';
      default: return 'Human Resource Management System';
    }
  };

  const getHeaderSubtitle = () => {
    switch (activeTab) {
      case 'staff': return 'Manage designations, departments, salary bands, and work shifts for administrative personnel.';
      case 'faculty': return 'Faculty specializations, assigned course curricula, lecture hours, and academic credentials.';
      case 'leaves': return 'Review employee leave applications, approve/deny requests, and track leave quotas.';
      case 'payroll': return 'Calculate monthly base pay, statutory allowances, tax deductions, disburse salaries, and print pay slips.';
      case 'onboard': return 'Register new workforce members, set compensation, work shifts, emergency contacts, and provision system portal credentials.';
      case 'work-notes': return 'Review daily accomplishments, hours logged, and workflow blockers reported by staff members across departments.';
      default: return 'Enterprise HR management and workforce analytics.';
    }
  };

  return (
    <div className="space-y-6 text-xs animate-fade-in">
      {/* Dynamic Header Banner */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800">
              {getHeaderTitle()}
            </h1>
            <p className="text-slate-500 text-xs mt-0.5">
              {getHeaderSubtitle()}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {activeTab === 'payroll' && (
            <button
              onClick={handleProcessPayrollBatch}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5"
            >
              <IndianRupee className="w-4 h-4" />
              <span>Process All Monthly Payroll</span>
            </button>
          )}
          {activeTab === 'leaves' && (
            <button
              onClick={() => setIsApplyLeaveOpen(true)}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5"
            >
              <Calendar className="w-4 h-4" />
              <span>Apply for Leave</span>
            </button>
          )}
          <button
            onClick={() => setActiveTab('onboard')}
            className={`px-4 py-2 font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5 ${
              activeTab === 'onboard' ? 'bg-slate-900 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Onboard New Staff</span>
          </button>
        </div>
      </div>

      {/* HR Executive KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Administrative Staff</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-800 mt-2">{totalEmployeesCount} Employees</div>
          <div className="text-[11px] text-slate-500 mt-1">Full-Time Workforce</div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Academic Faculty</span>
            <Award className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-800 mt-2">{totalFacultyCount} Professors</div>
          <div className="text-[11px] text-slate-500 mt-1">Lead Educators & Tech Leads</div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Pending Leave Requests</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-amber-600 mt-2">{pendingLeavesCount} Requests</div>
          <div className="text-[11px] text-slate-500 mt-1">Awaiting Manager Approval</div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Monthly Payroll Budget</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-2">₹{totalPayrollBudget.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500 mt-1">Salaries & Faculty Compensation</div>
        </div>
      </div>

      {/* Sub-Tabs Navigation Bar & Search Filters */}
      <div className="bg-white border border-slate-200/80 p-3 rounded-2xl shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('staff')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${activeTab === 'staff' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Administrative Staff ({employees.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('faculty')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${activeTab === 'faculty' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Academic Faculty ({teachers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('leaves')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${activeTab === 'leaves' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Leave Requests ({allLeaveRequests.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('payroll')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${activeTab === 'payroll' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <IndianRupee className="w-3.5 h-3.5" />
            <span>Payroll Register</span>
          </button>

          <button
            onClick={() => setActiveTab('onboard')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${activeTab === 'onboard' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Onboard Staff</span>
          </button>

          <button
            onClick={() => setActiveTab('work-notes')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${activeTab === 'work-notes' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Daily Task Notes ({allDailyWorkNotes.length})</span>
            {pendingNotesCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 bg-amber-500 text-white text-[9px] rounded-full font-bold">
                {pendingNotesCount}
              </span>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search name, role, email or dept..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs outline-none font-medium"
            />
          </div>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold outline-none"
          >
            <option value="All">All Departments</option>
            {Array.from(new Set([
              'Administration',
              'Admissions',
              'IT Support',
              'Operations',
              'Finance',
              ...employees.map(e => e.department).filter(Boolean)
            ])).map(deptName => (
              <option key={deptName} value={deptName}>{deptName}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          SUBTAB 5: DEDICATED FULL-PAGE ONBOARDING
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'onboard' && (
        <div className="space-y-6 animate-fade-in">
          {/* Top Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('staff')}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer"
            >
              <span>← Back to Staff Directory</span>
            </button>

            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-slate-400 font-semibold">Assigned Staff Code:</span>
              <span className="px-3 py-1 bg-blue-50 text-blue-700 font-bold rounded-lg border border-blue-200 text-xs">
                {`EMP-00${employees.length + 1}`}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Columns: Full-Page Onboarding Form */}
            <div className="lg:col-span-2 space-y-6">
              <form onSubmit={handleOnboardSubmit} className="space-y-6">
                
                {/* Card 1: Demographics */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100 font-bold text-slate-800 text-sm">
                    <Users className="w-4 h-4 text-blue-600" />
                    <span>Personal Demographics & Contact Information</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Janice Henderson"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full border border-slate-200 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 rounded-xl px-3.5 py-2.5 outline-none font-medium bg-slate-50/50 focus:bg-white text-slate-800 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Official Email Address *</label>
                      <input
                        type="email"
                        required
                        placeholder="janice@vellisii.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full border border-slate-200 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 rounded-xl px-3.5 py-2.5 outline-none font-medium bg-slate-50/50 focus:bg-white text-slate-800 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Primary Contact Phone *</label>
                      <input
                        type="text"
                        required
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full border border-slate-200 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 rounded-xl px-3.5 py-2.5 outline-none font-medium bg-slate-50/50 focus:bg-white text-slate-800 transition-all"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="block font-bold text-slate-700">Assigned Department *</label>
                        <span className="text-[10px] text-blue-600 font-semibold bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">Custom Editable Field</span>
                      </div>
                      <input
                        type="text"
                        required
                        list="department-suggestions"
                        placeholder="Type custom department (e.g. Digital Marketing, HR, Academic...)"
                        value={dept}
                        onChange={(e) => setDept(e.target.value)}
                        className="w-full border border-slate-200 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 rounded-xl px-3.5 py-2.5 outline-none font-bold bg-slate-50/50 focus:bg-white text-slate-800 transition-all text-xs"
                      />
                      <datalist id="department-suggestions">
                        <option value="Administration Desk" />
                        <option value="Admissions & Counseling" />
                        <option value="IT & System Admin" />
                        <option value="Campus Operations" />
                        <option value="Finance & Accounting" />
                        <option value="Digital Marketing" />
                        <option value="Human Resources" />
                        <option value="Student Welfare & Success" />
                      </datalist>
                      <div className="flex flex-wrap gap-1 mt-2">
                        <span className="text-[10px] text-slate-400 font-semibold self-center">Quick Select:</span>
                        {['Administration', 'Admissions', 'IT Support', 'Marketing', 'Finance', 'HR'].map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setDept(d)}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-all cursor-pointer border ${
                              dept === d ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                            }`}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card 2: Position & Compensation */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100 font-bold text-slate-800 text-sm">
                    <Briefcase className="w-4 h-4 text-purple-600" />
                    <span>Job Designation & Compensation Band</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Designation / Role Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Senior Admissions Officer"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full border border-slate-200 focus:border-purple-500 focus:ring-3 focus:ring-purple-500/10 rounded-xl px-3.5 py-2.5 outline-none font-medium bg-slate-50/50 focus:bg-white text-slate-800 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Monthly Gross Salary (₹ INR) *</label>
                      <input
                        type="number"
                        required
                        min="10000"
                        value={salary}
                        onChange={(e) => setSalary(Number(e.target.value))}
                        className="w-full border border-slate-200 focus:border-purple-500 focus:ring-3 focus:ring-purple-500/10 rounded-xl px-3.5 py-2.5 outline-none font-mono font-bold bg-slate-50/50 focus:bg-white text-slate-900 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Date of Joining</label>
                      <input
                        type="date"
                        value={joiningDate}
                        onChange={(e) => setJoiningDate(e.target.value)}
                        className="w-full border border-slate-200 focus:border-purple-500 focus:ring-3 focus:ring-purple-500/10 rounded-xl px-3.5 py-2.5 outline-none font-mono bg-slate-50/50 focus:bg-white text-slate-800 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Work Shift Schedule</label>
                      <select
                        value={workShift}
                        onChange={(e) => setWorkShift(e.target.value)}
                        className="w-full border border-slate-200 focus:border-purple-500 focus:ring-3 focus:ring-purple-500/10 rounded-xl px-3.5 py-2.5 outline-none font-bold bg-slate-50/50 focus:bg-white text-slate-800 transition-all"
                      >
                        <option value="Morning (09:00 AM - 05:00 PM)">Morning (09 AM - 05 PM)</option>
                        <option value="General (10:00 AM - 06:00 PM)">General (10 AM - 06 PM)</option>
                        <option value="Evening (02:00 PM - 10:00 PM)">Evening (02 PM - 10 PM)</option>
                        <option value="Flexible Shift">Flexible / Hybrid Shift</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Card 3: System Access & Emergency */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100 font-bold text-slate-800 text-sm">
                    <Lock className="w-4 h-4 text-emerald-600" />
                    <span>System User Account Access & Emergency Contact</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">System Access Role *</label>
                      <select
                        value={systemRole}
                        onChange={(e) => setSystemRole(e.target.value)}
                        className="w-full border border-emerald-300 focus:border-emerald-500 focus:ring-3 focus:ring-emerald-500/10 rounded-xl px-3.5 py-2.5 outline-none font-bold text-emerald-800 bg-emerald-50/40 transition-all"
                      >
                        <option value="Employee">Employee (ESS Portal Access)</option>
                        <option value="Academic Counselor">Academic Counselor</option>
                        <option value="Manager">Manager / Team Lead</option>
                        <option value="Sales">Sales Executive</option>
                        <option value="Receptionist">Front Desk Receptionist</option>
                        <option value="Admin">System Administrator</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Temporary Login Password</label>
                      <input
                        type="text"
                        value={tempPassword}
                        onChange={(e) => setTempPassword(e.target.value)}
                        className="w-full border border-slate-200 focus:border-emerald-500 focus:ring-3 focus:ring-emerald-500/10 rounded-xl px-3.5 py-2.5 outline-none font-mono font-bold text-slate-800 bg-slate-50/50 focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-100">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Emergency Contact Person</label>
                      <input
                        type="text"
                        placeholder="e.g. Spouse / Parent Name"
                        value={emergencyContactName}
                        onChange={(e) => setEmergencyContactName(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none text-slate-800 bg-slate-50/50 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Emergency Contact Phone</label>
                      <input
                        type="text"
                        placeholder="+91 98111 22233"
                        value={emergencyContactPhone}
                        onChange={(e) => setEmergencyContactPhone(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none font-mono text-slate-800 bg-slate-50/50 focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                {/* Form Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('staff')}
                    className="px-5 py-3 border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold rounded-xl transition-all cursor-pointer text-xs"
                  >
                    Cancel & Return
                  </button>
                  <button
                    type="submit"
                    className="px-7 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all cursor-pointer text-xs flex items-center gap-2"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Complete Onboarding & Issue Credentials</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column (1/3): Live Preview Card & Setup Checklist */}
            <div className="space-y-6">
              {/* Card Preview */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Live Profile Card Preview</span>
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md font-bold text-[10px]">
                    Active Status
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-extrabold text-lg shadow-md">
                    {name ? name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'EMP'}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm">{name || 'Staff Member Name'}</h4>
                    <p className="text-xs text-blue-600 font-bold mt-0.5">{role || 'Designation Title'}</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">Ref: EMP-00{employees.length + 1}</p>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Department:</span>
                    <span className="font-bold text-slate-800">{dept}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Monthly Salary:</span>
                    <span className="font-mono font-bold text-slate-900">₹{(Number(salary) || 45000).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">System Role:</span>
                    <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded text-[10px]">{systemRole}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Joining Date:</span>
                    <span className="font-mono text-slate-700">{joiningDate}</span>
                  </div>
                </div>
              </div>

              {/* Onboarding Checklist */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-5 shadow-md space-y-4 border border-slate-800">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Automated Onboarding Sequence</h4>
                
                <div className="space-y-2.5 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>HR Record & Dept Allocation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Salary Band & Work Shift Config</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>System User Account Auto-Creation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Portal ESS Access & Credentials Dispatch</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}



      {/* ══════════════════════════════════════════════════════
          SUBTAB 1: ADMINISTRATIVE STAFF DIRECTORY
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'staff' && (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredEmployees.map((emp) => (
                <div key={emp.id} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={emp.avatar}
                          alt={emp.name}
                          className="w-12 h-12 rounded-2xl object-cover border-2 border-slate-100 shadow-xs"
                        />
                        <div>
                          <h3 className="font-bold text-slate-800 text-sm">{emp.name}</h3>
                          <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-bold rounded-md text-[10px] border border-blue-100 mt-1 inline-block">
                            {emp.role}
                          </span>
                        </div>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${emp.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                        {emp.status}
                      </span>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                      <div className="flex items-center gap-2">
                        <Building className="w-3.5 h-3.5 text-slate-400" />
                        <span>Dept: <strong>{emp.department}</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span className="truncate">{emp.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{emp.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Monthly Wage: <strong className="text-slate-900 font-mono">₹{(emp.salary || 38000).toLocaleString()}</strong></span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-400 text-[10px]">
                        <Calendar className="w-3 h-3" />
                        <span>Joined: {emp.joinDate || '2026-01-15'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex justify-between items-center gap-2">
                    <span className="text-[10px] text-slate-400 font-mono">Ref: {emp.id}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(emp)}
                        title="Edit Staff Member Profile"
                        className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg font-bold text-[11px] cursor-pointer transition-all flex items-center gap-1"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Edit</span>
                      </button>
                      <button
                        onClick={() => setDeletingEmpId(emp.id)}
                        title="Delete Staff Member Profile"
                        className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg font-bold text-[11px] cursor-pointer transition-all flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedStaffPaySlip({ ...emp, salary: emp.salary || 38000, type: 'Staff' });
                          setIsPaySlipModalOpen(true);
                        }}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-[11px] cursor-pointer transition-all inline-flex items-center gap-1"
                      >
                        <Printer className="w-3 h-3" /> Pay Slip
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4">Role & Dept</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Monthly Salary</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-800 flex items-center gap-2.5">
                        <img src={emp.avatar} alt={emp.name} className="w-8 h-8 rounded-full object-cover border border-slate-200" />
                        <div>
                          <p className="font-bold text-slate-800">{emp.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{emp.id}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-700">{emp.role}</p>
                        <p className="text-[10px] text-slate-400">{emp.department}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-slate-800">{emp.email}</p>
                        <p className="text-[10px] text-slate-400">{emp.phone}</p>
                      </td>
                      <td className="py-3 px-4 font-bold font-mono text-slate-900">₹{(emp.salary || 38000).toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {emp.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(emp)}
                            title="Edit Profile"
                            className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg font-bold text-[11px] cursor-pointer transition-all inline-flex items-center gap-1"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => setDeletingEmpId(emp.id)}
                            title="Delete Employee"
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg font-bold text-[11px] cursor-pointer transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedStaffPaySlip({ ...emp, salary: emp.salary || 38000, type: 'Staff' });
                              setIsPaySlipModalOpen(true);
                            }}
                            className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-[11px] cursor-pointer transition-all inline-flex items-center gap-1"
                          >
                            <Printer className="w-3 h-3" /> Pay Slip
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* ══════════════════════════════════════════════════════
          SUBTAB 2: ACADEMIC FACULTY DIRECTORY
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'faculty' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTeachers.map((teacher) => (
            <div key={teacher.id} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-purple-200 transition-all flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={teacher.avatar}
                      alt={teacher.name}
                      className="w-12 h-12 rounded-2xl object-cover border-2 border-purple-100 shadow-xs"
                    />
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">{teacher.name}</h3>
                      <span className="px-2 py-0.5 bg-purple-50 text-purple-700 font-bold rounded-md text-[10px] border border-purple-100 mt-1 inline-block">
                        Faculty Educator
                      </span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Active
                  </span>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 text-[11px]">
                  <div>
                    <span className="text-slate-400 font-semibold block text-[10px] uppercase">Assigned Curricula & Tracks:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {(teacher.subject ? [teacher.subject] : (teacher as any).subjects || ['General Track']).map((sub: string, i: number) => (
                        <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[10px] font-medium border border-slate-200">
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1 text-slate-600 pt-1">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span>{teacher.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <IndianRupee className="w-3.5 h-3.5 text-purple-600" />
                      <span>Monthly Faculty Wage: <strong className="text-slate-900 font-mono">₹{(teacher.salary || 45000).toLocaleString()}</strong></span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-lg border border-slate-100 text-[10px]">
                      <Lock className="w-3 h-3 text-slate-400" />
                      <span className="text-slate-500">Shared Access Pass: <strong className="font-mono text-slate-800">password123</strong></span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                <span className="text-[10px] text-slate-400 font-mono">ID: {teacher.id}</span>
                <button
                  onClick={() => {
                    setSelectedStaffPaySlip({ ...teacher, role: 'Faculty Educator', department: 'Academic Faculty', salary: teacher.salary || 45000, type: 'Faculty' });
                    setIsPaySlipModalOpen(true);
                  }}
                  className="px-3 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg font-bold text-[11px] cursor-pointer transition-all inline-flex items-center gap-1"
                >
                  <Printer className="w-3 h-3" /> Pay Slip
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          SUBTAB 3: LEAVE REQUESTS & APPROVALS
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'leaves' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-wrap justify-between items-center gap-3 bg-slate-50/50">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-600" />
              <span>Employee Leave Requests & Exception Applications</span>
            </h3>

            <div className="flex items-center gap-1">
              {['All', 'Pending', 'Approved', 'Rejected'].map((st) => (
                <button
                  key={st}
                  onClick={() => setSelectedLeaveStatus(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${selectedLeaveStatus === st
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {filteredLeaves.length === 0 ? (
              <div className="p-12 text-center text-slate-400">No leave requests found matching filter criteria.</div>
            ) : (
              filteredLeaves.map((req) => (
                <div key={req.id} className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-start gap-3 flex-1">
                    <img src={req.avatar} alt={req.employeeName} className="w-10 h-10 rounded-full object-cover border border-slate-200 mt-1" />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-800 text-sm">{req.employeeName}</h4>
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded-md border border-slate-200">
                          {req.role}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${req.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            req.status === 'Rejected' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                              'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                          {req.status}
                        </span>
                      </div>

                      <p className="text-slate-600">
                        Leave Duration: <strong className="font-mono text-slate-800">{req.startDate}</strong> to <strong className="font-mono text-slate-800">{req.endDate}</strong> ({req.days} Day{req.days > 1 ? 's' : ''})
                      </p>
                      <p className="text-slate-500 bg-slate-50 p-2 rounded-xl border border-slate-100 italic max-w-xl">
                        "{req.reason}"
                      </p>
                    </div>
                  </div>

                  {req.status === 'Pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          onApproveLeave(req.employeeId, req.id);
                          showToast('Leave Approved', `Approved leave for ${req.employeeName}.`, 'success');
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1 transition-all"
                      >
                        <Check className="w-4 h-4" /> Approve
                      </button>
                      <button
                        onClick={() => {
                          onRejectLeave(req.employeeId, req.id);
                          showToast('Leave Denied', `Rejected leave request for ${req.employeeName}.`, 'error');
                        }}
                        className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-xl cursor-pointer flex items-center gap-1 transition-all"
                      >
                        <X className="w-4 h-4" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          SUBTAB 4: PAYROLL & COMPENSATION REGISTER
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'payroll' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-emerald-600" />
              <span>Monthly Salary Payroll & Statutory Deductions Register</span>
            </h3>
            <span className="text-slate-500 font-medium">Cycle: July 2026</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  <th className="py-3 px-4">Staff Member</th>
                  <th className="py-3 px-4">Designation & Dept</th>
                  <th className="py-3 px-4">Base Salary</th>
                  <th className="py-3 px-4">HRA & Allowances</th>
                  <th className="py-3 px-4">Statutory Deductions</th>
                  <th className="py-3 px-4">Net Salary (₹)</th>
                  <th className="py-3 px-4">Disbursal Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  ...employees.map(e => ({ id: e.id, name: e.name, role: e.role, dept: e.department, salary: e.salary || 38000, avatar: e.avatar, type: 'Staff' })),
                  ...teachers.map(t => ({ id: t.id, name: t.name, role: 'Faculty Teacher', dept: 'Academic Faculty', salary: t.salary || 45000, avatar: t.avatar, type: 'Faculty' }))
                ].map((st) => {
                  const base = Math.round(st.salary * 0.7);
                  const hra = Math.round(st.salary * 0.2);
                  const pf = Math.round(st.salary * 0.1);
                  const net = st.salary;
                  const isDisbursed = processedPayroll[st.id];

                  return (
                    <tr key={st.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-800 flex items-center gap-2.5">
                        <img src={st.avatar} alt={st.name} className="w-8 h-8 rounded-full object-cover border border-slate-200" />
                        <div>
                          <p className="font-bold text-slate-800">{st.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{st.id}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-700">{st.role}</p>
                        <p className="text-[10px] text-slate-400">{st.dept}</p>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700">₹{base.toLocaleString()}</td>
                      <td className="py-3 px-4 font-mono text-emerald-600">+₹{hra.toLocaleString()}</td>
                      <td className="py-3 px-4 font-mono text-rose-500">-₹{pf.toLocaleString()}</td>
                      <td className="py-3 px-4 font-extrabold text-slate-900 font-mono">₹{net.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${isDisbursed ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                          {isDisbursed ? 'Disbursed' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        {!isDisbursed ? (
                          <button
                            onClick={() => {
                              setProcessedPayroll(prev => ({ ...prev, [st.id]: true }));
                              showToast('Salary Disbursed', `Processed monthly net salary ₹${net.toLocaleString()} for ${st.name}.`, 'success');
                            }}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] cursor-pointer transition-all shadow-xs"
                          >
                            Disburse
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedStaffPaySlip(st);
                              setIsPaySlipModalOpen(true);
                            }}
                            className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-[11px] cursor-pointer transition-all inline-flex items-center gap-1"
                          >
                            <Printer className="w-3 h-3" /> Pay Slip
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          TAB 6: DAILY WORK NOTES & TASK LOGS MANAGEMENT
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'work-notes' && (
        <div className="space-y-6">
          
          {/* Metrics summary grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <span>Total Task Notes</span>
                <FileText className="w-4 h-4 text-blue-500" />
              </div>
              <div className="text-2xl font-extrabold text-slate-800 mt-2">{allDailyWorkNotes.length}</div>
              <div className="text-[11px] text-slate-500 mt-1">Logged across all staff</div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <span>Pending HR Review</span>
                <Clock className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-extrabold text-amber-600 mt-2">{pendingNotesCount}</div>
              <div className="text-[11px] text-slate-500 mt-1">Awaiting manager action</div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <span>Submitted Today</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-extrabold text-emerald-600 mt-2">
                {allDailyWorkNotes.filter(n => n.date === todayStr).length}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Logged for Today ({todayStr})</div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <span>Today's Hours Logged</span>
                <Clock className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="text-2xl font-extrabold text-indigo-600 mt-2">
                {allDailyWorkNotes.filter(n => n.date === todayStr).reduce((a, b) => a + (Number(b.hoursWorked) || 0), 0)} hrs
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Total workforce effort today</div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs flex flex-wrap justify-between items-center gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700 text-xs">Filter Status:</span>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  {['All', 'Submitted', 'Reviewed', 'Approved'].map(status => (
                    <button
                      key={status}
                      onClick={() => setSelectedNoteStatus(status)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        selectedNoteStatus === status ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700 text-xs">Filter Date:</span>
                <select
                  value={selectedDateFilter}
                  onChange={(e) => setSelectedDateFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold outline-none cursor-pointer text-slate-800"
                >
                  <option value="All">All Dates</option>
                  <option value={todayStr}>Today ({todayStr})</option>
                  {availableNoteDates.filter(d => d !== todayStr).map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-xs text-slate-400 font-medium">
              Showing <strong className="text-slate-800">{filteredDailyWorkNotes.length}</strong> task note{filteredDailyWorkNotes.length !== 1 ? 's' : ''}
            </div>
          </div>

          {/* Work Notes List */}
          <div className="space-y-4">
            {filteredDailyWorkNotes.map((note) => (
              <div key={note.id} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <img src={note.avatar} alt={note.employeeName} className="w-10 h-10 rounded-full object-cover border border-slate-200" />
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-800 text-sm">{note.employeeName}</h4>
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-semibold text-[10px]">
                          {note.department}
                        </span>
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-mono text-[10px] rounded-md font-bold">
                          {note.role}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        Log Date: <strong className="text-slate-700">{note.date}</strong> &bull; Submitted: {note.createdAt || note.date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full font-bold text-[10px] border ${
                      note.status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      note.status === 'Reviewed' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                      'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      Status: {note.status}
                    </span>

                    {note.status === 'Submitted' && (
                      <button
                        onClick={() => handleReviewNote(note.employeeId, note.id, 'Reviewed')}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs cursor-pointer transition-all shadow-xs"
                      >
                        Mark as Reviewed
                      </button>
                    )}

                    {note.status !== 'Approved' && (
                      <button
                        onClick={() => handleReviewNote(note.employeeId, note.id, 'Approved')}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs cursor-pointer transition-all shadow-xs"
                      >
                        Approve Note
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="md:col-span-2 space-y-1 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    <p className="font-bold text-slate-700 uppercase text-[10px] tracking-wider">Tasks & Accomplishments Completed</p>
                    <p className="text-slate-800 font-medium leading-relaxed">{note.tasksCompleted}</p>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex justify-between items-center">
                      <span className="text-slate-500 font-bold text-[11px]">Hours Worked Logged:</span>
                      <span className="font-mono font-extrabold text-blue-700 text-sm">{note.hoursWorked} hrs</span>
                    </div>

                    <div className={`p-3 rounded-xl border text-[11px] ${
                      note.blockers && note.blockers !== 'None' ? 'bg-rose-50 border-rose-200 text-rose-800' : 'bg-slate-50 border-slate-100 text-slate-600'
                    }`}>
                      <p className="font-bold uppercase text-[9px] tracking-wider mb-0.5">Blockers / Dependencies</p>
                      <p className="font-medium">{note.blockers || 'None reported'}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {filteredDailyWorkNotes.length === 0 && (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-400 italic">
                No daily task notes match the selected filters.
              </div>
            )}
          </div>

        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          MODALS
      ══════════════════════════════════════════════════════ */}

      {/* Onboard New Staff Modal */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              className="bg-white border border-slate-200/90 rounded-3xl shadow-2xl p-6 sm:p-8 max-w-2xl w-full space-y-6 text-slate-800 my-auto"
            >
              {/* Header */}
              <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-xs">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-base text-slate-900">Onboard New Employee / Staff</h3>
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-mono font-bold text-[10px] rounded-md border border-blue-100">
                        {`EMP-00${employees.length + 1}`}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">Enter staff details to auto-provision HR profile and system credentials.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="text-slate-400 hover:text-slate-600 rounded-xl p-1.5 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleOnboardSubmit} className="space-y-6 text-xs">
                
                {/* Section 1: Demographics & Contact */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <Users className="w-3.5 h-3.5 text-blue-500" />
                    <span>Personal Demographics & Contact</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Janice Henderson"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full border border-slate-200 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 rounded-xl px-3.5 py-2.5 outline-none font-medium bg-slate-50/50 focus:bg-white text-slate-800 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Official Email Address *</label>
                      <input
                        type="email"
                        required
                        placeholder="janice@vellisii.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full border border-slate-200 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 rounded-xl px-3.5 py-2.5 outline-none font-medium bg-slate-50/50 focus:bg-white text-slate-800 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Phone Number *</label>
                      <input
                        type="text"
                        required
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full border border-slate-200 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 rounded-xl px-3.5 py-2.5 outline-none font-medium bg-slate-50/50 focus:bg-white text-slate-800 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Assigned Department *</label>
                      <select
                        value={dept}
                        onChange={(e) => setDept(e.target.value)}
                        className="w-full border border-slate-200 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/10 rounded-xl px-3.5 py-2.5 outline-none font-bold bg-slate-50/50 focus:bg-white text-slate-800 transition-all"
                      >
                        <option value="Administration">Administration Desk</option>
                        <option value="Admissions">Admissions & Counseling</option>
                        <option value="IT Administration">IT & System Admin</option>
                        <option value="Operations">Campus Operations</option>
                        <option value="Finance Desk">Finance & Accounting</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Section 2: Position & Compensation */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <Briefcase className="w-3.5 h-3.5 text-purple-500" />
                    <span>Job Designation & Compensation</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Designation / Role Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Senior Admissions Officer"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full border border-slate-200 focus:border-purple-500 focus:ring-3 focus:ring-purple-500/10 rounded-xl px-3.5 py-2.5 outline-none font-medium bg-slate-50/50 focus:bg-white text-slate-800 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Monthly Gross Salary (₹ INR) *</label>
                      <input
                        type="number"
                        required
                        min="10000"
                        value={salary}
                        onChange={(e) => setSalary(Number(e.target.value))}
                        className="w-full border border-slate-200 focus:border-purple-500 focus:ring-3 focus:ring-purple-500/10 rounded-xl px-3.5 py-2.5 outline-none font-mono font-bold bg-slate-50/50 focus:bg-white text-slate-900 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Date of Joining</label>
                      <input
                        type="date"
                        value={joiningDate}
                        onChange={(e) => setJoiningDate(e.target.value)}
                        className="w-full border border-slate-200 focus:border-purple-500 focus:ring-3 focus:ring-purple-500/10 rounded-xl px-3.5 py-2.5 outline-none font-mono bg-slate-50/50 focus:bg-white text-slate-800 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Work Shift</label>
                      <select
                        value={workShift}
                        onChange={(e) => setWorkShift(e.target.value)}
                        className="w-full border border-slate-200 focus:border-purple-500 focus:ring-3 focus:ring-purple-500/10 rounded-xl px-3.5 py-2.5 outline-none font-bold bg-slate-50/50 focus:bg-white text-slate-800 transition-all"
                      >
                        <option value="Morning (09:00 AM - 05:00 PM)">Morning (09 AM - 05 PM)</option>
                        <option value="General (10:00 AM - 06:00 PM)">General (10 AM - 06 PM)</option>
                        <option value="Evening (02:00 PM - 10:00 PM)">Evening (02 PM - 10 PM)</option>
                        <option value="Flexible Shift">Flexible / Hybrid Shift</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Section 3: Credentials & Emergency Contact */}
                <div className="p-4 bg-slate-50 border border-slate-200/90 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-[11px] uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-emerald-600" />
                      <span>System Access & Emergency Contacts</span>
                    </span>
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100/80 px-2 py-0.5 rounded-md">
                      Auto-Provisioned Account
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">System Access Role *</label>
                      <select
                        value={systemRole}
                        onChange={(e) => setSystemRole(e.target.value)}
                        className="w-full border border-blue-200 rounded-xl px-3.5 py-2.5 outline-none font-bold text-blue-700 bg-white shadow-2xs"
                      >
                        <option value="Employee">Employee (ESS Portal Access)</option>
                        <option value="Academic Counselor">Academic Counselor</option>
                        <option value="Manager">Manager / Team Lead</option>
                        <option value="Sales">Sales Executive</option>
                        <option value="Receptionist">Front Desk Receptionist</option>
                        <option value="Admin">System Administrator</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Initial Portal Password</label>
                      <input
                        type="text"
                        value={tempPassword}
                        onChange={(e) => setTempPassword(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none font-mono font-bold bg-white text-slate-800 shadow-2xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-slate-200/60">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Emergency Contact Person</label>
                      <input
                        type="text"
                        placeholder="e.g. Spouse / Parent Name"
                        value={emergencyContactName}
                        onChange={(e) => setEmergencyContactName(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 outline-none text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Emergency Contact Phone</label>
                      <input
                        type="text"
                        placeholder="+91 98111 22233"
                        value={emergencyContactPhone}
                        onChange={(e) => setEmergencyContactPhone(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 outline-none font-mono text-slate-800"
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl transition-all cursor-pointer text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all cursor-pointer text-xs flex items-center gap-2"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Complete Onboarding & Issue Access</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Apply Leave Modal */}
      <AnimatePresence>
        {isApplyLeaveOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 max-w-md w-full space-y-4 text-slate-800"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-purple-600" />
                  <h3 className="font-bold text-sm text-slate-800">Submit Staff Leave Application</h3>
                </div>
                <button onClick={() => setIsApplyLeaveOpen(false)} className="text-slate-400 hover:text-slate-600 rounded-lg p-1">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleApplyLeaveSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Select Employee / Staff Member *</label>
                  <select
                    value={leaveStaffId}
                    onChange={(e) => setLeaveStaffId(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold"
                  >
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Leave Category</label>
                    <select
                      value={leaveType}
                      onChange={(e) => setLeaveType(e.target.value as any)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold"
                    >
                      <option value="Casual Leave">Casual Leave (CL)</option>
                      <option value="Sick Leave">Sick Leave (SL)</option>
                      <option value="Annual Leave">Annual Paid Leave</option>
                      <option value="Emergency">Emergency Exception</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={leaveStartDate}
                      onChange={(e) => setLeaveStartDate(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">End Date</label>
                  <input
                    type="date"
                    value={leaveEndDate}
                    onChange={(e) => setLeaveEndDate(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Reason for Leave *</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Provide details for leave request..."
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsApplyLeaveOpen(false)}
                    className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md cursor-pointer transition-colors"
                  >
                    Submit Leave Application
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Pay Slip Modal */}
      <AnimatePresence>
        {isPaySlipModalOpen && selectedStaffPaySlip && (
          <div className="print-modal-overlay fixed inset-0 z-[70] flex justify-center items-start p-4 sm:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
            <div className="printable-area bg-white border border-slate-300 rounded-2xl shadow-2xl p-6 sm:p-8 max-w-2xl w-full text-slate-900 font-sans my-6 sm:my-10 relative max-h-[90vh] overflow-y-auto print:max-h-none print:overflow-visible">
              <div className="flex justify-between items-start border-b border-slate-200 pb-6 mb-6">
                <div>
                  <h2 className="text-xl font-extrabold text-blue-900 tracking-tight">VELLISII CRM ENTERPRISE</h2>
                  <p className="text-xs text-slate-500">Official Monthly Pay Slip & Tax Statement</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold font-mono text-emerald-600">JULY 2026</span>
                  <p className="text-xs text-slate-500">Ref: {selectedStaffPaySlip.id}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-6 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                <div>
                  <p className="font-bold text-slate-400 uppercase text-[10px]">EMPLOYEE DETAILS:</p>
                  <p className="font-extrabold text-sm text-slate-800 mt-1">{selectedStaffPaySlip.name}</p>
                  <p className="text-slate-600">{selectedStaffPaySlip.role} ({selectedStaffPaySlip.department || 'Academic Faculty'})</p>
                  <p className="text-slate-500 font-mono text-[10px] mt-0.5">Email: {selectedStaffPaySlip.email}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-400 uppercase text-[10px]">DISBURSAL STATUS:</p>
                  <span className="inline-block mt-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    DISBURSED / PAID
                  </span>
                  <p className="text-xs text-slate-500 mt-1">Payment Mode: Direct Bank Transfer</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs mb-6">
                <div className="border border-slate-200 rounded-xl p-3 space-y-2">
                  <p className="font-bold text-emerald-700 uppercase text-[10px]">EARNINGS & ALLOWANCES</p>
                  <div className="flex justify-between">
                    <span>Basic Salary (70%)</span>
                    <span className="font-mono font-bold">₹{(Math.round(selectedStaffPaySlip.salary * 0.7)).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>House Rent Allowance (HRA)</span>
                    <span className="font-mono font-bold">₹{(Math.round(selectedStaffPaySlip.salary * 0.2)).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Special Allowance</span>
                    <span className="font-mono font-bold">₹{(Math.round(selectedStaffPaySlip.salary * 0.1)).toLocaleString()}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-800">
                    <span>Gross Earnings</span>
                    <span className="font-mono">₹{(selectedStaffPaySlip.salary * 1).toLocaleString()}</span>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl p-3 space-y-2">
                  <p className="font-bold text-rose-700 uppercase text-[10px]">STATUTORY DEDUCTIONS</p>
                  <div className="flex justify-between">
                    <span>Provident Fund (PF)</span>
                    <span className="font-mono font-bold">₹{(Math.round(selectedStaffPaySlip.salary * 0.08)).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Professional Tax (PT)</span>
                    <span className="font-mono font-bold">₹200</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Income Tax (TDS)</span>
                    <span className="font-mono font-bold">₹{(Math.round(selectedStaffPaySlip.salary * 0.02)).toLocaleString()}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-slate-800">
                    <span>Total Deductions</span>
                    <span className="font-mono text-rose-600">₹{(Math.round(selectedStaffPaySlip.salary * 0.1)).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center border-t border-slate-800 pt-4 mb-6">
                <span className="text-xs font-bold text-slate-600 uppercase">NET SALARY PAYABLE:</span>
                <span className="text-xl font-mono font-extrabold text-emerald-600">₹{(selectedStaffPaySlip.salary).toLocaleString()} INR</span>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-slate-200 print:hidden">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> Print Pay Slip
                </button>
                <button
                  onClick={() => setIsPaySlipModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-100 font-bold text-xs rounded-xl text-slate-700 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Employee Profile Modal */}
      <AnimatePresence>
        {editingEmp && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 max-w-xl w-full text-slate-800 space-y-4 my-8"
            >
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Pencil className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-bold text-slate-800">Edit Staff Profile ({editingEmp.id})</h3>
                </div>
                <button
                  onClick={() => setEditingEmp(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-medium bg-slate-50 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Official Email *</label>
                    <input
                      type="email"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-medium bg-slate-50 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Phone Number *</label>
                    <input
                      type="text"
                      required
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-medium bg-slate-50 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Designation Title *</label>
                    <input
                      type="text"
                      required
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-medium bg-slate-50 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Department *</label>
                    <input
                      type="text"
                      required
                      list="edit-department-suggestions"
                      value={editDept}
                      onChange={(e) => setEditDept(e.target.value)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-medium bg-slate-50 focus:bg-white"
                    />
                    <datalist id="edit-department-suggestions">
                      <option value="Administration" />
                      <option value="Admissions & Counseling" />
                      <option value="IT Support" />
                      <option value="Marketing" />
                      <option value="Finance" />
                      <option value="HR & Payroll" />
                    </datalist>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Monthly Salary (₹) *</label>
                    <input
                      type="number"
                      required
                      min={10000}
                      max={500000}
                      value={editSalary}
                      onChange={(e) => setEditSalary(Number(e.target.value))}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-medium bg-slate-50 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Work Shift Schedule</label>
                    <select
                      value={editWorkShift}
                      onChange={(e) => setEditWorkShift(e.target.value)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-medium bg-slate-50 focus:bg-white"
                    >
                      <option value="Morning (09:00 AM - 05:00 PM)">Morning (09:00 AM - 05:00 PM)</option>
                      <option value="General (10:00 AM - 06:00 PM)">General (10:00 AM - 06:00 PM)</option>
                      <option value="Evening (01:00 PM - 09:00 PM)">Evening (01:00 PM - 09:00 PM)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">System Portal Access Role</label>
                    <select
                      value={editSystemRole}
                      onChange={(e) => setEditSystemRole(e.target.value)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-medium bg-slate-50 focus:bg-white"
                    >
                      <option value="Employee">Employee (ESS Portal Only)</option>
                      <option value="Manager">Manager (Team Operations)</option>
                      <option value="Admin">Admin (Full Control)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Employment Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as any)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-medium bg-slate-50 focus:bg-white"
                    >
                      <option value="Active">Active</option>
                      <option value="On Leave">On Leave</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Emergency Contact Person</label>
                    <input
                      type="text"
                      placeholder="Name & Relationship"
                      value={editEmergencyName}
                      onChange={(e) => setEditEmergencyName(e.target.value)}
                      className="w-full border border-slate-200 focus:border-blue-500 rounded-xl px-3 py-2 outline-none font-medium bg-slate-50 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingEmp(null)}
                    className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md cursor-pointer transition-colors"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirm Delete Employee Modal */}
      <AnimatePresence>
        {deletingEmpId && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 max-w-md w-full text-slate-800 space-y-4"
            >
              <div className="flex items-center gap-3 text-rose-600">
                <div className="p-3 bg-rose-100 rounded-2xl">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">Delete Employee Profile?</h3>
                  <p className="text-xs text-slate-500">Action cannot be undone.</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Are you sure you want to delete <strong className="text-slate-800">{employees.find(e => e.id === deletingEmpId)?.name} ({deletingEmpId})</strong> from the administrative staff directory? This will remove their HR record and revoke portal system access.
              </p>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 text-xs">
                <button
                  type="button"
                  onClick={() => setDeletingEmpId(null)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-md cursor-pointer transition-colors"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
