import { body } from 'express-validator';

export const registerValidator = [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('email').isEmail().withMessage('Please supply a valid email address.').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
  body('role').optional().isIn(['Super Admin', 'Admin', 'Manager', 'Teacher', 'Employee', 'Student']).withMessage('Invalid role specified.')
];

export const loginValidator = [
  body('email').isEmail().withMessage('Please supply a valid email address.'),
  body('password').if(body('otp').not().exists()).notEmpty().withMessage('Password cannot be empty.')
];

export const verifyLoginOtpValidator = [
  body('email').isEmail().withMessage('Please supply a valid email address.'),
  body('otp').trim().notEmpty().withMessage('Verification code is required.')
];

export const studentValidator = [
  body('name').trim().notEmpty().withMessage('Student name is required.'),
  body('email').isEmail().withMessage('Please supply a valid email address.'),
  body('batchId').notEmpty().withMessage('Batch ID selection is required.')
];

export const courseValidator = [
  body('name').trim().notEmpty().withMessage('Course name is required.'),
  body('code').trim().notEmpty().withMessage('Course code is required.'),
  body('fees').isNumeric().withMessage('Fees must be a numeric value.'),
  body('teacherName').trim().notEmpty().withMessage('Teacher assignment is required.')
];

export const lectureValidator = [
  body('title').trim().notEmpty().withMessage('Lecture title is required.'),
  body('subject').trim().notEmpty().withMessage('Subject name is required.'),
  body('meetingLink').isURL().withMessage('Please specify a valid meeting URL.')
];

export const doubtValidator = [
  body('student').trim().notEmpty().withMessage('Student name is required.'),
  body('course').trim().notEmpty().withMessage('Course name is required.'),
  body('query').trim().notEmpty().withMessage('Doubt query cannot be empty.')
];

export const notificationValidator = [
  body('title').trim().notEmpty().withMessage('Notification title is required.'),
  body('content').trim().notEmpty().withMessage('Notification content is required.'),
  body('target').isIn(['Students', 'Teachers', 'Employees', 'All']).withMessage('Invalid target audience specified.')
];
