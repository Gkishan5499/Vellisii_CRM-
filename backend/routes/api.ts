import { Router } from 'express';
import { 
  authController, studentController, courseController, lectureController, 
  attendanceController, doubtController, notificationController, 
  financeController, feesController, searchController, dashboardController,
  customerController, appointmentController, userManagementController,
  communicationController
} from '../controllers';
import { teacherPortalController, studentPortalController } from '../controllers/portalControllers';
import { authMiddleware } from '../middleware/auth';
import { restrictTo } from '../middleware/roles';
import { 
  registerValidator, loginValidator, verifyLoginOtpValidator, studentValidator, 
  courseValidator, lectureValidator, doubtValidator, notificationValidator 
} from '../validators';
import { body } from 'express-validator';
import { validateRequest } from '../middleware/validation';
import { upload } from '../middleware/upload';

const router = Router();

// ==================================================
// AUTHENTICATION MODULE
// ==================================================
router.post('/auth/register', registerValidator, validateRequest, authController.register);
router.post('/auth/login', loginValidator, validateRequest, authController.login);
router.post('/auth/login/request-otp', loginValidator, validateRequest, authController.requestLoginOtp);
router.post('/auth/login/verify-otp', verifyLoginOtpValidator, validateRequest, authController.verifyLoginOtp);
router.post('/auth/login/resend-otp', [body('email').isEmail().withMessage('Valid email required')], validateRequest, authController.resendLoginOtp);
router.post('/auth/login/admin', loginValidator, validateRequest, authController.loginAdmin);
router.post('/auth/login/student', loginValidator, validateRequest, authController.loginStudent);
router.post('/auth/login/employee', loginValidator, validateRequest, authController.loginEmployee);
router.post('/auth/logout', authController.logout);
router.post('/auth/forgot-password', authController.forgotPassword);
router.post('/auth/reset-password', authController.resetPassword);
router.get('/auth/profile', authMiddleware, authController.getProfile);

// ==================================================
// STUDENT MODULE
// ==================================================
router.get(
  '/students', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager', 'Teacher', 'Employee'), 
  studentController.getAll
);
router.get(
  '/students/:id', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager', 'Teacher', 'Student'),
  studentController.getById
);
router.post(
  '/students', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager'), 
  studentValidator, 
  validateRequest, 
  studentController.create
);
router.put(
  '/students/:id', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager'), 
  studentController.update
);
router.delete(
  '/students/:id', 
  authMiddleware, 
  restrictTo('Super Admin'), 
  studentController.delete
);

// ==================================================
// COURSE MODULE
// ==================================================
router.get('/courses', authMiddleware, courseController.getAll);
router.post(
  '/courses', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager'), 
  courseValidator, 
  validateRequest, 
  courseController.create
);
router.put(
  '/courses/:id', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager'), 
  courseController.update
);
router.delete(
  '/courses/:id', 
  authMiddleware, 
  restrictTo('Super Admin'), 
  courseController.delete
);

// ==================================================
// LECTURE MODULE
// ==================================================
router.get('/lectures', authMiddleware, lectureController.getAll);
router.post(
  '/lectures', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Teacher'), 
  lectureValidator, 
  validateRequest, 
  lectureController.create
);

// ==================================================
// ATTENDANCE MODULE
// ==================================================
router.get('/attendance', authMiddleware, attendanceController.getLogs);
router.post(
  '/attendance', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Teacher'), 
  attendanceController.mark
);
router.get(
  '/attendance/requests', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager'), 
  attendanceController.getRequests
);
router.post(
  '/attendance/requests', 
  authMiddleware, 
  restrictTo('Student'), 
  attendanceController.createCorrectionRequest
);
router.post(
  '/attendance/requests/:id/approve', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager', 'Teacher'), 
  attendanceController.approve
);
router.post(
  '/attendance/requests/:id/reject', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager', 'Teacher'), 
  attendanceController.reject
);

