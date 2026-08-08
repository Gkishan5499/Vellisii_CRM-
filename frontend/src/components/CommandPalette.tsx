import React, { useState, useEffect, useRef } from 'react';
import { Search, Sparkles, Plus, Bell, GraduationCap, IndianRupee, Settings, X, CornerDownLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (viewId: string) => void;
  onQuickAction: (actionType: string) => void;
  currentRole?: string;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onQuickAction,
  currentRole
}) => {
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose(); // trigger toggle in parent
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      setSearch('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getItems = () => {
    if (currentRole === 'Student') {
      return [
        { id: 'sp-dash', title: 'Go to Student Dashboard', category: 'Navigation', icon: Sparkles, action: () => onNavigate('student-portal') },
        { id: 'sp-courses', title: 'Courses & Video Curriculum', category: 'Navigation', icon: GraduationCap, action: () => onNavigate('student-portal') },
        { id: 'sp-schedule', title: "Check Today's Schedule", category: 'Navigation', icon: Bell, action: () => onNavigate('student-portal') },
        { id: 'sp-attendance', title: 'View Attendance Records', category: 'Navigation', icon: GraduationCap, action: () => onNavigate('student-portal') },
        { id: 'sp-fees', title: 'Fees & Invoices', category: 'Navigation', icon: IndianRupee, action: () => onNavigate('student-portal') },
        { id: 'sp-profile', title: 'My Profile & Account Settings', category: 'Actions', icon: Settings, action: () => onNavigate('settings') },
      ];
    }

    if (currentRole === 'Teacher') {
      return [
        { id: 'tp-dash', title: 'Go to Faculty Workspace', category: 'Navigation', icon: Sparkles, action: () => onNavigate('teacher-portal') },
        { id: 'tp-students', title: 'My Students & Batches', category: 'Navigation', icon: GraduationCap, action: () => onNavigate('teacher-portal') },
        { id: 'tp-lectures', title: 'My Schedule & Lectures', category: 'Navigation', icon: Bell, action: () => onNavigate('teacher-portal') },
        { id: 'tp-settings', title: 'My Account Settings', category: 'Actions', icon: Settings, action: () => onNavigate('settings') },
      ];
    }

    if (currentRole === 'Employee') {
      return [
        { id: 'ep-dash', title: 'Go to Operations Dashboard', category: 'Navigation', icon: Sparkles, action: () => onNavigate('employee-portal') },
        { id: 'ep-crm', title: 'CRM Leads & Customers', category: 'Navigation', icon: GraduationCap, action: () => onNavigate('customers') },
        { id: 'ep-students', title: 'Student Enrolments', category: 'Navigation', icon: GraduationCap, action: () => onNavigate('students') },
        { id: 'ep-settings', title: 'My Account Settings', category: 'Actions', icon: Settings, action: () => onNavigate('settings') },
      ];
    }

    return [
      { id: 'dash', title: 'Go to Dashboard', category: 'Navigation', icon: Sparkles, action: () => onNavigate('dashboard') },
      { id: 'students', title: 'View Students Registry', category: 'Navigation', icon: GraduationCap, action: () => onNavigate('students') },
      { id: 'finance', title: 'Check Income & Expenses', category: 'Navigation', icon: IndianRupee, action: () => onNavigate('finance') },
      { id: 'settings', title: 'Open CRM Settings', category: 'Navigation', icon: Settings, action: () => onNavigate('settings') },
      { id: 'add-student', title: 'Admit New Student (Quick)', category: 'Actions', icon: Plus, action: () => onQuickAction('add-student') },
      { id: 'new-announcement', title: 'Create Campus Announcement', category: 'Actions', icon: Bell, action: () => onNavigate('notifications') },
    ];
  };

  const items = getItems();

  const filteredItems = items.filter(item =>
    item.title.toLowerCase().includes(search.toLowerCase()) ||
    item.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        />

        {/* Palette Container */}
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.97 }}
          className="bg-white border border-slate-200/80 shadow-2xl rounded-2xl w-full max-w-xl overflow-hidden relative z-10 flex flex-col max-h-[450px]"
        >
          {/* Header */}
          <div className="flex items-center border-b border-slate-100 px-4 py-3 bg-slate-50/50">
            <Search className="h-5 w-5 text-slate-400 mr-3" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Type a command or search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none border-none py-1"
            />
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-[10px] bg-slate-200/70 text-slate-500 px-1.5 py-0.5 rounded font-mono">ESC</span>
              <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors ml-1 p-0.5 rounded">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Results List */}
          <div className="flex-1 overflow-y-auto p-2">
            {filteredItems.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">
                No matching actions or navigation commands found.
              </div>
            ) : (
              <div className="space-y-1">
                {/* Group categories */}
                {['Navigation', 'Actions'].map((cat) => {
                  const catItems = filteredItems.filter(item => item.category === cat);
                  if (catItems.length === 0) return null;
                  return (
                    <div key={cat} className="space-y-0.5">
                      <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                        {cat}
                      </div>
                      {catItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              item.action();
                              onClose();
                            }}
                            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left hover:bg-slate-50 transition-all text-sm group"
                          >
                            <div className="flex items-center gap-3">
                              <div className="bg-slate-100 text-slate-500 p-1.5 rounded-lg group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                <Icon className="h-4 w-4" />
                              </div>
                              <span className="font-medium text-slate-700 group-hover:text-slate-900">{item.title}</span>
                            </div>
                            <div className="flex items-center gap-1 text-[11px] text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                              <span>Select</span>
                              <CornerDownLeft className="h-3 w-3" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer tips */}
          <div className="border-t border-slate-100 bg-slate-50 px-4 py-2 flex items-center justify-between text-slate-400 text-[11px]">
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-500">Vellisii AI Assist enabled</span>
              <Sparkles className="h-3.5 w-3.5 text-blue-500 animate-pulse" />
            </div>
            <div className="flex items-center gap-1.5">
              <span>Use arrows</span>
              <span className="border border-slate-200 bg-white px-1 py-0.5 rounded shadow-sm text-[10px]">↑↓</span>
              <span>to navigate,</span>
              <span className="border border-slate-200 bg-white px-1 py-0.5 rounded shadow-sm text-[10px]">↵</span>
              <span>to select</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
