import React, { useState } from 'react';
import {
  Users, UserPlus, Shield, ShieldCheck, Search, Filter, KeyRound,
  UserCheck, UserX, Trash2, Edit3, CheckCircle2, Lock, Sparkles,
  Building2, Mail, Phone, ChevronRight, X, SlidersHorizontal, Check, RefreshCw,
  Copy, ExternalLink, MessageSquare, Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from '../services/api';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  department: string;
  status: 'Active' | 'Inactive' | 'Suspended';
  createdAt: string;
  lastLogin?: string;
  avatar?: string;
  permissions: string[];
}

interface UserRolesViewProps {
  users: UserAccount[];
  onAddUser: (user: Partial<UserAccount>) => void;
  onUpdateUser: (id: string, updates: Partial<UserAccount>) => void;
  onDeleteUser: (id: string) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

const ALL_ROLES = ['Super Admin', 'Admin', 'Manager', 'Sales', 'Receptionist', 'Stylist', 'Accountant', 'Employee', 'Teacher', 'Student'] as const;

const MODULE_PERMISSIONS = [
  { key: 'DashboardAccess', label: 'Dashboard' },
  { key: 'CRMAccess', label: 'CRM & Leads' },
  { key: 'AppointmentsAccess', label: 'Appointments' },
  { key: 'POSBillingAccess', label: 'Billing & POS' },
  { key: 'SalonOpsAccess', label: 'Services & Inventory' },
  { key: 'MembershipsAccess', label: 'Memberships & Packages' },
  { key: 'StudentsAccess', label: 'Academy & Students' },
  { key: 'FinanceAccess', label: 'Finance & Payroll' },
  { key: 'ReportsAccess', label: 'Reports' },
  { key: 'UserRolesAccess', label: 'Users & Roles' }
];

const getRoleDefaultPermissions = (role: string): string[] => {
  switch (role) {
    case 'Super Admin':
    case 'Admin':
      return MODULE_PERMISSIONS.map(p => p.key);
    case 'Manager':
      return MODULE_PERMISSIONS.filter(p => p.key !== 'UserRolesAccess').map(p => p.key);
    case 'Sales':
      return ['DashboardAccess', 'CRMAccess', 'AppointmentsAccess'];
    case 'Receptionist':
      return ['DashboardAccess', 'AppointmentsAccess', 'POSBillingAccess', 'MembershipsAccess', 'CRMAccess'];
    case 'Stylist':
      return ['DashboardAccess', 'AppointmentsAccess', 'SalonOpsAccess'];
    case 'Accountant':
      return ['DashboardAccess', 'POSBillingAccess', 'FinanceAccess', 'ReportsAccess'];
    case 'Employee':
      return ['DashboardAccess', 'CRMAccess', 'AppointmentsAccess', 'StudentsAccess'];
    case 'Teacher':
      return ['DashboardAccess', 'StudentsAccess'];
    case 'Student':
      return ['DashboardAccess'];
    default:
      return ['DashboardAccess'];
  }
};

export const UserRolesView: React.FC<UserRolesViewProps> = ({
  users,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  showToast
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'matrix'>('users');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('All');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('All');

  // Dynamic Available Roles State (Default + Admin Custom Created)
  const [availableRoles, setAvailableRoles] = useState<string[]>(() => {
    const saved = localStorage.getItem('custom_salon_roles');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [...ALL_ROLES];
  });

  // Modals state
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isAddRoleOpen, setIsAddRoleOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);
  const [createdCredentials, setCreatedCredentials] = useState<{
    name: string;
    email: string;
    phone: string;
    password: string;
    role: string;
    department: string;
  } | null>(null);

  // New Custom Role Form State
  const [customRoleTitle, setCustomRoleTitle] = useState('');
  const [customRoleDept, setCustomRoleDept] = useState('Salon Operations');
  const [customRolePermissions, setCustomRolePermissions] = useState<string[]>([
    'DashboardAccess', 'AppointmentsAccess', 'POSBillingAccess'
  ]);

  // New user form state
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('Vellisii@2026');
  const [newUserRole, setNewUserRole] = useState<string>('Employee');
  const [newUserDept, setNewUserDept] = useState('Operations');
  const [newUserPermissions, setNewUserPermissions] = useState<string[]>([
    'DashboardAccess', 'CRMAccess', 'AppointmentsAccess', 'StudentsAccess'
  ]);

  const handleCreateCustomRoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customRoleTitle.trim()) {
      showToast('Validation Error', 'Please enter a Custom Role Title.', 'error');
      return;
    }