// ==================================================
// DOUBT MODULE
// ==================================================
router.get('/doubts', authMiddleware, doubtController.getAll);
router.post(
  '/doubts', 
  authMiddleware, 
  restrictTo('Student', 'Super Admin', 'Admin', 'Teacher', 'Manager', 'Employee'), 
  doubtValidator, 
  validateRequest, 
  doubtController.create
);
router.post(
  '/doubts/:id/answer', 
  authMiddleware, 
  restrictTo('Super Admin', 'Teacher'), 
  doubtController.answer
);

// ==================================================
// NOTIFICATION MODULE
// ==================================================
router.get('/notifications', authMiddleware, notificationController.getAll);
router.post(
  '/notifications', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager', 'Teacher'), 
  notificationValidator, 
  validateRequest, 
  notificationController.create
);

// ==================================================
// FINANCE MODULE
// ==================================================
router.get(
  '/finance/expenses', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager'), 
  financeController.getExpenses
);
router.post(
  '/finance/expenses', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager'), 
  financeController.addExpense
);
router.get(
  '/finance/income', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager'), 
  financeController.getIncome
);
router.post(
  '/finance/income', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager'), 
  financeController.addIncome
);

// ==================================================
// FEES MODULE
// ==================================================
router.get('/fees/invoices', authMiddleware, feesController.getInvoices);
router.post(
  '/fees/invoices', 
  authMiddleware, 
  restrictTo('Super Admin', 'Admin', 'Manager'), 
  feesController.createInvoice
);
router.post(
  '/fees/invoices/:id/pay', 
  authMiddleware, 
  feesController.pay
);
router.delete(
  '/fees/invoices/:id',
  authMiddleware,
  restrictTo('Super Admin', 'Admin', 'Manager'),
  feesController.deleteInvoice
);
router.post(
  '/fees/invoices/:id/share',
  authMiddleware,
  restrictTo('Super Admin', 'Admin', 'Manager'),
  feesController.shareInvoice
);
router.post(
  '/fees/invoices/share',
  authMiddleware,
  restrictTo('Super Admin', 'Admin', 'Manager'),
  feesController.shareInvoice
);

// ==================================================
// SEARCH MODULE
// ==================================================
router.get('/search', authMiddleware, searchController.globalSearch);

// ==================================================
// ADMIN DASHBOARD MODULE
// ==================================================
router.get('/dashboard/stats', authMiddleware, dashboardController.getStats);

// ==================================================
// BATCHES MODULE
// ==================================================
router.get('/batches', authMiddleware, async (req, res) => {
  const { batchRepository } = await import('../repositories');
  const result = await batchRepository.find({}, { limit: 100 });
  res.status(200).json({ status: 'success', data: result.data });
});

// ==================================================
// TEACHER PORTAL (scoped to logged-in user)
// ==================================================
router.get('/teacher/profile', authMiddleware, restrictTo('Teacher', 'Super Admin', 'Admin', 'Manager', 'Student', 'Employee'), teacherPortalController.getProfile);
router.get('/teacher/students', authMiddleware, restrictTo('Teacher', 'Super Admin', 'Admin', 'Manager', 'Student', 'Employee'), teacherPortalController.getMyStudents);
router.get('/teacher/lectures', authMiddleware, restrictTo('Teacher', 'Super Admin', 'Admin', 'Manager', 'Student', 'Employee'), teacherPortalController.getMyLectures);
router.get('/teacher/doubts', authMiddleware, restrictTo('Teacher', 'Super Admin', 'Admin', 'Manager', 'Student', 'Employee'), teacherPortalController.getMyDoubts);
router.get('/teacher/batches', authMiddleware, restrictTo('Teacher', 'Super Admin', 'Admin', 'Manager', 'Student', 'Employee'), teacherPortalController.getMyBatches);
router.get('/teacher/attendance-requests', authMiddleware, restrictTo('Teacher', 'Super Admin', 'Admin', 'Manager', 'Student', 'Employee'), teacherPortalController.getMyAttendanceRequests);

