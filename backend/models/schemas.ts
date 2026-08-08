import mongoose, { Schema, Document as MongooseDocument } from 'mongoose';

// 1. USER SCHEMA
export interface IUser extends MongooseDocument {
  name: string;
  email: string;
  phone?: string;
  password?: string;
  role: string;
  isEmailVerified: boolean;
  verificationToken?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  refreshToken?: string;
  avatar: string;
}
const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  phone: String,
  password: { type: String },
  role: { type: String, required: true, default: 'Student' },
  isEmailVerified: { type: Boolean, default: false },
  verificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
  refreshToken: String,
  avatar: { type: String, default: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150' }
}, { timestamps: true });

export const User: mongoose.Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

// 2. ROLE SCHEMA
export interface IRole extends MongooseDocument {
  name: string;
  permissions: string[];
}
const RoleSchema = new Schema<IRole>({
  name: { type: String, required: true, unique: true },
  permissions: [{ type: String }]
});
export const Role: mongoose.Model<IRole> = mongoose.models.Role || mongoose.model<IRole>('Role', RoleSchema);

// 3. STUDENT SCHEMA
export interface IStudent extends MongooseDocument {
  user: any;
  studentId: string;
  phone?: string;
  admissionDate?: string;
  status?: string;
  parentName?: string;
  parentEmail?: string;
  parentPhone?: string;
  attendancePercentage: number;
  feeHistory?: any[];
  timeline?: any[];
  documents?: any[];
  courseId?: string;
  batchId: string;
  enrolledCourses: mongoose.Types.ObjectId[];
}
const StudentSchema = new Schema<IStudent>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  studentId: { type: String, required: true, unique: true },
  phone: String,
  admissionDate: String,
  status: { type: String, enum: ['Active', 'Suspended', 'Graduated', 'Pending'], default: 'Active' },
  parentName: String,
  parentEmail: String,
  parentPhone: String,
  attendancePercentage: { type: Number, default: 100 },
  feeHistory: [Schema.Types.Mixed],
  timeline: [Schema.Types.Mixed],
  documents: [Schema.Types.Mixed],
  courseId: String,
  batchId: { type: String, required: true },
  enrolledCourses: [{ type: Schema.Types.ObjectId, ref: 'Course' }]
});
export const Student: mongoose.Model<IStudent> = mongoose.models.Student || mongoose.model<IStudent>('Student', StudentSchema);

// 4. DEPARTMENT SCHEMA
export interface IDepartment extends MongooseDocument {
  name: string;
  code: string;
  head?: mongoose.Types.ObjectId;
}
const DepartmentSchema = new Schema<IDepartment>({
  name: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true },
  head: { type: Schema.Types.ObjectId, ref: 'User' }
});
export const Department: mongoose.Model<IDepartment> = mongoose.models.Department || mongoose.model<IDepartment>('Department', DepartmentSchema);

// 5. EMPLOYEE SCHEMA
export interface IEmployee extends MongooseDocument {
  user: any;
  employeeId: string;
  phone?: string;
  department: string;
  designation: string;
  salaryAmount: number;
  joinDate?: string;
  status: string;
  leaveRequests?: any[];
}
const EmployeeSchema = new Schema<IEmployee>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  employeeId: { type: String, required: true, unique: true },
  phone: String,
  department: { type: String, required: true },
  designation: { type: String, required: true },
  salaryAmount: { type: Number, required: true },
  joinDate: String,
  status: { type: String, default: 'Active' },
  leaveRequests: [Schema.Types.Mixed]
});
export const Employee: mongoose.Model<IEmployee> = mongoose.models.Employee || mongoose.model<IEmployee>('Employee', EmployeeSchema);

// 6. TEACHER SCHEMA
export interface ITeacher extends MongooseDocument {
  user: any;
  teacherId: string;
  phone?: string;
  department: string;
  salaryAmount: number;
  status?: string;
  assignedCourses: mongoose.Types.ObjectId[];
}
const TeacherSchema = new Schema<ITeacher>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  teacherId: { type: String, required: true, unique: true },
  phone: String,
  department: { type: String, required: true },
  salaryAmount: { type: Number, required: true },
  status: { type: String, default: 'Active' },
  assignedCourses: [{ type: Schema.Types.ObjectId, ref: 'Course' }]
});
export const Teacher: mongoose.Model<ITeacher> = mongoose.models.Teacher || mongoose.model<ITeacher>('Teacher', TeacherSchema);

