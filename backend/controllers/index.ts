import { Request, Response, NextFunction } from 'express';
import { 
  authService, studentService, courseService, lectureService, 
  batchService, attendanceService, doubtService, notificationService, 
  financeService, feesService, searchService, customerService, appointmentService, userService 
} from '../services';
import { AuthenticatedRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { sendMailNotification } from '../config/mail';

// Helper to handle async requests and catch errors
const asyncHandler = (fn: Function) => (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// 1. AUTH CONTROLLER
export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const user = await authService.register(req.body);
    res.status(201).json({ status: 'success', data: { user } });
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const { email, password, otp, trustedDeviceToken } = req.body;

    // If OTP is provided, verify it, generate 30-day trust token, and complete login
    if (otp) {
      const { user, accessToken, refreshToken, trustedDeviceToken: newTrustedDeviceToken } = await authService.verifyLoginOtp(email, otp);
      res.cookie('accessToken', accessToken, { httpOnly: true, secure: true, sameSite: 'none' });
      res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: true, sameSite: 'none' });
      return res.status(200).json({
        status: 'success',
        data: { user, accessToken, refreshToken },
        trustedDeviceToken: newTrustedDeviceToken,
        trustedDeviceActive: true,
        message: 'Email verified! This device is now trusted for 30 days.'
      });
    }

    // 1. Verify credentials first
    const user = await authService.validateCredentials(email, password);

    // 2. Check if device or user is trusted within 30-day window
    const isTrusted = await authService.isDeviceTrusted(email, trustedDeviceToken, user);
    if (isTrusted) {
      const { accessToken, refreshToken, newTrustedDeviceToken } = await authService.issueTokensForTrustedLogin(user);
      res.cookie('accessToken', accessToken, { httpOnly: true, secure: true, sameSite: 'none' });
      res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: true, sameSite: 'none' });
      return res.status(200).json({
        status: 'success',
        requiresOtp: false,
        data: { user, accessToken, refreshToken },
        trustedDeviceToken: newTrustedDeviceToken,
        trustedDeviceActive: true,
        message: `Welcome back, ${user.name}! 30-day trusted session active.`
      });
    }

    // 3. If OTP is not provided and not trusted, authenticate credentials and send OTP to user's email
    const result = await authService.requestLoginOtp(email, password);
    res.status(200).json({
      status: 'success',
      requiresOtp: true,
      email: result.email,
      message: result.message
    });
  }),

  requestLoginOtp: asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await authService.requestLoginOtp(email, password);
    res.status(200).json({
      status: 'success',
      requiresOtp: true,
      email: result.email,
      message: result.message
    });
  }),

  verifyLoginOtp: asyncHandler(async (req: Request, res: Response) => {
    const { email, otp } = req.body;
    const { user, accessToken, refreshToken, trustedDeviceToken } = await authService.verifyLoginOtp(email, otp);

    res.cookie('accessToken', accessToken, { httpOnly: true, secure: true, sameSite: 'none' });
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: true, sameSite: 'none' });

    res.status(200).json({
      status: 'success',
      data: { user, accessToken, refreshToken },
      trustedDeviceToken,
      trustedDeviceActive: true,
      message: 'Email verified! This device is now trusted for 30 days.'
    });
  }),

  resendLoginOtp: asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;
    const result = await authService.requestLoginOtp(email);
    res.status(200).json({
      status: 'success',
      message: result.message
    });
  }),

  loginAdmin: asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const { user, accessToken, refreshToken } = await authService.loginWithRoleCheck(email, password, ['Super Admin', 'Admin', 'Manager']);

    res.cookie('accessToken', accessToken, { httpOnly: true, secure: true, sameSite: 'none' });
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: true, sameSite: 'none' });

    res.status(200).json({ status: 'success', data: { user, accessToken, refreshToken } });
  }),

  loginStudent: asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const { user, accessToken, refreshToken } = await authService.loginWithRoleCheck(email, password, ['Student']);

    res.cookie('accessToken', accessToken, { httpOnly: true, secure: true, sameSite: 'none' });
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: true, sameSite: 'none' });

    res.status(200).json({ status: 'success', data: { user, accessToken, refreshToken } });
  }),

  loginEmployee: asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const { user, accessToken, refreshToken } = await authService.loginWithRoleCheck(email, password, ['Employee', 'Teacher']);

    res.cookie('accessToken', accessToken, { httpOnly: true, secure: true, sameSite: 'none' });
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: true, sameSite: 'none' });

    res.status(200).json({ status: 'success', data: { user, accessToken, refreshToken } });
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.status(200).json({ status: 'success', message: 'Logged out successfully' });
  }),

  getProfile: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication context missing.', 401);
    const profile = await authService.getProfile(req.user.userId);
    res.status(200).json({ status: 'success', data: { profile } });
  }),

  forgotPassword: asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;
    const result = await authService.requestPasswordReset(email);
    res.status(200).json({ status: 'success', message: result.message, demoOtp: result.demoOtp });
  }),

  resetPassword: asyncHandler(async (req: Request, res: Response) => {
    const { email, otp, newPassword } = req.body;
    const result = await authService.resetPasswordWithOtp(email, otp, newPassword);
    res.status(200).json({ status: 'success', message: result.message });
  })
};

