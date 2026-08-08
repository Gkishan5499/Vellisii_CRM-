var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// backend/server.ts
var import_path2 = __toESM(require("path"), 1);
var import_dotenv = __toESM(require("dotenv"), 1);
var import_http = __toESM(require("http"), 1);

// backend/app.ts
var import_express2 = __toESM(require("express"), 1);
var import_cors = __toESM(require("cors"), 1);
var import_helmet = __toESM(require("helmet"), 1);
var import_compression = __toESM(require("compression"), 1);
var import_morgan = __toESM(require("morgan"), 1);
var import_cookie_parser = __toESM(require("cookie-parser"), 1);
var import_express_rate_limit = __toESM(require("express-rate-limit"), 1);
var import_path = __toESM(require("path"), 1);

// backend/routes/api.ts
var import_express = require("express");

// backend/services/index.ts
var import_bcrypt = __toESM(require("bcrypt"), 1);

// backend/config/database.ts
var import_mongoose = __toESM(require("mongoose"), 1);
var isDbConnected = false;
var connectDatabase = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("\u26A0\uFE0F MONGODB_URI is not defined in environment variables. Falling back to in-memory/JSON-file storage mode for sandbox preview.");
    isDbConnected = false;
    return false;
  }
  try {
    await import_mongoose.default.connect(uri, {
      serverSelectionTimeoutMS: 3e3,
      connectTimeoutMS: 3e3
    });
    console.log("\u2705 Connected successfully to MongoDB instance for Villissi CRM!");
    isDbConnected = true;
    return true;
  } catch (error) {
    console.error("\u26A0\uFE0F Failed to connect to MongoDB instance:", error.message || error);
    console.warn("\u{1F449} App will continue running in fallback mode using in-memory mock repository stores.");
    isDbConnected = false;
    return false;
  }
};
var checkDatabaseConnection = () => {
  return isDbConnected && import_mongoose.default.connection.readyState === 1;
};