// 7. MANAGER SCHEMA
export interface IManager extends MongooseDocument {
  user: mongoose.Types.ObjectId;
  managerId: string;
  department: string;
}
const ManagerSchema = new Schema<IManager>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  managerId: { type: String, required: true, unique: true },
  department: { type: String, default: 'Administration' }
});
export const Manager: mongoose.Model<IManager> = mongoose.models.Manager || mongoose.model<IManager>('Manager', ManagerSchema);

// 8. SUBJECT SCHEMA
export interface ISubject extends MongooseDocument {
  name: string;
  code: string;
}
const SubjectSchema = new Schema<ISubject>({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true }
});
export const Subject: mongoose.Model<ISubject> = mongoose.models.Subject || mongoose.model<ISubject>('Subject', SubjectSchema);

// 9. LESSON SCHEMA
export interface ILesson extends MongooseDocument {
  title: string;
  duration: string;
  videoUrl?: string;
  pdfUrl?: string;
}
const LessonSchema = new Schema<ILesson>({
  title: { type: String, required: true },
  duration: { type: String, required: true },
  videoUrl: String,
  pdfUrl: String
});
export const Lesson: mongoose.Model<ILesson> = mongoose.models.Lesson || mongoose.model<ILesson>('Lesson', LessonSchema);

// 10. MODULE SCHEMA
export interface IModule extends MongooseDocument {
  name: string;
  lessons: ILesson[];
}
const ModuleSchema = new Schema<IModule>({
  name: { type: String, required: true },
  lessons: [LessonSchema]
});
export const Module: mongoose.Model<IModule> = mongoose.models.Module || mongoose.model<IModule>('Module', ModuleSchema);

// 11. COURSE SCHEMA
export interface ICourse extends MongooseDocument {
  name: string;
  code: string;
  category: string;
  description: string;
  duration: string;
  fees: number;
  teacherName: string;
  progress: number;
  modules: IModule[];
}
const CourseSchema = new Schema<ICourse>({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  duration: { type: String, required: true },
  fees: { type: Number, required: true },
  teacherName: { type: String, required: true },
  progress: { type: Number, default: 0 },
  modules: [ModuleSchema]
});
export const Course: mongoose.Model<ICourse> = mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);

// 12. BATCH SCHEMA
export interface IBatch extends MongooseDocument {
  name: string;
  code: string;
  teacherName: string;
  studentsCount: number;
  schedule: string;
  status: 'Active' | 'Completed' | 'Upcoming';
}
const BatchSchema = new Schema<IBatch>({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  teacherName: { type: String, required: true },
  studentsCount: { type: Number, default: 0 },
  schedule: { type: String, required: true },
  status: { type: String, enum: ['Active', 'Completed', 'Upcoming'], default: 'Active' }
});
export const Batch: mongoose.Model<IBatch> = mongoose.models.Batch || mongoose.model<IBatch>('Batch', BatchSchema);

// 13. ENROLLMENT SCHEMA
export interface IEnrollment extends MongooseDocument {
  student: mongoose.Types.ObjectId;
  course: mongoose.Types.ObjectId;
  status: 'Enrolled' | 'Completed' | 'Dropped';
}
const EnrollmentSchema = new Schema<IEnrollment>({
  student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
  course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  status: { type: String, enum: ['Enrolled', 'Completed', 'Dropped'], default: 'Enrolled' }
}, { timestamps: true });
export const Enrollment: mongoose.Model<IEnrollment> = mongoose.models.Enrollment || mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);

// 14. LECTURE SCHEMA
export interface ILecture extends MongooseDocument {
  title: string;
  subject: string;
  teacherName: string;
  meetingLink: string;
  classroom: string;
  time: string;
  day: string;
  materials: string[];
}
const LectureSchema = new Schema<ILecture>({
  title: { type: String, required: true },
  subject: { type: String, required: true },
  teacherName: { type: String, required: true },
  meetingLink: { type: String, required: true },
  classroom: { type: String, required: true },
  time: { type: String, required: true },
  day: { type: String, required: true },
  materials: [{ type: String }]
});
export const Lecture: mongoose.Model<ILecture> = mongoose.models.Lecture || mongoose.model<ILecture>('Lecture', LectureSchema);

