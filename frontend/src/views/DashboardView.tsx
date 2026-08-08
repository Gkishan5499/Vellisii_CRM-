import React from 'react';
import {
  Users,
  GraduationCap,
  BookOpen,
  IndianRupee,
  Clock,
  CheckCircle,
  TrendingUp,
  Calendar,
  AlertCircle,
  Bell,
  ArrowRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { Student, Course, Teacher, Lecture, Invoice, NotificationAnnouncement, Customer, Appointment } from '../types';

interface DashboardViewProps {
  students: Student[];
  courses: Course[];
  teachers: Teacher[];
  lectures: Lecture[];
  invoices: Invoice[];
  notifications: NotificationAnnouncement[];
  customers?: Customer[];
  appointments?: Appointment[];
  onNavigate: (viewId: string) => void;
  accentColor: string;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  students,
  courses,
  teachers,
  lectures,
  invoices,
  notifications,
  customers = [],
  appointments = [],
  onNavigate,
  accentColor
}) => {
  // Calculations
  const totalStudents = students.length;
  const totalTeachers = teachers.length;
  const activeCourses = courses.length;
  const totalCustomers = customers.length;
  const activeAppointments = appointments.filter(a => a.status === 'Scheduled').length;
  const totalRevenue = invoices
    .filter((inv) => inv.status === 'Paid')
    .reduce((acc, curr) => acc + curr.amount, 0);
  const pendingFees = invoices
    .filter((inv) => inv.status === 'Pending')
    .reduce((acc, curr) => acc + curr.amount, 0);
  
  const avgAttendance = parseFloat(
    (students.reduce((acc, curr) => acc + curr.attendancePercentage, 0) / students.length).toFixed(1)
  );

  // Stats list
  const kpiCards = [
    { id: 'students', label: 'Total Students', value: totalStudents, change: '+12% this month', icon: GraduationCap, color: 'bg-blue-500/10 text-blue-600', link: 'students' },
    { id: 'customers', label: 'CRM Contacts / Leads', value: totalCustomers, change: `${customers.filter(c => c.status === 'Qualified').length} qualified leads`, icon: Users, color: 'bg-indigo-500/10 text-indigo-600', link: 'customers' },
    { id: 'appointments', label: 'Upcoming Consultations', value: activeAppointments, change: 'Scheduled calendar', icon: Calendar, color: 'bg-cyan-500/10 text-cyan-600', link: 'appointments' },
    { id: 'courses', label: 'Active Courses', value: activeCourses, change: '+2 new batches', icon: BookOpen, color: 'bg-purple-500/10 text-purple-600', link: 'courses' },
    { id: 'revenue', label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, change: '+₹3.5k week-over-week', icon: IndianRupee, color: 'bg-emerald-500/10 text-emerald-600', link: 'billing-payments' },
    { id: 'pending', label: 'Pending Tuition', value: `₹${pendingFees.toLocaleString()}`, change: '3 invoices due soon', icon: AlertCircle, color: 'bg-amber-500/10 text-amber-600', link: 'billing-payments' }
  ];

  // Simulated chart data points for visual plotting
  const studentGrowthData = [22, 28, 35, 42, 48, 56]; // Jan - Jun
  const revenueData = [4500, 5200, 6800, 5900, 7100, 8400]; // Jan - Jun

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-xl shadow-slate-900/10 border border-slate-800">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-15 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-400 via-indigo-500 to-transparent" />
        
        <div className="max-w-2xl relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-blue-500/20 text-blue-300 font-bold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider">
            Academic Term: Summer 2026
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Welcome back, Kishan.</h1>
          <p className="text-slate-300 text-xs md:text-sm leading-relaxed max-w-lg">
            Here is your daily operational briefing for Vellisii Portal. The average student attendance rate is holding steady at <strong className="text-white font-semibold">{avgAttendance}%</strong>, and you have recovered <strong className="text-emerald-400 font-semibold">₹3,000</strong> in tuition over the last 14 days.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 relative z-10">
          <button
            onClick={() => onNavigate('students')}
            className="px-4 py-2 bg-white text-slate-900 font-bold text-xs rounded-xl hover:bg-slate-100 transition-all flex items-center gap-1.5"
          >
            <span>Manage Students</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onNavigate('reports')}
            className="px-4 py-2 bg-slate-800 border border-slate-700 text-white font-medium text-xs rounded-xl hover:bg-slate-700 transition-all"
          >
            Generate Term Report
          </button>
        </div>
      </div>

      {/* KPI Cards section */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              onClick={() => onNavigate(card.link)}
              className="bg-white border border-slate-200/80 shadow-sm hover:shadow-md rounded-2xl p-4 transition-all duration-300 flex flex-col justify-between group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase truncate">{card.label}</span>
                <div className={`p-2 rounded-xl ${card.color} shrink-0`}>
                  <Icon className="h-4.5 w-4.5" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-lg md:text-xl font-bold text-slate-800 tracking-tight group-hover:text-blue-600 transition-colors">{card.value}</h3>
                <span className="text-[10px] text-emerald-500 font-medium flex items-center gap-1 mt-1">
                  <TrendingUp className="h-3 w-3" />
                  {card.change}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Student Enrollment growth */}
        <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-800">Student Onboarding Trend</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Active cumulative registrations (Jan - Jun 2026)</p>
            </div>
            <span className="text-xs font-semibold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full">Total: {totalStudents}</span>
          </div>

          {/* Elegant Custom SVG Line Chart */}
          <div className="h-48 relative flex items-end">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
              {/* Grid Lines */}
              <line x1="0" y1="20" x2="100" y2="20" stroke="#f1f5f9" strokeWidth="0.5" />
              <line x1="0" y1="50" x2="100" y2="50" stroke="#f1f5f9" strokeWidth="0.5" />
              <line x1="0" y1="80" x2="100" y2="80" stroke="#f1f5f9" strokeWidth="0.5" />
              
              {/* Area path */}
              <path
                d="M 0 100 Q 20 80, 40 65 T 80 30 T 100 15 L 100 100 Z"
                fill="url(#blue-gradient)"
                opacity="0.1"
              />
              {/* Line path */}
              <motion.path
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                d="M 0 100 Q 20 80, 40 65 T 80 30 T 100 15"
                fill="none"
                stroke={accentColor}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              
              {/* Gradient definitions */}
              <defs>
                <linearGradient id="blue-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={accentColor} />
                  <stop offset="100%" stopColor="#ffffff" />
                </linearGradient>
              </defs>
            </svg>

            {/* Dots */}
            <div className="absolute inset-0 flex justify-between items-end pb-1.5 px-1.5 pointer-events-none">
              {studentGrowthData.map((val, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div className="bg-white border-2 border-blue-600 h-2.5 w-2.5 rounded-full shadow-sm mb-1" />
                  <span className="text-[9px] font-bold text-slate-700">{val}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex justify-between text-[10px] text-slate-400 px-2 font-mono">
            <span>Jan</span>
            <span>Feb</span>
            <span>Mar</span>
            <span>Apr</span>
            <span>May</span>
            <span>Jun</span>
          </div>
        </div>

        {/* Revenue Analytics */}
        <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-800">Financial Revenue Stream</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">SaaS tuition collection metrics (₹ INR)</p>
            </div>
            <span className="text-xs font-semibold bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full">Recurrent</span>
          </div>

          {/* Elegant Custom Bar Chart */}
          <div className="h-48 flex items-end gap-3 px-3">
            {revenueData.map((amount, idx) => {
              const maxVal = Math.max(...revenueData);
              const percentHeight = (amount / maxVal) * 85;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  <div className="text-[9px] font-bold text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white px-1.5 py-0.5 rounded shadow absolute mb-20 transform -translate-y-4">
                    ₹{amount}
                  </div>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${percentHeight}%` }}
                    transition={{ delay: idx * 0.05, duration: 0.8 }}
                    className="w-full bg-slate-100 rounded-lg group-hover:bg-blue-500 transition-all duration-300 shadow-sm"
                    style={{ backgroundColor: idx === 5 ? accentColor : undefined }}
                  />
                  <span className="text-[10px] text-slate-400 font-medium">Month {idx + 1}</span>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between text-[10px] text-slate-400 px-2 font-mono">
            <span>Jan</span>
            <span>Feb</span>
            <span>Mar</span>
            <span>Apr</span>
            <span>May</span>
            <span>Jun</span>
          </div>
        </div>

      </div>

      {/* Widgets Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

        {/* Today's Classes & Lecture Schedule */}
        <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-5 space-y-4 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4.5 w-4.5 text-blue-500" />
              <h4 className="font-bold text-sm text-slate-800">Lectures Scheduled</h4>
            </div>
            <button onClick={() => onNavigate('lectures')} className="text-[10px] font-bold text-blue-600 hover:underline">
              View Timetable
            </button>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[280px]">
            {lectures.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">No lectures scheduled today.</div>
            ) : (
              lectures.map((lec) => (
                <div key={lec.id} className="border border-slate-100 rounded-xl p-3 hover:border-blue-100 hover:bg-blue-50/10 transition-all">
                  <div className="flex justify-between items-start gap-1">
                    <span className="text-[10px] bg-slate-100 text-slate-500 font-mono px-2 py-0.5 rounded">
                      {lec.time}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate max-w-[120px]">{lec.classroom}</span>
                  </div>
                  <h5 className="font-semibold text-xs text-slate-800 mt-2 truncate">{lec.title}</h5>
                  <p className="text-[10px] text-slate-500 mt-0.5">{lec.teacherName} • {lec.subject}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Admissions & Signups */}
        <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-5 space-y-4 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4.5 w-4.5 text-emerald-500" />
              <h4 className="font-bold text-sm text-slate-800">Recent Enrollees</h4>
            </div>
            <button onClick={() => onNavigate('students')} className="text-[10px] font-bold text-blue-600 hover:underline">
              All Students
            </button>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[280px]">
            {students.slice(0, 3).map((student) => (
              <div key={student.id} className="flex items-center gap-3 p-1.5 rounded-lg hover:bg-slate-50 transition-colors">
                <img
                  src={student.avatar}
                  alt={student.name}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 rounded-full object-cover border border-slate-200"
                />
                <div className="flex-1 overflow-hidden">
                  <p className="text-xs font-bold text-slate-800 truncate">{student.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{student.email}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full">
                    {student.status}
                  </span>
                  <p className="text-[9px] text-slate-400 mt-1">{student.admissionDate}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bulletins & Broadcasts */}
        <div className="bg-white border border-slate-200/80 shadow-sm rounded-2xl p-5 space-y-4 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Bell className="h-4.5 w-4.5 text-amber-500" />
              <h4 className="font-bold text-sm text-slate-800">Active Announcements</h4>
            </div>
            <button onClick={() => onNavigate('notifications')} className="text-[10px] font-bold text-blue-600 hover:underline">
              Create Bulletin
            </button>
          </div>

          <div className="space-y-3.5 flex-1 overflow-y-auto max-h-[280px]">
            {notifications.slice(0, 2).map((notif) => (
              <div key={notif.id} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded">
                    To {notif.target}
                  </span>
                  <span className="text-[9px] text-slate-400 font-mono">{notif.timestamp}</span>
                </div>
                <h5 className="font-semibold text-xs text-slate-800 line-clamp-1">{notif.title}</h5>
                <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{notif.content}</p>
                <div className="border-b border-slate-100 pt-1.5" />
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
