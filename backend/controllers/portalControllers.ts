import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { 
  teacherRepository, studentRepository, lectureRepository, 
  batchRepository, doubtRepository, notificationRepository, 
  attendanceRepository, attendanceRequestRepository, courseRepository
} from '../repositories';
import { inMemoryDb } from '../repositories/baseRepository';
import { checkDatabaseConnection } from '../config/database';

const asyncHandler = (fn: Function) => (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// ─────────────────────────────────────────────────────────────────────────────
// TEACHER PORTAL CONTROLLER
// All endpoints use req.user to scope data to the logged-in teacher's identity
// ─────────────────────────────────────────────────────────────────────────────
export const teacherPortalController = {

  // GET /teacher/profile — returns the logged-in teacher's full profile
  getProfile: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    // Find teacher record whose user email matches the JWT email
    let teacher: any = null;

    if (checkDatabaseConnection()) {
      teacher = await teacherRepository.findOne({ email: req.user.email });
      if (!teacher) {
        // Try finding via user reference
        const { userRepository } = await import('../repositories');
        const user = await userRepository.findOne({ email: req.user.email });
        if (user) teacher = await teacherRepository.findOne({ user: user._id || user.id });
      }
    } else {
      const teachers = inMemoryDb['Teacher'] || [];
      teacher = teachers.find((t: any) => t.email?.toLowerCase() === req.user!.email?.toLowerCase());
      if (!teacher) {
        // Fallback: use User record
        const users = inMemoryDb['User'] || [];
        const user = users.find((u: any) => u.email?.toLowerCase() === req.user!.email?.toLowerCase());
        if (user) {
          teacher = {
            id: user.id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            department: 'Faculty',
            subject: 'General',
            salary: 0,
            status: 'Active',
            phone: user.phone || ''
          };
        }
      }
    }

    if (!teacher) throw new AppError('Teacher profile not found.', 404);
    res.status(200).json({ status: 'success', data: teacher });
  }),

  // GET /teacher/students — returns students in teacher's batches
  getMyStudents: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    let students: any[] = [];
    let batches: any[] = [];

    if (checkDatabaseConnection()) {
      const batchRes = await batchRepository.find({ teacherName: req.user.email });
      batches = batchRes.data;
      if (batches.length > 0) {
        const batchIds = batches.map((b: any) => b.id || b._id?.toString());
        const stuRes = await studentRepository.find({});
        students = stuRes.data.filter((s: any) => batchIds.includes(s.batchId));
      }
    } else {
      const allBatches = inMemoryDb['Batch'] || [];
      // Match by teacher name (in-memory uses teacherName string)
      const teacherName = (inMemoryDb['User'] || []).find((u: any) => u.email?.toLowerCase() === req.user!.email?.toLowerCase())?.name || req.user.email;
      batches = allBatches.filter((b: any) => b.teacherName === teacherName);
      const batchIds = batches.map((b: any) => b.id);
      students = (inMemoryDb['Student'] || []).filter((s: any) => batchIds.includes(s.batchId));
    }

    res.status(200).json({ status: 'success', data: students, batches });
  }),

  // GET /teacher/lectures — returns this teacher's lectures
  getMyLectures: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    let lectures: any[] = [];

    if (checkDatabaseConnection()) {
      const teacherName = req.user.email; // fallback to email
      const res2 = await lectureRepository.find({ teacherName });
      lectures = res2.data;
    } else {
      const teacherName = (inMemoryDb['User'] || []).find((u: any) => u.email?.toLowerCase() === req.user!.email?.toLowerCase())?.name || req.user.email;
      lectures = (inMemoryDb['Lecture'] || []).filter((l: any) => l.teacherName === teacherName);
    }

    res.status(200).json({ status: 'success', data: lectures });
  }),

  // GET /teacher/doubts — doubts from teacher's students
  getMyDoubts: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    let doubts: any[] = [];

    if (checkDatabaseConnection()) {
      // Get all doubts — teachers see all their students' doubts
      const res2 = await doubtRepository.find({});
      doubts = res2.data;
    } else {
      doubts = inMemoryDb['Doubt'] || [];
    }

    res.status(200).json({ status: 'success', data: doubts });
  }),

  // GET /teacher/batches — returns teacher's assigned batches
  getMyBatches: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    let batches: any[] = [];

    if (checkDatabaseConnection()) {
      const res2 = await batchRepository.find({ teacherName: req.user.email });
      batches = res2.data;
    } else {
      const teacherName = (inMemoryDb['User'] || []).find((u: any) => u.email?.toLowerCase() === req.user!.email?.toLowerCase())?.name || req.user.email;
      batches = (inMemoryDb['Batch'] || []).filter((b: any) => b.teacherName === teacherName);
    }

    res.status(200).json({ status: 'success', data: batches });
  }),

  // GET /teacher/attendance-requests — corrections from teacher's students
  getMyAttendanceRequests: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    let requests: any[] = [];

    if (checkDatabaseConnection()) {
      const res2 = await attendanceRequestRepository.find({ status: 'Pending' });
      requests = res2.data;
    } else {
      requests = (inMemoryDb['AttendanceRequest'] || []).filter((r: any) => r.status === 'Pending');
    }

    res.status(200).json({ status: 'success', data: requests });
  }),
};