// 15. ATTENDANCE SCHEMA
export interface IAttendance extends MongooseDocument {
  userId: string;
  date: string;
  status: 'Present' | 'Absent' | 'Late';
  remarks?: string;
}
const AttendanceSchema = new Schema<IAttendance>({
  userId: { type: String, required: true },
  date: { type: String, required: true },
  status: { type: String, enum: ['Present', 'Absent', 'Late'], required: true },
  remarks: String
});
export const Attendance: mongoose.Model<IAttendance> = mongoose.models.Attendance || mongoose.model<IAttendance>('Attendance', AttendanceSchema);

// 16. ATTENDANCE REQUEST (CORRECTION) SCHEMA
export interface IAttendanceRequest extends MongooseDocument {
  name: string;
  date: string;
  requestedStatus: 'Present' | 'Late';
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}
const AttendanceRequestSchema = new Schema<IAttendanceRequest>({
  name: { type: String, required: true },
  date: { type: String, required: true },
  requestedStatus: { type: String, enum: ['Present', 'Late'], required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' }
});
export const AttendanceRequest: mongoose.Model<IAttendanceRequest> = mongoose.models.AttendanceRequest || mongoose.model<IAttendanceRequest>('AttendanceRequest', AttendanceRequestSchema);

// 17. ASSIGNMENT SCHEMA
export interface IAssignment extends MongooseDocument {
  title: string;
  courseName: string;
  deadline: string;
  maxPoints: number;
}
const AssignmentSchema = new Schema<IAssignment>({
  title: { type: String, required: true },
  courseName: { type: String, required: true },
  deadline: { type: String, required: true },
  maxPoints: { type: Number, default: 100 }
});
export const Assignment: mongoose.Model<IAssignment> = mongoose.models.Assignment || mongoose.model<IAssignment>('Assignment', AssignmentSchema);

// 18. SUBMISSION SCHEMA
export interface ISubmission extends MongooseDocument {
  assignment: mongoose.Types.ObjectId;
  studentName: string;
  submittedAt: string;
  fileUrl: string;
  grade?: string;
  remarks?: string;
}
const SubmissionSchema = new Schema<ISubmission>({
  assignment: { type: Schema.Types.ObjectId, ref: 'Assignment', required: true },
  studentName: { type: String, required: true },
  submittedAt: { type: String, required: true },
  fileUrl: { type: String, required: true },
  grade: String,
  remarks: String
});
export const Submission: mongoose.Model<ISubmission> = mongoose.models.Submission || mongoose.model<ISubmission>('Submission', SubmissionSchema);

// 19. DOUBT SCHEMA
export interface IDoubt extends MongooseDocument {
  student: string;
  course: string;
  query: string;
  isAnswered: boolean;
  answer?: string;
  imageUrl?: string;
}
const DoubtSchema = new Schema<IDoubt>({
  student: { type: String, required: true },
  course: { type: String, required: true },
  query: { type: String, required: true },
  isAnswered: { type: Boolean, default: false },
  answer: String,
  imageUrl: String
});
export const Doubt: mongoose.Model<IDoubt> = mongoose.models.Doubt || mongoose.model<IDoubt>('Doubt', DoubtSchema);

// 20. REPLY SCHEMA
export interface IReply extends MongooseDocument {
  doubt: mongoose.Types.ObjectId;
  author: string;
  content: string;
}
const ReplySchema = new Schema<IReply>({
  doubt: { type: Schema.Types.ObjectId, ref: 'Doubt', required: true },
  author: { type: String, required: true },
  content: { type: String, required: true }
}, { timestamps: true });
export const Reply: mongoose.Model<IReply> = mongoose.models.Reply || mongoose.model<IReply>('Reply', ReplySchema);

// 21. NOTIFICATION SCHEMA
export interface INotification extends MongooseDocument {
  title: string;
  content: string;
  target: 'Students' | 'Teachers' | 'Employees' | 'All';
  channels: string[];
  timestamp: string;
}
const NotificationSchema = new Schema<INotification>({
  title: { type: String, required: true },
  content: { type: String, required: true },
  target: { type: String, enum: ['Students', 'Teachers', 'Employees', 'All'], required: true },
  channels: [{ type: String }],
  timestamp: { type: String, default: () => new Date().toISOString() }
});
export const Notification: mongoose.Model<INotification> = mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);