// backend/models/schemas.ts
var schemas_exports = {};
__export(schemas_exports, {
  Assignment: () => Assignment,
  Attendance: () => Attendance,
  AttendanceRequest: () => AttendanceRequest,
  Batch: () => Batch,
  Course: () => Course,
  Department: () => Department,
  Document: () => Document,
  Doubt: () => Doubt,
  Employee: () => Employee,
  Enrollment: () => Enrollment,
  Expense: () => Expense,
  Finance: () => Finance,
  Income: () => Income,
  Invoice: () => Invoice,
  Leave: () => Leave,
  Lecture: () => Lecture,
  Lesson: () => Lesson,
  Manager: () => Manager,
  Module: () => Module,
  Notification: () => Notification,
  Payment: () => Payment,
  Reply: () => Reply,
  Role: () => Role,
  Salary: () => Salary,
  Settings: () => Settings,
  Student: () => Student,
  Subject: () => Subject,
  Submission: () => Submission,
  Teacher: () => Teacher,
  User: () => User
});
var import_mongoose2 = __toESM(require("mongoose"), 1);
var UserSchema = new import_mongoose2.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String },
  role: { type: String, required: true, default: "Student" },
  isEmailVerified: { type: Boolean, default: false },
  verificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
  refreshToken: String,
  avatar: { type: String, default: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150" }
}, { timestamps: true });
var User = import_mongoose2.default.models.User || import_mongoose2.default.model("User", UserSchema);
var RoleSchema = new import_mongoose2.Schema({
  name: { type: String, required: true, unique: true },
  permissions: [{ type: String }]
});
var Role = import_mongoose2.default.models.Role || import_mongoose2.default.model("Role", RoleSchema);
var StudentSchema = new import_mongoose2.Schema({
  user: { type: import_mongoose2.Schema.Types.ObjectId, ref: "User", required: true },
  studentId: { type: String, required: true, unique: true },
  batchId: { type: String, required: true },
  enrolledCourses: [{ type: import_mongoose2.Schema.Types.ObjectId, ref: "Course" }],
  attendancePercentage: { type: Number, default: 100 }
});
var Student = import_mongoose2.default.models.Student || import_mongoose2.default.model("Student", StudentSchema);
var DepartmentSchema = new import_mongoose2.Schema({
  name: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true },
  head: { type: import_mongoose2.Schema.Types.ObjectId, ref: "User" }
});
var Department = import_mongoose2.default.models.Department || import_mongoose2.default.model("Department", DepartmentSchema);
var EmployeeSchema = new import_mongoose2.Schema({
  user: { type: import_mongoose2.Schema.Types.ObjectId, ref: "User", required: true },
  employeeId: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  designation: { type: String, required: true },
  salaryAmount: { type: Number, required: true },
  status: { type: String, default: "Active" }
});
var Employee = import_mongoose2.default.models.Employee || import_mongoose2.default.model("Employee", EmployeeSchema);
var TeacherSchema = new import_mongoose2.Schema({
  user: { type: import_mongoose2.Schema.Types.ObjectId, ref: "User", required: true },
  teacherId: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  salaryAmount: { type: Number, required: true },
  assignedCourses: [{ type: import_mongoose2.Schema.Types.ObjectId, ref: "Course" }]
});
var Teacher = import_mongoose2.default.models.Teacher || import_mongoose2.default.model("Teacher", TeacherSchema);
var ManagerSchema = new import_mongoose2.Schema({
  user: { type: import_mongoose2.Schema.Types.ObjectId, ref: "User", required: true },
  managerId: { type: String, required: true, unique: true },
  department: { type: String, default: "Administration" }
});
var Manager = import_mongoose2.default.models.Manager || import_mongoose2.default.model("Manager", ManagerSchema);
var SubjectSchema = new import_mongoose2.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true }
});
var Subject = import_mongoose2.default.models.Subject || import_mongoose2.default.model("Subject", SubjectSchema);
var LessonSchema = new import_mongoose2.Schema({
  title: { type: String, required: true },
  duration: { type: String, required: true },
  videoUrl: String,
  pdfUrl: String
});
var Lesson = import_mongoose2.default.models.Lesson || import_mongoose2.default.model("Lesson", LessonSchema);
var ModuleSchema = new import_mongoose2.Schema({
  name: { type: String, required: true },
  lessons: [LessonSchema]
});
var Module = import_mongoose2.default.models.Module || import_mongoose2.default.model("Module", ModuleSchema);
var CourseSchema = new import_mongoose2.Schema({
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
var Course = import_mongoose2.default.models.Course || import_mongoose2.default.model("Course", CourseSchema);
var BatchSchema = new import_mongoose2.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  teacherName: { type: String, required: true },
  studentsCount: { type: Number, default: 0 },
  schedule: { type: String, required: true },
  status: { type: String, enum: ["Active", "Completed", "Upcoming"], default: "Active" }
});
var Batch = import_mongoose2.default.models.Batch || import_mongoose2.default.model("Batch", BatchSchema);
var EnrollmentSchema = new import_mongoose2.Schema({
  student: { type: import_mongoose2.Schema.Types.ObjectId, ref: "Student", required: true },
  course: { type: import_mongoose2.Schema.Types.ObjectId, ref: "Course", required: true },
  status: { type: String, enum: ["Enrolled", "Completed", "Dropped"], default: "Enrolled" }
}, { timestamps: true });
var Enrollment = import_mongoose2.default.models.Enrollment || import_mongoose2.default.model("Enrollment", EnrollmentSchema);
var LectureSchema = new import_mongoose2.Schema({
  title: { type: String, required: true },
  subject: { type: String, required: true },
  teacherName: { type: String, required: true },
  meetingLink: { type: String, required: true },
  classroom: { type: String, required: true },
  time: { type: String, required: true },
  day: { type: String, required: true },
  materials: [{ type: String }]
});
var Lecture = import_mongoose2.default.models.Lecture || import_mongoose2.default.model("Lecture", LectureSchema);
var AttendanceSchema = new import_mongoose2.Schema({
  userId: { type: String, required: true },
  date: { type: String, required: true },
  status: { type: String, enum: ["Present", "Absent", "Late"], required: true },
  remarks: String
});
var Attendance = import_mongoose2.default.models.Attendance || import_mongoose2.default.model("Attendance", AttendanceSchema);
var AttendanceRequestSchema = new import_mongoose2.Schema({
  name: { type: String, required: true },
  date: { type: String, required: true },
  requestedStatus: { type: String, enum: ["Present", "Late"], required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" }
});
var AttendanceRequest = import_mongoose2.default.models.AttendanceRequest || import_mongoose2.default.model("AttendanceRequest", AttendanceRequestSchema);
var AssignmentSchema = new import_mongoose2.Schema({
  title: { type: String, required: true },
  courseName: { type: String, required: true },
  deadline: { type: String, required: true },
  maxPoints: { type: Number, default: 100 }
});
var Assignment = import_mongoose2.default.models.Assignment || import_mongoose2.default.model("Assignment", AssignmentSchema);
var SubmissionSchema = new import_mongoose2.Schema({
  assignment: { type: import_mongoose2.Schema.Types.ObjectId, ref: "Assignment", required: true },
  studentName: { type: String, required: true },
  submittedAt: { type: String, required: true },
  fileUrl: { type: String, required: true },
  grade: String,
  remarks: String
});
var Submission = import_mongoose2.default.models.Submission || import_mongoose2.default.model("Submission", SubmissionSchema);
var DoubtSchema = new import_mongoose2.Schema({
  student: { type: String, required: true },
  course: { type: String, required: true },
  query: { type: String, required: true },
  isAnswered: { type: Boolean, default: false },
  answer: String,
  imageUrl: String
});
var Doubt = import_mongoose2.default.models.Doubt || import_mongoose2.default.model("Doubt", DoubtSchema);
var ReplySchema = new import_mongoose2.Schema({
  doubt: { type: import_mongoose2.Schema.Types.ObjectId, ref: "Doubt", required: true },
  author: { type: String, required: true },
  content: { type: String, required: true }
}, { timestamps: true });
var Reply = import_mongoose2.default.models.Reply || import_mongoose2.default.model("Reply", ReplySchema);
var NotificationSchema = new import_mongoose2.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  target: { type: String, enum: ["Students", "Teachers", "Employees", "All"], required: true },
  channels: [{ type: String }],
  timestamp: { type: String, default: () => (/* @__PURE__ */ new Date()).toISOString() }
});
var Notification = import_mongoose2.default.models.Notification || import_mongoose2.default.model("Notification", NotificationSchema);
var FinanceSchema = new import_mongoose2.Schema({
  month: { type: String, required: true, unique: true },
  revenue: { type: Number, required: true },
  expenses: { type: Number, required: true },
  profit: { type: Number, required: true }
});
var Finance = import_mongoose2.default.models.Finance || import_mongoose2.default.model("Finance", FinanceSchema);
var ExpenseSchema = new import_mongoose2.Schema({
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  category: { type: String, required: true },
  date: { type: String, required: true },
  status: { type: String, default: "Cleared" }
});
var Expense = import_mongoose2.default.models.Expense || import_mongoose2.default.model("Expense", ExpenseSchema);
var IncomeSchema = new import_mongoose2.Schema({
  source: { type: String, required: true },
  amount: { type: Number, required: true },
  category: { type: String, required: true },
  date: { type: String, required: true }
});
var Income = import_mongoose2.default.models.Income || import_mongoose2.default.model("Income", IncomeSchema);
var InvoiceSchema = new import_mongoose2.Schema({
  invoiceNumber: { type: String, required: true, unique: true },
  studentName: { type: String, required: true },
  courseName: { type: String, required: true },
  amount: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  scholarship: { type: Number, default: 0 },
  totalDue: { type: Number, required: true },
  status: { type: String, enum: ["Paid", "Pending", "Overdue"], required: true },
  dueDate: { type: String, required: true }
});
var Invoice = import_mongoose2.default.models.Invoice || import_mongoose2.default.model("Invoice", InvoiceSchema);
var PaymentSchema = new import_mongoose2.Schema({
  invoiceNumber: { type: String, required: true },
  studentName: { type: String, required: true },
  amount: { type: Number, required: true },
  method: { type: String, required: true },
  date: { type: String, required: true },
  transactionId: { type: String, required: true, unique: true }
});
var Payment = import_mongoose2.default.models.Payment || import_mongoose2.default.model("Payment", PaymentSchema);
var SalarySchema = new import_mongoose2.Schema({
  staffName: { type: String, required: true },
  role: { type: String, required: true },
  department: { type: String, required: true },
  baseSalary: { type: Number, required: true },
  allowances: { type: Number, default: 0 },
  deductions: { type: Number, default: 0 },
  netPaid: { type: Number, required: true },
  payPeriod: { type: String, required: true },
  status: { type: String, enum: ["Dispatched", "Pending"], default: "Dispatched" }
});
var Salary = import_mongoose2.default.models.Salary || import_mongoose2.default.model("Salary", SalarySchema);
var LeaveSchema = new import_mongoose2.Schema({
  staffName: { type: String, required: true },
  reason: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  totalDays: { type: Number, required: true },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" }
});
var Leave = import_mongoose2.default.models.Leave || import_mongoose2.default.model("Leave", LeaveSchema);
var DocumentSchema = new import_mongoose2.Schema({
  name: { type: String, required: true },
  type: { type: String, required: true },
  category: { type: String, enum: ["Student", "Employee", "General"], required: true },
  url: { type: String, required: true },
  uploadedAt: { type: String, required: true },
  size: { type: String, default: "1.2 MB" }
});
var Document = import_mongoose2.default.models.Document || import_mongoose2.default.model("Document", DocumentSchema);
var SettingsSchema = new import_mongoose2.Schema({
  systemName: { type: String, required: true, default: "Villissi CRM" },
  logoUrl: { type: String, default: "/logo.png" },
  emailNotifications: { type: Boolean, default: true },
  whatsappNotifications: { type: Boolean, default: false },
  academicYear: { type: String, default: "2026-2027" }
});
var Settings = import_mongoose2.default.models.Settings || import_mongoose2.default.model("Settings", SettingsSchema);

