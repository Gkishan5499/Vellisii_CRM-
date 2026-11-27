export interface FeePayment {
  id: string;
  amount: number;
  date: string;
  paymentMethod: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  invoiceNumber: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  date: string;
  by: string;
  type: 'info' | 'success' | 'warning' | 'danger';
}

export interface StudentDocument {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedAt: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  rollNumber: string;
  admissionDate: string;
  status: 'Active' | 'Suspended' | 'Graduated' | 'Pending';
  avatar: string;
  parentName: string;
  parentEmail: string;
  parentPhone: string;
  attendancePercentage: number;
  feeHistory: FeePayment[];
  timeline: ActivityLog[];
  documents: StudentDocument[];
  courseId: string;
  batchId: string;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  description: string;
  subjects?: string[];
  teachers?: string[];
  duration?: string;
  fees?: number;
  batchesCount?: number;
  progress?: number;
  image?: string;
  category?: string;
  modules?: Array<{ title?: string; lessons?: number }>;
}

export interface Batch {
  id: string;
  name: string;
  courseId: string;
  strength: number;
  startDate: string;
  endDate: string;
  timing: string;
  teacherName: string;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  subject: string;
  salary: number;
  status: 'Active' | 'On Leave';
  avatar: string;
}

export interface DailyWorkNote {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  tasksCompleted: string;
  hoursWorked: number;
  blockers?: string;
  status: 'Submitted' | 'Reviewed' | 'Approved';
  createdAt: string;
  department?: string;
  role?: string;
  avatar?: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  salary: number;
  joinDate: string;
  status: 'Active' | 'On Leave' | 'Inactive';
  avatar: string;
  leaveRequests: LeaveRequest[];
  designation?: string;
  empCode?: string;
  workShift?: string;
  systemRole?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  dailyWorkNotes?: DailyWorkNote[];
}

export interface LeaveRequest {
  id: string;
  reason: string;
  startDate: string;
  endDate: string;
  days: number;
  status: 'Approved' | 'Pending' | 'Rejected';
  requestedAt: string;
}

export interface Lecture {
  id: string;
  title: string;
  subject: string;
  teacherName: string;
  meetingLink: string;
  classroom: string;
  time: string;
  day: string;
  materials: string[];
}

export interface InvoiceItem {
  description: string;
  duration?: string;
  hsnSac?: string;
  qty?: number;
  hours?: number;
  rate?: number;
  price: number;
}

export interface Invoice {
  id: string;
  invoiceNumber?: string;
  studentId: string;
  studentName: string;
  category: 'Services' | 'Products' | 'Memberships' | 'Employees' | 'Student';
  clientCompany?: string;
  clientAddress?: string;
  clientEmail?: string;
  clientPhone?: string;
  clientGstin?: string;
  placeOfSupply?: string;
  reverseCharge?: string;
  date: string;
  dueDate: string;
  subtotal?: number;
  taxRate?: number;
  taxAmount?: number;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue' | 'Partially Paid';
  amountPaid?: number;
  balanceAmount?: number;
  paymentMethod?: string;
  paymentDate?: string;
  receiptNumber?: string;
  items: InvoiceItem[];
  logoUrl?: string;
  fromAddress?: string;
  fromEmail?: string;
  fromGst?: string;
  notes?: string;
  terms?: string;
}

export interface NotificationAnnouncement {
  id: string;
  title: string;
  content: string;
  target: 'Students' | 'Teachers' | 'Employees' | 'All';
  channels: ('In-App' | 'Email' | 'WhatsApp')[];
  timestamp: string;
  sender: string;
}

export interface AttendanceRecord {
  id: string;
  name: string;
  role: 'Student' | 'Teacher' | 'Employee';
  date: string;
  status: 'Present' | 'Absent' | 'Late';
  details?: string;
}

export interface AttendanceCorrection {
  id: string;
  name: string;
  role: 'Student' | 'Teacher' | 'Employee';
  date: string;
  requestedStatus: 'Present' | 'Absent' | 'Late';
  reason: string;
  status: 'Approved' | 'Pending' | 'Rejected';
  requestedAt: string;
}

export type UserRole = 'Super Admin' | 'Admin' | 'Manager' | 'Sales' | 'Receptionist' | 'Stylist' | 'Accountant' | 'Employee' | 'Teacher' | 'Student' | (string & {});

export interface CustomerHistoryItem {
  id: string;
  date: string;
  note: string;
  author: string;
  type?: 'call' | 'email' | 'meeting' | 'note' | 'status_change';
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  status: 'Lead' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost';
  source: string;
  assignedTo: string;
  followUpDate: string;
  notes: string;
  createdAt: string;
  history: CustomerHistoryItem[];
  value?: number;
}

export interface Appointment {
  id: string;
  title: string;
  clientName: string;
  clientType: 'Customer' | 'Student';
  assignedStaff: string;
  dateTime: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'Rescheduled';
  location: string;
  notes?: string;
  contactPhone?: string;
  contactEmail?: string;
}

export interface EmailLog {
  id: string;
  recipientEmail: string;
  recipientName: string;
  subject: string;
  body: string;
  template: string;
  status: 'Sent' | 'Delivered' | 'Failed' | 'Pending';
  sentBy: string;
  sentAt: string;
}

export interface WhatsAppLog {
  id: string;
  recipientPhone: string;
  recipientName: string;
  templateId: string;
  message: string;
  status: 'Sent' | 'Delivered' | 'Read' | 'Failed';
  sentBy: string;
  sentAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'Academic' | 'Events' | 'Administrative' | 'Urgent';
  targetAudience: 'Students' | 'Teachers' | 'Employees' | 'All';
  isPinned: boolean;
  postedBy: string;
  createdAt: string;
}

export interface Certificate {
  id: string;
  certificateNumber: string;
  studentId: string;
  studentName: string;
  studentRollNumber: string;
  studentEmail?: string;
  courseId?: string;
  courseName: string;
  batchId?: string;
  batchName?: string;
  completionDate: string;
  issueDate: string;
  grade: string; // e.g. "Distinction (Grade A+)", "Outstanding", "First Class"
  status: 'Issued' | 'Pending' | 'Revoked';
  instructorName: string;
  instructorTitle: string;
  directorName: string;
  directorTitle: string;
  institutionName: string;
  registrationNumber?: string;
  verificationCode: string;
  description?: string;
  issuedBy?: string;
  certificateTitle?: string;
  certificateSubtitle?: string;
  footerMotto?: string;
}