// 22. FINANCE SCHEMA (DAILY/MONTHLY OVERVIEW)
export interface IFinance extends MongooseDocument {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
}
const FinanceSchema = new Schema<IFinance>({
  month: { type: String, required: true, unique: true },
  revenue: { type: Number, required: true },
  expenses: { type: Number, required: true },
  profit: { type: Number, required: true }
});
export const Finance: mongoose.Model<IFinance> = mongoose.models.Finance || mongoose.model<IFinance>('Finance', FinanceSchema);

// 23. EXPENSE SCHEMA
export interface IExpense extends MongooseDocument {
  title: string;
  amount: number;
  category: string;
  date: string;
  status: string;
}
const ExpenseSchema = new Schema<IExpense>({
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  category: { type: String, required: true },
  date: { type: String, required: true },
  status: { type: String, default: 'Cleared' }
});
export const Expense: mongoose.Model<IExpense> = mongoose.models.Expense || mongoose.model<IExpense>('Expense', ExpenseSchema);

// 24. INCOME SCHEMA
export interface IIncome extends MongooseDocument {
  source: string;
  amount: number;
  category: string;
  date: string;
}
const IncomeSchema = new Schema<IIncome>({
  source: { type: String, required: true },
  amount: { type: Number, required: true },
  category: { type: String, required: true },
  date: { type: String, required: true }
});
export const Income: mongoose.Model<IIncome> = mongoose.models.Income || mongoose.model<IIncome>('Income', IncomeSchema);

// 25. INVOICE SCHEMA
export interface IInvoice extends MongooseDocument {
  id?: string;
  invoiceNumber?: string;
  studentId?: string;
  studentName: string;
  category?: string;
  clientCompany?: string;
  clientAddress?: string;
  clientEmail?: string;
  clientPhone?: string;
  courseName?: string;
  amount: number;
  subtotal?: number;
  taxRate?: number;
  taxAmount?: number;
  discount?: number;
  scholarship?: number;
  totalDue?: number;
  status: 'Paid' | 'Pending' | 'Overdue';
  date?: string;
  dueDate: string;
  items?: Array<any>;
  logoUrl?: string;
  fromAddress?: string;
  fromEmail?: string;
  fromGst?: string;
  notes?: string;
  terms?: string;
}
const InvoiceSchema = new Schema<IInvoice>({
  id: { type: String },
  invoiceNumber: { type: String },
  studentId: { type: String },
  studentName: { type: String, required: true },
  category: { type: String, default: 'Services' },
  clientCompany: { type: String },
  clientAddress: { type: String },
  clientEmail: { type: String },
  clientPhone: { type: String },
  courseName: { type: String, default: 'Tuition Program' },
  amount: { type: Number, required: true },
  subtotal: { type: Number },
  taxRate: { type: Number },
  taxAmount: { type: Number },
  discount: { type: Number, default: 0 },
  scholarship: { type: Number, default: 0 },
  totalDue: { type: Number },
  status: { type: String, enum: ['Paid', 'Pending', 'Overdue'], required: true },
  date: { type: String },
  dueDate: { type: String, required: true },
  items: [Schema.Types.Mixed],
  logoUrl: { type: String },
  fromAddress: { type: String },
  fromEmail: { type: String },
  fromGst: { type: String },
  notes: { type: String },
  terms: { type: String }
}, { timestamps: true, strict: false });
export const Invoice: mongoose.Model<IInvoice> = mongoose.models.Invoice || mongoose.model<IInvoice>('Invoice', InvoiceSchema);