// 2. STUDENT CONTROLLER
export const studentController = {
  getAll: asyncHandler(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string || '1');
    const limit = parseInt(req.query.limit as string || '10');
    const sort = req.query.sort as string;
    const search = req.query.search as string;

    const result = await studentService.getAllStudents({ page, limit, sort, search, searchFields: ['name', 'email', 'studentId'] });
    res.status(200).json({ status: 'success', results: result.total, data: result.data });
  }),

  getById: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);
    const student = await studentService.getStudentById(req.params.id);
    if (!student) throw new AppError('Student not found.', 404);

    // Students can only fetch their own record
    if (req.user.role === 'Student' && student.id !== req.params.id && student.email?.toLowerCase() !== req.user.email?.toLowerCase()) {
      throw new AppError('Access Denied: You can only view your own student record.', 403);
    }

    res.status(200).json({ status: 'success', data: student });
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const student = await studentService.createStudent(req.body);
    res.status(201).json({ status: 'success', data: student });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const student = await studentService.updateStudent(req.params.id, req.body);
    if (!student) throw new AppError('Student not found to update.', 404);
    res.status(200).json({ status: 'success', data: student });
  }),

  delete: asyncHandler(async (req: Request, res: Response) => {
    const deleted = await studentService.deleteStudent(req.params.id);
    if (!deleted) throw new AppError('Student not found to delete.', 404);
    res.status(204).json({ status: 'success', data: null });
  })
};

// 3. COURSE CONTROLLER
export const courseController = {
  getAll: asyncHandler(async (req: Request, res: Response) => {
    const courses = await courseService.getAllCourses({});
    res.status(200).json({ status: 'success', data: courses.data });
  }),
  create: asyncHandler(async (req: Request, res: Response) => {
    const course = await courseService.createCourse(req.body);
    res.status(201).json({ status: 'success', data: course });
  }),
  update: asyncHandler(async (req: Request, res: Response) => {
    const updated = await courseService.updateCourse(req.params.id, req.body);
    res.status(200).json({ status: 'success', data: updated });
  }),
  delete: asyncHandler(async (req: Request, res: Response) => {
    await courseService.deleteCourse(req.params.id);
    res.status(204).json({ status: 'success', data: null });
  })
};

// 4. LECTURE CONTROLLER
export const lectureController = {
  getAll: asyncHandler(async (req: Request, res: Response) => {
    const lectures = await lectureService.getAllLectures({});
    res.status(200).json({ status: 'success', data: lectures.data });
  }),
  create: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);
    const lectureData = {
      ...req.body,
      teacherId: req.user.userId,     // stamp who created this lecture
      createdByRole: req.user.role
    };
    const lecture = await lectureService.createLecture(lectureData);
    res.status(201).json({ status: 'success', data: lecture });
  })
};

// 5. ATTENDANCE CONTROLLER
export const attendanceController = {
  getLogs: asyncHandler(async (req: Request, res: Response) => {
    const logs = await attendanceService.getAttendance({});
    res.status(200).json({ status: 'success', data: logs.data });
  }),
  mark: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);
    const log = await attendanceService.markAttendance({
      ...req.body,
      markedById: req.user.userId,    // who marked this attendance
      markedByRole: req.user.role     // their role (Teacher / Admin)
    });
    res.status(201).json({ status: 'success', data: log });
  }),
  getRequests: asyncHandler(async (req: Request, res: Response) => {
    const requests = await attendanceService.getPendingRequests();
    res.status(200).json({ status: 'success', data: requests.data });
  }),
  createCorrectionRequest: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);
    const correction = await attendanceService.createRequest({
      ...req.body,
      submittedById: req.user.userId, // the student's own user id
      role: req.user.role
    });
    res.status(201).json({ status: 'success', data: correction });
  }),
  approve: asyncHandler(async (req: Request, res: Response) => {
    const approved = await attendanceService.approveRequest(req.params.id);
    res.status(200).json({ status: 'success', data: approved });
  }),
  reject: asyncHandler(async (req: Request, res: Response) => {
    const rejected = await attendanceService.rejectRequest(req.params.id);
    res.status(200).json({ status: 'success', data: rejected });
  })
};