// frontend/src/data/sampleData.ts
var INITIAL_STUDENTS = [
  {
    id: "STU-001",
    name: "Sarah Jenkins",
    email: "sarah.j@villissi.edu",
    phone: "+1 (555) 234-5678",
    rollNumber: "V-2026-8942",
    admissionDate: "2026-01-15",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    parentName: "Richard Jenkins",
    parentEmail: "richard.j@gmail.com",
    parentPhone: "+1 (555) 987-6543",
    attendancePercentage: 94.5,
    courseId: "CRS-001",
    batchId: "BAT-001",
    feeHistory: [
      { id: "F-101", amount: 1500, date: "2026-01-10", paymentMethod: "Stripe Credit Card", status: "Paid", invoiceNumber: "INV-2026-001" },
      { id: "F-102", amount: 1500, date: "2026-04-10", paymentMethod: "Bank Transfer", status: "Paid", invoiceNumber: "INV-2026-104" },
      { id: "F-103", amount: 1500, date: "2026-07-10", paymentMethod: "Credit Card", status: "Paid", invoiceNumber: "INV-2026-209" }
    ],
    timeline: [
      { id: "TL-1", action: "Admitted to Villissi CRM Advanced AI track", date: "2026-01-15 10:00 AM", by: "Admissions Office", type: "success" },
      { id: "TL-2", action: "Midterm exams passed with 92% score", date: "2026-04-20 02:30 PM", by: "Prof. Helen Clark", type: "info" },
      { id: "TL-3", action: "Attendance warning: Late for Class twice in a row", date: "2026-06-08 09:15 AM", by: "Attendance Automator", type: "warning" },
      { id: "TL-4", action: "Quarter 2 Tuition fees paid fully", date: "2026-07-10 11:45 AM", by: "Finance Gateway", type: "success" }
    ],
    documents: [
      { id: "DOC-1", name: "High_School_Transcript_Jenkins.pdf", type: "pdf", size: "2.4 MB", uploadedAt: "2026-01-12" },
      { id: "DOC-2", name: "Enrollment_Agreement_Sarah.pdf", type: "pdf", size: "1.1 MB", uploadedAt: "2026-01-15" },
      { id: "DOC-3", name: "Medical_Release_Form.pdf", type: "pdf", size: "890 KB", uploadedAt: "2026-01-15" }
    ]
  },
  {
    id: "STU-002",
    name: "Marcus Chen",
    email: "marcus.chen@villissi.edu",
    phone: "+1 (555) 345-6789",
    rollNumber: "V-2026-4122",
    admissionDate: "2026-01-18",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    parentName: "Li Wei Chen",
    parentEmail: "liwei.chen@gmail.com",
    parentPhone: "+1 (555) 765-4321",
    attendancePercentage: 98.2,
    courseId: "CRS-001",
    batchId: "BAT-001",
    feeHistory: [
      { id: "F-201", amount: 1500, date: "2026-01-11", paymentMethod: "PayPal", status: "Paid", invoiceNumber: "INV-2026-002" },
      { id: "F-202", amount: 1500, date: "2026-04-11", paymentMethod: "PayPal", status: "Paid", invoiceNumber: "INV-2026-105" },
      { id: "F-203", amount: 1500, date: "2026-07-11", paymentMethod: "PayPal", status: "Paid", invoiceNumber: "INV-2026-210" }
    ],
    timeline: [
      { id: "TL-5", action: "Admitted to Advanced AI track", date: "2026-01-18 11:00 AM", by: "Admissions Office", type: "success" },
      { id: "TL-6", action: "Assigned to Batch A Alpha", date: "2026-01-19 09:00 AM", by: "Academic Head", type: "info" }
    ],
    documents: [
      { id: "DOC-4", name: "Marcus_Transcript.pdf", type: "pdf", size: "1.8 MB", uploadedAt: "2026-01-14" }
    ]
  },
  {
    id: "STU-003",
    name: "Elena Rostova",
    email: "elena.r@villissi.edu",
    phone: "+1 (555) 456-7890",
    rollNumber: "V-2026-7731",
    admissionDate: "2026-02-01",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    parentName: "Vladimir Rostov",
    parentEmail: "vlad.rostov@gmail.com",
    parentPhone: "+1 (555) 123-9876",
    attendancePercentage: 88,
    courseId: "CRS-002",
    batchId: "BAT-002",
    feeHistory: [
      { id: "F-301", amount: 1200, date: "2026-01-30", paymentMethod: "Credit Card", status: "Paid", invoiceNumber: "INV-2026-015" },
      { id: "F-302", amount: 1200, date: "2026-04-30", paymentMethod: "Credit Card", status: "Paid", invoiceNumber: "INV-2026-121" },
      { id: "F-303", amount: 1200, date: "2026-07-30", paymentMethod: "Credit Card", status: "Pending", invoiceNumber: "INV-2026-302" }
    ],
    timeline: [
      { id: "TL-7", action: "Admitted to Full-Stack Web Development", date: "2026-02-01 02:00 PM", by: "Admissions Office", type: "success" }
    ],
    documents: [
      { id: "DOC-5", name: "Elena_Enrollment.pdf", type: "pdf", size: "1.2 MB", uploadedAt: "2026-01-29" }
    ]
  },
  {
    id: "STU-004",
    name: "Amara Diop",
    email: "amara.diop@villissi.edu",
    phone: "+1 (555) 567-8901",
    rollNumber: "V-2026-1289",
    admissionDate: "2026-02-10",
    status: "Pending",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
    parentName: "Ousmane Diop",
    parentEmail: "ousmane.d@gmail.com",
    parentPhone: "+1 (555) 456-1234",
    attendancePercentage: 100,
    courseId: "CRS-002",
    batchId: "BAT-002",
    feeHistory: [
      { id: "F-401", amount: 1200, date: "2026-02-08", paymentMethod: "Pending", status: "Pending", invoiceNumber: "INV-2026-022" }
    ],
    timeline: [
      { id: "TL-8", action: "Applied for Full-Stack Web Development", date: "2026-02-10 11:00 AM", by: "Online Portal", type: "info" }
    ],
    documents: [
      { id: "DOC-6", name: "Amara_Passport_Copy.pdf", type: "pdf", size: "3.1 MB", uploadedAt: "2026-02-09" }
    ]
  },
  {
    id: "STU-005",
    name: "Devon Miller",
    email: "devon.miller@villissi.edu",
    phone: "+1 (555) 678-9012",
    rollNumber: "V-2026-6632",
    admissionDate: "2026-03-01",
    status: "Suspended",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    parentName: "Patricia Miller",
    parentEmail: "pat.miller@gmail.com",
    parentPhone: "+1 (555) 789-1234",
    attendancePercentage: 62.4,
    courseId: "CRS-003",
    batchId: "BAT-003",
    feeHistory: [
      { id: "F-501", amount: 900, date: "2026-02-28", paymentMethod: "Credit Card", status: "Paid", invoiceNumber: "INV-2026-033" },
      { id: "F-502", amount: 900, date: "2026-05-28", paymentMethod: "Unpaid", status: "Overdue", invoiceNumber: "INV-2026-172" }
    ],
    timeline: [
      { id: "TL-9", action: "Admitted to Data Science Foundation", date: "2026-03-01 09:00 AM", by: "Admissions Office", type: "success" },
      { id: "TL-10", action: "Suspended due to prolonged consecutive absences", date: "2026-06-15 04:00 PM", by: "Disciplinary Committee", type: "danger" }
    ],
    documents: [
      { id: "DOC-7", name: "Devon_Miller_High_School.pdf", type: "pdf", size: "2.1 MB", uploadedAt: "2026-02-25" }
    ]
  },
  {
    id: "STU-006",
    name: "Kenji Takahashi",
    email: "kenji.t@villissi.edu",
    phone: "+1 (555) 789-0123",
    rollNumber: "V-2025-0012",
    admissionDate: "2025-06-01",
    status: "Graduated",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
    parentName: "Isamu Takahashi",
    parentEmail: "isamu.t@gmail.com",
    parentPhone: "+1 (555) 890-2345",
    attendancePercentage: 96.8,
    courseId: "CRS-001",
    batchId: "BAT-001",
    feeHistory: [
      { id: "F-601", amount: 1500, date: "2025-06-01", paymentMethod: "Credit Card", status: "Paid", invoiceNumber: "INV-2025-001" },
      { id: "F-602", amount: 1500, date: "2025-09-01", paymentMethod: "Credit Card", status: "Paid", invoiceNumber: "INV-2025-104" },
      { id: "F-603", amount: 1500, date: "2025-12-01", paymentMethod: "Bank Transfer", status: "Paid", invoiceNumber: "INV-2025-231" }
    ],
    timeline: [
      { id: "TL-11", action: "Graduated with high distinction honors", date: "2026-05-15 04:30 PM", by: "Dean of Academics", type: "success" }
    ],
    documents: [
      { id: "DOC-8", name: "Kenji_Diploma_Cert.pdf", type: "pdf", size: "1.4 MB", uploadedAt: "2026-05-18" }
    ]
  }
];

