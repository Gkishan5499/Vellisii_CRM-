import bcrypt from 'bcrypt';
import { 
  User, Student, Employee, Teacher, Course, Batch, Lecture, 
  Invoice, Notification, AttendanceRequest, Finance, Expense, Income, Document 
} from '../models/schemas';
import { 
  INITIAL_STUDENTS, INITIAL_COURSES, INITIAL_BATCHES, 
  INITIAL_TEACHERS, INITIAL_EMPLOYEES, INITIAL_LECTURES, 
  INITIAL_INVOICES, INITIAL_NOTIFICATIONS, INITIAL_ATTENDANCE_CORRECTIONS 
} from '../../frontend/src/data/sampleData';

export const seedDatabase = async () => {
  try {
    // 1. Check if users are already seeded
    const userCount = await User.countDocuments();
    if (userCount > 1) {
      console.log('🌱 Database already populated. Skipping seeding.');
      return;
    }

    console.log('🌱 Database clean or minimal. Purging existing records for a fresh seed...');
    await Promise.all([
      User.deleteMany({}),
      Student.deleteMany({}),
      Employee.deleteMany({}),
      Teacher.deleteMany({}),
      Course.deleteMany({}),
      Batch.deleteMany({}),
      Lecture.deleteMany({}),
      Invoice.deleteMany({}),
      Notification.deleteMany({}),
      AttendanceRequest.deleteMany({})
    ]);

    console.log('🌱 Starting database seeding...');

    // Hash default passwords once
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('password', salt);

    // 2. Seed Default Admins & Managers
    const superAdminUser = await User.create({
      name: 'Kishan Kumar',
      email: 'kishan143ch@gmail.com',
      password: passwordHash,
      role: 'Super Admin',
      isEmailVerified: true,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'
    });

    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@vellisii.edu',
      password: passwordHash,
      role: 'Admin',
      isEmailVerified: true,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'
    });

    const managerUser = await User.create({
      name: 'Manager User',
      email: 'manager@vellisii.edu',
      password: passwordHash,
      role: 'Manager',
      isEmailVerified: true,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'
    });

    // 3. Seed Courses
    console.log('- Seeding Courses...');
    const createdCourses = [];
    for (const course of INITIAL_COURSES) {
      const created = await Course.create({
        name: course.name,
        code: course.id, // e.g. CRS-001
        category: (course as any).category || 'General',
        description: course.description,
        duration: course.duration,
        fees: course.fees,
        teacherName: course.teachers[0] || 'Unknown',
        progress: course.progress,
        modules: []
      });
      createdCourses.push(created);
    }

    // 4. Seed Batches
    console.log('- Seeding Batches...');
    for (const batch of INITIAL_BATCHES) {
      await Batch.create({
        name: batch.name,
        code: batch.id, // e.g. BAT-001
        teacherName: batch.teacherName,
        studentsCount: batch.strength,
        schedule: batch.timing,
        status: 'Active'
      });
    }

    // 5. Seed Teachers
    console.log('- Seeding Teachers...');
    for (const teacher of INITIAL_TEACHERS) {
      // Create referenced User record
      const user = await User.create({
        name: teacher.name,
        email: teacher.email,
        phone: teacher.phone,
        password: passwordHash,
        role: 'Teacher',
        isEmailVerified: true,
        avatar: teacher.avatar
      });

      // Link Teacher to User
      await Teacher.create({
        user: user._id,
        teacherId: teacher.id,
        phone: teacher.phone,
        department: teacher.department,
        salaryAmount: teacher.salary,
        status: teacher.status,
        assignedCourses: [] // Linked dynamically in normal usage
      });
    }

    // 6. Seed Students
    console.log('- Seeding Students...');
    for (const student of INITIAL_STUDENTS) {
      // Create referenced User record
      const user = await User.create({
        name: student.name,
        email: student.email,
        phone: student.phone,
        password: passwordHash,
        role: 'Student',
        isEmailVerified: true,
        avatar: student.avatar
      });

      // Link Student to User
      await Student.create({
        user: user._id,
        studentId: student.id,
        phone: student.phone,
        admissionDate: student.admissionDate,
        status: student.status,
        parentName: student.parentName,
        parentEmail: student.parentEmail,
        parentPhone: student.parentPhone,
        attendancePercentage: student.attendancePercentage,
        feeHistory: student.feeHistory,
        timeline: student.timeline,
        documents: student.documents,
        courseId: student.courseId,
        batchId: student.batchId,
        enrolledCourses: []
      });
    }

    // 7. Seed Employees
    console.log('- Seeding Employees...');
    for (const employee of INITIAL_EMPLOYEES) {
      // Create referenced User record
      const user = await User.create({
        name: employee.name,
        email: employee.email,
        phone: employee.phone,
        password: passwordHash,
        role: 'Employee',
        isEmailVerified: true,
        avatar: employee.avatar
      });

      // Link Employee to User
      await Employee.create({
        user: user._id,
        employeeId: employee.id,
        phone: employee.phone,
        department: employee.department,
        designation: employee.role,
        salaryAmount: employee.salary,
        joinDate: employee.joinDate,
        status: employee.status,
        leaveRequests: employee.leaveRequests
      });
    }

    // 8. Seed Lectures
    console.log('- Seeding Lectures...');
    for (const lecture of INITIAL_LECTURES) {
      await Lecture.create({
        title: lecture.title,
        subject: lecture.subject,
        teacherName: lecture.teacherName,
        meetingLink: lecture.meetingLink,
        classroom: lecture.classroom,
        time: lecture.time,
        day: lecture.day,
        materials: lecture.materials
      });
    }

    // 9. Seed Invoices
    console.log('- Seeding Invoices...');
    for (const invoice of INITIAL_INVOICES) {
      await Invoice.create({
        invoiceNumber: invoice.id,
        studentName: invoice.studentName,
        courseName: invoice.items[0]?.description || 'Tuition Fee',
        amount: invoice.amount,
        discount: 0,
        scholarship: 0,
        totalDue: invoice.amount,
        status: invoice.status,
        dueDate: invoice.dueDate
      });
    }

    // 10. Seed Notifications
    console.log('- Seeding Notifications...');
    for (const notification of INITIAL_NOTIFICATIONS) {
      await Notification.create({
        title: notification.title,
        content: notification.content,
        target: notification.target,
        channels: notification.channels,
        timestamp: notification.timestamp
      });
    }

    // 11. Seed Attendance Requests
    console.log('- Seeding Attendance Requests...');
    for (const req of INITIAL_ATTENDANCE_CORRECTIONS) {
      await AttendanceRequest.create({
        name: req.name,
        date: req.date,
        requestedStatus: req.requestedStatus === 'Absent' ? 'Present' : req.requestedStatus,
        reason: req.reason,
        status: req.status
      });
    }

    // 12. Seed Finance Summary & Transactions
    console.log('- Seeding Financial Overview...');
    await Finance.create({
      month: 'June 2026',
      revenue: 45000,
      expenses: 18000,
      profit: 27000
    });

    await Expense.create({
      title: 'Server Hosting Infrastructure',
      amount: 1200,
      category: 'Cloud Infrastructure',
      date: '2026-06-15',
      status: 'Cleared'
    });

    await Income.create({
      source: 'Student Course Fees',
      amount: 45000,
      category: 'Tuition',
      date: '2026-06-15'
    });

    // 13. Seed Document Copy
    console.log('- Seeding Documents...');
    await Document.create({
      name: 'Vellisii_Student_Handbook_2026.pdf',
      type: 'pdf',
      category: 'General',
      url: 'https://example.com/handbook.pdf',
      uploadedAt: '2026-01-01',
      size: '4.8 MB'
    });

    console.log('🌱 Database seeded successfully!');
  } catch (error) {
    console.error('💥 Error seeding database:', error);
  }
};