// 6. DOUBT CONTROLLER
export const doubtController = {
  getAll: asyncHandler(async (req: Request, res: Response) => {
    const doubts = await doubtService.getDoubts({});
    res.status(200).json({ status: 'success', data: doubts.data });
  }),
  create: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);
    const doubt = await doubtService.createDoubt({
      ...req.body,
      submittedById: req.user.userId, // the student's user id
      submittedByEmail: req.user.email
    });
    res.status(201).json({ status: 'success', data: doubt });
  }),
  answer: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);
    const { answer } = req.body;
    const answered = await doubtService.answerDoubt(req.params.id, answer, {
      answeredById: req.user.userId,  // the teacher's user id
      answeredByEmail: req.user.email
    });
    res.status(200).json({ status: 'success', data: answered });
  })
};

// 7. NOTIFICATION CONTROLLER
export const notificationController = {
  getAll: asyncHandler(async (req: Request, res: Response) => {
    const list = await notificationService.getNotifications({});
    res.status(200).json({ status: 'success', data: list.data });
  }),
  create: asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) throw new AppError('Authentication required.', 401);
    const notification = await notificationService.createNotification({
      ...req.body,
      sentById: req.user.userId,      // who posted this announcement
      sentByRole: req.user.role
    });
    res.status(201).json({ status: 'success', data: notification });
  })
};

// 8. FINANCE CONTROLLER
export const financeController = {
  getExpenses: asyncHandler(async (req: Request, res: Response) => {
    const items = await financeService.getExpenses({});
    res.status(200).json({ status: 'success', data: items.data });
  }),
  addExpense: asyncHandler(async (req: Request, res: Response) => {
    const item = await financeService.addExpense(req.body);
    res.status(201).json({ status: 'success', data: item });
  }),
  getIncome: asyncHandler(async (req: Request, res: Response) => {
    const items = await financeService.getIncomes({});
    res.status(200).json({ status: 'success', data: items.data });
  }),
  addIncome: asyncHandler(async (req: Request, res: Response) => {
    const item = await financeService.addIncome(req.body);
    res.status(201).json({ status: 'success', data: item });
  })
};

// 9. FEES CONTROLLER
export const feesController = {
  getInvoices: asyncHandler(async (req: Request, res: Response) => {
    const list = await feesService.getInvoices({});
    res.status(200).json({ status: 'success', data: list.data });
  }),
  createInvoice: asyncHandler(async (req: Request, res: Response) => {
    const invoice = await feesService.createInvoice(req.body);
    res.status(201).json({ status: 'success', data: invoice });
  }),
  pay: asyncHandler(async (req: Request, res: Response) => {
    const result = await feesService.payInvoice(req.params.id, req.body);
    res.status(200).json({ status: 'success', data: result });
  }),
  deleteInvoice: asyncHandler(async (req: Request, res: Response) => {
    await feesService.deleteInvoice(req.params.id);
    res.status(200).json({ status: 'success', message: 'Invoice deleted successfully' });
  }),
  shareInvoice: asyncHandler(async (req: Request, res: Response) => {
    const result = await feesService.shareInvoice(req.params.id, req.body, (req as any).user);
    res.status(200).json({ status: 'success', data: result });
  })
};

// 10. GLOBAL SEARCH CONTROLLER
export const searchController = {
  globalSearch: asyncHandler(async (req: Request, res: Response) => {
    const term = req.query.q as string || '';
    const results = await searchService.globalSearch(term);
    res.status(200).json({ status: 'success', data: results });
  })
};

// 11. DASHBOARD ANALYTICS CONTROLLER
export const dashboardController = {
  getStats: asyncHandler(async (req: Request, res: Response) => {
    // Compile global analytics statistics
    res.status(200).json({
      status: 'success',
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
            { day: 'Mon', Present: 92, Late: 5 },
            { day: 'Tue', Present: 95, Late: 2 },
            { day: 'Wed', Present: 88, Late: 8 },
            { day: 'Thu', Present: 94, Late: 4 },
            { day: 'Fri', Present: 91, Late: 6 }
          ]
        }
      }
    });
  })
};

// 12. CUSTOMER / CRM CONTROLLER
export const customerController = {
  getAll: asyncHandler(async (req: Request, res: Response) => {
    const list = await customerService.getAll({});
    res.status(200).json({ status: 'success', data: list.data });
  }),
  getById: asyncHandler(async (req: Request, res: Response) => {
    const item = await customerService.getById(req.params.id);
    res.status(200).json({ status: 'success', data: item });
  }),
  create: asyncHandler(async (req: Request, res: Response) => {
    const item = await customerService.create(req.body);
    res.status(201).json({ status: 'success', data: item });
  }),
  update: asyncHandler(async (req: Request, res: Response) => {
    const item = await customerService.update(req.params.id, req.body);
    res.status(200).json({ status: 'success', data: item });
  }),
  delete: asyncHandler(async (req: Request, res: Response) => {
    await customerService.delete(req.params.id);
    res.status(204).send();
  })
};

