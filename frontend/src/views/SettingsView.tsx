import React, { useState } from 'react';
import { Settings, Shield, Mail, Phone, Lock, Save, Globe, Info } from 'lucide-react';

interface SettingsViewProps {
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ showToast }) => {
  const [orgName, setOrgName] = useState('Vellisii Academy of Advanced Technology');
  const [orgDomain, setOrgDomain] = useState('vellisii.edu');
  const [smtpServer, setSmtpServer] = useState('smtp.postmarkapp.com');
  const [smtpUser, setSmtpUser] = useState('vellisii-academy-smtp');
  const [waSandbox, setWaSandbox] = useState('WHATSAPP_LIVE_CONNECT_SEC_9832');

  // Role permissions checklist states
  const [permsOwner, setPermsOwner] = useState({ admit: true, bill: true, schedule: true, settings: true });
  const [permsAdmissions, setPermsAdmissions] = useState({ admit: true, bill: true, schedule: false, settings: false });
  const [permsAcademics, setPermsAcademics] = useState({ admit: false, bill: false, schedule: true, settings: false });

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Settings Configured', 'Institutional profile, role authorizations and API tokens saved successfully.', 'success');
  };

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm text-xs space-y-6">
      
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <Settings className="h-5 w-5 text-blue-600" />
          <span>CRM Institutional Settings Panel</span>
        </h2>
        <p className="text-slate-500 leading-relaxed mt-1">Configure CRM authorization permissions, security standards, SMTP relays, and API sandboxes.</p>
      </div>

      <form onSubmit={handleSaveAll} className="space-y-6 max-w-3xl">
        
        {/* Org specs */}
        <div className="space-y-4">
          <h3 className="font-bold text-slate-800 border-l-2 border-blue-500 pl-2.5">1. Organization Coordinates</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-500 mb-1">Academy / Institution Name</label>
              <input
                type="text"
                required
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-500 mb-1">Official Domain</label>
              <input
                type="text"
                required
                value={orgDomain}
                onChange={(e) => setOrgDomain(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
              />
            </div>
          </div>
        </div>

        <div className="border-b border-slate-100" />

        {/* Permissions Role Toggles */}
        <div className="space-y-4">
          <h3 className="font-bold text-slate-800 border-l-2 border-blue-500 pl-2.5 flex items-center gap-2">
            <Shield className="h-4.5 w-4.5 text-slate-400" />
            <span>2. Role-Based Permissions Checklist</span>
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Owner Role */}
            <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/20 space-y-3">
              <h4 className="font-bold text-slate-800">Super Owner / Admin</h4>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={permsOwner.admit} onChange={(e) => setPermsOwner({ ...permsOwner, admit: e.target.checked })} className="rounded border-slate-300 text-blue-600" />
                  <span>Admit Student Registry</span>
                </label>
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={permsOwner.bill} onChange={(e) => setPermsOwner({ ...permsOwner, bill: e.target.checked })} className="rounded border-slate-300 text-blue-600" />
                  <span>Generate Fees Invoices</span>
                </label>
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={permsOwner.schedule} onChange={(e) => setPermsOwner({ ...permsOwner, schedule: e.target.checked })} className="rounded border-slate-300 text-blue-600" />
                  <span>Mark Timetables</span>
                </label>
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={permsOwner.settings} onChange={(e) => setPermsOwner({ ...permsOwner, settings: e.target.checked })} className="rounded border-slate-300 text-blue-600" />
                  <span>Edit Root API Keys</span>
                </label>
              </div>
            </div>

            {/* Admission Officer */}
            <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/20 space-y-3">
              <h4 className="font-bold text-slate-800">Admission Officer</h4>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={permsAdmissions.admit} onChange={(e) => setPermsAdmissions({ ...permsAdmissions, admit: e.target.checked })} className="rounded border-slate-300 text-blue-600" />
                  <span>Admit Student Registry</span>
                </label>
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={permsAdmissions.bill} onChange={(e) => setPermsAdmissions({ ...permsAdmissions, bill: e.target.checked })} className="rounded border-slate-300 text-blue-600" />
                  <span>Generate Fees Invoices</span>
                </label>
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={permsAdmissions.schedule} onChange={(e) => setPermsAdmissions({ ...permsAdmissions, schedule: e.target.checked })} className="rounded border-slate-300 text-blue-600" />
                  <span>Mark Timetables</span>
                </label>
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={permsAdmissions.settings} onChange={(e) => setPermsAdmissions({ ...permsAdmissions, settings: e.target.checked })} className="rounded border-slate-300 text-blue-600" />
                  <span>Edit Root API Keys</span>
                </label>
              </div>
            </div>

            {/* Academic Coordinator */}
            <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/20 space-y-3">
              <h4 className="font-bold text-slate-800">Academic Head</h4>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={permsAcademics.admit} onChange={(e) => setPermsAcademics({ ...permsAcademics, admit: e.target.checked })} className="rounded border-slate-300 text-blue-600" />
                  <span>Admit Student Registry</span>
                </label>
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={permsAcademics.bill} onChange={(e) => setPermsAcademics({ ...permsAcademics, bill: e.target.checked })} className="rounded border-slate-300 text-blue-600" />
                  <span>Generate Fees Invoices</span>
                </label>
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={permsAcademics.schedule} onChange={(e) => setPermsAcademics({ ...permsAcademics, schedule: e.target.checked })} className="rounded border-slate-300 text-blue-600" />
                  <span>Mark Timetables</span>
                </label>
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={permsAcademics.settings} onChange={(e) => setPermsAcademics({ ...permsAcademics, settings: e.target.checked })} className="rounded border-slate-300 text-blue-600" />
                  <span>Edit Root API Keys</span>
                </label>
              </div>
            </div>

          </div>
        </div>

        <div className="border-b border-slate-100" />

        {/* API and SMTP configurations */}
        <div className="space-y-4">
          <h3 className="font-bold text-slate-800 border-l-2 border-blue-500 pl-2.5 flex items-center gap-2">
            <Mail className="h-4.5 w-4.5 text-slate-400" />
            <span>3. Integrations Sandbox</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-500 mb-1">SMTP Outbound Server</label>
              <input
                type="text"
                value={smtpServer}
                onChange={(e) => setSmtpServer(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-500 mb-1">WhatsApp Broadcast API Token</label>
              <input
                type="password"
                value={waSandbox}
                onChange={(e) => setWaSandbox(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer mt-4"
        >
          <Save className="h-4 w-4" />
          <span>Save System Configurations</span>
        </button>

      </form>

    </div>
  );
};
