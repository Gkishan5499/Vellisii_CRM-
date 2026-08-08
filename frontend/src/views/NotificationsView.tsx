import React, { useState } from 'react';
import { Megaphone, Send, Mail, MessageSquare, Check, Bell, UserCheck, CalendarCheck } from 'lucide-react';
import { format } from 'date-fns';
import { NotificationAnnouncement } from '../types';
import { motion } from 'motion/react';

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

interface NotificationsViewProps {
  notifications: NotificationAnnouncement[];
  onAddNotification: (newNotif: Omit<NotificationAnnouncement, 'id' | 'timestamp' | 'sender'>) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  onAddNotification,
  showToast
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [target, setTarget] = useState<'Students' | 'Teachers' | 'Employees' | 'All'>('Students');
  
  // Multi-channel checks
  const [cInApp, setCInApp] = useState(true);
  const [cEmail, setCEmail] = useState(false);
  const [cWhatsApp, setCWhatsApp] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      showToast('Validation Error', 'Announcement title and content text are required.', 'error');
      return;
    }

    const selectedChannels: ('In-App' | 'Email' | 'WhatsApp')[] = [];
    if (cInApp) selectedChannels.push('In-App');
    if (cEmail) selectedChannels.push('Email');
    if (cWhatsApp) selectedChannels.push('WhatsApp');

    if (selectedChannels.length === 0) {
      showToast('Validation Error', 'Please select at least one dispatch channel.', 'error');
      return;
    }

    onAddNotification({
      title,
      content,
      target,
      channels: selectedChannels
    });

    setTitle('');
    setContent('');
    showToast('Bulletin Broadcasted', `Dispatched broadcast payload successfully.`, 'success');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
      
      {/* Create Announcement widget */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4 lg:col-span-1 h-fit">
        <div>
          <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
            <Megaphone className="h-4.5 w-4.5 text-blue-500 animate-bounce" />
            <span>Broadcast Announcement</span>
          </h3>
          <p className="text-[10px] text-slate-400 mt-1">Disseminate official updates to target student body and departments.</p>

          {/* Presets Row */}
          <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 block w-full mb-0.5">Quick Notification Presets:</span>
            <button
              type="button"
              onClick={() => {
                setTitle('Appointment Reminder: Upcoming Consultation');
                setContent('Dear Client, this is a reminder for your scheduled counseling appointment at Vellisii main office tomorrow.');
                setTarget('All');
                setCWhatsApp(true);
                setCEmail(true);
              }}
              className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold rounded-lg transition-colors"
            >
              + Appointment Reminder
            </button>
            <button
              type="button"
              onClick={() => {
                setTitle('Payment Due Reminder: Quarter Tuition Fee');
                setContent('Kindly settle your pending tuition invoice to avoid enrollment suspension. Contact finance@vellisii.edu for aid.');
                setTarget('Students');
                setCEmail(true);
                setCWhatsApp(true);
              }}
              className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-700 text-[10px] font-bold rounded-lg transition-colors"
            >
              + Payment Reminder
            </button>
            <button
              type="button"
              onClick={() => {
                setTitle('Attendance Warning: Low Attendance Alert');
                setContent('Your monthly attendance has fallen below 85%. Please log correction requests or visit faculty advisor.');
                setTarget('Students');
                setCInApp(true);
                setCEmail(true);
              }}
              className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[10px] font-bold rounded-lg transition-colors"
            >
              + Attendance Alert
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-bold text-slate-500 mb-1">Target Audience</label>
            <select
              value={target}
              onChange={(e) => setTarget(e.target.value as any)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 outline-none font-semibold"
            >
              <option value="Students">Students Only</option>
              <option value="Teachers">Faculty Staff Only</option>
              <option value="Employees">Administrative Staff Only</option>
              <option value="All">All Audiences (Universal)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-500 mb-1">Bulletin Header</label>
            <input
              type="text"
              required
              placeholder="Summer Term Hackathon Registration"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-500 mb-1">Broadcast Content Body</label>
            <textarea
              required
              placeholder="Detail guidelines, timings, hyperlinks or venue coordinates..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 h-24 outline-none leading-relaxed text-slate-600"
            />
          </div>

          {/* Channel selections */}
          <div className="space-y-2">
            <label className="block font-bold text-slate-400 uppercase text-[9px] tracking-wider">Multi-Channel Pipelines</label>
            <div className="space-y-2">
              <label className="flex items-center gap-2.5 font-semibold text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cInApp}
                  onChange={(e) => setCInApp(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600"
                />
                <span className="flex items-center gap-1"><Bell className="h-4 w-4 text-slate-400" /> In-App Notification Rail</span>
              </label>

              <label className="flex items-center gap-2.5 font-semibold text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cEmail}
                  onChange={(e) => setCEmail(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600"
                />
                <span className="flex items-center gap-1"><Mail className="h-4 w-4 text-slate-400" /> Dispatch SMTP Email</span>
              </label>

              <label className="flex items-center gap-2.5 font-semibold text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cWhatsApp}
                  onChange={(e) => setCWhatsApp(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600"
                />
                <span className="flex items-center gap-1"><MessageSquare className="h-4 w-4 text-slate-400" /> WhatsApp Sandbox Broadcast</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-slate-950 hover:bg-slate-800 text-white font-bold py-2 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-md shadow-slate-900/10"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Transmit Bulletin</span>
          </button>
        </form>
      </div>

      {/* Broadcast History log list */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4 lg:col-span-2">
        <h3 className="font-bold text-slate-800 text-sm">Disseminated Broadcast History</h3>

        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
          {[...notifications]
            .sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime())
            .map((notif) => (
              <div key={notif.id} className="border border-slate-100 rounded-2xl p-4 bg-slate-50/30 space-y-3 hover:border-slate-200 transition-all">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full font-bold">
                      To: {notif.target}
                    </span>
                    <span className="text-[9px] text-slate-400 font-mono">Dispatched by {notif.sender}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">{formatDate(notif.timestamp)}</span>
                </div>

              <div>
                <h4 className="font-bold text-slate-800 text-xs leading-snug">{notif.title}</h4>
                <p className="text-slate-600 leading-relaxed mt-1">{notif.content}</p>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-slate-100/80 pt-2.5">
                <span className="text-[10px] text-slate-400 flex items-center gap-1 mr-1">Transmitted via:</span>
                {notif.channels.map((chan, i) => (
                  <span key={i} className="bg-white border border-slate-200 rounded-lg px-2 py-0.5 font-bold font-mono text-[9px] text-slate-500">
                    {chan}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
