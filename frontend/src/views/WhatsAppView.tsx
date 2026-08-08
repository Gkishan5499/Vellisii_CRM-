import React, { useState } from 'react';
import { MessageSquare, Send, CheckCheck, Smartphone, Bot, Clock, Plus, PhoneCall, ShieldCheck } from 'lucide-react';
import { WhatsAppLog } from '../types';

interface WhatsAppViewProps {
  whatsAppLogs: WhatsAppLog[];
  onSendWhatsApp: (waData: Omit<WhatsAppLog, 'id' | 'sentAt'>) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const WhatsAppView: React.FC<WhatsAppViewProps> = ({
  whatsAppLogs,
  onSendWhatsApp,
  showToast
}) => {
  const [recipientPhone, setRecipientPhone] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [templateId, setTemplateId] = useState('fee_due_reminder_v1');
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientPhone || !message) {
      showToast('Validation Warning', 'Phone number and message text are required.', 'error');
      return;
    }

    onSendWhatsApp({
      recipientPhone,
      recipientName: recipientName || 'Valued Candidate',
      templateId,
      message,
      status: 'Delivered',
      sentBy: 'Admin'
    });

    setRecipientPhone('');
    setRecipientName('');
    setMessage('');
    showToast('WhatsApp Sent', `WhatsApp Business template payload delivered to ${recipientPhone}.`, 'success');
  };

  const applyTemplate = (tplId: string, text: string) => {
    setTemplateId(tplId);
    setMessage(text);
  };

  const filteredLogs = whatsAppLogs.filter((log) =>
    log.recipientPhone.includes(search) ||
    log.recipientName.toLowerCase().includes(search.toLowerCase()) ||
    log.message.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in text-xs">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 font-bold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider mb-2">
            <MessageSquare className="w-3.5 h-3.5" />
            WhatsApp Business API Integration
          </div>
          <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">WhatsApp Messaging Hub</h1>
          <p className="text-slate-500 text-xs mt-1">Dispatch Meta approved messaging templates, track real-time read receipts, and manage automated client alerts.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl text-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase">Messages Logged</p>
            <p className="text-lg font-extrabold text-slate-800">{whatsAppLogs.length}</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-xl text-center">
            <p className="text-[10px] text-emerald-600 font-bold uppercase">Status</p>
            <p className="text-xs font-extrabold text-emerald-700 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Active API
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* WhatsApp Composer */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4 lg:col-span-1 h-fit">
          <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-600" />
            <span>Send WhatsApp Alert</span>
          </h3>

          {/* Preset Templates */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Meta Approved Templates:</span>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => applyTemplate('fee_due_reminder_v1', 'Hello {{1}}! Your Q3 tuition invoice Ref: INV-2026-209 is due in 3 days. Settle online at portal.vellisii.edu')}
                className="w-full text-left p-2 bg-emerald-50/60 hover:bg-emerald-100/60 rounded-xl border border-emerald-100 transition-colors"
              >
                <p className="font-bold text-emerald-800 text-[11px]">Fee Payment Reminder</p>
                <p className="text-[10px] text-emerald-600 truncate">Hello {"{{1}}"}! Your tuition invoice is due soon...</p>
              </button>

              <button
                type="button"
                onClick={() => applyTemplate('appointment_scheduled_v2', 'Hi {{1}}, your academic consultation with Dr. Andrew Ng is scheduled for 2:00 PM tomorrow in Room 204.')}
                className="w-full text-left p-2 bg-blue-50/60 hover:bg-blue-100/60 rounded-xl border border-blue-100 transition-colors"
              >
                <p className="font-bold text-blue-800 text-[11px]">Consultation Alert</p>
                <p className="text-[10px] text-blue-600 truncate">Hi {"{{1}}"}, your consultation appointment is confirmed...</p>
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
              <label className="block font-bold text-slate-600 mb-1">WhatsApp Phone Number *</label>
              <input
                type="text"
                required
                placeholder="+91 98765 43210"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-600 mb-1">Message Payload Text *</label>
              <textarea
                required
                rows={4}
                placeholder="Message payload text..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none leading-relaxed text-slate-700"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/20 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send WhatsApp Message</span>
            </button>
          </form>
        </div>

        {/* WhatsApp Feed Logs */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4 lg:col-span-2">
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              <span>WhatsApp Message Feed & Logs</span>
            </h3>

            <input
              type="text"
              placeholder="Search phone or candidate..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 outline-none w-52"
            />
          </div>

          <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
            {filteredLogs.length === 0 ? (
              <div className="text-center py-16 bg-slate-50 rounded-xl border border-slate-100 text-slate-400">
                No WhatsApp message logs found.
              </div>
            ) : (
              filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="border border-slate-100 bg-slate-50/40 rounded-2xl p-4 hover:border-slate-200 transition-all space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-xs">{log.recipientName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{log.recipientPhone}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">{log.sentAt}</span>
                  </div>

                  <div className="p-3 bg-emerald-50/40 border border-emerald-100/60 rounded-xl text-slate-700 font-sans leading-relaxed text-xs">
                    {log.message}
                  </div>

                  <div className="flex justify-between items-center pt-1 text-[10px]">
                    <span className="text-slate-400">Template ID: <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-600">{log.templateId}</code></span>
                    <span className="font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCheck className="w-3.5 h-3.5" />
                      {log.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
