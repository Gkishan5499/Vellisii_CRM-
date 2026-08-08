import React, { useState } from 'react';
import { Mail, Send, CheckCircle2, AlertCircle, Clock, FileText, Users, Filter, Plus, RefreshCw, Eye } from 'lucide-react';
import { EmailLog } from '../types';
import { motion } from 'motion/react';

interface EmailViewProps {
  emailLogs: EmailLog[];
  onSendEmail: (emailData: Omit<EmailLog, 'id' | 'sentAt'>) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const EmailView: React.FC<EmailViewProps> = ({
  emailLogs,
  onSendEmail,
  showToast
}) => {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [template, setTemplate] = useState('Custom Email');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [previewLog, setPreviewLog] = useState<EmailLog | null>(null);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientEmail || !subject || !body) {
      showToast('Validation Warning', 'Recipient, subject, and email body are required.', 'error');
      return;
    }

    onSendEmail({
      recipientEmail,
      recipientName: recipientName || recipientEmail.split('@')[0],
      subject,
      body,
      template,
      status: 'Delivered',
      sentBy: 'Admin'
    });

    setRecipientEmail('');
    setRecipientName('');
    setSubject('');
    setBody('');
    showToast('Email Sent', `Email payload transmitted to ${recipientEmail} via SMTP portal.`, 'success');
  };

  const applyTemplate = (tplName: string, sub: string, text: string) => {
    setTemplate(tplName);
    setSubject(sub);
    setBody(text);
  };

  const filteredLogs = emailLogs.filter((log) => {
    const matchesSearch =
      log.recipientEmail.toLowerCase().includes(search.toLowerCase()) ||
      log.recipientName.toLowerCase().includes(search.toLowerCase()) ||
      log.subject.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || log.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalDelivered = emailLogs.filter((l) => l.status === 'Delivered').length;
  const totalSent = emailLogs.length;

  return (
    <div className="space-y-6 animate-fade-in text-xs">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-600 font-bold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider mb-2">
            <Mail className="w-3.5 h-3.5" />
            SMTP & Transactional Email Hub
          </div>
          <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">Email Dispatch & Campaign Center</h1>
          <p className="text-slate-500 text-xs mt-1">Compose HTML emails, dispatch automated templates, and review delivery telemetry.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl text-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase">Delivered</p>
            <p className="text-lg font-extrabold text-emerald-600">{totalDelivered} / {totalSent}</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl text-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase">Success Rate</p>
            <p className="text-lg font-extrabold text-blue-600">{totalSent > 0 ? Math.round((totalDelivered / totalSent) * 100) : 100}%</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Email Composer Column */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4 lg:col-span-1 h-fit">
          <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
            <Send className="w-4 h-4 text-blue-600" />
            <span>Compose Email</span>
          </h3>

          {/* Preset Templates */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Quick Presets:</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyTemplate('Tuition Receipt', 'Tuition Payment Confirmation — Vellisii Portal', 'Dear Student, your recent tuition fee payment has been confirmed. You may download your receipt online.')}
                className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-lg hover:bg-emerald-100 transition-colors"
              >
                + Payment Receipt
              </button>
              <button
                type="button"
                onClick={() => applyTemplate('Course Welcome', 'Welcome to your Vellisii Cohort Batch!', 'Dear Student, welcome to Vellisii Academic Term 2026. Access your lectures & timetable inside your student dashboard.')}
                className="px-2.5 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-lg hover:bg-blue-100 transition-colors"
              >
                + Course Welcome
              </button>
              <button
                type="button"
                onClick={() => applyTemplate('Attendance Warning', 'Urgent: Low Attendance Threshold Warning', 'Dear Student, your attendance has dropped below the 85% requirement. Kindly contact academic services immediately.')}
                className="px-2.5 py-1 bg-rose-50 text-rose-700 text-[10px] font-bold rounded-lg hover:bg-rose-100 transition-colors"
              >
                + Attendance Alert
              </button>
            </div>
          </div>

          <form onSubmit={handleSend} className="space-y-3.5 pt-2">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Recipient Name</label>
              <input
                type="text"
                placeholder="e.g. Sarah Jenkins"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-600 mb-1">Recipient Email *</label>
              <input
                type="email"
                required
                placeholder="student@vellisii.edu"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-600 mb-1">Email Subject Line *</label>
              <input
                type="text"
                required
                placeholder="Important Academic Update..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-600 mb-1">Email Body Content *</label>
              <textarea
                required
                rows={5}
                placeholder="Write your email announcement or instructions..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none leading-relaxed text-slate-700"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-500/20 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Dispatch Email</span>
            </button>
          </form>
        </div>

        {/* Email Logs List Column */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4 lg:col-span-2">
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-500" />
              <span>SMTP Transmission Logs</span>
            </h3>

            {/* Filter and Search */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Search email, recipient, subject..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 outline-none w-48"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 outline-none"
              >
                <option value="All">All Status</option>
                <option value="Delivered">Delivered</option>
                <option value="Sent">Sent</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
            {filteredLogs.length === 0 ? (
              <div className="text-center py-16 bg-slate-50 rounded-xl border border-slate-100 text-slate-400">
                No email dispatch logs found.
              </div>
            ) : (
              filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="border border-slate-100 bg-slate-50/40 rounded-xl p-4 hover:border-slate-200 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-3"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-xs">{log.recipientName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">&lt;{log.recipientEmail}&gt;</span>
                      <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[9px] font-bold">
                        {log.template}
                      </span>
                    </div>
                    <p className="font-semibold text-slate-700 text-xs">{log.subject}</p>
                    <p className="text-slate-500 line-clamp-1 text-[11px]">{log.body}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[10px] text-slate-400 font-mono">{log.sentAt}</span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                        log.status === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-700'
                          : log.status === 'Sent'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {log.status}
                    </span>
                    <button
                      onClick={() => setPreviewLog(log)}
                      className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      title="View Payload Preview"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Email Preview Modal */}
      {previewLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setPreviewLog(null)} />
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 relative z-10 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm">SMTP Email Telemetry Payload</h3>
              <button onClick={() => setPreviewLog(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>
            <div className="space-y-2 text-xs">
              <p><strong className="text-slate-500">To:</strong> {previewLog.recipientName} ({previewLog.recipientEmail})</p>
              <p><strong className="text-slate-500">Subject:</strong> {previewLog.subject}</p>
              <p><strong className="text-slate-500">Sent At:</strong> {previewLog.sentAt}</p>
              <p><strong className="text-slate-500">Dispatched By:</strong> {previewLog.sentBy}</p>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mt-3 leading-relaxed text-slate-700 font-mono text-[11px]">
                {previewLog.body}
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setPreviewLog(null)}
                className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
