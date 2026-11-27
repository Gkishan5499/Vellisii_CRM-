import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  UserCheck,
  Users,
  GraduationCap,
  BookOpen,
  Layers,
  Tv,
  CalendarCheck,
  CreditCard,
  Briefcase,
  Megaphone,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Sparkles,
  HelpCircle,
  Clock,
  FileSpreadsheet,
  Award,
  FileText,
  Wallet,
  TrendingDown,
  IndianRupee,
  Calendar,
  Mail,
  MessageCircle,
  Volume2,
  Scissors,
  Package,
  Crown,
  ShieldCheck,
  GraduationCap as LogoIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarProps {
  currentView: string;
  onNavigate: (viewId: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  currentRole: string;
  currentUser?: any;
}

interface MenuItem {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface CategoryGroup {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  isCategory: boolean;
  items?: MenuItem[];
}

const HIERARCHY: CategoryGroup[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    icon: LayoutDashboard,
    isCategory: false
  },
  {
    id: 'crm',
    title: 'CRM',
    icon: UserCheck,
    isCategory: true,
    items: [
      { id: 'customers', name: 'Leads', icon: Users },
      { id: 'crm-enquiries', name: 'Enquiries', icon: HelpCircle },
      { id: 'crm-followups', name: 'Follow Ups', icon: Clock },
      { id: 'admissions', name: 'Admissions', icon: Sparkles }
    ]
  },
  {
    id: 'students',
    title: 'Students',
    icon: GraduationCap,
    isCategory: true,
    items: [
      { id: 'students', name: 'Students', icon: GraduationCap },
      { id: 'attendance', name: 'Attendance', icon: CalendarCheck },
      { id: 'courses', name: 'Courses', icon: BookOpen },
      { id: 'batches', name: 'Batches', icon: Layers },
      { id: 'timetable', name: 'Timetable', icon: Tv },
      { id: 'exams', name: 'Exams', icon: FileSpreadsheet },
      { id: 'certificates', name: 'Certificates', icon: Award }
    ]
  },
  {
    id: 'finance',
    title: 'Finance',
    icon: CreditCard,
    isCategory: true,
    items: [
      { id: 'billing-payments', name: 'Fees', icon: CreditCard },
      { id: 'finance-invoices', name: 'Invoices', icon: FileText },
      { id: 'finance-payments', name: 'Payments', icon: Wallet },
      { id: 'finance-expenses', name: 'Expenses', icon: TrendingDown },
      { id: 'finance-salary', name: 'Salary', icon: IndianRupee },
      { id: 'finance-reports', name: 'Reports', icon: BarChart3 }
    ]
  },
  {
    id: 'hr',
    title: 'HR',
    icon: Briefcase,
    isCategory: true,
    items: [
      { id: 'employees', name: 'Employees', icon: Briefcase },
      { id: 'teachers', name: 'Teachers', icon: UserCheck },
      { id: 'hr-leave', name: 'Leave', icon: Calendar },
      { id: 'hr-payroll', name: 'Payroll', icon: IndianRupee }
    ]
  },
  {
    id: 'communication',
    title: 'Communication',
    icon: Megaphone,
    isCategory: true,
    items: [
      { id: 'notifications', name: 'Notifications', icon: Megaphone },
      { id: 'comm-email', name: 'Email', icon: Mail },
      { id: 'comm-whatsapp', name: 'WhatsApp', icon: MessageCircle },
      { id: 'comm-announcements', name: 'Announcements', icon: Volume2 }
    ]
  },
  {
    id: 'reports',
    title: 'Reports',
    icon: BarChart3,
    isCategory: false
  },
  {
    id: 'settings',
    title: 'Settings',
    icon: Settings,
    isCategory: false
  },
  {
    id: 'users-roles',
    title: 'Users & Roles',
    icon: ShieldCheck,
    isCategory: false
  }
];

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  isCollapsed,
  setIsCollapsed,
  currentRole,
  currentUser
}) => {
  const [openCategories, setOpenCategories] = useState<string[]>([
    'crm',
    'students',
    'finance',
    'hr',
    'communication'
  ]);

  // Auto expand parent category if current view is inside it
  useEffect(() => {
    HIERARCHY.forEach((group) => {
      if (group.isCategory && group.items) {
        if (group.items.some((item) => item.id === currentView)) {
          setOpenCategories((prev) => (prev.includes(group.id) ? prev : [...prev, group.id]));
        }
      }
    });
  }, [currentView]);

  const toggleCategory = (categoryId: string) => {
    if (isCollapsed) {
      setIsCollapsed(false);
    }
    setOpenCategories((prev) =>
      prev.includes(categoryId) ? prev.filter((id) => id !== categoryId) : [...prev, categoryId]
    );
  };

  // Determine user details for sidebar footer dynamically
  const getSidebarUser = () => {
    if (currentUser) {
      const initial = currentUser.name
        ? currentUser.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase()
        : 'KC';
      return { 
        name: currentUser.name || 'Logged User', 
        role: currentUser.role || currentRole, 
        initial, 
        email: currentUser.email || '' 
      };
    }
    switch (currentRole) {
      case 'Student':
        return { name: 'Sarah Jenkins', role: 'Student', initial: 'SJ', email: 'sarah.j@vellisii.edu' };
      case 'Teacher':
        return { name: 'Prof. Helen Clark', role: 'Teacher', initial: 'HC', email: 'helen.clark@vellisii.edu' };
      case 'Employee':
        return { name: 'Janice Henderson', role: 'Admissions Lead', initial: 'JH', email: 'janice.h@vellisii.edu' };
      default:
        return { name: 'Vellisii Super Admin', role: currentRole, initial: 'VA', email: 'vellisiiofficial@gmail.com' };
    }
  };

  const sidebarUser = getSidebarUser();

  // Dynamic role & permission-based hierarchy filtering
  const getFilteredHierarchy = () => {
    const role = currentUser?.role || currentRole;
    const permissions: string[] = currentUser?.permissions || [];

    // Super Admin / Admin see full hierarchy
    if (role === 'Super Admin' || role === 'Admin') {
      return HIERARCHY;
    }

    if (role === 'Student') {
      return [
        {
          id: 'student-portal',
          title: 'Student Dashboard',
          icon: LayoutDashboard,
          isCategory: false
        },
        {
          id: 'settings',
          title: 'Settings',
          icon: Settings,
          isCategory: false
        }
      ];
    }

    if (role === 'Teacher') {
      return [
        {
          id: 'teacher-portal',
          title: 'Teacher Dashboard',
          icon: LayoutDashboard,
          isCategory: false
        },
        HIERARCHY.find((h) => h.id === 'students')!,
        {
          id: 'settings',
          title: 'Settings',
          icon: Settings,
          isCategory: false
        }
      ].filter(Boolean);
    }

    // Dynamic permission overrides check for custom roles or specific user permissions
    if (permissions && permissions.length > 0) {
      return HIERARCHY.filter((group) => {
        if (group.id === 'dashboard') return permissions.includes('DashboardAccess');
        if (group.id === 'salon-ops') return permissions.includes('SalonOpsAccess') || permissions.includes('MembershipsAccess') || permissions.includes('AppointmentsAccess');
        if (group.id === 'crm') return permissions.includes('CRMAccess');
        if (group.id === 'students') return permissions.includes('StudentsAccess');
        if (group.id === 'finance') return permissions.includes('FinanceAccess') || permissions.includes('POSBillingAccess');
        if (group.id === 'hr') return permissions.includes('FinanceAccess') || permissions.includes('UserRolesAccess');
        if (group.id === 'communication') return permissions.includes('CRMAccess') || permissions.includes('UserRolesAccess');
        if (group.id === 'reports') return permissions.includes('ReportsAccess') || permissions.includes('FinanceAccess');
        if (group.id === 'settings') return true;
        if (group.id === 'users-roles') return permissions.includes('UserRolesAccess');
        return true;
      });
    }

    // Default Role Presets if no permissions array
    if (role === 'Manager') {
      return HIERARCHY.filter(h => h.id !== 'users-roles');
    }

    if (role === 'Sales') {
      return [
        HIERARCHY.find(h => h.id === 'dashboard')!,
        HIERARCHY.find(h => h.id === 'crm')!,
        HIERARCHY.find(h => h.id === 'settings')!
      ].filter(Boolean);
    }

    if (role === 'Receptionist') {
      return [
        HIERARCHY.find(h => h.id === 'dashboard')!,
        HIERARCHY.find(h => h.id === 'salon-ops')!,
        HIERARCHY.find(h => h.id === 'crm')!,
        HIERARCHY.find(h => h.id === 'settings')!
      ].filter(Boolean);
    }

    if (role === 'Stylist') {
      return [
        HIERARCHY.find(h => h.id === 'dashboard')!,
        HIERARCHY.find(h => h.id === 'salon-ops')!,
        HIERARCHY.find(h => h.id === 'settings')!
      ].filter(Boolean);
    }

    if (role === 'Accountant') {
      return [
        HIERARCHY.find(h => h.id === 'dashboard')!,
        HIERARCHY.find(h => h.id === 'finance')!,
        HIERARCHY.find(h => h.id === 'reports')!,
        HIERARCHY.find(h => h.id === 'settings')!
      ].filter(Boolean);
    }

    return [
      {
        id: 'employee-portal',
        title: 'Employee Dashboard',
        icon: LayoutDashboard,
        isCategory: false
      },
      HIERARCHY.find((h) => h.id === 'crm')!,
      HIERARCHY.find((h) => h.id === 'students')!,
      {
        id: 'settings',
        title: 'Settings',
        icon: Settings,
        isCategory: false
      }
    ].filter(Boolean);
  };

  const hierarchy = getFilteredHierarchy();

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 72 : 240 }}
      className="bg-white border-r border-slate-200 h-screen sticky top-0 left-0 z-30 flex flex-col shrink-0 select-none shadow-[1px_0_10px_rgba(0,0,0,0.01)]"
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <img 
            src="/logo.jpeg" 
            alt="Vellisii Logo" 
            className="h-9 w-9 rounded-xl object-cover shrink-0 shadow-sm border border-slate-100 p-0.5 bg-slate-50"
          />
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col"
            >
              <span className="font-bold text-slate-800 text-sm tracking-tight">Vellisii Portal</span>
              <span className="text-[10px] text-blue-600 font-semibold tracking-wider uppercase">Enterprise</span>
            </motion.div>
          )}
        </div>

        {!isCollapsed && (
          <button
            onClick={() => setIsCollapsed(true)}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-50 transition-colors"
            title="Collapse Sidebar"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation Tree */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 custom-scrollbar">
        {hierarchy.map((group) => {
          const GroupIcon = group.icon;

          if (!group.isCategory) {
            const isActive = currentView === group.id;
            return (
              <button
                key={group.id}
                onClick={() => onNavigate(group.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all relative group ${isActive
                    ? 'text-blue-600 font-semibold bg-blue-50/70 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium'
                  }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebarActiveBar"
                    className="absolute left-0 top-2 bottom-2 w-1 bg-blue-600 rounded-r-md"
                  />
                )}
                <GroupIcon
                  className={`h-4.5 w-4.5 shrink-0 transition-colors ${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                />
                {!isCollapsed && <span className="text-xs font-semibold tracking-tight">{group.title}</span>}
                {isCollapsed && (
                  <div className="absolute left-16 bg-slate-800 text-white text-[10px] font-medium px-2 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    {group.title}
                  </div>
                )}
              </button>
            );
          }

          // Collapsible Category
          const isOpen = openCategories.includes(group.id);
          const hasActiveChild = group.items?.some((child) => child.id === currentView);

          return (
            <div key={group.id} className="space-y-0.5">
              {/* Category Header */}
              <button
                onClick={() => toggleCategory(group.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all group ${hasActiveChild
                    ? 'text-blue-700 bg-blue-50/40 font-bold'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-semibold'
                  }`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <GroupIcon
                    className={`h-4.5 w-4.5 shrink-0 transition-colors ${hasActiveChild ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                  />
                  {!isCollapsed && (
                    <span className="text-xs tracking-tight uppercase text-[11px] font-extrabold tracking-wider text-slate-700">
                      {group.title}
                    </span>
                  )}
                </div>

                {!isCollapsed && (
                  <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400 group-hover:text-slate-600" />
                  </motion.div>
                )}

                {isCollapsed && (
                  <div className="absolute left-16 bg-slate-800 text-white text-[10px] font-medium px-2 py-1 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    {group.title}
                  </div>
                )}
              </button>

              {/* Sub items tree */}
              <AnimatePresence initial={false}>
                {isOpen && !isCollapsed && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="ml-4 pl-3 border-l border-slate-200/80 space-y-0.5 py-1">
                      {group.items?.map((subItem) => {
                        const SubIcon = subItem.icon;
                        const isSubActive = currentView === subItem.id;
                        return (
                          <button
                            key={subItem.id}
                            onClick={() => onNavigate(subItem.id)}
                            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left transition-all relative group ${isSubActive
                                ? 'text-blue-600 font-bold bg-blue-50/80 shadow-2xs'
                                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-medium'
                              }`}
                          >
                            <SubIcon
                              className={`h-3.5 w-3.5 shrink-0 transition-colors ${isSubActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'
                                }`}
                            />
                            <span className="text-xs tracking-tight truncate">{subItem.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-slate-100 flex justify-center shrink-0">
        {isCollapsed ? (
          <button
            onClick={() => setIsCollapsed(false)}
            className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-50 transition-colors"
            title="Expand Sidebar"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <div className="w-full bg-slate-50 border border-slate-100 rounded-xl p-2.5 flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-[10px] uppercase shadow-2xs shrink-0">
              {sidebarUser.initial}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-[11px] font-semibold text-slate-700 truncate">{sidebarUser.name}</p>
              <p className="text-[9px] text-slate-400 truncate">{sidebarUser.role} | {sidebarUser.email}</p>
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  );
};
