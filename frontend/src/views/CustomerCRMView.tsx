import React, { useState } from 'react';
import {
  Users, UserPlus, Search, Phone, Mail, Building, Calendar,
  Clock, ArrowUpRight, MessageSquare, UserCheck, Sparkles, X, Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Customer, CustomerHistoryItem } from '../types';

interface CustomerCRMViewProps {
  currentView?: string;
  customers: Customer[];
  onAddCustomer: (customer: Partial<Customer>) => void;
  onUpdateCustomer: (id: string, updates: Partial<Customer>) => void;
  onConvertLeadToStudent?: (customer: Customer) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const CustomerCRMView: React.FC<CustomerCRMViewProps> = ({
  currentView,
  customers,
  onAddCustomer,
  onUpdateCustomer,
  onConvertLeadToStudent,
  showToast
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  React.useEffect(() => {
    if (currentView === 'crm-enquiries') {
      setSelectedStatus('Lead');
    } else if (currentView === 'crm-followups') {
      setSelectedStatus('Contacted');
    } else {
      setSelectedStatus('All');
    }
  }, [currentView]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newNote, setNewNote] = useState('');

  // New Customer Form State
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    source: 'Website Inquiry',
    assignedTo: 'Admissions Office',
    status: 'Lead' as Customer['status'],
    notes: '',
    value: 2000
  });