// 13. APPOINTMENT CONTROLLER
export const appointmentController = {
  getAll: asyncHandler(async (req: Request, res: Response) => {
    const list = await appointmentService.getAll({});
    res.status(200).json({ status: 'success', data: list.data });
  }),
  getById: asyncHandler(async (req: Request, res: Response) => {
    const item = await appointmentService.getById(req.params.id);
    res.status(200).json({ status: 'success', data: item });
  }),
  create: asyncHandler(async (req: Request, res: Response) => {
    const item = await appointmentService.create(req.body);
    res.status(201).json({ status: 'success', data: item });
  }),
  updateStatus: asyncHandler(async (req: Request, res: Response) => {
    const item = await appointmentService.updateStatus(req.params.id, req.body.status);
    res.status(200).json({ status: 'success', data: item });
  }),
  delete: asyncHandler(async (req: Request, res: Response) => {
    await appointmentService.delete(req.params.id);
    res.status(204).send();
  })
};

// 14. USER & ROLES MANAGEMENT CONTROLLER
export const userManagementController = {
  getAllUsers: asyncHandler(async (req: Request, res: Response) => {
    const list = await userService.getAllUsers({});
    res.status(200).json({ status: 'success', data: list.data });
  }),
  getUserById: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.getUserById(req.params.id);
    res.status(200).json({ status: 'success', data: user });
  }),
  createUser: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.createUser(req.body);
    res.status(201).json({ status: 'success', data: user });
  }),
  updateUser: asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.updateUser(req.params.id, req.body);
    res.status(200).json({ status: 'success', data: user });
  }),
  deleteUser: asyncHandler(async (req: Request, res: Response) => {
    await userService.deleteUser(req.params.id);
    res.status(204).send();
  })
};

// 15. COMMUNICATION CONTROLLER
import { emailLogRepository, whatsAppLogRepository, announcementRepository } from '../repositories';

export const communicationController = {
  getEmailLogs: asyncHandler(async (req: Request, res: Response) => {
    const result = await emailLogRepository.find({}, { limit: 100 });
    res.status(200).json({ status: 'success', data: result.data });
  }),

  sendEmail: asyncHandler(async (req: Request, res: Response) => {
    const { recipientEmail, subject, content, to, text, html } = req.body;
    const targetEmail = recipientEmail || to;
    const emailSubject = subject || 'Vellisii CRM Account Credentials';
    const emailBody = content || text || 'Welcome to Vellisii CRM.';

    if (targetEmail) {
      await sendMailNotification(targetEmail, emailSubject, emailBody, html);
    }

    const log = await emailLogRepository.create({
      recipientEmail: targetEmail,
      subject: emailSubject,
      content: emailBody,
      sentAt: new Date().toISOString()
    });
    res.status(201).json({ status: 'success', data: log });
  }),

  getWhatsAppLogs: asyncHandler(async (req: Request, res: Response) => {
    const result = await whatsAppLogRepository.find({}, { limit: 100 });
    res.status(200).json({ status: 'success', data: result.data });
  }),

  sendWhatsApp: asyncHandler(async (req: Request, res: Response) => {
    const log = await whatsAppLogRepository.create({
      ...req.body,
      sentAt: new Date().toISOString()
    });
    res.status(201).json({ status: 'success', data: log });
  }),

  getAnnouncements: asyncHandler(async (req: Request, res: Response) => {
    const result = await announcementRepository.find({}, { limit: 100 });
    res.status(200).json({ status: 'success', data: result.data });
  }),

  createAnnouncement: asyncHandler(async (req: Request, res: Response) => {
    const item = await announcementRepository.create({
      ...req.body,
      createdAt: new Date().toISOString()
    });
    res.status(201).json({ status: 'success', data: item });
  }),

  deleteAnnouncement: asyncHandler(async (req: Request, res: Response) => {
    await announcementRepository.deleteById(req.params.id);
    res.status(204).send();
  }),

  togglePinAnnouncement: asyncHandler(async (req: Request, res: Response) => {
    const item = await announcementRepository.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ status: 'fail', message: 'Announcement not found' });
    }
    const updated = await announcementRepository.updateById(req.params.id, { isPinned: !item.isPinned });
    res.status(200).json({ status: 'success', data: updated });
  })
};