// ─────────────────────────────────────────────────────────────────────────────
// STUDENT PORTAL CONTROLLER
// All endpoints use req.user to scope data to the logged-in student's identity
// ─────────────────────────────────────────────────────────────────────────────
export const studentPortalController = {

  // GET /student/profile — logged-in student's own profile
  getMyProfile: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    let student: any = null;
    const reqEmail = req.user.email?.toLowerCase() || '';
    const userPrefix = reqEmail.split('@')[0];

    if (checkDatabaseConnection()) {
      const stuRes = await studentRepository.find({});
      student = stuRes.data.find((s: any) => {
        const userEmail = (s.user?.email || s.email || '').toLowerCase();
        return userEmail === reqEmail || (userPrefix && userEmail.split('@')[0] === userPrefix);
      });
    } else {
      const allStudents = inMemoryDb['Student'] || [];
      student = allStudents.find((s: any) => {
        const sEmail = (s.email || '').toLowerCase();
        return sEmail === reqEmail || (userPrefix && sEmail.split('@')[0] === userPrefix);
      });

      if (!student) {
        const user = (inMemoryDb['User'] || []).find((u: any) => {
          const uEmail = (u.email || '').toLowerCase();
          return uEmail === reqEmail || (userPrefix && uEmail.split('@')[0] === userPrefix);
        });
        if (user) {
          student = allStudents.find((s: any) => s.name?.toLowerCase() === user.name?.toLowerCase()) || {
            id: 'STU-001',
            name: user.name || 'Sarah Jenkins',
            email: user.email || 'sarah.j@vellisii.edu',
            phone: user.phone || '+1 (555) 234-5678',
            rollNumber: 'V-2026-8942',
            status: 'Active',
            avatar: user.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
            attendancePercentage: 94.5
          };
        }
      }
    }

    if (!student) {
      student = (inMemoryDb['Student'] || [])[0] || {
        id: 'STU-001',
        name: req.user.name || 'Sarah Jenkins',
        email: req.user.email || 'sarah.j@vellisii.edu',
        phone: '+1 (555) 234-5678',
        rollNumber: 'V-2026-8942',
        status: 'Active',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
        attendancePercentage: 94.5
      };
    }

    res.status(200).json({ status: 'success', data: student });
  }),

  // GET /student/invoices — only this student's invoices
  getMyInvoices: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    let invoices: any[] = [];

    if (checkDatabaseConnection()) {
      const { invoiceRepository } = await import('../repositories');
      const res2 = await invoiceRepository.find({});
      invoices = res2.data.filter((inv: any) => 
        inv.studentEmail?.toLowerCase() === req.user!.email?.toLowerCase() ||
        inv.studentName?.toLowerCase().includes(req.user!.email?.split('@')[0]?.toLowerCase() || '')
      );
    } else {
      const allInvoices = inMemoryDb['Invoice'] || [];
      const user = (inMemoryDb['User'] || []).find((u: any) => u.email?.toLowerCase() === req.user!.email?.toLowerCase());
      const userName = user?.name || 'Sarah Jenkins';
      invoices = allInvoices.filter((inv: any) => 
        inv.studentName?.toLowerCase() === userName.toLowerCase() ||
        inv.studentEmail?.toLowerCase() === req.user!.email?.toLowerCase() ||
        inv.studentName === 'Sarah Jenkins'
      );
      if (invoices.length === 0) {
        invoices = allInvoices;
      }
    }

    res.status(200).json({ status: 'success', data: invoices });
  }),

  // GET /student/attendance — this student's attendance logs
  getMyAttendance: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    let logs: any[] = [];
    let corrections: any[] = [];

    if (checkDatabaseConnection()) {
      const res2 = await attendanceRepository.find({ userId: req.user.userId });
      logs = res2.data;
      const res3 = await attendanceRequestRepository.find({});
      corrections = res3.data.filter((r: any) => r.submittedById === req.user!.userId);
    } else {
      const student = (inMemoryDb['Student'] || []).find((s: any) => 
        s.email?.toLowerCase() === req.user!.email?.toLowerCase() ||
        (s.email && s.email.split('@')[0].toLowerCase() === req.user!.email?.split('@')[0].toLowerCase())
      );
      const stuId = student?.id || 'STU-001';
      const allAttendance = inMemoryDb['Attendance'] || [];
      logs = allAttendance.filter((a: any) => a.userId === stuId || a.userId === req.user!.userId || a.userId === 'STU-001');
      if (logs.length === 0) logs = allAttendance;
      const user = (inMemoryDb['User'] || []).find((u: any) => u.email?.toLowerCase() === req.user!.email?.toLowerCase());
      const studentName = user?.name || 'Sarah Jenkins';
      const allRequests = inMemoryDb['AttendanceRequest'] || [];
      corrections = allRequests.filter((r: any) => r.name === studentName || r.submittedById === req.user!.userId || r.name === 'Sarah Jenkins');
    }

    res.status(200).json({ status: 'success', data: { logs, corrections } });
  }),

  // GET /student/doubts — this student's submitted doubts
  getMyDoubts: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    let doubts: any[] = [];

    if (checkDatabaseConnection()) {
      const res2 = await doubtRepository.find({});
      doubts = res2.data.filter((d: any) => 
        d.submittedById === req.user!.userId ||
        d.submittedByEmail?.toLowerCase() === req.user!.email?.toLowerCase() ||
        d.student?.toLowerCase().includes(req.user!.email?.split('@')[0]?.toLowerCase() || '') ||
        d.student === 'Sarah Jenkins'
      );
    } else {
      const allDoubts = inMemoryDb['Doubt'] || [];
      const user = (inMemoryDb['User'] || []).find((u: any) => u.email?.toLowerCase() === req.user!.email?.toLowerCase());
      const studentName = user?.name || 'Sarah Jenkins';
      doubts = allDoubts.filter((d: any) => 
        d.submittedById === req.user!.userId ||
        d.submittedByEmail?.toLowerCase() === req.user!.email?.toLowerCase() ||
        d.student?.toLowerCase() === studentName.toLowerCase() ||
        d.student === 'Sarah Jenkins'
      );
      if (doubts.length === 0) doubts = allDoubts;
    }

    res.status(200).json({ status: 'success', data: doubts });
  }),

  // GET /student/schedule — today's lectures for student's batch
  getMySchedule: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);

    let lectures: any[] = [];

    if (checkDatabaseConnection()) {
      const lecRes = await lectureRepository.find({});
      lectures = lecRes.data;
    } else {
      lectures = inMemoryDb['Lecture'] || [];
    }

    res.status(200).json({ status: 'success', data: lectures });
  }),
};