  const filteredCustomers = customers.filter(c => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      (c.company && c.company.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = selectedStatus === 'All' || c.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  // Calculate metrics
  const totalLeads = customers.filter(c => c.status === 'Lead').length;
  const totalQualified = customers.filter(c => c.status === 'Qualified').length;
  const totalConverted = customers.filter(c => c.status === 'Converted').length;
  const totalPipelineValue = customers.reduce((acc, c) => acc + (c.value || 0), 0);
  const conversionRate = customers.length > 0 ? ((totalConverted / customers.length) * 100).toFixed(1) : 0;

  const handleAddCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomer.name || !newCustomer.email || !newCustomer.phone) {
      showToast('Validation Error', 'Please provide Name, Email, and Phone.', 'error');
      return;
    }

    const created: Partial<Customer> = {
      id: `CUST-${Date.now().toString().slice(-4)}`,
      name: newCustomer.name,
      email: newCustomer.email,
      phone: newCustomer.phone,
      company: newCustomer.company || 'N/A',
      status: newCustomer.status,
      source: newCustomer.source,
      assignedTo: newCustomer.assignedTo,
      followUpDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      notes: newCustomer.notes || 'Newly created inquiry lead.',
      createdAt: new Date().toISOString().split('T')[0],
      value: newCustomer.value,
      history: [
        {
          id: `H-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          note: `Lead created manually via CRM Portal`,
          author: 'CRM Staff',
          type: 'note'
        }
      ]
    };

    onAddCustomer(created);
    setIsAddModalOpen(false);
    setNewCustomer({
      name: '',
      email: '',
      phone: '',
      company: '',
      source: 'Website Inquiry',
      assignedTo: 'Admissions Office',
      status: 'Lead',
      notes: '',
      value: 2000
    });
    showToast('Customer Created', `${newCustomer.name} was added to the CRM pipeline.`, 'success');
  };

  const handleAddFollowUpNote = () => {
    if (!selectedCustomer || !newNote.trim()) return;
    const historyItem: CustomerHistoryItem = {
      id: `H-${Date.now()}`,
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      note: newNote,
      author: 'Current Staff',
      type: 'note'
    };

    const updatedHistory = [historyItem, ...(selectedCustomer.history || [])];
    onUpdateCustomer(selectedCustomer.id, { history: updatedHistory });
    setSelectedCustomer({ ...selectedCustomer, history: updatedHistory });
    setNewNote('');
    showToast('Note Added', 'Follow-up remark recorded on customer profile.', 'success');
  };

  const handleStatusChange = (customerId: string, newStatus: Customer['status']) => {
    onUpdateCustomer(customerId, { status: newStatus });
    if (selectedCustomer && selectedCustomer.id === customerId) {
      setSelectedCustomer({ ...selectedCustomer, status: newStatus });
    }
    showToast('Status Updated', `Customer status changed to ${newStatus}.`, 'info');
  };

  const handleConvert = (customer: Customer) => {
    onUpdateCustomer(customer.id, { status: 'Converted' });
    if (onConvertLeadToStudent) {
      onConvertLeadToStudent(customer);
    }
    if (selectedCustomer?.id === customer.id) {
      setSelectedCustomer({ ...selectedCustomer, status: 'Converted' });
    }
    showToast('Lead Converted!', `${customer.name} has been converted into an Enrolled Student.`, 'success');
  };

  const getStatusBadgeClass = (status: Customer['status']) => {
    switch (status) {
      case 'Lead': return 'bg-amber-50 text-amber-700 border-amber-200/80';
      case 'Contacted': return 'bg-blue-50 text-blue-700 border-blue-200/80';
      case 'Qualified': return 'bg-purple-50 text-purple-700 border-purple-200/80';
      case 'Converted': return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
      case 'Lost': return 'bg-rose-50 text-rose-700 border-rose-200/80';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 text-xs">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800">
              CRM & Customer Management
            </h1>
            <p className="text-slate-500 text-xs mt-0.5">
              Track inquiries, customer leads, follow-ups, and lead-to-student conversions.
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Customer Lead</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Total Contacts</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-800 mt-2">{customers.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            <strong className="text-blue-600 font-bold">{totalLeads}</strong> active unqualified leads
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Qualified Pipeline</span>
            <Clock className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-800 mt-2">{totalQualified}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            High intent candidate leads
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Conversion Rate</span>
            <Sparkles className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-2">{conversionRate}%</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {totalConverted} total converted candidates
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Pipeline Valuation</span>
            <ArrowUpRight className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-800 mt-2">₹{totalPipelineValue.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Estimated program tuition
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search by customer name, email, phone, or company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {['All', 'Lead', 'Contacted', 'Qualified', 'Converted', 'Lost'].map((status) => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${selectedStatus === status
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Customer List Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/80 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <th className="px-6 py-3.5">Customer Name</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5">Company / Org</th>
                <th className="px-6 py-3.5">Lead Source</th>
                <th className="px-6 py-3.5">Next Follow-Up</th>
                <th className="px-6 py-3.5">Assigned Officer</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    No customers or leads found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => (
                  <tr
                    key={cust.id}
                    className="hover:bg-slate-50/60 transition-colors group cursor-pointer"
                    onClick={() => setSelectedCustomer(cust)}
                  >
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800 text-xs group-hover:text-blue-600 transition-colors">
                        {cust.name}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-3 mt-0.5">
                        <span className="flex items-center gap-1 font-mono"><Mail className="w-3 h-3 text-slate-400" /> {cust.email}</span>
                        <span className="flex items-center gap-1 font-mono"><Phone className="w-3 h-3 text-slate-400" /> {cust.phone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(cust.status)}`}>
                        {cust.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      <div className="flex items-center gap-1.5 font-medium">
                        <Building className="w-3.5 h-3.5 text-slate-400" />
                        {cust.company || 'Individual'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium text-[11px]">
                      {cust.source}
                    </td>
                    <td className="px-6 py-4 text-slate-700 font-mono text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-blue-500" />
                        {cust.followUpDate || 'Not scheduled'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-700 font-medium text-[11px]">
                      {cust.assignedTo}
                    </td>
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedCustomer(cust)}
                          className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold transition-colors"
                        >
                          Details
                        </button>
                        {cust.status !== 'Converted' && (
                          <button
                            onClick={() => handleConvert(cust)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold transition-colors flex items-center gap-1"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Convert</span>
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

      {/* Customer Detail Drawer Modal */}
      <AnimatePresence>
        {selectedCustomer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 text-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="p-5 border-b border-slate-100 flex justify-between items-start bg-slate-50/60">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-base font-bold text-slate-800">{selectedCustomer.name}</h2>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(selectedCustomer.status)}`}>
                      {selectedCustomer.status}
                    </span>
                  </div>
                  <p className="text-slate-400 font-mono text-[11px] mt-0.5">ID: {selectedCustomer.id} | Created: {selectedCustomer.createdAt}</p>
                </div>
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
                {/* Contact Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</span>
                    <span className="text-slate-700 font-mono font-bold mt-1 block">{selectedCustomer.email}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Phone Number</span>
                    <span className="text-slate-700 font-mono font-bold mt-1 block">{selectedCustomer.phone}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Company / Org</span>
                    <span className="text-slate-700 font-bold mt-1 block">{selectedCustomer.company || 'Individual'}</span>
                  </div>
                </div>

                {/* Status & Officer Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-bold text-slate-500 block mb-1">Status Workflow</label>
                    <select
                      value={selectedCustomer.status}
                      onChange={(e) => handleStatusChange(selectedCustomer.id, e.target.value as Customer['status'])}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-700 outline-none font-bold"
                    >
                      <option value="Lead">Lead</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Qualified">Qualified</option>
                      <option value="Converted">Converted</option>
                      <option value="Lost">Lost</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-500 block mb-1">Assigned Staff Officer</label>
                    <input
                      type="text"
                      value={selectedCustomer.assignedTo}
                      onChange={(e) => {
                        const val = e.target.value;
                        onUpdateCustomer(selectedCustomer.id, { assignedTo: val });
                        setSelectedCustomer({ ...selectedCustomer, assignedTo: val });
                      }}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-700 outline-none font-medium"
                    />
                  </div>
                </div>

                {/* Notes Overview */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Inquiry Overview & Details</span>
                  <p className="text-slate-600 leading-relaxed">{selectedCustomer.notes || 'No overview notes provided.'}</p>
                </div>

                {/* Log Note */}
                <div className="space-y-2">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                    <span>Log Follow-Up Call / Remark</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Discussed course curriculum details with client..."
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 outline-none"
                    />
                    <button
                      onClick={handleAddFollowUpNote}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-bold cursor-pointer transition-colors"
                    >
                      Save Note
                    </button>
                  </div>
                </div>

                {/* Interaction History */}
                <div className="space-y-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Customer Activity History</span>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {(!selectedCustomer.history || selectedCustomer.history.length === 0) ? (
                      <p className="text-slate-400 italic text-[11px]">No activity history logged yet.</p>
                    ) : (
                      selectedCustomer.history.map((h) => (
                        <div key={h.id} className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex justify-between items-start">
                          <div>
                            <p className="text-slate-800 font-medium">{h.note}</p>
                            <span className="text-slate-400 text-[10px] block mt-0.5">Author: {h.author}</span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400">{h.date}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-slate-100 bg-slate-50/60 flex justify-between items-center">
                {selectedCustomer.status !== 'Converted' ? (
                  <button
                    onClick={() => handleConvert(selectedCustomer)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Convert Lead to Student</span>
                  </button>
                ) : (
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    ✓ Lead Converted to Enrolled Student
                  </span>
                )}
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl font-bold text-slate-700 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Lead Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 text-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl"
            >
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/60">
                <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-blue-600" />
                  <span>Add New Customer Lead</span>
                </h2>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddCustomerSubmit} className="p-6 space-y-4 text-xs">
                <div>
                  <label className="font-bold text-slate-500 block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Robert Sterling"
                    value={newCustomer.name}
                    onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-500 block mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="client@company.com"
                      value={newCustomer.email}
                      onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-500 block mb-1">Phone Number *</label>
                    <input
                      type="text"
                      required
                      placeholder="+1 (555) 000-0000"
                      value={newCustomer.phone}
                      onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-500 block mb-1">Company / Organization</label>
                    <input
                      type="text"
                      placeholder="e.g. Sterling Tech"
                      value={newCustomer.company}
                      onChange={(e) => setNewCustomer({ ...newCustomer, company: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-500 block mb-1">Lead Source</label>
                    <select
                      value={newCustomer.source}
                      onChange={(e) => setNewCustomer({ ...newCustomer, source: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none font-bold"
                    >
                      <option value="Website Inquiry">Website Inquiry</option>
                      <option value="Social Media Ad">Social Media Ad</option>
                      <option value="Referral">Referral</option>
                      <option value="Direct Phone">Direct Phone</option>
                      <option value="Walk-In">Walk-In</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-500 block mb-1">Initial Notes & Requirements</label>
                  <textarea
                    rows={3}
                    placeholder="Describe program interest, team size, preferred batch timing..."
                    value={newCustomer.notes}
                    onChange={(e) => setNewCustomer({ ...newCustomer, notes: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none leading-relaxed"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md cursor-pointer"
                  >
                    Create Lead
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