// backend/repositories/baseRepository.ts
var inMemoryDb = {
  User: [
    { id: "usr-1", name: "Kishan Kumar", email: "kishan143ch@gmail.com", role: "Super Admin", isEmailVerified: true, avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150" },
    { id: "usr-2", name: "Sarah Jenkins", email: "sarah.j@villissi.edu", role: "Student", isEmailVerified: true, avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" },
    { id: "usr-3", name: "Prof. Helen Clark", email: "helen.clark@villissi.edu", role: "Teacher", isEmailVerified: true, avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150" },
    { id: "usr-4", name: "Janice Henderson", email: "janice.h@villissi.edu", role: "Employee", isEmailVerified: true, avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150" },
    { id: "usr-5", name: "Admin User", email: "admin@villissi.edu", role: "Admin", isEmailVerified: true, avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150" },
    { id: "usr-6", name: "Manager User", email: "manager@villissi.edu", role: "Manager", isEmailVerified: true, avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150" }
  ],
  Student: [...INITIAL_STUDENTS],
  Course: [
    { id: "CRS-001", name: "Advanced AI & Deep Learning", code: "CRS-AI-001", category: "Artificial Intelligence", description: "Advanced Transformer architectures, Reinforcement Learning, and fine-tuning mechanics.", duration: "6 Months", fees: 4500, teacherName: "Prof. Helen Clark", progress: 68 },
    { id: "CRS-002", name: "Full-Stack Web Development", code: "CRS-WEB-002", category: "Software Engineering", description: "Comprehensive MERN/PERN stack training, microservices, and system design patterns.", duration: "6 Months", fees: 3600, teacherName: "Marcus Aurelius", progress: 40 }
  ],
  Batch: [
    { id: "BAT-001", name: "Batch A Alpha", code: "B-AI-2026A", teacherName: "Prof. Helen Clark", studentsCount: 22, schedule: "Mon, Wed, Fri (09:00 AM)", status: "Active" },
    { id: "BAT-002", name: "Batch B Web", code: "B-WEB-2026B", teacherName: "Marcus Aurelius", studentsCount: 18, schedule: "Tue, Thu, Sat (11:00 AM)", status: "Active" }
  ],
  Lecture: [
    { id: "LEC-101", title: "Attention Mechanism & Transformers", subject: "Deep Neural Networks", teacherName: "Prof. Helen Clark", classroom: "Hall A (Ground Floor)", time: "09:00 AM - 10:30 AM", day: "Monday", meetingLink: "https://zoom.us/j/9842103289", materials: [] },
    { id: "LEC-102", title: "RLHF & Alignment Strategies", subject: "LLM Alignment", teacherName: "Prof. Helen Clark", classroom: "Lab 2 (First Floor)", time: "11:00 AM - 12:30 PM", day: "Wednesday", meetingLink: "https://zoom.us/j/9842103289", materials: [] }
  ],
  Attendance: [
    { id: "ATT-1", userId: "STU-001", date: "2026-07-15", status: "Present", remarks: "On time" },
    { id: "ATT-2", userId: "STU-001", date: "2026-07-14", status: "Late", remarks: "Commute delay" }
  ],
  AttendanceRequest: [
    { id: "REQ-1", name: "Sarah Jenkins", date: "2026-07-12", requestedStatus: "Present", reason: "Forgot to swipe card at gate entrance.", status: "Pending" }
  ],
  Doubt: [
    { id: "D-1", student: "Sarah Jenkins", course: "Advanced AI & Deep Learning", query: "Why do we divide by the square root of key dimension in dot-product attention?", isAnswered: true, answer: "Yes, exactly! As d_k grows large, the softmax function gets pushed into regions with extremely small gradients." },
    { id: "D-2", student: "Marcus Chen", course: "Advanced AI & Deep Learning", query: "Is learning rate decay critical when training with AdamW, or does its internal adaptive momentum handle optimization sufficiently?", isAnswered: false, answer: "" }
  ],
  Notification: [
    { id: "NTF-1", title: "Tuition Fee Invoice Dispatched", content: "Tuition fee for Quarter 3 is now overdue.", target: "Students", channels: ["In-App", "Email"], timestamp: "2026-07-15T09:00:00Z" }
  ],
  Invoice: [
    { id: "INV-1", invoiceNumber: "INV-2026-209", studentName: "Sarah Jenkins", courseName: "Advanced AI & Deep Learning", amount: 1500, discount: 100, scholarship: 200, totalDue: 1200, status: "Paid", dueDate: "2026-07-10" },
    { id: "INV-2", invoiceNumber: "INV-2026-302", studentName: "Elena Rostova", courseName: "Full-Stack Web Development", amount: 1200, discount: 0, scholarship: 0, totalDue: 1200, status: "Pending", dueDate: "2026-07-30" }
  ],
  Payment: [
    { id: "PMT-1", invoiceNumber: "INV-2026-209", studentName: "Sarah Jenkins", amount: 1200, method: "Stripe Credit Card", date: "2026-07-10", transactionId: "TXN-998811" }
  ],
  Salary: [
    { id: "SLR-1", staffName: "Janice Henderson", role: "Admissions Lead", department: "Admissions & Support", baseSalary: 4200, allowances: 300, deductions: 100, netPaid: 4400, payPeriod: "June 2026", status: "Dispatched" }
  ],
  Leave: [
    { id: "LVE-1", staffName: "Janice Henderson", reason: "Annual wellness dental screening.", startDate: "2026-07-20", endDate: "2026-07-20", totalDays: 1, status: "Pending" }
  ],
  Finance: [
    { id: "FIN-1", month: "June 2026", revenue: 45e3, expenses: 18e3, profit: 27e3 }
  ],
  Expense: [
    { id: "EXP-1", title: "Server Hosting Infrastructure", amount: 1200, category: "Cloud Infrastructure", date: "2026-06-15", status: "Cleared" }
  ],
  Income: [
    { id: "INC-1", source: "Student Course Fees", amount: 45e3, category: "Tuition", date: "2026-06-15" }
  ],
  Document: [
    { id: "DOC-1", name: "High_School_Transcript_Jenkins.pdf", type: "pdf", category: "Student", url: "https://example.com/transcript.pdf", uploadedAt: "2026-01-12", size: "2.4 MB" }
  ]
};
var Repository = class {
  modelName;
  constructor(modelName) {
    this.modelName = modelName;
  }
  // Get matching Mongoose model
  getModel() {
    return schemas_exports[this.modelName];
  }
  async create(data) {
    if (checkDatabaseConnection()) {
      const Model = this.getModel();
      const instance = new Model(data);
      return await instance.save();
    } else {
      const newRecord = { id: `${this.modelName.substring(0, 3).toUpperCase()}-${Date.now()}`, ...data, createdAt: /* @__PURE__ */ new Date() };
      inMemoryDb[this.modelName] = inMemoryDb[this.modelName] || [];
      inMemoryDb[this.modelName].push(newRecord);
      return newRecord;
    }
  }
  async find(filter = {}, options = {}) {
    if (checkDatabaseConnection()) {
      const Model = this.getModel();
      let query = Model.find(filter);
      if (options.search && options.searchFields) {
        const searchRegex = new RegExp(options.search, "i");
        const orConditions = options.searchFields.map((field) => ({ [field]: searchRegex }));
        query = query.or(orConditions);
      }
      const total = await Model.countDocuments(query);
      if (options.sort) {
        query = query.sort(options.sort);
      }
      const page = options.page || 1;
      const limit = options.limit || 10;
      query = query.skip((page - 1) * limit).limit(limit);
      const data = await query.exec();
      return { data, total };
    } else {
      let list = inMemoryDb[this.modelName] || [];
      list = list.filter((item) => {
        for (const key in filter) {
          if (item[key] !== void 0 && item[key] !== filter[key]) return false;
        }
        return true;
      });
      if (options.search && options.searchFields) {
        const term = options.search.toLowerCase();
        list = list.filter((item) => {
          return options.searchFields.some((field) => {
            return item[field] && String(item[field]).toLowerCase().includes(term);
          });
        });
      }
      const total = list.length;
      if (options.sort) {
        const isDescending = options.sort.startsWith("-");
        const sortField = isDescending ? options.sort.substring(1) : options.sort;
        list.sort((a, b) => {
          if (a[sortField] < b[sortField]) return isDescending ? 1 : -1;
          if (a[sortField] > b[sortField]) return isDescending ? -1 : 1;
          return 0;
        });
      }
      const page = options.page || 1;
      const limit = options.limit || 10;
      const start = (page - 1) * limit;
      const paginatedList = list.slice(start, start + limit);
      return { data: paginatedList, total };
    }
  }
  async findById(id) {
    if (checkDatabaseConnection()) {
      const Model = this.getModel();
      return await Model.findById(id).exec();
    } else {
      const list = inMemoryDb[this.modelName] || [];
      return list.find((item) => item.id === id || item._id === id);
    }
  }
  async findOne(filter) {
    if (checkDatabaseConnection()) {
      const Model = this.getModel();
      return await Model.findOne(filter).exec();
    } else {
      const list = inMemoryDb[this.modelName] || [];
      return list.find((item) => {
        for (const key in filter) {
          if (item[key] !== filter[key]) return false;
        }
        return true;
      });
    }
  }
  async updateById(id, updateData) {
    if (checkDatabaseConnection()) {
      const Model = this.getModel();
      return await Model.findByIdAndUpdate(id, updateData, { new: true }).exec();
    } else {
      const list = inMemoryDb[this.modelName] || [];
      const idx = list.findIndex((item) => item.id === id || item._id === id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...updateData, updatedAt: /* @__PURE__ */ new Date() };
        return list[idx];
      }
      return null;
    }
  }
  async deleteById(id) {
    if (checkDatabaseConnection()) {
      const Model = this.getModel();
      const result = await Model.findByIdAndDelete(id).exec();
      return result !== null;
    } else {
      const list = inMemoryDb[this.modelName] || [];
      const idx = list.findIndex((item) => item.id === id || item._id === id);
      if (idx !== -1) {
        list.splice(idx, 1);
        return true;
      }
      return false;
    }
  }
};

// backend/repositories/index.ts
var userRepository = new Repository("User");
var studentRepository = new Repository("Student");
var employeeRepository = new Repository("Employee");
var teacherRepository = new Repository("Teacher");
var managerRepository = new Repository("Manager");
var courseRepository = new Repository("Course");
var subjectRepository = new Repository("Subject");
var moduleRepository = new Repository("Module");
var lessonRepository = new Repository("Lesson");
var lectureRepository = new Repository("Lecture");
var batchRepository = new Repository("Batch");
var enrollmentRepository = new Repository("Enrollment");
var attendanceRepository = new Repository("Attendance");
var attendanceRequestRepository = new Repository("AttendanceRequest");
var assignmentRepository = new Repository("Assignment");
var submissionRepository = new Repository("Submission");
var doubtRepository = new Repository("Doubt");
var replyRepository = new Repository("Reply");
var notificationRepository = new Repository("Notification");
var financeRepository = new Repository("Finance");
var expenseRepository = new Repository("Expense");
var incomeRepository = new Repository("Income");
var invoiceRepository = new Repository("Invoice");
var paymentRepository = new Repository("Payment");
var salaryRepository = new Repository("Salary");
var leaveRepository = new Repository("Leave");
var departmentRepository = new Repository("Department");
var documentRepository = new Repository("Document");
var settingsRepository = new Repository("Settings");

// backend/config/jwt.ts
var import_jsonwebtoken = __toESM(require("jsonwebtoken"), 1);
var ACCESS_SECRET = process.env.JWT_SECRET || "villissi_crm_default_access_secret_998811";
var REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "villissi_crm_default_refresh_secret_223344";
var generateAccessToken = (payload) => {
  return import_jsonwebtoken.default.sign(payload, ACCESS_SECRET, { expiresIn: "15m" });
};
var generateRefreshToken = (payload) => {
  return import_jsonwebtoken.default.sign(payload, REFRESH_SECRET, { expiresIn: "7d" });
};
var verifyAccessToken = (token) => {
  return import_jsonwebtoken.default.verify(token, ACCESS_SECRET);
};

// backend/config/mail.ts
var import_nodemailer = __toESM(require("nodemailer"), 1);
var transporter = null;
var getMailTransporter = () => {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (host && user && pass) {
    transporter = import_nodemailer.default.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass
      }
    });
    console.log(`\u2705 Mail transporter configured for host: ${host}`);
  } else {
    console.warn("\u26A0\uFE0F SMTP credentials not specified. Mail transporter will run in simulated fallback logging mode.");
    transporter = {
      sendMail: async (mailOptions) => {
        console.log("\u2709\uFE0F [Simulated Email Sent]:", {
          from: mailOptions.from || process.env.SMTP_FROM || "Villissi CRM <noreply@villissi.edu>",
          to: mailOptions.to,
          subject: mailOptions.subject,
          text: mailOptions.text,
          html: mailOptions.html ? "[HTML Body Content]" : void 0
        });
        return { messageId: `sim-msg-${Date.now()}` };
      }
    };
  }
  return transporter;
};
var sendMailNotification = async (to, subject, text, html) => {
  try {
    const mailer = getMailTransporter();
    await mailer.sendMail({
      from: process.env.SMTP_FROM || "Villissi CRM <noreply@villissi.edu>",
      to,
      subject,
      text,
      html
    });
    return true;
  } catch (error) {
    console.error("\u26A0\uFE0F SMTP send failed:", error);
    return false;
  }
};

// backend/socket.ts
var import_socket = require("socket.io");
var io = null;
var initSocketServer = (httpServer) => {
  io = new import_socket.Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
      credentials: true
    },
    transports: ["websocket", "polling"]
  });
  io.on("connection", (socket) => {
    console.log(`\u{1F50C} Client connected: ${socket.id}`);
    socket.on("join_room", (roomName) => {
      socket.join(roomName);
      console.log(`\u{1F464} Client ${socket.id} joined channel: ${roomName}`);
    });
    socket.on("disconnect", () => {
      console.log(`\u{1F50C} Client disconnected: ${socket.id}`);
    });
  });
  return io;
};
var emitNotification = (room, event, payload) => {
  if (io) {
    console.log(`\u{1F4E1} WebSocket Broadcasting Event [${event}] to [${room}]`, payload);
    if (room === "All" || room === "all") {
      io.emit(event, payload);
    } else {
      io.to(room).emit(event, payload);
    }
  } else {
    console.warn(`\u{1F4E1} Socket.io not initialized yet. Skipping real-time broadcast of event: ${event}`);
  }
};