// 26. PAYMENT SCHEMA
export interface IPayment extends MongooseDocument {
  invoiceNumber: string;
  studentName: string;
  amount: number;
  method: string;
  date: string;
  transactionId: string;
}
const PaymentSchema = new Schema<IPayment>({
  invoiceNumber: { type: String, required: true },
  studentName: { type: String, required: true },
  amount: { type: Number, required: true },
  method: { type: String, required: true },
  date: { type: String, required: true },
  transactionId: { type: String, required: true, unique: true }
});
export const Payment: mongoose.Model<IPayment> = mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);

// 27. SALARY SCHEMA
export interface ISalary extends MongooseDocument {
  staffName: string;
  role: string;
  department: string;
  baseSalary: number;
  allowances: number;
  deductions: number;
  netPaid: number;
  payPeriod: string;
  status: 'Dispatched' | 'Pending';
}
const SalarySchema = new Schema<ISalary>({
  staffName: { type: String, required: true },
  role: { type: String, required: true },
  department: { type: String, required: true },
  baseSalary: { type: Number, required: true },
  allowances: { type: Number, default: 0 },
  deductions: { type: Number, default: 0 },
  netPaid: { type: Number, required: true },
  payPeriod: { type: String, required: true },
  status: { type: String, enum: ['Dispatched', 'Pending'], default: 'Dispatched' }
});
export const Salary: mongoose.Model<ISalary> = mongoose.models.Salary || mongoose.model<ISalary>('Salary', SalarySchema);