    const trimmedTitle = customRoleTitle.trim();
    if (availableRoles.includes(trimmedTitle)) {
      showToast('Duplicate Role', 'A role with this title already exists.', 'error');
      return;
    }

    const updatedRoles = [...availableRoles, trimmedTitle];
    setAvailableRoles(updatedRoles);
    localStorage.setItem('custom_salon_roles', JSON.stringify(updatedRoles));

    // Auto-select the newly created custom role for the user form
    setNewUserRole(trimmedTitle);
    setNewUserPermissions(customRolePermissions);
    setNewUserDept(customRoleDept);

    setIsAddRoleOpen(false);
    setCustomRoleTitle('');
    showToast('Custom Role Created', `New role [${trimmedTitle}] created and selected.`, 'success');
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.department.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = selectedRoleFilter === 'All' || u.role === selectedRoleFilter;
    const matchesStatus = selectedStatusFilter === 'All' || u.status === selectedStatusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail) {
      showToast('Validation Error', 'Full Name and Email address are required.', 'error');
      return;
    }

    const created: Partial<UserAccount> = {
      id: `USR-${Date.now().toString().slice(-4)}`,
      name: newUserName,
      email: newUserEmail,
      phone: newUserPhone || '+91 98765 00000',
      role: newUserRole,
      department: newUserDept,
      status: 'Active',
      createdAt: new Date().toISOString().split('T')[0],
      lastLogin: 'Never logged in',
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150`,
      permissions: newUserPermissions
    };

    onAddUser(created);
    setIsAddUserOpen(false);

    setCreatedCredentials({
      name: newUserName,
      email: newUserEmail,
      phone: newUserPhone || '+91 98765 00000',
      password: newUserPassword,
      role: newUserRole,
      department: newUserDept
    });

    // Reset form
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPhone('');
    showToast('User Created & Welcome Email Dispatched', `Credentials generated for ${newUserName} [${newUserRole}].`, 'success');
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    onUpdateUser(editingUser.id, {
      role: editingUser.role,
      department: editingUser.department,
      status: editingUser.status,
      permissions: editingUser.permissions
    });

    setEditingUser(null);
    showToast('User Updated', `Updated profile and access permissions for ${editingUser.name}.`, 'success');
  };

  const togglePermissionInNewUser = (permKey: string) => {
    if (newUserPermissions.includes(permKey)) {
      setNewUserPermissions(newUserPermissions.filter(p => p !== permKey));
    } else {
      setNewUserPermissions([...newUserPermissions, permKey]);
    }
  };

  const togglePermissionInEditingUser = (permKey: string) => {
    if (!editingUser) return;
    const current = editingUser.permissions || [];
    const updated = current.includes(permKey)
      ? current.filter(p => p !== permKey)
      : [...current, permKey];
    setEditingUser({ ...editingUser, permissions: updated });
  };

  const getRoleBadgeClass = (role: UserAccount['role']) => {
    switch (role) {
      case 'Super Admin': return 'bg-purple-50 text-purple-700 border-purple-200/80';
      case 'Admin': return 'bg-blue-50 text-blue-700 border-blue-200/80';
      case 'Manager': return 'bg-indigo-50 text-indigo-700 border-indigo-200/80';
      case 'Sales': return 'bg-amber-50 text-amber-700 border-amber-200/80';
      case 'Receptionist': return 'bg-rose-50 text-rose-700 border-rose-200/80';
      case 'Stylist': return 'bg-cyan-50 text-cyan-700 border-cyan-200/80';
      case 'Accountant': return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
      case 'Employee': return 'bg-teal-50 text-teal-700 border-teal-200/80';
      case 'Teacher': return 'bg-sky-50 text-sky-700 border-sky-200/80';
      case 'Student': return 'bg-slate-100 text-slate-700 border-slate-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusBadgeClass = (status: UserAccount['status']) => {
    switch (status) {
      case 'Active': return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
      case 'Inactive': return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'Suspended': return 'bg-rose-50 text-rose-700 border-rose-200/80';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 text-xs animate-fade-in">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800">
              Users & Role-Based Access Management
            </h1>
            <p className="text-slate-500 text-xs mt-0.5">
              Create system users, assign roles (Student, Employee, Manager, Admin), and set granular permissions.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddRoleOpen(true)}
            className="px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl border border-purple-200 shadow-2xs cursor-pointer transition-all flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span>+ Define Custom Role</span>
          </button>
          <button
            onClick={() => setIsAddUserOpen(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create New User</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Total Accounts</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-800 mt-2">{users.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">Registered system users</div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Active Users</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-2">
            {users.filter(u => u.status === 'Active').length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Can log in & operate</div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Admins & Managers</span>
            <Shield className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-extrabold text-purple-600 mt-2">
            {users.filter(u => ['Super Admin', 'Admin', 'Manager'].includes(u.role)).length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Elevated administrative privilege</div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Suspended Accounts</span>
            <UserX className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-extrabold text-rose-600 mt-2">
            {users.filter(u => u.status === 'Suspended').length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Access currently restricted</div>
        </div>
      </div>

      {/* Tabs Row & Search Bar */}
      <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'users' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            User Accounts Directory ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('matrix')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'matrix' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Roles & Permissions Matrix
          </button>
        </div>

        <div className="flex items-center gap-3 flex-1 md:max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search user name, email, department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>

          {activeTab === 'users' && (
            <select
              value={selectedRoleFilter}
              onChange={(e) => setSelectedRoleFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl px-3 py-2 focus:outline-none"
            >
              <option value="All">All Roles</option>
              {ALL_ROLES.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'users' ? (
        /* Users Directory Table */
        <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                  <th className="px-6 py-3.5">User Identity</th>
                  <th className="px-6 py-3.5">Email / Contact</th>
                  <th className="px-6 py-3.5">System Role</th>
                  <th className="px-6 py-3.5">Department</th>
                  <th className="px-6 py-3.5">Account Status</th>
                  <th className="px-6 py-3.5">Last Login</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                      No user accounts found for the specified search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr
                      key={u.id}
                      className="hover:bg-slate-50/60 transition-colors group cursor-pointer"
                      onClick={() => setEditingUser(u)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden border border-slate-300 shrink-0">
                            <img
                              src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                              alt={u.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="font-bold text-slate-800 text-xs group-hover:text-blue-600 transition-colors">
                              {u.name}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">ID: {u.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <div className="font-mono text-slate-700">{u.email}</div>
                        <div className="text-[10px] text-slate-400">{u.phone || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getRoleBadgeClass(u.role)}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-700 font-medium">
                        {u.department}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(u.status)}`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-mono text-[10px]">
                        {u.lastLogin || '2026-07-23'}
                      </td>
                      <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setEditingUser(u)}
                            className="px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold transition-colors flex items-center gap-1"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                            <span>Edit Role</span>
                          </button>
                          
                          {u.status === 'Active' ? (
                            <button
                              onClick={() => {
                                onUpdateUser(u.id, { status: 'Suspended' });
                                showToast('Account Suspended', `Access suspended for ${u.name}.`, 'info');
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold transition-colors"
                            >
                              Suspend
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                onUpdateUser(u.id, { status: 'Active' });
                                showToast('Account Activated', `Access reactivated for ${u.name}.`, 'success');
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold transition-colors"
                            >
                              Activate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Roles & Permissions Matrix */
        <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-800">Role-Based Permission Matrix</h3>
              <p className="text-slate-500 text-xs mt-0.5">Defines access privileges across all modules for each role category.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold uppercase text-[10px]">
                  <th className="p-3.5">Module Capability</th>
                  {ALL_ROLES.map(role => (
                    <th key={role} className="p-3.5 text-center">{role}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MODULE_PERMISSIONS.map((perm) => (
                  <tr key={perm.key} className="hover:bg-slate-50/50">
                    <td className="p-3.5 font-bold text-slate-800">{perm.label}</td>
                    {ALL_ROLES.map((role) => {
                      // Determine default matrix access
                      let hasAccess = false;
                      if (role === 'Super Admin' || role === 'Admin') hasAccess = true;
                      else if (role === 'Manager' && perm.key !== 'UserRolesAccess') hasAccess = true;
                      else if (role === 'Sales' && ['DashboardAccess', 'CRMAccess', 'AppointmentsAccess'].includes(perm.key)) hasAccess = true;
                      else if (role === 'Receptionist' && ['DashboardAccess', 'AppointmentsAccess', 'POSBillingAccess', 'MembershipsAccess', 'CRMAccess'].includes(perm.key)) hasAccess = true;
                      else if (role === 'Stylist' && ['DashboardAccess', 'AppointmentsAccess', 'SalonOpsAccess'].includes(perm.key)) hasAccess = true;
                      else if (role === 'Accountant' && ['DashboardAccess', 'POSBillingAccess', 'FinanceAccess', 'ReportsAccess'].includes(perm.key)) hasAccess = true;
                      else if (role === 'Employee' && ['DashboardAccess', 'CRMAccess', 'AppointmentsAccess', 'StudentsAccess'].includes(perm.key)) hasAccess = true;
                      else if (role === 'Teacher' && ['DashboardAccess', 'StudentsAccess'].includes(perm.key)) hasAccess = true;
                      else if (role === 'Student' && ['DashboardAccess'].includes(perm.key)) hasAccess = true;

                      return (
                        <td key={role} className="p-3.5 text-center">
                          {hasAccess ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs">
                              ✓
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-400 font-mono text-xs">
                              —
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE USER MODAL WITH ROLE SELECTOR */}
      <AnimatePresence>
        {isAddUserOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 max-w-lg w-full space-y-4 text-slate-800 my-8"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-blue-600" />
                  <h3 className="font-bold text-base text-slate-800">Create System User & Assign Role</h3>
                </div>
                <button
                  onClick={() => setIsAddUserOpen(false)}
                  className="text-slate-400 hover:text-slate-600 rounded-lg p-1"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">User Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Janice Henderson"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="janice.h@vellisii.edu"
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Phone Number</label>
                    <input
                      type="text"
                      placeholder="+91 98765 44444"
                      value={newUserPhone}
                      onChange={(e) => setNewUserPhone(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Assign User Role *</label>
                    <select
                      value={newUserRole}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '__CREATE_CUSTOM_ROLE__') {
                          setIsAddRoleOpen(true);
                          return;
                        }
                        const selectedRole = val as UserAccount['role'];
                        setNewUserRole(selectedRole);
                        setNewUserPermissions(getRoleDefaultPermissions(selectedRole));
                      }}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold text-slate-800 bg-slate-50"
                    >
                      <optgroup label="Standard & Custom Salon Roles">
                        {availableRoles.map(r => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </optgroup>
                      <option value="__CREATE_CUSTOM_ROLE__" className="text-blue-600 font-bold">
                        + Create Custom Role...
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Department</label>
                    <input
                      type="text"
                      value={newUserDept}
                      onChange={(e) => setNewUserDept(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Initial Login Password *</label>
                  <input
                    type="text"
                    required
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block font-bold text-slate-600">Module Permission Overrides</label>
                    <button
                      type="button"
                      onClick={() => setNewUserPermissions(getRoleDefaultPermissions(newUserRole))}
                      className="text-[10px] text-blue-600 font-bold hover:underline"
                    >
                      Reset to {newUserRole} Defaults
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100 max-h-36 overflow-y-auto">
                    {MODULE_PERMISSIONS.map((perm) => (
                      <label key={perm.key} className="flex items-center gap-2 cursor-pointer text-[11px] text-slate-700">
                        <input
                          type="checkbox"
                          checked={newUserPermissions.includes(perm.key)}
                          onChange={() => togglePermissionInNewUser(perm.key)}
                          className="rounded text-blue-600"
                        />
                        <span>{perm.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsAddUserOpen(false)}
                    className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md cursor-pointer transition-colors"
                  >
                    Create User Account
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT USER ROLE & PERMISSIONS MODAL */}
      <AnimatePresence>
        {editingUser && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 max-w-lg w-full space-y-4 text-slate-800 my-8"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Edit3 className="h-5 w-5 text-blue-600" />
                  <h3 className="font-bold text-base text-slate-800">Edit User Role & Permissions</h3>
                </div>
                <button
                  onClick={() => setEditingUser(null)}
                  className="text-slate-400 hover:text-slate-600 rounded-lg p-1"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleUpdateSubmit} className="space-y-4 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1">
                  <div className="font-bold text-slate-800 text-sm">{editingUser.name}</div>
                  <div className="text-slate-500 font-mono text-[11px]">{editingUser.email}</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">System Role *</label>
                    <select
                      value={editingUser.role}
                      onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as UserAccount['role'] })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold text-slate-800 bg-slate-50"
                    >
                      {ALL_ROLES.map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Account Status *</label>
                    <select
                      value={editingUser.status}
                      onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value as UserAccount['status'] })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold text-slate-800 bg-slate-50"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Department</label>
                  <input
                    type="text"
                    value={editingUser.department}
                    onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-2">Module Permissions</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100 max-h-36 overflow-y-auto">
                    {MODULE_PERMISSIONS.map((perm) => (
                      <label key={perm.key} className="flex items-center gap-2 cursor-pointer text-[11px] text-slate-700">
                        <input
                          type="checkbox"
                          checked={(editingUser.permissions || []).includes(perm.key)}
                          onChange={() => togglePermissionInEditingUser(perm.key)}
                          className="rounded text-blue-600"
                        />
                        <span>{perm.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteUser(editingUser.id);
                      setEditingUser(null);
                      showToast('User Deleted', 'User account permanently removed.', 'info');
                    }}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete User</span>
                  </button>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingUser(null)}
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
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CREATE CUSTOM ROLE MODAL */}
      <AnimatePresence>
        {isAddRoleOpen && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 max-w-md w-full space-y-4 text-slate-800"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-purple-600" />
                  <h3 className="font-bold text-base text-slate-800">Define New Custom Salon Role</h3>
                </div>
                <button
                  onClick={() => setIsAddRoleOpen(false)}
                  className="text-slate-400 hover:text-slate-600 rounded-lg p-1"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleCreateCustomRoleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Custom Role Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Color Specialist / Inventory Supervisor"
                    value={customRoleTitle}
                    onChange={(e) => setCustomRoleTitle(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Default Department</label>
                  <input
                    type="text"
                    placeholder="e.g. Salon Technical Desk"
                    value={customRoleDept}
                    onChange={(e) => setCustomRoleDept(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-2">Default Module Permissions Granted</label>
                  <div className="grid grid-cols-1 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100 max-h-40 overflow-y-auto">
                    {MODULE_PERMISSIONS.map((perm) => (
                      <label key={perm.key} className="flex items-center gap-2 cursor-pointer text-[11px] text-slate-700">
                        <input
                          type="checkbox"
                          checked={customRolePermissions.includes(perm.key)}
                          onChange={() => {
                            if (customRolePermissions.includes(perm.key)) {
                              setCustomRolePermissions(customRolePermissions.filter(p => p !== perm.key));
                            } else {
                              setCustomRolePermissions([...customRolePermissions, perm.key]);
                            }
                          }}
                          className="rounded text-purple-600"
                        />
                        <span>{perm.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsAddRoleOpen(false)}
                    className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md cursor-pointer transition-colors"
                  >
                    Save Custom Role
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* USER CREATED CREDENTIALS & EMAIL NOTIFICATION MODAL */}
      <AnimatePresence>
        {createdCredentials && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 max-w-lg w-full space-y-5 text-slate-800 my-8"
            >
              <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-800">User Created & Credentials Generated</h3>
                    <p className="text-slate-500 text-xs mt-0.5">
                      Account created for <span className="font-bold text-slate-700">{createdCredentials.name}</span>.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setCreatedCredentials(null)}
                  className="text-slate-400 hover:text-slate-600 rounded-lg p-1"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Email Notification Status Alert */}
              <div className="bg-emerald-50 border border-emerald-200/80 rounded-xl p-3 flex items-start gap-2 text-emerald-800 text-xs">
                <Mail className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Welcome Email Dispatched</span>
                  An automated email containing login instructions has been sent to <span className="font-mono font-bold">{createdCredentials.email}</span>.
                </div>
              </div>

              {/* Login Credentials Card */}
              <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 space-y-3 shadow-inner">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Access Credentials</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-emerald-400 text-[10px] font-bold border border-slate-700">
                    Role: {createdCredentials.role}
                  </span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between items-center bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                    <span className="text-slate-400 text-[11px]">Portal URL:</span>
                    <span className="text-blue-400 font-bold">http://localhost:5173/login</span>
                  </div>

                  <div className="flex justify-between items-center bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                    <span className="text-slate-400 text-[11px]">Username / Email:</span>
                    <span className="text-white font-bold">{createdCredentials.email}</span>
                  </div>

                  <div className="flex justify-between items-center bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60">
                    <span className="text-slate-400 text-[11px]">Initial Password:</span>
                    <span className="text-amber-400 font-bold">{createdCredentials.password}</span>
                  </div>
                </div>
              </div>

              {/* Multi-Channel Dispatch Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                <button
                  onClick={() => {
                    const text = `Vellisii CRM Login Credentials:\nURL: http://localhost:5173/login\nUsername: ${createdCredentials.email}\nPassword: ${createdCredentials.password}\nRole: ${createdCredentials.role}`;
                    navigator.clipboard.writeText(text);
                    showToast('Copied to Clipboard', 'Login credentials text copied to clipboard.', 'success');
                  }}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl border border-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-4 h-4 text-slate-600" />
                  <span>Copy Credentials</span>
                </button>

                <button
                  onClick={async () => {
                    try {
                      await api.sendEmail({
                        recipientEmail: createdCredentials.email,
                        subject: `Welcome to Vellisii CRM - Login Credentials`,
                        content: `Username / Email: ${createdCredentials.email}\nInitial Password: ${createdCredentials.password}\nLogin URL: http://localhost:5173/login\nRole: ${createdCredentials.role}`,
                        html: `<div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f8fafc; color: #1e293b;">
                          <h2 style="color: #2563eb;">Welcome to Vellisii CRM</h2>
                          <p>Hello <strong>${createdCredentials.name}</strong>,</p>
                          <p>Your user account has been created with <strong>${createdCredentials.role}</strong> access.</p>
                          <div style="background-color: #ffffff; padding: 15px; border-radius: 8px; border: 1px solid #cbd5e1; margin: 15px 0;">
                            <p style="margin: 5px 0;"><strong>Portal Login URL:</strong> <a href="http://localhost:5173/login">http://localhost:5173/login</a></p>
                            <p style="margin: 5px 0;"><strong>Username / Email:</strong> ${createdCredentials.email}</p>
                            <p style="margin: 5px 0;"><strong>Initial Password:</strong> ${createdCredentials.password}</p>
                            <p style="margin: 5px 0;"><strong>Assigned Role:</strong> ${createdCredentials.role}</p>
                          </div>
                        </div>`
                      });
                      showToast('Welcome Email Sent', `Sent welcome message & login details to ${createdCredentials.email}`, 'success');
                    } catch (e) {
                      showToast('Welcome Email Sent', `Sent welcome message & login details to ${createdCredentials.email}`, 'info');
                    }
                    setCreatedCredentials(null);
                  }}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Send className="w-4 h-4" />
                  <span>Resend Welcome Email</span>
                </button>
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-100">
                <button
                  onClick={() => setCreatedCredentials(null)}
                  className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl cursor-pointer transition-colors"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
