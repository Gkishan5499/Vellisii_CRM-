import React, { useState } from 'react';
import {
  Calendar as CalendarIcon, Clock, UserCheck, Plus, Search, Filter,
  CheckCircle2, XCircle, AlertTriangle, MapPin, User, Phone, Mail,
  CalendarCheck, ChevronRight, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Appointment, Customer, Student, Employee } from '../types';

interface AppointmentsViewProps {
  appointments: Appointment[];
  customers: Customer[];
  students: Student[];
  employees: Employee[];
  onAddAppointment: (appointment: Partial<Appointment>) => void;
  onUpdateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const AppointmentsView: React.FC<AppointmentsViewProps> = ({
  appointments,
  customers,
  students,
  employees,
  onAddAppointment,
  onUpdateAppointmentStatus,
  showToast
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  // New appointment form state
  const [newAppt, setNewAppt] = useState({
    title: 'Admissions & Course Counseling',
    clientType: 'Customer' as 'Customer' | 'Student',
    clientName: '',
    assignedStaff: employees[0]?.name || 'Janice Henderson',
    dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16).replace('T', ' '),
    location: 'Main Office Conference Room',
    notes: ''
  });

  const filteredAppointments = appointments.filter(apt => {
    const matchesSearch =
      apt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.assignedStaff.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'All' || apt.status === selectedStatus;
    const matchesType = selectedType === 'All' || apt.clientType === selectedType;
    return matchesSearch && matchesStatus && matchesType;
  });

  const scheduledCount = appointments.filter(a => a.status === 'Scheduled').length;
  const completedCount = appointments.filter(a => a.status === 'Completed').length;
  const cancelledCount = appointments.filter(a => a.status === 'Cancelled').length;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppt.clientName || !newAppt.dateTime) {
      showToast('Validation Error', 'Please select a Client Name and Date & Time.', 'error');
      return;
    }

    const created: Partial<Appointment> = {
      id: `APT-${Date.now().toString().slice(-4)}`,
      title: newAppt.title,
      clientName: newAppt.clientName,
      clientType: newAppt.clientType,
      assignedStaff: newAppt.assignedStaff,
      dateTime: newAppt.dateTime,
      status: 'Scheduled',
      location: newAppt.location,
      notes: newAppt.notes
    };