// 28. LEAVE SCHEMA
export interface ILeave extends MongooseDocument {
  staffName: string;
  reason: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  status: 'Pending' | 'Approved' | 'Rejected';
}
const LeaveSchema = new Schema<ILeave>({
  staffName: { type: String, required: true },
  reason: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  totalDays: { type: Number, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' }
});
export const Leave: mongoose.Model<ILeave> = mongoose.models.Leave || mongoose.model<ILeave>('Leave', LeaveSchema);

// 29. DOCUMENT SCHEMA
export interface IDocument extends MongooseDocument {
  name: string;
  type: string;
  category: 'Student' | 'Employee' | 'General';
  url: string;
  uploadedAt: string;
  size: string;
}
const DocumentSchema = new Schema<IDocument>({
  name: { type: String, required: true },
  type: { type: String, required: true },
  category: { type: String, enum: ['Student', 'Employee', 'General'], required: true },
  url: { type: String, required: true },
  uploadedAt: { type: String, required: true },
  size: { type: String, default: '1.2 MB' }
});
export const Document: mongoose.Model<IDocument> = mongoose.models.Document || mongoose.model<IDocument>('Document', DocumentSchema);

// 30. SETTINGS SCHEMA
export interface ISettings extends MongooseDocument {
  systemName: string;
  logoUrl: string;
  emailNotifications: boolean;
  whatsappNotifications: boolean;
  academicYear: string;
}
const SettingsSchema = new Schema<ISettings>({
  systemName: { type: String, required: true, default: 'Vellisii Portal' },
  logoUrl: { type: String, default: '/logo.png' },
  emailNotifications: { type: Boolean, default: true },
  whatsappNotifications: { type: Boolean, default: false },
  academicYear: { type: String, default: '2026-2027' }
});
export const Settings: mongoose.Model<ISettings> = mongoose.models.Settings || mongoose.model<ISettings>('Settings', SettingsSchema);

// 31. CUSTOMER / CRM SCHEMA
export interface ICustomer extends MongooseDocument {
  name: string;
  email: string;
  phone: string;
  company?: string;
  status: 'Lead' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost';
  source: string;
  assignedTo?: string;
  followUpDate?: string;
  notes?: string;
  history?: Array<{ date: string; note: string; author: string }>;
}
const CustomerSchema = new Schema<ICustomer>({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  company: String,
  status: { type: String, enum: ['Lead', 'Contacted', 'Qualified', 'Converted', 'Lost'], default: 'Lead' },
  source: { type: String, default: 'Website Inquiry' },
  assignedTo: String,
  followUpDate: String,
  notes: String,
  history: [{ date: String, note: String, author: String }]
}, { timestamps: true });
export const Customer: mongoose.Model<ICustomer> = mongoose.models.Customer || mongoose.model<ICustomer>('Customer', CustomerSchema);

// 32. APPOINTMENT SCHEMA
export interface IAppointment extends MongooseDocument {
  title: string;
  clientName: string;
  clientType: 'Customer' | 'Student';
  assignedStaff: string;
  dateTime: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'Rescheduled';
  location: string;
  notes?: string;
}
const AppointmentSchema = new Schema<IAppointment>({
  title: { type: String, required: true },
  clientName: { type: String, required: true },
  clientType: { type: String, enum: ['Customer', 'Student'], default: 'Customer' },
  assignedStaff: { type: String, required: true },
  dateTime: { type: String, required: true },
  status: { type: String, enum: ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'], default: 'Scheduled' },
  location: { type: String, default: 'Main Office' },
  notes: String
}, { timestamps: true });
export const Appointment: mongoose.Model<IAppointment> = mongoose.models.Appointment || mongoose.model<IAppointment>('Appointment', AppointmentSchema);

// 33. EMAIL LOG SCHEMA
export interface IEmailLog extends MongooseDocument {
  recipientEmail: string;
  recipientName: string;
  subject: string;
  body: string;
  template: string;
  status: 'Sent' | 'Delivered' | 'Failed' | 'Pending';
  sentBy: string;
  sentAt: string;
}
const EmailLogSchema = new Schema<IEmailLog>({
  recipientEmail: { type: String, required: true },
  recipientName: { type: String, required: true },
  subject: { type: String, required: true },
  body: { type: String, required: true },
  template: { type: String, default: 'Custom' },
  status: { type: String, enum: ['Sent', 'Delivered', 'Failed', 'Pending'], default: 'Sent' },
  sentBy: { type: String, default: 'Admin' },
  sentAt: { type: String, default: () => new Date().toISOString() }
}, { timestamps: true });
export const EmailLog: mongoose.Model<IEmailLog> = mongoose.models.EmailLog || mongoose.model<IEmailLog>('EmailLog', EmailLogSchema);

// 34. WHATSAPP LOG SCHEMA
export interface IWhatsAppLog extends MongooseDocument {
  recipientPhone: string;
  recipientName: string;
  templateId: string;
  message: string;
  status: 'Sent' | 'Delivered' | 'Read' | 'Failed';
  sentBy: string;
  sentAt: string;
}
const WhatsAppLogSchema = new Schema<IWhatsAppLog>({
  recipientPhone: { type: String, required: true },
  recipientName: { type: String, required: true },
  templateId: { type: String, default: 'custom_alert' },
  message: { type: String, required: true },
  status: { type: String, enum: ['Sent', 'Delivered', 'Read', 'Failed'], default: 'Sent' },
  sentBy: { type: String, default: 'Admin' },
  sentAt: { type: String, default: () => new Date().toISOString() }
}, { timestamps: true });
export const WhatsAppLog: mongoose.Model<IWhatsAppLog> = mongoose.models.WhatsAppLog || mongoose.model<IWhatsAppLog>('WhatsAppLog', WhatsAppLogSchema);

// 35. ANNOUNCEMENT BULLETIN SCHEMA
export interface IAnnouncement extends MongooseDocument {
  title: string;
  content: string;
  category: 'Academic' | 'Events' | 'Administrative' | 'Urgent';
  targetAudience: 'Students' | 'Teachers' | 'Employees' | 'All';
  isPinned: boolean;
  postedBy: string;
  createdAt: string;
}
const AnnouncementSchema = new Schema<IAnnouncement>({
  title: { type: String, required: true },
  content: { type: String, required: true },
  category: { type: String, enum: ['Academic', 'Events', 'Administrative', 'Urgent'], default: 'Academic' },
  targetAudience: { type: String, enum: ['Students', 'Teachers', 'Employees', 'All'], default: 'All' },
  isPinned: { type: Boolean, default: false },
  postedBy: { type: String, default: 'Super Admin' },
  createdAt: { type: String, default: () => new Date().toISOString() }
}, { timestamps: true });
export const Announcement: mongoose.Model<IAnnouncement> = mongoose.models.Announcement || mongoose.model<IAnnouncement>('Announcement', AnnouncementSchema);

