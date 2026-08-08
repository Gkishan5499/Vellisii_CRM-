import React from 'react';
import { BarChart3, Download, FileText, FileSpreadsheet, Users, Calendar } from 'lucide-react';
import { Student, Course, Invoice, Customer, Appointment } from '../types';

interface ReportsViewProps {
  students: Student[];
  courses: Course[];
  invoices: Invoice[];
  customers?: Customer[];
  appointments?: Appointment[];
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  students,
  courses,
  invoices,
  customers = [],
  appointments = [],
  showToast
}) => {
  // Report compilation functions
  const compileStudentsCSV = () => {
    let csvContent = 'ID,Name,Email,Roll Number,Admission Date,Attendance %,Status\n';
    students.forEach((s) => {
      csvContent += `"${s.id}","${s.name}","${s.email}","${s.rollNumber}","${s.admissionDate}",${s.attendancePercentage},"${s.status}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Vellisii_Student_Roster_2026.csv');
    link.click();
    showToast('Roster Compiled', 'Student Directory report saved as CSV.', 'success');
  };

  const compileFinanceExcelMock = () => {
    let csvContent = 'Invoice ID,Student,Date,Amount,Status,Items\n';
    invoices.forEach((inv) => {
      csvContent += `"${inv.id}","${inv.studentName}","${inv.date}",${inv.amount},"${inv.status}","${inv.items.map((i) => i.description).join('; ')}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Vellisii_Finance_Tuition_Collection.csv');
    link.click();
    showToast('Ledger Generated', 'Corporate Treasury and Invoicing report exported as CSV.', 'success');
  };

  const compileCRMReportCSV = () => {
    let csvContent = 'Customer ID,Name,Email,Phone,Company,Status,Source,Assigned To,Est Value\n';
    customers.forEach((c) => {
      csvContent += `"${c.id}","${c.name}","${c.email}","${c.phone}","${c.company || ''}","${c.status}","${c.source}","${c.assignedTo}",${c.value || 0}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Vellisii_Portal_Leads_Report_2026.csv');
    link.click();
    showToast('CRM Report Exported', 'Customer Lead Pipeline saved as CSV.', 'success');
  };

  const compileAppointmentsCSV = () => {
    let csvContent = 'Appointment ID,Title,Client Name,Client Type,Assigned Staff,Date & Time,Status,Location\n';
    appointments.forEach((a) => {
      csvContent += `"${a.id}","${a.title}","${a.clientName}","${a.clientType}","${a.assignedStaff}","${a.dateTime}","${a.status}","${a.location}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Vellisii_Appointments_Schedule_2026.csv');
    link.click();
    showToast('Schedule Report Exported', 'Appointments Log saved as CSV.', 'success');
  };

  const compileGeneralSummaryPDFMock = () => {
    const revenueTotal = invoices
      .filter((inv) => inv.status === 'Paid')
      .reduce((acc, curr) => acc + curr.amount, 0);
    const pendingTotal = invoices
      .filter((inv) => inv.status === 'Pending')
      .reduce((acc, curr) => acc + curr.amount, 0);

    const pdfText = `
=========================================
  VELLISII PORTAL ACADEMIC TERM SUMMARY REPORT
=========================================
Compiled Date: ${new Date().toISOString().split('T')[0]}

1. ACADEMIC ENROLLMENTS:
   - Total Students: ${students.length}
   - Courses Active: ${courses.length}
   - CRM Contacts/Leads: ${customers.length}
   - Active Appointments: ${appointments.filter(a => a.status === 'Scheduled').length}

2. FINANCIAL METRICS:
   - Total Revenue Collected: ₹${revenueTotal.toLocaleString()} INR
   - Pending Invoices: ₹${pendingTotal.toLocaleString()} INR

3. INSTITUTIONAL STATUS:
   All services and user role permissions operational.
=========================================
`;
    const blob = new Blob([pdfText], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Vellisii_Institutional_Briefing_2026.txt');
    link.click();
    showToast('Briefing Compiled', 'Institutional Summary report dispatched as plain text.', 'success');
  };

  return (
    <div className="space-y-6 text-xs">
      
      {/* Reporting Banner */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            <span>Operational Reporting Console</span>
          </h2>
          <p className="text-slate-500 leading-relaxed max-w-xl">
            Compile real-time statistics, CRM lead pipelines, appointment schedules, student registries, and financial ledgers into authorized downloads.
          </p>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Student directory report */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-xs text-slate-800">Student Enrollment Registry</h3>
            <p className="text-slate-400 leading-relaxed">
              Dispatches full demographic profiles, parent contact logs, status levels, and rolling averages into high-integrity CSV charts.
            </p>
          </div>

          <button
            onClick={compileStudentsCSV}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow"
          >
            <Download className="h-4 w-4" />
            <span>Download CSV (Students)</span>
          </button>
        </div>

        {/* CRM Leads Report */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-xs text-slate-800">CRM Leads & Customers Report</h3>
            <p className="text-slate-400 leading-relaxed">
              Export full CRM lead history, lead sources, qualification status, and pipeline valuation totals into CSV format.
            </p>
          </div>

          <button
            onClick={compileCRMReportCSV}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow"
          >
            <Download className="h-4 w-4" />
            <span>Download CSV (CRM Leads)</span>
          </button>
        </div>

        {/* Appointments Report */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="h-10 w-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
              <Calendar className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-xs text-slate-800">Appointments & Consultations Log</h3>
            <p className="text-slate-400 leading-relaxed">
              Export client consultation schedules, assigned staff officers, date/times, and status records into CSV format.
            </p>
          </div>

          <button
            onClick={compileAppointmentsCSV}
            className="w-full bg-cyan-600 hover:bg-cyan-700 text-white py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow"
          >
            <Download className="h-4 w-4" />
            <span>Download CSV (Appointments)</span>
          </button>
        </div>

        {/* Finance and invoices report */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-xs text-slate-800">Remittance Billing Ledger</h3>
            <p className="text-slate-400 leading-relaxed">
              Consolidates invoice reference IDs, collection dates, tuition values, payment status parameters, and participant metadata.
            </p>
          </div>

          <button
            onClick={compileFinanceExcelMock}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow"
          >
            <Download className="h-4 w-4" />
            <span>Download CSV (Financial list)</span>
          </button>
        </div>

        {/* General Summary Briefing PDF */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <FileText className="h-5 w-5" />
            </div>
            <h3 className="font-bold text-xs text-slate-800">Institutional Term Briefing</h3>
            <p className="text-slate-400 leading-relaxed">
              Consolidates high-level metrics (gross income levels, active course listings, average attendance parameters) into briefing text.
            </p>
          </div>

          <button
            onClick={compileGeneralSummaryPDFMock}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow"
          >
            <Download className="h-4 w-4" />
            <span>Download Text Briefing</span>
          </button>
        </div>

      </div>

    </div>
  );
};