// ==================================================
// STUDENT PORTAL (scoped to logged-in user)
// ==================================================
router.get('/student/profile', authMiddleware, restrictTo('Student', 'Super Admin', 'Admin', 'Manager', 'Teacher', 'Employee'), studentPortalController.getMyProfile);
router.get('/student/invoices', authMiddleware, restrictTo('Student', 'Super Admin', 'Admin', 'Manager', 'Teacher', 'Employee'), studentPortalController.getMyInvoices);
router.get('/student/attendance', authMiddleware, restrictTo('Student', 'Super Admin', 'Admin', 'Manager', 'Teacher', 'Employee'), studentPortalController.getMyAttendance);
router.get('/student/doubts', authMiddleware, restrictTo('Student', 'Super Admin', 'Admin', 'Manager', 'Teacher', 'Employee'), studentPortalController.getMyDoubts);
router.get('/student/schedule', authMiddleware, restrictTo('Student', 'Super Admin', 'Admin', 'Manager', 'Teacher', 'Employee'), studentPortalController.getMySchedule);

// ==================================================
// CUSTOMERS / CRM MODULE
// ==================================================
router.get('/customers', authMiddleware, customerController.getAll);
router.get('/customers/:id', authMiddleware, customerController.getById);
router.post('/customers', authMiddleware, restrictTo('Super Admin', 'Admin', 'Manager', 'Employee'), customerController.create);
router.put('/customers/:id', authMiddleware, restrictTo('Super Admin', 'Admin', 'Manager', 'Employee'), customerController.update);
router.delete('/customers/:id', authMiddleware, restrictTo('Super Admin', 'Admin'), customerController.delete);

// ==================================================
// APPOINTMENTS MODULE
// ==================================================
router.get('/appointments', authMiddleware, appointmentController.getAll);
router.get('/appointments/:id', authMiddleware, appointmentController.getById);
router.post('/appointments', authMiddleware, restrictTo('Super Admin', 'Admin', 'Manager', 'Employee'), appointmentController.create);
router.patch('/appointments/:id/status', authMiddleware, restrictTo('Super Admin', 'Admin', 'Manager', 'Employee'), appointmentController.updateStatus);
router.delete('/appointments/:id', authMiddleware, restrictTo('Super Admin', 'Admin'), appointmentController.delete);

// ==================================================
// USERS & ROLES MANAGEMENT MODULE
// ==================================================
router.get('/users', authMiddleware, restrictTo('Super Admin', 'Admin', 'Manager'), userManagementController.getAllUsers);
router.get('/users/:id', authMiddleware, restrictTo('Super Admin', 'Admin', 'Manager'), userManagementController.getUserById);
router.post('/users', authMiddleware, restrictTo('Super Admin', 'Admin'), userManagementController.createUser);
router.put('/users/:id', authMiddleware, restrictTo('Super Admin', 'Admin'), userManagementController.updateUser);
router.delete('/users/:id', authMiddleware, restrictTo('Super Admin', 'Admin'), userManagementController.deleteUser);

// ==================================================
// SEPARATE COMMUNICATION MODULE (Email, WhatsApp, Announcements)
// ==================================================
router.get('/communication/email', authMiddleware, communicationController.getEmailLogs);
router.post('/communication/email', authMiddleware, restrictTo('Super Admin', 'Admin', 'Manager', 'Employee'), communicationController.sendEmail);

router.get('/communication/whatsapp', authMiddleware, communicationController.getWhatsAppLogs);
router.post('/communication/whatsapp', authMiddleware, restrictTo('Super Admin', 'Admin', 'Manager', 'Employee'), communicationController.sendWhatsApp);

router.get('/communication/announcements', authMiddleware, communicationController.getAnnouncements);
router.post('/communication/announcements', authMiddleware, restrictTo('Super Admin', 'Admin', 'Teacher', 'Manager'), communicationController.createAnnouncement);
router.delete('/communication/announcements/:id', authMiddleware, restrictTo('Super Admin', 'Admin'), communicationController.deleteAnnouncement);
router.patch('/communication/announcements/:id/pin', authMiddleware, restrictTo('Super Admin', 'Admin', 'Manager'), communicationController.togglePinAnnouncement);

export default router;