// backend/services/index.ts
var authService = {
  async register(userData) {
    const existing = await userRepository.findOne({ email: userData.email });
    if (existing) throw new Error("User already exists with this email address.");
    const salt = await import_bcrypt.default.genSalt(10);
    const hashedPassword = await import_bcrypt.default.hash(userData.password, salt);
    const user = await userRepository.create({
      ...userData,
      password: hashedPassword,
      isEmailVerified: false
    });
    sendMailNotification(
      user.email,
      "Welcome to Villissi CRM - Email Verification Required",
      `Hello ${user.name},

Please verify your email to unlock all academic portal tools.`
    );
    return user;
  },
  async login(email, password) {
    const user = await userRepository.findOne({ email });
    if (!user) throw new Error("Invalid email or password.");
    if (user.password) {
      const isMatch = await import_bcrypt.default.compare(password, user.password);
      if (!isMatch) throw new Error("Invalid email or password.");
    }
    const payload = { userId: user.id || user._id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);
    return { user, accessToken, refreshToken };
  },
  async getProfile(userId) {
    return await userRepository.findById(userId);
  }
};
var studentService = {
  async getAllStudents(query) {
    return await studentRepository.find({}, query);
  },
  async getStudentById(id) {
    return await studentRepository.findById(id);
  },
  async createStudent(studentData) {
    const student = await studentRepository.create(studentData);
    emitNotification("Students", "student:created", { name: student.name, studentId: student.id });
    return student;
  },
  async updateStudent(id, updateData) {
    return await studentRepository.updateById(id, updateData);
  },
  async deleteStudent(id) {
    return await studentRepository.deleteById(id);
  }
};
var courseService = {
  async getAllCourses(query) {
    return await courseRepository.find({}, query);
  },
  async createCourse(courseData) {
    return await courseRepository.create(courseData);
  },
  async updateCourse(id, updateData) {
    return await courseRepository.updateById(id, updateData);
  },
  async deleteCourse(id) {
    return await courseRepository.deleteById(id);
  }
};
var lectureService = {
  async getAllLectures(query) {
    return await lectureRepository.find({}, query);
  },
  async createLecture(lectureData) {
    const lecture = await lectureRepository.create(lectureData);
    emitNotification("All", "lecture:created", lecture);
    return lecture;
  }
};
var attendanceService = {
  async getAttendance(query) {
    return await attendanceRepository.find({}, query);
  },
  async markAttendance(attendanceData) {
    const record = await attendanceRepository.create(attendanceData);
    emitNotification("All", "attendance:marked", record);
    return record;
  },
  async getPendingRequests() {
    return await attendanceRequestRepository.find({ status: "Pending" });
  },
  async createRequest(reqData) {
    return await attendanceRequestRepository.create(reqData);
  },
  async approveRequest(requestId) {
    const req = await attendanceRequestRepository.updateById(requestId, { status: "Approved" });
    if (req) {
      await attendanceRepository.create({
        userId: req.name,
        date: req.date,
        status: req.requestedStatus,
        remarks: `Approved correction: ${req.reason}`
      });
    }
    return req;
  },
  async rejectRequest(requestId) {
    return await attendanceRequestRepository.updateById(requestId, { status: "Rejected" });
  }
};
var doubtService = {
  async getDoubts(query) {
    return await doubtRepository.find({}, query);
  },
  async createDoubt(doubtData) {
    const doubt = await doubtRepository.create(doubtData);
    emitNotification("Teachers", "doubt:created", doubt);
    return doubt;
  },
  async answerDoubt(id, answer) {
    const updated = await doubtRepository.updateById(id, { isAnswered: true, answer });
    emitNotification("Students", "doubt:answered", updated);
    return updated;
  }
};
var notificationService = {
  async getNotifications(query) {
    return await notificationRepository.find({}, query);
  },
  async createNotification(notifData) {
    const notif = await notificationRepository.create(notifData);
    emitNotification(notifData.target, "notification:posted", notif);
    return notif;
  }
};
var financeService = {
  async getExpenses(query) {
    return await expenseRepository.find({}, query);
  },
  async addExpense(data) {
    return await expenseRepository.create(data);
  },
  async getIncomes(query) {
    return await incomeRepository.find({}, query);
  },
  async addIncome(data) {
    return await incomeRepository.create(data);
  }
};
var feesService = {
  async getInvoices(query) {
    return await invoiceRepository.find({}, query);
  },
  async createInvoice(data) {
    return await invoiceRepository.create(data);
  },
  async payInvoice(invoiceId, paymentDetails) {
    const invoice = await invoiceRepository.findById(invoiceId);
    if (!invoice) throw new Error("Invoice not found.");
    const payment = await paymentRepository.create({
      invoiceNumber: invoice.invoiceNumber,
      studentName: invoice.studentName,
      amount: paymentDetails.amount,
      method: paymentDetails.method,
      date: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
      transactionId: `TXN-${Date.now()}`
    });
    await invoiceRepository.updateById(invoiceId, { status: "Paid" });
    return { invoice, payment };
  }
};
var searchService = {
  async globalSearch(term) {
    const { data: students } = await studentRepository.find({}, { search: term, searchFields: ["name", "email"] });
    const { data: courses } = await courseRepository.find({}, { search: term, searchFields: ["name", "category"] });
    const { data: batches } = await batchRepository.find({}, { search: term, searchFields: ["name", "code"] });
    return { students, courses, batches };
  }
};

