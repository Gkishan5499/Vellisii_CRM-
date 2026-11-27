import React, { useState } from 'react';
import { Search, Sparkles, Bell, Mail, Compass, HelpCircle, ChevronDown, User, Shield, CreditCard, LogOut, Megaphone, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { NotificationAnnouncement } from '../types';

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

interface NavbarProps {
  onSearchClick: () => void;
  onQuickAction: (actionType: string) => void;
  onNavigate: (viewId: string) => void;
  accentColor: string;
  setAccentColor: (color: string) => void;
  currentRole: string;
  setCurrentRole: (role: string) => void;
  currentUser?: any;
  notifications?: NotificationAnnouncement[];
}

export const Navbar: React.FC<NavbarProps> = ({
  onSearchClick,
  onQuickAction,
  onNavigate,
  accentColor,
  setAccentColor,
  currentRole,
  setCurrentRole,
  currentUser,
  notifications = []
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Filter notifications relevant to the current user's role and sort by most recent first
  const roleNotifications = notifications
    .filter((notif) => {
      if (currentRole === 'Student') return notif.target === 'Students' || notif.target === 'All';
      if (currentRole === 'Teacher') return notif.target === 'Teachers' || notif.target === 'All';
      if (currentRole === 'Employee') return notif.target === 'Employees' || notif.target === 'All';
      return true; // Super Admin / Admin / Manager see all
    })
    .sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());

  return (
    <header className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 right-0 z-20 flex items-center justify-between px-6 select-none">
      
      {/* Left Search Bar Trigger */}
      {currentRole !== 'Student' ? (
        <div className="flex items-center gap-4 flex-1 max-w-md">
          <button
            onClick={onSearchClick}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left text-slate-400 text-xs transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <Search className="h-4 w-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
              <span className="group-hover:text-slate-600 transition-colors">Search anything... (Cmd + K)</span>
            </div>
            <span className="text-[10px] bg-white border border-slate-200 text-slate-400 px-1.5 py-0.5 rounded font-mono">⌘K</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-bold px-3 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-200/80">
            Student Academic Cockpit
          </span>
        </div>
      )}

      {/* Right Utility Navigation */}
      <div className="flex items-center gap-3.5">
        
        {/* Accent Color Chooser (Admin / Staff only) */}
        {currentRole !== 'Student' && (
          <div className="hidden sm:flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-1">
            {['#2563EB', '#10B981', '#F59E0B', '#6366F1'].map((color) => (
              <button
                key={color}
                onClick={() => setAccentColor(color)}
                className="h-4 w-4 rounded-full border border-white transition-transform hover:scale-125 cursor-pointer relative"
                style={{ backgroundColor: color }}
              >
                {accentColor === color && (
                  <div className="absolute inset-0.5 rounded-full bg-white opacity-40" />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Quick Actions Dropdown (Admin / Staff only) */}
        {currentRole !== 'Student' && (
          <div className="relative">
            <button
              onClick={() => {
                setShowQuickActions(!showQuickActions);
                setShowNotifications(false);
                setShowProfileMenu(false);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-xl shadow-md shadow-blue-600/15 cursor-pointer transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Quick Actions</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            <AnimatePresence>
              {showQuickActions && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setShowQuickActions(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 5, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 shadow-xl rounded-xl py-1.5 z-40 text-xs"
                  >
                    <h6 className="px-3.5 py-1 text-[9px] font-bold text-slate-400 uppercase tracking-wider">Fast Creation</h6>
                    <button
                      onClick={() => {
                        onQuickAction('add-student');
                        setShowQuickActions(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-2"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                      Admit New Student
                    </button>
                    <button
                      onClick={() => {
                        onNavigate('lectures');
                        setShowQuickActions(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-2"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Schedule Lecture
                    </button>
                    <button
                      onClick={() => {
                        onNavigate('attendance');
                        setShowQuickActions(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-2"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      Mark Core Attendance
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Notifications Icon with Badge */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowQuickActions(false);
              setShowProfileMenu(false);
            }}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors relative cursor-pointer"
            title="Notifications Center"
          >
            <Bell className="h-4.5 w-4.5" />
            {roleNotifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white animate-pulse" />
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowNotifications(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 5, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 shadow-2xl rounded-2xl p-4 z-40 text-xs"
                >
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                    <h5 className="font-bold text-slate-800 flex items-center gap-1.5">
                      <Megaphone className="w-3.5 h-3.5 text-blue-600" />
                      <span>Notifications Center</span>
                    </h5>
                    <span className="text-[10px] text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded-full">
                      {roleNotifications.length} Broadcasts
                    </span>
                  </div>

                  <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                    {roleNotifications.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-[11px]">
                        No active broadcast notifications for your role.
                      </div>
                    ) : (
                      roleNotifications.map((notif) => (
                        <div
                          key={notif.id}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-150/80 hover:border-slate-200 transition-all space-y-1"
                        >
                          <div className="flex justify-between items-start gap-2">
                            <p className="font-bold text-slate-800 text-[11px] leading-snug">{notif.title}</p>
                            <span className="text-[9px] text-slate-400 shrink-0 font-mono">{formatDate(notif.timestamp)}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-relaxed">{notif.content}</p>
                          <div className="flex items-center justify-between text-[9px] text-slate-400 pt-1 border-t border-slate-100">
                            <span className="font-semibold text-blue-600">To: {notif.target}</span>
                            <span className="font-mono">By: {notif.sender || 'Admin'}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <button
                    onClick={() => {
                      onNavigate(currentRole === 'Student' ? 'student-portal' : 'notifications');
                      setShowNotifications(false);
                    }}
                    className="w-full text-center text-[10px] text-blue-600 hover:text-blue-700 hover:underline font-bold mt-3 pt-2 border-t border-slate-100 block"
                  >
                    View All Communication Logs →
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Communication Center Button */}
        <button
          onClick={() => onNavigate(currentRole === 'Student' ? 'student-portal' : 'notifications')}
          className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors relative cursor-pointer"
          title="Open Communication Hub"
        >
          <Mail className="h-4.5 w-4.5" />
        </button>

        {/* Vertical Separator */}
        <div className="h-6 w-[1px] bg-slate-200" />

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
              setShowQuickActions(false);
            }}
            className="flex items-center gap-2 hover:bg-slate-50 p-1.5 rounded-xl transition-all cursor-pointer group"
          >
            <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 font-bold border border-blue-200 flex items-center justify-center text-xs shadow-inner">
              {currentUser ? currentUser.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() : 'KC'}
            </div>
            <div className="hidden md:flex flex-col text-left">
              <span className="text-xs font-semibold text-slate-700 group-hover:text-slate-950">
                {currentUser ? currentUser.name : 'Kishan Kumar'}
              </span>
              <span className="text-[10px] text-slate-400">
                {currentUser ? currentUser.role : 'Owner (Admin)'}
              </span>
            </div>
            <ChevronDown className="h-3 w-3 text-slate-400 group-hover:text-slate-600 transition-colors" />
          </button>

          <AnimatePresence>
            {showProfileMenu && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowProfileMenu(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 5, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 shadow-2xl rounded-2xl py-1.5 p-1 z-40 text-xs"
                >
                  <div className="px-3.5 py-2.5 border-b border-slate-100 mb-1">
                    <p className="text-xs font-bold text-slate-800">
                      {currentUser ? currentUser.name : 'Vellisii Super Admin'}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                      {currentUser ? currentUser.email : 'vellisiiofficial@gmail.com'}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      onNavigate('settings');
                      setShowProfileMenu(false);
                    }}
                    className="w-full text-left px-3.5 py-2 text-slate-600 hover:bg-slate-50 rounded-lg hover:text-slate-900 transition-colors flex items-center gap-2.5 font-medium"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    My Profile
                  </button>

                  <button
                    onClick={() => {
                      onNavigate('settings');
                      setShowProfileMenu(false);
                    }}
                    className="w-full text-left px-3.5 py-2 text-slate-600 hover:bg-slate-50 rounded-lg hover:text-slate-900 transition-colors flex items-center gap-2.5 font-medium"
                  >
                    <Shield className="h-4 w-4 text-slate-400" />
                    Security Settings
                  </button>

                  {currentRole !== 'Student' && (
                    <button
                      onClick={() => {
                        onNavigate('billing-payments');
                        setShowProfileMenu(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-slate-600 hover:bg-slate-50 rounded-lg hover:text-slate-900 transition-colors flex items-center gap-2.5 font-medium"
                    >
                      <CreditCard className="h-4 w-4 text-slate-400" />
                      Plan & Billing
                    </button>
                  )}

                  <div className="border-t border-slate-100 my-1" />

                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      onQuickAction('logout');
                    }}
                    className="w-full text-left px-3.5 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2.5 font-bold"
                  >
                    <LogOut className="h-4 w-4 text-red-500" />
                    Logout
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

      </div>
    </header>
  );
};
