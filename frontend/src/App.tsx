import React, { useState, useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { queryClient } from './lib/queryClient';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { ToastContainer, Toast } from './components/Toast';
import { CommandPalette } from './components/CommandPalette';
import { LoginView } from './views/LoginView';

// Views
import { DashboardView } from './views/DashboardView';
import { StudentManagementView } from './views/StudentManagementView';
import { CoursesView } from './views/CoursesView';
import { AttendanceView } from './views/AttendanceView';
import { LecturesView } from './views/LecturesView';
import { BillingPaymentsView, PaymentRecord } from './views/BillingPaymentsView';
import { EmployeesView } from './views/EmployeesView';
import { NotificationsView } from './views/NotificationsView';
import { ReportsView } from './views/ReportsView';
import { DocumentsView } from './views/DocumentsView';
import { SettingsView } from './views/SettingsView';
import { StudentPortalView } from './views/StudentPortalView';
import { EmployeePortalView } from './views/EmployeePortalView';
import { TeacherPortalView } from './views/TeacherPortalView';
import { CustomerCRMView } from './views/CustomerCRMView';
import { AppointmentsView } from './views/AppointmentsView';
import { UserRolesView, UserAccount } from './views/UserRolesView';
import { EmailView } from './views/EmailView';
import { WhatsAppView } from './views/WhatsAppView';
import { AnnouncementsView } from './views/AnnouncementsView';
import { CertificatesView } from './views/CertificatesView';

// Interfaces & Datasets
import { Student, Course, Batch, Teacher, Employee, Lecture, Invoice, NotificationAnnouncement, AttendanceCorrection, Customer, Appointment, EmailLog, WhatsAppLog, Announcement, LeaveRequest, DailyWorkNote, Certificate } from './types';
import {
  INITIAL_STUDENTS,
  INITIAL_COURSES,
  INITIAL_BATCHES,
  INITIAL_TEACHERS,
  INITIAL_EMPLOYEES,
  INITIAL_LECTURES,
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ATTENDANCE_CORRECTIONS,
  INITIAL_TRANSACTIONS,
  INITIAL_DOCUMENTS,
  INITIAL_CUSTOMERS,
  INITIAL_APPOINTMENTS,
  INITIAL_EMAIL_LOGS,
  INITIAL_WHATSAPP_LOGS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_CERTIFICATES
} from './data/sampleData';
import { api } from './services/api';

function AppContent() {
  let initialUser = JSON.parse(localStorage.getItem('user') || 'null');
  if (initialUser && (initialUser.email?.toLowerCase() === 'vellisiiofficial@gmail.com' || initialUser.email?.toLowerCase() === 'kishan143ch@gmail.com')) {
    initialUser.role = 'Super Admin';
    try {
      localStorage.setItem('user', JSON.stringify(initialUser));
    } catch (e) {}
  }
  const initialToken = localStorage.getItem('token');
  const getViewFromPath = (path: string, role: string | null) => {
    const cleanPath = path.replace(/\/$/, ''); // Remove trailing slash

    // If not logged in, all non-login paths lead to login
    if (!role) {
      return 'login';
    }

    // Role-based view guards: prevent students, teachers, employees from accessing unauthorized admin pages
    if (role === 'Student') {
      const allowedStudentViews = ['student-portal', 'settings'];
      const viewName = cleanPath.slice(1);
      if (allowedStudentViews.includes(viewName)) return viewName;
      return 'student-portal';
    }

    if (role === 'Teacher') {
      const allowedTeacherViews = ['teacher-portal', 'settings'];
      const viewName = cleanPath.slice(1);
      if (allowedTeacherViews.includes(viewName)) return viewName;
      return 'teacher-portal';
    }

    if (role === 'Employee') {
      const allowedEmpViews = ['employee-portal', 'customers', 'appointments', 'students', 'settings'];
      const viewName = cleanPath.slice(1);
      if (allowedEmpViews.includes(viewName)) return viewName;
      return 'employee-portal';
    }

    // If logged in, login paths redirect to their role's portal or dashboard
    if (cleanPath === '' || cleanPath === '/login' || cleanPath.startsWith('/login/')) {
      return 'dashboard';
    }

    const viewName = cleanPath.slice(1); // Remove leading slash
    const validViews = [
      'dashboard', 'students', 'customers', 'crm-enquiries', 'crm-followups', 'appointments',
      'admissions', 'courses', 'batches', 'timetable', 'exams', 'certificates', 'attendance', 'lectures',
      'billing-payments', 'finance', 'fees', 'finance-invoices', 'finance-payments', 'finance-expenses',
      'finance-salary', 'finance-reports', 'employees', 'teachers', 'hr-leave', 'hr-payroll',
      'notifications', 'comm-email', 'comm-whatsapp', 'comm-announcements', 'reports', 'documents',
      'settings', 'users-roles', 'student-portal', 'teacher-portal', 'employee-portal'
    ];

    if (validViews.includes(viewName)) {
      return viewName;
    }

    return getInitialView(role);
  };

  const getInitialView = (role: string | null) => {
    if (role === 'Student') return 'student-portal';
    if (role === 'Teacher') return 'teacher-portal';
    if (role === 'Employee') return 'employee-portal';
    return 'dashboard';
  };

  const getInitialViewFromPath = (role: string | null) => {
    const view = getViewFromPath(window.location.pathname, role);
    if (view === 'login') {
      return getInitialView(role);
    }
    return view;
  };

  const [token, setToken] = useState<string | null>(initialToken);
  const [currentUser, setCurrentUser] = useState<any>(initialUser);
  const [currentView, setCurrentView] = useState<string>(getInitialViewFromPath(initialUser?.role));
  const [currentRole, setCurrentRole] = useState<string>(initialUser?.role || 'Super Admin');

  // Navigation Handler — aligns active view with user role and permission scope
  const navigateTo = async (targetView: string) => {
    let view = targetView;
    const activeRole = currentUser?.role || currentRole;
    if (activeRole === 'Student') {
      if (view !== 'student-portal' && view !== 'settings') {
        view = 'student-portal';
      }
    } else if (activeRole === 'Teacher') {
      if (view !== 'teacher-portal' && view !== 'settings') {
        view = 'teacher-portal';
      }
    }

    setCurrentView(view);
    window.history.pushState(null, '', `/${view}`);
  };

  // Keep browser address bar URL and active role synchronized
  useEffect(() => {
    if (!token || !currentUser || !currentView || currentView === 'login') return;

    // 1. Address bar sync
    const targetPath = `/${currentView}`;
    if (window.location.pathname !== targetPath) {
      window.history.replaceState(null, '', targetPath);
    }

    // 2. Sync currentRole state
    if (currentRole !== currentUser.role) {
      setCurrentRole(currentUser.role);
    }
  }, [currentView, currentUser?.role, token]);

  useEffect(() => {
    const handlePopState = () => {
      const view = getViewFromPath(window.location.pathname, currentUser?.role);
      if (view !== 'login') {
        navigateTo(view);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [currentUser]);

  // Redirect logged-in users away from wrong login pages or sync their path
  useEffect(() => {
    const checkSessionAndPath = () => {
      if (!token || !currentUser) return;
      const path = window.location.pathname;
      const role = currentUser.role;

      if (path === '/login/student') {
        if (role !== 'Student') {
          // Logged in as non-student, but visiting student login -> force logout
          handleLocalLogout();
        } else {
          // Logged in as student, but visiting student login -> redirect to portal
          window.history.replaceState(null, '', '/student-portal');
          setCurrentView('student-portal');
        }
      } else if (path === '/login/employee' || path === '/login/teacher') {
        if (role !== 'Teacher' && role !== 'Employee') {
          // Logged in as non-employee, but visiting employee login -> force logout
          handleLocalLogout();
        } else {
          // Logged in as employee, but visiting employee login -> redirect to portal
          const portal = role === 'Teacher' ? 'teacher-portal' : 'employee-portal';
          window.history.replaceState(null, '', `/${portal}`);
          setCurrentView(portal);
        }
      } else if (path === '/login/admin') {
        if (role !== 'Super Admin' && role !== 'Admin' && role !== 'Manager') {
          // Logged in as non-admin, but visiting admin login -> force logout
          handleLocalLogout();
        } else {
          // Logged in as admin, but visiting admin login -> redirect to dashboard
          window.history.replaceState(null, '', '/dashboard');
          setCurrentView('dashboard');
        }
      }
    };

    const handleLocalLogout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setCurrentUser(null);
      setToken(null);
      setCurrentRole('Super Admin');
    };

    checkSessionAndPath();

    // Also listen to popstate to check session alignment on navigation
    window.addEventListener('popstate', checkSessionAndPath);
    return () => window.removeEventListener('popstate', checkSessionAndPath);
  }, [token, currentUser]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Custom Dynamic Color Accent (Enterprise look customizer)
  const [accentColor, setAccentColor] = useState('#2563EB');

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);
  const showToast = (title: string, message: string, type: 'success' | 'error' | 'info') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };
  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // State Management
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [batches, setBatches] = useState<Batch[]>(INITIAL_BATCHES);
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [employees, setEmployees] = useState<Employee[]>(() => {
    try {
      const saved = localStorage.getItem('vellisii_employees_list');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((e: Employee) => ({
            ...e,
            dailyWorkNotes: (e.dailyWorkNotes || []).filter(n => !['DWN-101', 'DWN-102', 'DWN-103'].includes(n.id))
          }));
        }
      }
    } catch (e) {
      console.warn('Failed to parse saved employees:', e);
    }
    return INITIAL_EMPLOYEES;
  });

  useEffect(() => {
    try {
      localStorage.setItem('vellisii_employees_list', JSON.stringify(employees));
    } catch (e) {
      console.warn('Failed to persist employees:', e);
    }
  }, [employees]);

  const [dailyWorkNotes, setDailyWorkNotes] = useState<DailyWorkNote[]>(() => {
    try {
      const saved = localStorage.getItem('vellisii_daily_work_notes');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse saved daily work notes:', e);
    }
    return [
      {
        id: 'DWN-2001',
        employeeId: 'EMP-003',
        employeeName: 'Gautam',
        date: new Date().toISOString().split('T')[0],
        tasksCompleted: 'Worked on Chat part and call with client',
        hoursWorked: 8,
        blockers: 'None',
        status: 'Submitted',
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
        department: 'Operations',
        role: 'Employee'
      }
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem('vellisii_daily_work_notes', JSON.stringify(dailyWorkNotes));
    } catch (e) {}
  }, [dailyWorkNotes]);

  const handleAddDailyWorkNote = (note: DailyWorkNote) => {
    setDailyWorkNotes((prev) => [note, ...prev.filter(n => n.id !== note.id)]);
  };

  const handleUpdateWorkNoteStatus = (noteId: string, newStatus: 'Submitted' | 'Reviewed' | 'Approved') => {
    setDailyWorkNotes((prev) => prev.map(n => n.id === noteId ? { ...n, status: newStatus } : n));
  };


  const [lectures, setLectures] = useState<Lecture[]>(INITIAL_LECTURES);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [notifications, setNotifications] = useState<NotificationAnnouncement[]>(INITIAL_NOTIFICATIONS);
  const [corrections, setCorrections] = useState<AttendanceCorrection[]>(INITIAL_ATTENDANCE_CORRECTIONS);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>(INITIAL_EMAIL_LOGS);
  const [whatsAppLogs, setWhatsAppLogs] = useState<WhatsAppLog[]>(INITIAL_WHATSAPP_LOGS);
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);

  // Communication Handlers
  const handleSendEmail = async (emailData: Omit<EmailLog, 'id' | 'sentAt'>) => {
    const newLog: EmailLog = {
      ...emailData,
      id: `EML-${Date.now().toString().slice(-4)}`,
      sentAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    setEmailLogs((prev) => [newLog, ...prev]);
    try {
      await api.sendEmail(emailData);
    } catch (e) {
      console.warn('API sync warning:', e);
    }
  };

  const handleSendWhatsApp = async (waData: Omit<WhatsAppLog, 'id' | 'sentAt'>) => {
    const newLog: WhatsAppLog = {
      ...waData,
      id: `WA-${Date.now().toString().slice(-4)}`,
      sentAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    setWhatsAppLogs((prev) => [newLog, ...prev]);
    try {
      await api.sendWhatsApp(waData);
    } catch (e) {
      console.warn('API sync warning:', e);
    }
  };

  const handleCreateAnnouncement = async (ancData: Omit<Announcement, 'id' | 'createdAt'>) => {
    const newAnc: Announcement = {
      ...ancData,
      id: `ANC-${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };
    setAnnouncements((prev) => [newAnc, ...prev]);
    try {
      await api.createAnnouncement(ancData);
    } catch (e) {
      console.warn('API sync warning:', e);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    try {
      await api.deleteAnnouncement(id);
    } catch (e) {
      console.warn('API sync warning:', e);
    }
  };

  const [certificates, setCertificates] = useState<Certificate[]>(() => {
    try {
      const saved = localStorage.getItem('vellisii_certificates');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse saved certificates:', e);
    }
    return INITIAL_CERTIFICATES;
  });

  const handleAddCertificate = (newCert: Certificate) => {
    setCertificates((prev) => {
      const updated = [newCert, ...prev];
      try {
        localStorage.setItem('vellisii_certificates', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleUpdateCertificate = (updatedCert: Certificate) => {
    setCertificates((prev) => {
      const updated = prev.map((c) => (c.id === updatedCert.id ? updatedCert : c));
      try {
        localStorage.setItem('vellisii_certificates', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleTogglePinAnnouncement = async (id: string) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isPinned: !a.isPinned } : a))
    );
    try {
      await api.togglePinAnnouncement(id);
    } catch (e) {
      console.warn('API sync warning:', e);
    }
  };
  const [payments, setPayments] = useState<PaymentRecord[]>([
    {
      id: 'PAY-1001',
      receiptNumber: 'RCP-2026-891',
      invoiceNumber: 'INV-2026-001',
      studentName: 'Sarah Jenkins',
      amount: 1500,
      method: 'Stripe Gateway',
      date: '2026-07-15',
      transactionId: 'TXN-8923412',
      recordedBy: 'Finance Desk'
    },
    {
      id: 'PAY-1002',
      receiptNumber: 'RCP-2026-892',
      invoiceNumber: 'INV-2026-002',
      studentName: 'Marcus Chen',
      amount: 1500,
      method: 'Bank Transfer',
      date: '2026-07-15',
      transactionId: 'TXN-8923415',
      recordedBy: 'Finance Desk'
    }
  ]);
  const [users, setUsers] = useState<UserAccount[]>([]);

  // CRM & Appointments Handler Methods
  const handleAddCustomer = async (newCustomer: Partial<Customer>) => {
    setCustomers((prev) => [newCustomer as Customer, ...prev]);
    try {
      await api.createCustomer(newCustomer);
    } catch (e) {
      console.warn('API sync warning:', e);
    }
  };

  const handleUpdateCustomer = async (id: string, updates: Partial<Customer>) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
    try {
      await api.updateCustomer(id, updates);
    } catch (e) {
      console.warn('API sync warning:', e);
    }
  };

  // User Management Handlers
  const handleAddUser = async (newUser: Partial<UserAccount>) => {
    setUsers((prev) => [newUser as UserAccount, ...prev]);
    try {
      await api.createUser(newUser);
    } catch (e) {
      console.warn('API sync warning:', e);
    }
  };

  const handleUpdateUser = async (id: string, updates: Partial<UserAccount>) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...updates } : u))
    );
    try {
      await api.updateUser(id, updates);
    } catch (e) {
      console.warn('API sync warning:', e);
    }
  };

  const handleDeleteUser = async (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    try {
      await api.deleteUser(id);
    } catch (e) {
      console.warn('API sync warning:', e);
    }
  };

  const handleConvertLeadToStudent = async (customer: Customer) => {
    const newStudent: Student = {
      id: `STU-${Date.now().toString().slice(-4)}`,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      rollNumber: `V-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      admissionDate: new Date().toISOString().split('T')[0],
      status: 'Active',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      parentName: 'N/A',
      parentEmail: customer.email,
      parentPhone: customer.phone,
      attendancePercentage: 100,
      feeHistory: [],
      timeline: [
        {
          id: `TL-${Date.now()}`,
          action: `Admitted from CRM Lead pipeline`,
          date: new Date().toISOString().replace('T', ' ').slice(0, 16),
          by: 'Admissions Desk',
          type: 'success'
        }
      ],
      documents: [],
      courseId: 'CRS-001',
      batchId: 'BAT-001'
    };
    setStudents((prev) => [newStudent, ...prev]);
    try {
      await api.createStudent(newStudent);
      await api.updateCustomer(customer.id, { status: 'Converted' });
    } catch (e) {
      console.warn('API sync warning:', e);
    }
  };

  const handleAddAppointment = async (newApt: Partial<Appointment>) => {
    setAppointments((prev) => [newApt as Appointment, ...prev]);
    try {
      await api.createAppointment(newApt);
    } catch (e) {
      console.warn('API sync warning:', e);
    }
  };

  const handleUpdateAppointmentStatus = async (id: string, status: Appointment['status']) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
    try {
      await api.updateAppointmentStatus(id, status);
    } catch (e) {
      console.warn('API sync warning:', e);
    }
  };

  // Load data dynamically from the Express backend APIs — scoped by role
  useEffect(() => {
    if (!token || !currentUser) return;
    let active = true;
    const role = currentUser.role;

    const loadBackendData = async () => {
      try {
        if (!active) return;

        // ── ADMIN / MANAGER: fetch all system data ──────────────────
        if (['Super Admin', 'Admin', 'Manager'].includes(role)) {
          const [studentData, courseData, lectureData, notificationData, invoiceData, correctionData, customerData, appointmentData, userData] =
            await Promise.all([
              api.getStudents().catch(e => { console.warn(e); return null; }),
              api.getCourses().catch(e => { console.warn(e); return null; }),
              api.getLectures().catch(e => { console.warn(e); return null; }),
              api.getNotifications().catch(e => { console.warn(e); return null; }),
              api.getInvoices().catch(e => { console.warn(e); return null; }),
              api.getAttendanceRequests().catch(e => { console.warn(e); return null; }),
              api.getCustomers().catch(e => { console.warn(e); return null; }),
              api.getAppointments().catch(e => { console.warn(e); return null; }),
              api.getUsers().catch(e => { console.warn(e); return null; })
            ]);
          if (!active) return;
          if (studentData) setStudents(studentData);
          if (courseData) setCourses(courseData);
          if (lectureData) setLectures(lectureData);
          if (notificationData) setNotifications(notificationData);
          if (invoiceData) setInvoices(invoiceData);
          if (correctionData) setCorrections(correctionData);
          if (customerData && customerData.length > 0) setCustomers(customerData);
          if (appointmentData && appointmentData.length > 0) setAppointments(appointmentData);
          if (userData && userData.length > 0) setUsers(userData);

          // ── TEACHER / EMPLOYEE ──
        } else if (role === 'Teacher' || role === 'Employee') {
          const [studentData, courseData, lectureData, notificationData, customerData, appointmentData] =
            await Promise.all([
              api.getStudents().catch(e => { console.warn(e); return null; }),
              api.getCourses().catch(e => { console.warn(e); return null; }),
              api.getLectures().catch(e => { console.warn(e); return null; }),
              api.getNotifications().catch(e => { console.warn(e); return null; }),
              api.getCustomers().catch(e => { console.warn(e); return null; }),
              api.getAppointments().catch(e => { console.warn(e); return null; })
            ]);
          if (!active) return;
          if (studentData) setStudents(studentData);
          if (courseData) setCourses(courseData);
          if (lectureData) setLectures(lectureData);
          if (notificationData) setNotifications(notificationData);
          if (customerData && customerData.length > 0) setCustomers(customerData);
          if (appointmentData && appointmentData.length > 0) setAppointments(appointmentData);

          // ── STUDENT ──
        } else if (role === 'Student') {
          const [courseData, lectureData, notificationData, invoiceData] =
            await Promise.all([
              api.getCourses().catch(e => { console.warn(e); return null; }),
              api.getLectures().catch(e => { console.warn(e); return null; }),
              api.getNotifications().catch(e => { console.warn(e); return null; }),
              api.getInvoices().catch(e => { console.warn(e); return null; })
            ]);
          if (!active) return;
          if (courseData) setCourses(courseData);
          if (lectureData) setLectures(lectureData);
          if (notificationData) setNotifications(notificationData);
          if (invoiceData && invoiceData.length > 0) setInvoices(invoiceData);
        }
      } catch (err) {
        console.error('Bypassing API sync:', err);
      }
    };

    loadBackendData();
    return () => { active = false; };
  }, [token, currentUser?.role]);

  // Mutators
  const handleAddStudent = async (newStu: Omit<Student, 'id' | 'rollNumber' | 'timeline' | 'documents' | 'feeHistory' | 'attendancePercentage'>) => {
    try {
      const studentRecord = await api.createStudent(newStu);
      setStudents((prev) => [studentRecord, ...prev]);
      showToast('Enrollee Dispatched', `Enrolled ${newStu.name} in current cohorts under Roll Ref: ${studentRecord.rollNumber}.`, 'success');
    } catch (err: any) {
      console.error(err);
      const newId = `STU-00${students.length + 1}`;
      const randRoll = `V-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const studentRecord: Student = {
        ...newStu,
        id: newId,
        rollNumber: randRoll,
        attendancePercentage: 100.0,
        feeHistory: [
          {
            id: `F-ADD-${Math.floor(Math.random() * 900)}`,
            amount: 1500,
            date: '2026-07-16',
            paymentMethod: 'Unpaid',
            status: 'Pending',
            invoiceNumber: `INV-2026-${Math.floor(100 + Math.random() * 900)}`
          }
        ],
        timeline: [
          { id: '1', action: 'Admitted and profile registered in CRM', date: '2026-07-16 09:00 AM', by: 'Kishan (Admin)', type: 'success' }
        ],
        documents: []
      };
      setStudents((prev) => [studentRecord, ...prev]);
      showToast('Enrollee Dispatched (Offline)', `Enrolled ${newStu.name} in current cohorts under Roll Ref: ${randRoll}.`, 'success');
    }
  };

  const handleUpdateStudentStatus = async (studentId: string, status: Student['status']) => {
    try {
      const updated = await api.updateStudent(studentId, { status });
      setStudents((prev) => prev.map((s) => (s.id === studentId ? { ...s, ...updated } : s)));
      showToast('Status Synced', `Student status successfully updated to: ${status}`, 'success');
    } catch (err) {
      console.error(err);
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id === studentId) {
            const logMsg = `Student status updated to: ${status}`;
            return {
              ...s,
              status,
              timeline: [
                ...s.timeline,
                { id: Date.now().toString(), action: logMsg, date: 'Just now', by: 'Kishan (Admin)', type: 'info' }
              ]
            };
          }
          return s;
        })
      );
    }
  };

  const handleDeleteStudent = async (studentId: string) => {
    try {
      await api.deleteStudent(studentId);
      setStudents((prev) => prev.filter((s) => s.id !== studentId));
      showToast('Student Deleted', 'Profile archived from system catalog.', 'success');
    } catch (err) {
      console.error(err);
      setStudents((prev) => prev.filter((s) => s.id !== studentId));
    }
  };

  const handleAddStudentTimeline = (studentId: string, action: string, type: 'info' | 'success' | 'warning' | 'danger') => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          return {
            ...s,
            timeline: [
              ...s.timeline,
              { id: Date.now().toString(), action, date: 'Just now', by: 'Kishan (Admin)', type }
            ]
          };
        }
        return s;
      })
    );
  };

  const handleUploadStudentDocument = (studentId: string, fileName: string, size: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          return {
            ...s,
            documents: [
              ...s.documents,
              { id: Date.now().toString(), name: fileName, type: 'pdf', size, uploadedAt: '2026-07-16' }
            ]
          };
        }
        return s;
      })
    );
  };

  const handleAddCourse = async (newCourse: Omit<Course, 'id' | 'batchesCount' | 'progress'>) => {
    try {
      const courseRecord = await api.createCourse(newCourse);
      setCourses((prev) => [...prev, courseRecord]);
      showToast('Course Created', `Course ${newCourse.name} published.`, 'success');
    } catch (err) {
      console.error(err);
      const newId = `CRS-00${courses.length + 1}`;
      const courseRecord: Course = {
        ...newCourse,
        id: newId,
        batchesCount: 1,
        progress: 0
      };
      setCourses((prev) => [...prev, courseRecord]);
    }
  };

  const handleAddBatch = (newBatch: Omit<Batch, 'id'>) => {
    const newId = `BAT-00${batches.length + 1}`;
    setBatches((prev) => [...prev, { ...newBatch, id: newId }]);
  };

  const handleAddLecture = async (newLec: Omit<Lecture, 'id'>) => {
    try {
      const lectureRecord = await api.createLecture(newLec);
      setLectures((prev) => [...prev, lectureRecord]);
      showToast('Lecture Published', `Broadcast scheduled for: ${newLec.title}`, 'success');
    } catch (err) {
      console.error(err);
      const newId = `L-${Math.floor(100 + Math.random() * 900)}`;
      setLectures((prev) => [...prev, { ...newLec, id: newId }]);
    }
  };

  const handleRecordPayment = async (payData: Omit<PaymentRecord, 'id' | 'receiptNumber'>) => {
    const receiptNum = `RCP-2026-${Math.floor(100 + Math.random() * 900)}`;
    const newPayment: PaymentRecord = {
      ...payData,
      id: `PAY-${Date.now().toString().slice(-4)}`,
      receiptNumber: receiptNum
    };
    setPayments((prev) => [newPayment, ...prev]);

    // Automatically mark the matching invoice as Paid
    if (payData.invoiceNumber) {
      setInvoices((prev) =>
        prev.map((i) => (i.id === payData.invoiceNumber ? { ...i, status: 'Paid' } : i))
      );
      try {
        const found = invoices.find(i => i.id === payData.invoiceNumber);
        if (found) {
          await api.payInvoice(found.id, payData.amount, payData.method);
        }
      } catch (e) {
        console.warn('API pay invoice warning:', e);
      }
    }
  };

  const handleAddInvoice = async (newInv: Omit<Invoice, 'id'>) => {
    try {
      const invoiceRecord = await api.createInvoice(newInv);
      setInvoices((prev) => [invoiceRecord, ...prev]);
      showToast('Invoice Dispatched', `Issued bill to ${newInv.studentName}`, 'success');
    } catch (err) {
      console.error(err);
      const newId = `INV-2026-${Math.floor(400 + Math.random() * 500)}`;
      setInvoices((prev) => [{ ...newInv, id: newId }, ...prev]);
    }
  };

  const handleDeleteInvoice = async (id: string) => {
    setInvoices((prev) => prev.filter((i) => i.id !== id));
    try {
      await api.deleteInvoice(id);
      showToast('Invoice Removed', `Invoice ${id} permanently deleted.`, 'info');
    } catch (e) {
      console.warn('API delete invoice warning:', e);
      showToast('Invoice Removed', `Invoice ${id} removed.`, 'info');
    }
  };

  const handleAddNotification = async (newNotif: Omit<NotificationAnnouncement, 'id' | 'timestamp' | 'sender'>) => {
    try {
      const notificationRecord = await api.createNotification(newNotif);
      setNotifications((prev) => [notificationRecord, ...prev]);
      showToast('Notification Dispatched', `Alert sent to target: ${newNotif.target}`, 'success');
    } catch (err) {
      console.error(err);
      const newId = `NOT-00${notifications.length + 1}`;
      setNotifications((prev) => [
        {
          ...newNotif,
          id: newId,
          timestamp: '2026-07-16 09:12 AM',
          sender: 'Kishan Kumar (Admin)'
        },
        ...prev
      ]);
    }
  };

  const handleApproveCorrection = async (id: string) => {
    try {
      await api.approveAttendanceRequest(id);
      setCorrections((prev) =>
        prev.map((c) => {
          if (c.id === id) {
            // Sync update with Student attendance record log
            const targetStu = students.find((s) => s.name === c.name);
            if (targetStu) {
              handleAddStudentTimeline(targetStu.id, `Attendance corrected on ${c.date} to: ${c.requestedStatus}`, 'success');
            }
            return { ...c, status: 'Approved' as const };
          }
          return c;
        })
      );
      showToast('Correction Approved', 'Attendance records amended.', 'success');
    } catch (err) {
      console.error(err);
      setCorrections((prev) =>
        prev.map((c) => {
          if (c.id === id) {
            const targetStu = students.find((s) => s.name === c.name);
            if (targetStu) {
              handleAddStudentTimeline(targetStu.id, `Attendance corrected on ${c.date} to: ${c.requestedStatus}`, 'success');
            }
            return { ...c, status: 'Approved' as const };
          }
          return c;
        })
      );
    }
  };

  const handleRejectCorrection = async (id: string) => {
    try {
      await api.rejectAttendanceRequest(id);
      setCorrections((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: 'Rejected' as const } : c))
      );
      showToast('Correction Rejected', 'Amending request denied.', 'success');
    } catch (err) {
      console.error(err);
      setCorrections((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: 'Rejected' as const } : c))
      );
    }
  };

  const handleSubmitCorrectionRequest = async (name: string, date: string, status: 'Present' | 'Absent' | 'Late', reason: string) => {
    try {
      const newRecord = await api.createAttendanceRequest({ name, date, requestedStatus: status, reason });
      setCorrections((prev) => [newRecord, ...prev]);
      showToast('Correction Requested', 'Dispatched card exception request for verification.', 'success');
    } catch (err) {
      console.error(err);
      const newId = `COR-00${corrections.length + 1}`;
      setCorrections((prev) => [
        {
          id: newId,
          name,
          role: 'Student',
          date,
          requestedStatus: status,
          reason,
          status: 'Pending',
          requestedAt: '2026-07-16 09:12 AM'
        },
        ...prev
      ]);
    }
  };

  const handleMarkAttendance = async (studentId: string, status: 'Present' | 'Absent' | 'Late') => {
    try {
      await api.markAttendance(studentId, status);
      // Modify student timeline logs
      handleAddStudentTimeline(studentId, `Marked session attendance: ${status}`, 'info');

      // Simulate updating student attendance average percentage slightly
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id === studentId) {
            let delta = status === 'Present' ? 0.4 : status === 'Late' ? -0.2 : -1.8;
            const updatedPercent = Math.min(Math.max(parseFloat((s.attendancePercentage + delta).toFixed(1)), 10.0), 100.0);
            return { ...s, attendancePercentage: updatedPercent };
          }
          return s;
        })
      );
      showToast('Attendance Logged', `Marked ${status} successfully.`, 'success');
    } catch (err) {
      console.error(err);
      // Modify student timeline logs
      handleAddStudentTimeline(studentId, `Marked session attendance: ${status}`, 'info');

      // Simulate updating student attendance average percentage slightly
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id === studentId) {
            let delta = status === 'Present' ? 0.4 : status === 'Late' ? -0.2 : -1.8;
            const updatedPercent = Math.min(Math.max(parseFloat((s.attendancePercentage + delta).toFixed(1)), 10.0), 100.0);
            return { ...s, attendancePercentage: updatedPercent };
          }
          return s;
        })
      );
    }
  };

  const handleApproveLeave = (employeeId: string, requestId: string) => {
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id === employeeId) {
          return {
            ...emp,
            leaveRequests: emp.leaveRequests.map((req) =>
              req.id === requestId ? { ...req, status: 'Approved' as const } : req
            )
          };
        }
        return emp;
      })
    );
  };

  const handleRejectLeave = (employeeId: string, requestId: string) => {
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id === employeeId) {
          return {
            ...emp,
            leaveRequests: emp.leaveRequests.map((req) =>
              req.id === requestId ? { ...req, status: 'Rejected' as const } : req
            )
          };
        }
        return emp;
      })
    );
  };

  const handleAddLeaveRequest = (employeeId: string, newReq: Omit<LeaveRequest, 'id'>) => {
    const newId = `LR-${Date.now().toString().slice(-4)}`;
    const fullReq: LeaveRequest = { ...newReq, id: newId };
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id === employeeId) {
          return {
            ...emp,
            leaveRequests: [fullReq, ...(emp.leaveRequests || [])]
          };
        }
        return emp;
      })
    );
    showToast('Leave Application Submitted', 'Leave application logged and sent for management approval.', 'success');
  };

  const handleAddEmployee = (newEmp: Omit<Employee, 'id' | 'leaveRequests'>) => {
    const newId = newEmp.empCode || `EMP-00${employees.length + 1}`;
    const createdEmp: Employee = { ...newEmp, id: newId, leaveRequests: [] };
    setEmployees((prev) => [...prev, createdEmp]);

    // Automatically sync / create System User Account for User Roles Management
    const assignedSystemRole = newEmp.systemRole || 'Employee';
    const defaultPermissions = ['Super Admin', 'Admin'].includes(assignedSystemRole)
      ? ['DashboardAccess', 'CRMAccess', 'AppointmentsAccess', 'POSBillingAccess', 'SalonOpsAccess', 'MembershipsAccess', 'StudentsAccess', 'FinanceAccess', 'ReportsAccess', 'UserRolesAccess']
      : assignedSystemRole === 'Manager'
      ? ['DashboardAccess', 'CRMAccess', 'AppointmentsAccess', 'StudentsAccess', 'AcademicsAccess', 'BillingAccess', 'ReportsAccess']
      : ['DashboardAccess', 'CRMAccess', 'AppointmentsAccess', 'StudentsAccess'];

    const newUserAccount: UserAccount = {
      id: `USR-${Date.now().toString().slice(-4)}`,
      name: newEmp.name,
      email: newEmp.email,
      phone: newEmp.phone,
      role: assignedSystemRole,
      department: newEmp.department || 'Operations',
      status: 'Active',
      createdAt: new Date().toISOString().split('T')[0],
      avatar: newEmp.avatar,
      permissions: defaultPermissions
    };

    setUsers((prev) => {
      if (prev.some(u => u.email.toLowerCase() === newEmp.email.toLowerCase())) {
        return prev.map(u => u.email.toLowerCase() === newEmp.email.toLowerCase() ? { ...u, role: assignedSystemRole } : u);
      }
      return [newUserAccount, ...prev];
    });

    // Synchronize account credentials with backend database
    fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newEmp.name,
        email: newEmp.email,
        password: 'Welcome@123',
        role: assignedSystemRole,
        phone: newEmp.phone,
        department: newEmp.department
      })
    }).catch(err => console.warn('Backend user registration sync warning:', err));
  };

  const handleUpdateEmployee = (id: string, updates: Partial<Employee>) => {
    setEmployees((prev) => {
      let isFound = false;
      const updated = prev.map((e) => {
        if (
          e.id === id ||
          (e.email && updates.email && e.email.toLowerCase() === updates.email.toLowerCase()) ||
          (currentUser?.email && e.email.toLowerCase() === currentUser.email.toLowerCase()) ||
          (currentUser?.name && (e.name.toLowerCase().includes(currentUser.name.toLowerCase()) || currentUser.name.toLowerCase().includes(e.name.toLowerCase())))
        ) {
          isFound = true;
          return { ...e, ...updates };
        }
        return e;
      });

      if (!isFound) {
        const newEmp: Employee = {
          id: id.startsWith('EMP') ? id : `EMP-${Date.now().toString().slice(-4)}`,
          empCode: id,
          name: currentUser?.name || 'Staff Member',
          email: currentUser?.email || 'employee@vellisii.edu',
          phone: currentUser?.phone || '',
          role: currentUser?.role || 'Academic Counselor',
          department: currentUser?.department || 'Operations',
          salary: 45000,
          joinDate: new Date().toISOString().split('T')[0],
          status: 'Active',
          avatar: currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          leaveRequests: [],
          dailyWorkNotes: [],
          ...updates
        };
        const result = [newEmp, ...prev];
        try { localStorage.setItem('vellisii_employees_list', JSON.stringify(result)); } catch (err) {}
        return result;
      }

      try { localStorage.setItem('vellisii_employees_list', JSON.stringify(updated)); } catch (err) {}
      return updated;
    });

    if (updates.email || updates.role || updates.systemRole || updates.department || updates.name) {
      setUsers((prev) => {
        const updatedUsers = prev.map((u) => {
          const matchedEmp = employees.find(e => e.id === id);
          if (matchedEmp && u.email.toLowerCase() === matchedEmp.email.toLowerCase()) {
            return {
              ...u,
              name: updates.name || u.name,
              email: updates.email || u.email,
              role: updates.systemRole || u.role,
              department: updates.department || u.department,
              phone: updates.phone || u.phone
            };
          }
          return u;
        });
        try { localStorage.setItem('vellisii_users', JSON.stringify(updatedUsers)); } catch (err) {}
        return updatedUsers;
      });
    }

    showToast('Staff Profile Updated', 'Employee metrics and portal system access synchronized.', 'success');
  };

  const handleDeleteEmployee = (id: string) => {
    const empToDelete = employees.find(e => e.id === id);
    setEmployees((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      try { localStorage.setItem('vellisii_employees_list', JSON.stringify(updated)); } catch (err) {}
      return updated;
    });

    if (empToDelete) {
      setUsers((prev) => {
        const updatedUsers = prev.filter(u => u.email.toLowerCase() !== empToDelete.email.toLowerCase());
        try { localStorage.setItem('vellisii_users', JSON.stringify(updatedUsers)); } catch (err) {}
        return updatedUsers;
      });
    }

    showToast('Employee Record Deleted', `Permanently removed ${empToDelete?.name || id} from staff registry.`, 'info');
  };

  const handleAddGlobalDocument = (name: string, category: string, size: string, uploadedBy: string) => {
    const newId = `DOC-${Math.floor(100 + Math.random() * 900)}`;
    setDocuments((prev) => [
      { id: newId, name, category, size, uploadedBy, date: '2026-07-16' },
      ...prev
    ]);
  };

  const handleDeleteGlobalDocument = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (err) {
      console.warn('Logout error, clearing session locally:', err);
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
    setToken(null);
    setCurrentRole('Super Admin');
    navigateTo('login/student');
  };

  const handleQuickAction = (actionType: string) => {
    if (actionType === 'add-student') {
      navigateTo('students');
      showToast('Enrollment Panel Triggered', 'Fill the candidate details in the registry program.', 'info');
    } else if (actionType === 'logout') {
      handleLogout();
    }
  };

  if (!token || !currentUser) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex flex-col justify-center">
        <ToastContainer toasts={toasts} removeToast={removeToast} />
        <LoginView
          onLoginSuccess={(user, token) => {
            const effectiveRole =
              user.email?.toLowerCase() === 'vellisiiofficial@gmail.com' ||
              user.email?.toLowerCase() === 'kishan143ch@gmail.com'
                ? 'Super Admin'
                : user.role;
            const updatedUser = { ...user, role: effectiveRole };

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setCurrentUser(updatedUser);
            setToken(token);
            setCurrentRole(effectiveRole);

            // Auto route based on role
            if (effectiveRole === 'Student') {
              navigateTo('student-portal');
            } else if (effectiveRole === 'Teacher') {
              navigateTo('teacher-portal');
            } else if (effectiveRole === 'Employee') {
              navigateTo('employee-portal');
            } else {
              navigateTo('dashboard');
            }
          }}
          showToast={showToast}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 relative antialiased">

      {/* Toast alert container */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {/* Command palette modal (like Raycast/Linear) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={(viewId) => {
          navigateTo(viewId);
          setIsCommandPaletteOpen(false);
        }}
        onQuickAction={handleQuickAction}
        currentRole={currentUser?.role || currentRole}
      />

      {/* Collapsible Left Sidebar */}
      <Sidebar
        currentView={currentView}
        onNavigate={navigateTo}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        currentRole={currentRole}
        currentUser={currentUser}
      />

      {/* Main viewport area */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Sticky Top Navigation */}
        <Navbar
          onSearchClick={() => setIsCommandPaletteOpen(true)}
          onQuickAction={handleQuickAction}
          onNavigate={navigateTo}
          accentColor={accentColor}
          setAccentColor={setAccentColor}
          currentRole={currentRole}
          setCurrentRole={(newRole) => {
            setCurrentRole(newRole);
            if (newRole === 'Student') navigateTo('student-portal');
            else if (newRole === 'Teacher') navigateTo('teacher-portal');
            else if (newRole === 'Employee') navigateTo('employee-portal');
            else navigateTo('dashboard');
          }}
          currentUser={currentUser}
          notifications={notifications}
        />

        {/* Primary Screen Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">

          {/* View Router */}
          {currentView === 'dashboard' && (
            <DashboardView
              students={students}
              courses={courses}
              teachers={teachers}
              lectures={lectures}
              invoices={invoices}
              notifications={notifications}
              customers={customers}
              appointments={appointments}
              onNavigate={navigateTo}
              accentColor={accentColor}
            />
          )}

          {(currentView === 'customers' || currentView === 'crm-enquiries' || currentView === 'crm-followups') && (
            <CustomerCRMView
              currentView={currentView}
              customers={customers}
              onAddCustomer={handleAddCustomer}
              onUpdateCustomer={handleUpdateCustomer}
              onConvertLeadToStudent={handleConvertLeadToStudent}
              showToast={showToast}
            />
          )}

          {currentView === 'appointments' && (
            <AppointmentsView
              appointments={appointments}
              customers={customers}
              students={students}
              employees={employees}
              onAddAppointment={handleAddAppointment}
              onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
              showToast={showToast}
            />
          )}

          {(currentView === 'students' || currentView === 'student-management') && (
            <StudentManagementView
              students={students}
              courses={courses}
              batches={batches}
              onAddStudent={handleAddStudent}
              onUpdateStudentStatus={handleUpdateStudentStatus}
              onDeleteStudent={handleDeleteStudent}
              onAddStudentTimeline={handleAddStudentTimeline}
              onUploadStudentDocument={handleUploadStudentDocument}
              onMarkAttendance={handleMarkAttendance}
              showToast={showToast}
            />
          )}

          {currentView === 'certificates' && (
            <CertificatesView
              students={students}
              courses={courses}
              batches={batches}
              currentUser={currentUser}
              currentRole={currentUser?.role || currentRole}
              certificates={certificates}
              onAddCertificate={handleAddCertificate}
              onUpdateCertificate={handleUpdateCertificate}
              showToast={showToast}
            />
          )}

          {currentView === 'admissions' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm">
                <div>
                  <h2 className="text-lg font-bold text-slate-800 tracking-tight">Admissions & Candidate Onboarding Pipeline</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Audit live registration candidates, advance pipeline stages, and convert leads into enrolled students.</p>
                </div>
                <button
                  onClick={() => navigateTo('customers')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  + Register New Inquiry Candidate
                </button>
              </div>

              {/* Dynamic Admissions Kanban Columns */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-medium">
                {[
                  { title: 'Inquiries & New Leads', statusKey: 'Lead', color: 'border-blue-400' },
                  { title: 'Contacted & Under Review', statusKey: 'Contacted', color: 'border-amber-400' },
                  { title: 'Vetting & Interviewing', statusKey: 'Qualified', color: 'border-purple-400' },
                  { title: 'Admitted & Enrolled', statusKey: 'Converted', color: 'border-emerald-400' }
                ].map((col) => {
                  const stageCustomers = customers.filter(c => (c.status || 'Lead') === col.statusKey);
                  return (
                    <div key={col.title} className="bg-slate-100/70 border border-slate-200/60 p-4 rounded-2xl space-y-3 flex flex-col min-h-[360px]">
                      <div className={`flex items-center justify-between pb-2 border-b-2 ${col.color}`}>
                        <span className="font-bold text-slate-800">{col.title} ({stageCustomers.length})</span>
                        <span className="text-[10px] bg-white border border-slate-200 px-2 py-0.5 rounded-full font-mono text-slate-600">{stageCustomers.length}</span>
                      </div>

                      {stageCustomers.length === 0 ? (
                        <div className="text-center py-10 text-slate-400 text-[11px] italic">No candidates in this stage.</div>
                      ) : (
                        stageCustomers.map((cand) => (
                          <div key={cand.id} className="bg-white border border-slate-200 rounded-xl p-3 shadow-xs space-y-2 hover:shadow-md transition-all">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-bold text-slate-800">{cand.name}</p>
                                <p className="text-[10px] text-slate-400">{cand.company || 'Website Registrant'}</p>
                              </div>
                              <span className="text-[9px] px-2 py-0.5 bg-slate-100 text-slate-600 font-bold rounded-md border border-slate-200">{cand.source || 'Inquiry'}</span>
                            </div>

                            <div className="text-[10px] text-slate-500 space-y-0.5 border-t border-slate-100 pt-1.5">
                              <p>Email: {cand.email}</p>
                              <p>Phone: {cand.phone}</p>
                            </div>

                            <div className="pt-2 flex justify-between items-center text-[10px] border-t border-slate-100">
                              {col.statusKey !== 'Converted' ? (
                                <button
                                  onClick={() => {
                                    const nextStatus = col.statusKey === 'Lead' ? 'Contacted' : col.statusKey === 'Contacted' ? 'Qualified' : 'Converted';
                                    if (nextStatus === 'Converted') {
                                      handleConvertLeadToStudent(cand);
                                    } else {
                                      handleUpdateCustomer(cand.id, { status: nextStatus });
                                      showToast('Stage Advanced', `Moved ${cand.name} to ${nextStatus}.`, 'info');
                                    }
                                  }}
                                  className="w-full py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg transition-all text-[10px] text-center"
                                >
                                  {col.statusKey === 'Qualified' ? 'Admit Candidate →' : 'Advance Stage →'}
                                </button>
                              ) : (
                                <span className="text-emerald-600 font-bold w-full text-center py-1 bg-emerald-50 rounded-lg">✓ Enrolled Student</span>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {(currentView === 'courses' || currentView === 'batches' || currentView === 'exams') && (
            <CoursesView
              currentView={currentView}
              courses={courses}
              batches={batches}
              onAddCourse={handleAddCourse}
              onAddBatch={handleAddBatch}
              showToast={showToast}
            />
          )}

          {currentView === 'attendance' && (
            <AttendanceView
              students={students}
              courses={courses}
              batches={batches}
              employees={employees}
              teachers={teachers}
              corrections={corrections}
              onApproveCorrection={handleApproveCorrection}
              onRejectCorrection={handleRejectCorrection}
              onSubmitCorrectionRequest={handleSubmitCorrectionRequest}
              onMarkAttendance={handleMarkAttendance}
              showToast={showToast}
            />
          )}

          {(currentView === 'lectures' || currentView === 'timetable') && (
            <LecturesView
              lectures={lectures}
              onAddLecture={handleAddLecture}
              showToast={showToast}
            />
          )}

          {(currentView === 'billing-payments' || currentView === 'finance' || currentView === 'fees' || currentView === 'finance-invoices' || currentView === 'finance-payments' || currentView === 'finance-expenses' || currentView === 'finance-salary' || currentView === 'finance-reports') && (
            <BillingPaymentsView
              currentView={currentView}
              invoices={invoices}
              payments={payments}
              students={students}
              customers={customers}
              employees={employees}
              teachers={teachers}
              currentUser={currentUser}
              currentRole={currentUser?.role || currentRole}
              onAddInvoice={handleAddInvoice}
              onRecordPayment={handleRecordPayment}
              onDeleteInvoice={handleDeleteInvoice}
              showToast={showToast}
            />
          )}

          {(currentView === 'employees' || currentView === 'teachers' || currentView === 'hr-leave' || currentView === 'hr-payroll') && (
            <EmployeesView
              currentView={currentView}
              teachers={teachers}
              employees={employees}
              dailyWorkNotes={dailyWorkNotes}
              onUpdateWorkNoteStatus={handleUpdateWorkNoteStatus}
              onApproveLeave={handleApproveLeave}
              onRejectLeave={handleRejectLeave}
              onAddLeaveRequest={handleAddLeaveRequest}
              onAddEmployee={handleAddEmployee}
              onUpdateEmployee={handleUpdateEmployee}
              onDeleteEmployee={handleDeleteEmployee}
              showToast={showToast}
            />
          )}

          {currentView === 'users-roles' && (
            <UserRolesView
              users={users}
              onAddUser={handleAddUser}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
              showToast={showToast}
            />
          )}

          {currentView === 'notifications' && (
            <NotificationsView
              notifications={notifications}
              onAddNotification={handleAddNotification}
              showToast={showToast}
            />
          )}

          {currentView === 'comm-email' && (
            <EmailView
              emailLogs={emailLogs}
              onSendEmail={handleSendEmail}
              showToast={showToast}
            />
          )}

          {currentView === 'comm-whatsapp' && (
            <WhatsAppView
              whatsAppLogs={whatsAppLogs}
              onSendWhatsApp={handleSendWhatsApp}
              showToast={showToast}
            />
          )}

          {currentView === 'comm-announcements' && (
            <AnnouncementsView
              announcements={announcements}
              onCreateAnnouncement={handleCreateAnnouncement}
              onDeleteAnnouncement={handleDeleteAnnouncement}
              onTogglePinAnnouncement={handleTogglePinAnnouncement}
              showToast={showToast}
            />
          )}

          {(currentView === 'reports' || currentView === 'finance-reports') && (
            <ReportsView
              students={students}
              courses={courses}
              invoices={invoices}
              customers={customers}
              appointments={appointments}
              showToast={showToast}
            />
          )}

          {currentView === 'documents' && (
            <DocumentsView
              documents={documents}
              onAddDocument={handleAddGlobalDocument}
              onDeleteDocument={handleDeleteGlobalDocument}
              showToast={showToast}
            />
          )}

          {currentView === 'settings' && (
            <SettingsView showToast={showToast} />
          )}

          {currentView === 'student-portal' && (
            <StudentPortalView
              students={students}
              courses={courses}
              lectures={lectures}
              invoices={invoices}
              notifications={notifications}
              corrections={corrections}
              onSubmitCorrectionRequest={handleSubmitCorrectionRequest}
              showToast={showToast}
              currentUser={currentUser}
            />
          )}

          {currentView === 'teacher-portal' && (
            <TeacherPortalView
              teachers={teachers}
              students={students}
              courses={courses}
              batches={batches}
              lectures={lectures}
              notifications={notifications}
              corrections={corrections}
              onApproveCorrection={handleApproveCorrection}
              onRejectCorrection={handleRejectCorrection}
              onAddLecture={handleAddLecture}
              onAddNotification={handleAddNotification}
              onMarkAttendance={handleMarkAttendance}
              showToast={showToast}
              currentUser={currentUser}
            />
          )}

          {currentView === 'employee-portal' && (
            <EmployeePortalView
              teachers={teachers}
              employees={employees}
              students={students}
              courses={courses}
              batches={batches}
              lectures={lectures}
              notifications={notifications}
              corrections={corrections}
              dailyWorkNotes={dailyWorkNotes}
              onAddDailyWorkNote={handleAddDailyWorkNote}
              onApproveCorrection={handleApproveCorrection}
              onRejectCorrection={handleRejectCorrection}
              onAddLecture={handleAddLecture}
              onAddNotification={handleAddNotification}
              onMarkAttendance={handleMarkAttendance}
              onUpdateEmployee={handleUpdateEmployee}
              showToast={showToast}
              currentUser={currentUser}
            />
          )}

        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
    </QueryClientProvider>
  );
}