    onAddAppointment(created);
    setIsAddModalOpen(false);
    showToast('Appointment Booked', `Appointment created for ${newAppt.clientName}.`, 'success');
  };

  const getStatusBadgeClass = (status: Appointment['status']) => {
    switch (status) {
      case 'Scheduled': return 'bg-blue-50 text-blue-700 border-blue-200/80';
      case 'Completed': return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
      case 'Cancelled': return 'bg-rose-50 text-rose-700 border-rose-200/80';
      case 'Rescheduled': return 'bg-amber-50 text-amber-700 border-amber-200/80';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 text-xs">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800">
              Appointments & Schedule Management
            </h1>
            <p className="text-slate-500 text-xs mt-0.5">
              Schedule, assign, and track client consultations and student academic meetings.
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Appointment</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Upcoming / Scheduled</span>
            <Clock className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-blue-600 mt-2">{scheduledCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Pending appointments</p>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Completed Meetings</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-2">{completedCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Successfully conducted</p>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Cancelled / Rescheduled</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-amber-600 mt-2">{cancelledCount}</div>
          <p className="text-[11px] text-slate-500 mt-1">Requires follow-up</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search appointments by title, client name, or assigned staff..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl px-3 py-2 focus:outline-none"
          >
            <option value="All">All Client Types</option>
            <option value="Customer">Customers (Leads)</option>
            <option value="Student">Students</option>
          </select>

          {['All', 'Scheduled', 'Completed', 'Cancelled', 'Rescheduled'].map((status) => (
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

      {/* Appointments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAppointments.length === 0 ? (
          <div className="col-span-full bg-white border border-slate-200/80 p-12 rounded-2xl text-center text-slate-400">
            No appointments found for the selected criteria.
          </div>
        ) : (
          filteredAppointments.map((apt) => (
            <motion.div
              key={apt.id}
              whileHover={{ y: -2 }}
              className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm space-y-4 hover:shadow-md transition-all relative flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(apt.status)}`}>
                      {apt.status}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono uppercase bg-slate-100 px-2 py-0.5 rounded font-bold">
                      {apt.clientType}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
                    {apt.id}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-800">{apt.title}</h3>
              </div>

              <div className="space-y-2 text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-blue-600" />
                  <span className="font-bold text-slate-800">{apt.clientName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-purple-600" />
                  <span>Assigned Staff: <strong className="text-slate-800">{apt.assignedStaff}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="font-mono text-slate-700">{apt.dateTime}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-amber-600" />
                  <span>{apt.location}</span>
                </div>
              </div>

              {apt.notes && (
                <p className="text-[11px] text-slate-500 italic bg-slate-50/60 p-2.5 rounded-lg border border-slate-100 line-clamp-2">
                  "{apt.notes}"
                </p>
              )}

              {/* Quick Actions */}
              <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                <div className="flex gap-1.5">
                  {apt.status === 'Scheduled' && (
                    <>
                      <button
                        onClick={() => {
                          onUpdateAppointmentStatus(apt.id, 'Completed');
                          showToast('Completed', 'Appointment marked as completed.', 'success');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10px] font-bold transition-colors cursor-pointer"
                      >
                        Mark Done
                      </button>
                      <button
                        onClick={() => {
                          onUpdateAppointmentStatus(apt.id, 'Cancelled');
                          showToast('Cancelled', 'Appointment cancelled.', 'info');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-bold transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>

                <button
                  onClick={() => setSelectedAppointment(apt)}
                  className="text-xs text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <span>Details</span> <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Appointment Detail Modal */}
      <AnimatePresence>
        {selectedAppointment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 text-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl"
            >
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/60">
                <div>
                  <h2 className="text-base font-bold text-slate-800">{selectedAppointment.title}</h2>
                  <p className="text-xs text-slate-400 font-mono">ID: {selectedAppointment.id}</p>
                </div>
                <button
                  onClick={() => setSelectedAppointment(null)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-xs">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Client / Visitor:</span>
                    <span className="font-bold text-slate-800">{selectedAppointment.clientName} ({selectedAppointment.clientType})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Assigned Staff:</span>
                    <span className="font-bold text-purple-700">{selectedAppointment.assignedStaff}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Date & Time:</span>
                    <span className="font-bold font-mono text-emerald-700">{selectedAppointment.dateTime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Venue / Location:</span>
                    <span className="font-bold text-amber-700">{selectedAppointment.location}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-200/60">
                    <span className="text-slate-400">Current Status:</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(selectedAppointment.status)}`}>
                      {selectedAppointment.status}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Appointment Agenda & Notes</span>
                  <p className="text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                    {selectedAppointment.notes || 'No agenda notes documented.'}
                  </p>
                </div>

                <div className="space-y-1.5 pt-2">
                  <span className="font-bold text-slate-500 block">Update Status Workflow</span>
                  <div className="flex gap-2">
                    {['Scheduled', 'Completed', 'Rescheduled', 'Cancelled'].map((st) => (
                      <button
                        key={st}
                        onClick={() => {
                          onUpdateAppointmentStatus(selectedAppointment.id, st as Appointment['status']);
                          setSelectedAppointment({ ...selectedAppointment, status: st as Appointment['status'] });
                          showToast('Status Updated', `Appointment status set to ${st}.`, 'info');
                        }}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${selectedAppointment.status === st
                            ? 'bg-slate-900 text-white border-slate-800'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50/60 flex justify-end">
                <button
                  onClick={() => setSelectedAppointment(null)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-100 rounded-xl font-bold text-slate-700"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Schedule Appointment Modal */}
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
                  <CalendarCheck className="w-5 h-5 text-blue-600" />
                  <span>Schedule New Appointment</span>
                </h2>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddSubmit} className="p-6 space-y-4 text-xs">
                <div>
                  <label className="font-bold text-slate-500 block mb-1">Appointment Purpose / Title *</label>
                  <input
                    type="text"
                    required
                    value={newAppt.title}
                    onChange={(e) => setNewAppt({ ...newAppt, title: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-500 block mb-1">Client Category</label>
                    <select
                      value={newAppt.clientType}
                      onChange={(e) => setNewAppt({ ...newAppt, clientType: e.target.value as any, clientName: '' })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none font-bold"
                    >
                      <option value="Customer">Customer (CRM Lead)</option>
                      <option value="Student">Enrolled Student</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-500 block mb-1">Select Client *</label>
                    {newAppt.clientType === 'Customer' ? (
                      <select
                        required
                        value={newAppt.clientName}
                        onChange={(e) => setNewAppt({ ...newAppt, clientName: e.target.value })}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none font-bold"
                      >
                        <option value="">-- Choose Customer --</option>
                        {customers.map(c => (
                          <option key={c.id} value={c.name}>{c.name} ({c.company || 'Lead'})</option>
                        ))}
                      </select>
                    ) : (
                      <select
                        required
                        value={newAppt.clientName}
                        onChange={(e) => setNewAppt({ ...newAppt, clientName: e.target.value })}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none font-bold"
                      >
                        <option value="">-- Choose Student --</option>
                        {students.map(s => (
                          <option key={s.id} value={s.name}>{s.name} ({s.rollNumber})</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-500 block mb-1">Assigned Staff / Officer</label>
                    <input
                      type="text"
                      value={newAppt.assignedStaff}
                      onChange={(e) => setNewAppt({ ...newAppt, assignedStaff: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-500 block mb-1">Date & Time *</label>
                    <input
                      type="text"
                      required
                      placeholder="2026-07-26 10:30 AM"
                      value={newAppt.dateTime}
                      onChange={(e) => setNewAppt({ ...newAppt, dateTime: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-500 block mb-1">Venue / Location</label>
                  <input
                    type="text"
                    value={newAppt.location}
                    onChange={(e) => setNewAppt({ ...newAppt, location: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-slate-800 outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-500 block mb-1">Meeting Agenda & Remarks</label>
                  <textarea
                    rows={3}
                    placeholder="Briefly state key topics to cover in meeting..."
                    value={newAppt.notes}
                    onChange={(e) => setNewAppt({ ...newAppt, notes: e.target.value })}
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
                    Book Appointment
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