// backend/middleware/errorHandler.ts
var AppError = class extends Error {
  statusCode;
  status;
  isOperational;
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
};
var errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const status = err.status || "error";
  console.error("\u{1F4A5} Error Handler caught an exception:", {
    message: err.message,
    stack: err.stack,
    statusCode
  });
  res.status(statusCode).json({
    status,
    message: err.message || "Internal Server Error",
    ...process.env.NODE_ENV !== "production" && { stack: err.stack }
  });
};

// backend/controllers/index.ts
var asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
var authController = {
  register: asyncHandler(async (req, res) => {
    const user = await authService.register(req.body);
    res.status(201).json({ status: "success", data: { user } });
  }),
  login: asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const { user, accessToken, refreshToken } = await authService.login(email, password);
    res.cookie("accessToken", accessToken, { httpOnly: true, secure: true, sameSite: "none" });
    res.cookie("refreshToken", refreshToken, { httpOnly: true, secure: true, sameSite: "none" });
    res.status(200).json({ status: "success", data: { user, accessToken, refreshToken } });
  }),
  logout: asyncHandler(async (req, res) => {
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    res.status(200).json({ status: "success", message: "Logged out successfully" });
  }),
  getProfile: asyncHandler(async (req, res) => {
    if (!req.user) throw new AppError("Authentication context missing.", 401);
    const profile = await authService.getProfile(req.user.userId);
    res.status(200).json({ status: "success", data: { profile } });
  })
};
var studentController = {
  getAll: asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page || "1");
    const limit = parseInt(req.query.limit || "10");
    const sort = req.query.sort;
    const search = req.query.search;
    const result = await studentService.getAllStudents({ page, limit, sort, search, searchFields: ["name", "email", "studentId"] });
    res.status(200).json({ status: "success", results: result.total, data: result.data });
  }),
  getById: asyncHandler(async (req, res) => {
    const student = await studentService.getStudentById(req.params.id);
    if (!student) throw new AppError("Student not found.", 404);
    res.status(200).json({ status: "success", data: student });
  }),
  create: asyncHandler(async (req, res) => {
    const student = await studentService.createStudent(req.body);
    res.status(201).json({ status: "success", data: student });
  }),
  update: asyncHandler(async (req, res) => {
    const student = await studentService.updateStudent(req.params.id, req.body);
    if (!student) throw new AppError("Student not found to update.", 404);
    res.status(200).json({ status: "success", data: student });
  }),
  delete: asyncHandler(async (req, res) => {
    const deleted = await studentService.deleteStudent(req.params.id);
    if (!deleted) throw new AppError("Student not found to delete.", 404);
    res.status(204).json({ status: "success", data: null });
  })
};
var courseController = {
  getAll: asyncHandler(async (req, res) => {
    const courses = await courseService.getAllCourses({});
    res.status(200).json({ status: "success", data: courses.data });
  }),
  create: asyncHandler(async (req, res) => {
    const course = await courseService.createCourse(req.body);
    res.status(201).json({ status: "success", data: course });
  }),
  update: asyncHandler(async (req, res) => {
    const updated = await courseService.updateCourse(req.params.id, req.body);
    res.status(200).json({ status: "success", data: updated });
  }),
  delete: asyncHandler(async (req, res) => {
    await courseService.deleteCourse(req.params.id);
    res.status(204).json({ status: "success", data: null });
  })
};
var lectureController = {
  getAll: asyncHandler(async (req, res) => {
    const lectures = await lectureService.getAllLectures({});
    res.status(200).json({ status: "success", data: lectures.data });
  }),
  create: asyncHandler(async (req, res) => {
    const lecture = await lectureService.createLecture(req.body);
    res.status(201).json({ status: "success", data: lecture });
  })
};
var attendanceController = {
  getLogs: asyncHandler(async (req, res) => {
    const logs = await attendanceService.getAttendance({});
    res.status(200).json({ status: "success", data: logs.data });
  }),
  mark: asyncHandler(async (req, res) => {
    const log = await attendanceService.markAttendance(req.body);
    res.status(201).json({ status: "success", data: log });
  }),
  getRequests: asyncHandler(async (req, res) => {
    const requests = await attendanceService.getPendingRequests();
    res.status(200).json({ status: "success", data: requests.data });
  }),
  createCorrectionRequest: asyncHandler(async (req, res) => {
    const correction = await attendanceService.createRequest(req.body);
    res.status(201).json({ status: "success", data: correction });
  }),
  approve: asyncHandler(async (req, res) => {
    const approved = await attendanceService.approveRequest(req.params.id);
    res.status(200).json({ status: "success", data: approved });
  }),
  reject: asyncHandler(async (req, res) => {
    const rejected = await attendanceService.rejectRequest(req.params.id);
    res.status(200).json({ status: "success", data: rejected });
  })
};
var doubtController = {
  getAll: asyncHandler(async (req, res) => {
    const doubts = await doubtService.getDoubts({});
    res.status(200).json({ status: "success", data: doubts.data });
  }),
  create: asyncHandler(async (req, res) => {
    const doubt = await doubtService.createDoubt(req.body);
    res.status(201).json({ status: "success", data: doubt });
  }),
  answer: asyncHandler(async (req, res) => {
    const { answer } = req.body;
    const answered = await doubtService.answerDoubt(req.params.id, answer);
    res.status(200).json({ status: "success", data: answered });
  })
};
var notificationController = {
  getAll: asyncHandler(async (req, res) => {
    const list = await notificationService.getNotifications({});
    res.status(200).json({ status: "success", data: list.data });
  }),
  create: asyncHandler(async (req, res) => {
    const notification = await notificationService.createNotification(req.body);
    res.status(201).json({ status: "success", data: notification });
  })
};
var financeController = {
  getExpenses: asyncHandler(async (req, res) => {
    const items = await financeService.getExpenses({});
    res.status(200).json({ status: "success", data: items.data });
  }),
  addExpense: asyncHandler(async (req, res) => {
    const item = await financeService.addExpense(req.body);
    res.status(201).json({ status: "success", data: item });
  }),
  getIncome: asyncHandler(async (req, res) => {
    const items = await financeService.getIncomes({});
    res.status(200).json({ status: "success", data: items.data });
  }),
  addIncome: asyncHandler(async (req, res) => {
    const item = await financeService.addIncome(req.body);
    res.status(201).json({ status: "success", data: item });
  })
};
var feesController = {
  getInvoices: asyncHandler(async (req, res) => {
    const list = await feesService.getInvoices({});
    res.status(200).json({ status: "success", data: list.data });
  }),
  createInvoice: asyncHandler(async (req, res) => {
    const invoice = await feesService.createInvoice(req.body);
    res.status(201).json({ status: "success", data: invoice });
  }),
  pay: asyncHandler(async (req, res) => {
    const result = await feesService.payInvoice(req.params.id, req.body);
    res.status(200).json({ status: "success", data: result });
  })
};
var searchController = {
  globalSearch: asyncHandler(async (req, res) => {
    const term = req.query.q || "";
    const results = await searchService.globalSearch(term);
    res.status(200).json({ status: "success", data: results });
  })
};
var dashboardController = {
  getStats: asyncHandler(async (req, res) => {
    res.status(200).json({
      status: "success",
      data: {
        totalStudents: 48,
        totalTeachers: 8,
        totalCourses: 12,
        activeBatches: 6,
        revenueMetrics: {
          monthlyRevenue: 15400,
          pendingAmount: 3200,
          expenseMonthly: 4100
        },
        charts: {
          attendanceOverview: [
            { day: "Mon", Present: 92, Late: 5 },
            { day: "Tue", Present: 95, Late: 2 },
            { day: "Wed", Present: 88, Late: 8 },
            { day: "Thu", Present: 94, Late: 4 },
            { day: "Fri", Present: 91, Late: 6 }
          ]
        }
      }
    });
  })
};

// backend/middleware/auth.ts
var authMiddleware = (req, res, next) => {
  try {
    let token = "";
    if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    } else if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (!token) {
      return next(new AppError("You are not logged in. Please log in to get access.", 401));
    }
    try {
      const decoded = verifyAccessToken(token);
      req.user = decoded;
      next();
    } catch (err) {
      return next(new AppError("Invalid token or token has expired. Please authenticate again.", 401));
    }
  } catch (error) {
    next(error);
  }
};

// backend/middleware/roles.ts
var restrictTo = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("User session not found on request context.", 401));
    }
    const { role } = req.user;
    if (role === "Super Admin") {
      return next();
    }
    if (!allowedRoles.includes(role)) {
      return next(
        new AppError(
          `Access Denied: Your role '${role}' does not have permission to access this resource.`,
          403
        )
      );
    }
    next();
  };
};

// backend/validators/index.ts
var import_express_validator = require("express-validator");
var registerValidator = [
  (0, import_express_validator.body)("name").trim().notEmpty().withMessage("Name is required."),
  (0, import_express_validator.body)("email").isEmail().withMessage("Please supply a valid email address.").normalizeEmail(),
  (0, import_express_validator.body)("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters long."),
  (0, import_express_validator.body)("role").optional().isIn(["Super Admin", "Admin", "Manager", "Teacher", "Employee", "Student"]).withMessage("Invalid role specified.")
];
var loginValidator = [
  (0, import_express_validator.body)("email").isEmail().withMessage("Please supply a valid email address."),
  (0, import_express_validator.body)("password").notEmpty().withMessage("Password cannot be empty.")
];
var studentValidator = [
  (0, import_express_validator.body)("name").trim().notEmpty().withMessage("Student name is required."),
  (0, import_express_validator.body)("email").isEmail().withMessage("Please supply a valid email address."),
  (0, import_express_validator.body)("batchId").notEmpty().withMessage("Batch ID selection is required.")
];
var courseValidator = [
  (0, import_express_validator.body)("name").trim().notEmpty().withMessage("Course name is required."),
  (0, import_express_validator.body)("code").trim().notEmpty().withMessage("Course code is required."),
  (0, import_express_validator.body)("fees").isNumeric().withMessage("Fees must be a numeric value."),
  (0, import_express_validator.body)("teacherName").trim().notEmpty().withMessage("Teacher assignment is required.")
];
var lectureValidator = [
  (0, import_express_validator.body)("title").trim().notEmpty().withMessage("Lecture title is required."),
  (0, import_express_validator.body)("subject").trim().notEmpty().withMessage("Subject name is required."),
  (0, import_express_validator.body)("meetingLink").isURL().withMessage("Please specify a valid meeting URL.")
];
var doubtValidator = [
  (0, import_express_validator.body)("student").trim().notEmpty().withMessage("Student name is required."),
  (0, import_express_validator.body)("course").trim().notEmpty().withMessage("Course name is required."),
  (0, import_express_validator.body)("query").trim().notEmpty().withMessage("Doubt query cannot be empty.")
];
var notificationValidator = [
  (0, import_express_validator.body)("title").trim().notEmpty().withMessage("Notification title is required."),
  (0, import_express_validator.body)("content").trim().notEmpty().withMessage("Notification content is required."),
  (0, import_express_validator.body)("target").isIn(["Students", "Teachers", "Employees", "All"]).withMessage("Invalid target audience specified.")
];

// backend/middleware/validation.ts
var import_express_validator2 = require("express-validator");
var validateRequest = (req, res, next) => {
  const errors = (0, import_express_validator2.validationResult)(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: "fail",
      errors: errors.array().map((err) => ({
        field: err.type === "field" ? err.path : "",
        message: err.msg
      }))
    });
  }
  next();
};

// backend/routes/api.ts
var router = (0, import_express.Router)();
router.post("/auth/register", registerValidator, validateRequest, authController.register);
router.post("/auth/login", loginValidator, validateRequest, authController.login);
router.post("/auth/logout", authController.logout);
router.get("/auth/profile", authMiddleware, authController.getProfile);
router.get(
  "/students",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Manager", "Teacher", "Employee"),
  studentController.getAll
);
router.get(
  "/students/:id",
  authMiddleware,
  studentController.getById
);
router.post(
  "/students",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Manager"),
  studentValidator,
  validateRequest,
  studentController.create
);
router.put(
  "/students/:id",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Manager"),
  studentController.update
);
router.delete(
  "/students/:id",
  authMiddleware,
  restrictTo("Super Admin"),
  studentController.delete
);
router.get("/courses", authMiddleware, courseController.getAll);
router.post(
  "/courses",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Manager"),
  courseValidator,
  validateRequest,
  courseController.create
);
router.put(
  "/courses/:id",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Manager"),
  courseController.update
);
router.delete(
  "/courses/:id",
  authMiddleware,
  restrictTo("Super Admin"),
  courseController.delete
);
router.get("/lectures", authMiddleware, lectureController.getAll);
router.post(
  "/lectures",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Teacher"),
  lectureValidator,
  validateRequest,
  lectureController.create
);
router.get("/attendance", authMiddleware, attendanceController.getLogs);
router.post(
  "/attendance",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Teacher"),
  attendanceController.mark
);
router.get(
  "/attendance/requests",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Manager"),
  attendanceController.getRequests
);
router.post(
  "/attendance/requests",
  authMiddleware,
  restrictTo("Student"),
  attendanceController.createCorrectionRequest
);
router.post(
  "/attendance/requests/:id/approve",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Manager"),
  attendanceController.approve
);
router.post(
  "/attendance/requests/:id/reject",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Manager"),
  attendanceController.reject
);
router.get("/doubts", authMiddleware, doubtController.getAll);
router.post(
  "/doubts",
  authMiddleware,
  restrictTo("Student"),
  doubtValidator,
  validateRequest,
  doubtController.create
);
router.post(
  "/doubts/:id/answer",
  authMiddleware,
  restrictTo("Super Admin", "Teacher"),
  doubtController.answer
);
router.get("/notifications", authMiddleware, notificationController.getAll);
router.post(
  "/notifications",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Manager", "Teacher"),
  notificationValidator,
  validateRequest,
  notificationController.create
);
router.get(
  "/finance/expenses",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Manager"),
  financeController.getExpenses
);
router.post(
  "/finance/expenses",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Manager"),
  financeController.addExpense
);
router.get(
  "/finance/income",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Manager"),
  financeController.getIncome
);
router.post(
  "/finance/income",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Manager"),
  financeController.addIncome
);
router.get("/fees/invoices", authMiddleware, feesController.getInvoices);
router.post(
  "/fees/invoices",
  authMiddleware,
  restrictTo("Super Admin", "Admin", "Manager"),
  feesController.createInvoice
);
router.post(
  "/fees/invoices/:id/pay",
  authMiddleware,
  feesController.pay
);
router.get("/search", authMiddleware, searchController.globalSearch);
router.get("/dashboard/stats", authMiddleware, dashboardController.getStats);
var api_default = router;

// backend/app.ts
var import_swagger_ui_express = __toESM(require("swagger-ui-express"), 1);

// backend/config/swagger.ts
var swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "Villissi CRM Backend API",
    description: 'API Documentation for the Educational CRM "Villissi CRM". Features multi-role authentication, student, employee, lecture, attendance, doubts, and finance management.',
    version: "1.0.0",
    contact: {
      name: "Villissi CRM Support",
      email: "support@villissi.edu"
    }
  },
  servers: [
    {
      url: "/api",
      description: "Main API Gateway"
    }
  ],
  paths: {
    "/auth/register": {
      post: {
        summary: "Register a new system user",
        tags: ["Authentication"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  email: { type: "string" },
                  password: { type: "string" },
                  role: { type: "string", enum: ["Super Admin", "Admin", "Manager", "Teacher", "Employee", "Student"] }
                },
                required: ["name", "email", "password"]
              }
            }
          }
        },
        responses: {
          201: { description: "Registration successful" },
          400: { description: "Invalid user inputs or user already exists" }
        }
      }
    },
    "/auth/login": {
      post: {
        summary: "Log in to the platform",
        tags: ["Authentication"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  email: { type: "string" },
                  password: { type: "string" }
                },
                required: ["email", "password"]
              }
            }
          }
        },
        responses: {
          200: { description: "Authentication successful. Emits tokens and session cookies." },
          401: { description: "Invalid credentials provided" }
        }
      }
    },
    "/auth/profile": {
      get: {
        summary: "Get currently authenticated user details",
        tags: ["Authentication"],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: "Profile details retrieved successfully" },
          401: { description: "Unauthorized request" }
        }
      }
    },
    "/students": {
      get: {
        summary: "Query enrolled students with search, filters, pagination",
        tags: ["Student Module"],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } },
          { name: "search", in: "query", schema: { type: "string" } }
        ],
        responses: {
          200: { description: "Paginated students returned successfully" }
        }
      },
      post: {
        summary: "Enroll/Register a new Student",
        tags: ["Student Module"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  email: { type: "string" },
                  batchId: { type: "string" }
                }
              }
            }
          }
        },
        responses: {
          201: { description: "Student registered successfully" }
        }
      }
    },
    "/courses": {
      get: {
        summary: "Get all available academic courses",
        tags: ["Course Module"],
        responses: {
          200: { description: "Course list retrieved successfully" }
        }
      }
    },
    "/lectures": {
      get: {
        summary: "Get list of lecture schedules",
        tags: ["Lecture Module"],
        responses: {
          200: { description: "Lectures retrieved successfully" }
        }
      },
      post: {
        summary: "Schedule a new lecture",
        tags: ["Lecture Module"],
        responses: {
          201: { description: "Lecture scheduled successfully" }
        }
      }
    },
    "/attendance": {
      get: {
        summary: "Get attendance logs",
        tags: ["Attendance Module"],
        responses: {
          200: { description: "Attendance logs returned successfully" }
        }
      }
    },
    "/dashboard/stats": {
      get: {
        summary: "Get CRM stats",
        tags: ["Dashboard Analytics"],
        responses: {
          200: { description: "Metrics retrieved successfully" }
        }
      }
    }
  },
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    }
  }
};
var swagger_default = swaggerDocument;

// backend/app.ts
var app = (0, import_express2.default)();
app.set("trust proxy", 1);
app.use((0, import_helmet.default)({
  contentSecurityPolicy: false,
  // Turned off CSP for preview frame flexibility
  crossOriginEmbedderPolicy: false
}));
app.use((0, import_cors.default)({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  credentials: true
}));
app.use((0, import_compression.default)());
app.use((0, import_morgan.default)("dev"));
app.use(import_express2.default.json({ limit: "10mb" }));
app.use(import_express2.default.urlencoded({ extended: true, limit: "10mb" }));
app.use((0, import_cookie_parser.default)());
app.use("/uploads", import_express2.default.static(import_path.default.join(process.cwd(), "uploads")));
var limiter = (0, import_express_rate_limit.default)({
  windowMs: 15 * 60 * 1e3,
  // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: "Too many requests from this IP. Please try again later."
});
app.use("/api/", limiter);
app.use("/api", api_default);
app.use("/api/docs", import_swagger_ui_express.default.serve, import_swagger_ui_express.default.setup(swagger_default));
var app_default = app;

// backend/server.ts
var import_vite = require("vite");

// backend/middleware/notFound.ts
var notFound = (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
};

// backend/server.ts
var import_express3 = __toESM(require("express"), 1);
import_dotenv.default.config({ path: import_path2.default.join(process.cwd(), "backend", ".env") });
import_dotenv.default.config();
async function startServer() {
  await connectDatabase();
  const server = import_http.default.createServer(app_default);
  initSocketServer(server);
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa",
      configFile: import_path2.default.join(process.cwd(), "frontend", "vite.config.ts")
    });
    app_default.use(vite.middlewares);
  } else {
    const distPath = import_path2.default.join(process.cwd(), "dist");
    app_default.use(import_express3.default.static(distPath));
    app_default.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) {
        return next();
      }
      res.sendFile(import_path2.default.join(distPath, "index.html"));
    });
  }
  app_default.use(notFound);
  app_default.use(errorHandler);
  const PORT = 3e3;
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`\u{1F680} Villissi CRM Backend & Frontend running smoothly on port ${PORT}`);
    console.log(`\u{1F310} Swagger documentation live at http://localhost:${PORT}/api/docs`);
  });
}
startServer().catch((error) => {
  console.error("\u{1F4A5} Critical error during full-stack startup sequence:", error);
});
//# sourceMappingURL=server.cjs.map
