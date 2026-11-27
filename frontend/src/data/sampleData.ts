import { Student, Course, Batch, Teacher, Employee, Lecture, Invoice, NotificationAnnouncement, AttendanceRecord, AttendanceCorrection, Customer, Appointment, EmailLog, WhatsAppLog, Announcement, Certificate } from '../types';

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'STU-001',
    name: 'Sarah Jenkins',
    email: 'sarah.j@vellisii.edu',
    phone: '+1 (555) 234-5678',
    rollNumber: 'V-2026-8942',
    admissionDate: '2026-01-15',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    parentName: 'Richard Jenkins',
    parentEmail: 'richard.j@gmail.com',
    parentPhone: '+1 (555) 987-6543',
    attendancePercentage: 94.5,
    courseId: 'CRS-001',
    batchId: 'BAT-001',
    feeHistory: [
      { id: 'F-101', amount: 1500, date: '2026-01-10', paymentMethod: 'Stripe Credit Card', status: 'Paid', invoiceNumber: 'INV-2026-001' },
      { id: 'F-102', amount: 1500, date: '2026-04-10', paymentMethod: 'Bank Transfer', status: 'Paid', invoiceNumber: 'INV-2026-104' },
      { id: 'F-103', amount: 1500, date: '2026-07-10', paymentMethod: 'Credit Card', status: 'Paid', invoiceNumber: 'INV-2026-209' }
    ],
    timeline: [
      { id: 'TL-1', action: 'Admitted to Vellisii Portal Advanced AI track', date: '2026-01-15 10:00 AM', by: 'Admissions Office', type: 'success' },
      { id: 'TL-2', action: 'Midterm exams passed with 92% score', date: '2026-04-20 02:30 PM', by: 'Prof. Helen Clark', type: 'info' },
      { id: 'TL-3', action: 'Attendance warning: Late for Class twice in a row', date: '2026-06-08 09:15 AM', by: 'Attendance Automator', type: 'warning' },
      { id: 'TL-4', action: 'Quarter 2 Tuition fees paid fully', date: '2026-07-10 11:45 AM', by: 'Finance Gateway', type: 'success' }
    ],
    documents: [
      { id: 'DOC-1', name: 'High_School_Transcript_Jenkins.pdf', type: 'pdf', size: '2.4 MB', uploadedAt: '2026-01-12' },
      { id: 'DOC-2', name: 'Enrollment_Agreement_Sarah.pdf', type: 'pdf', size: '1.1 MB', uploadedAt: '2026-01-15' },
      { id: 'DOC-3', name: 'Medical_Release_Form.pdf', type: 'pdf', size: '890 KB', uploadedAt: '2026-01-15' }
    ]
  },
  {
    id: 'STU-002',
    name: 'Marcus Chen',
    email: 'marcus.chen@vellisii.edu',
    phone: '+1 (555) 345-6789',
    rollNumber: 'V-2026-4122',
    admissionDate: '2026-01-18',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    parentName: 'Li Wei Chen',
    parentEmail: 'liwei.chen@gmail.com',
    parentPhone: '+1 (555) 765-4321',
    attendancePercentage: 98.2,
    courseId: 'CRS-001',
    batchId: 'BAT-001',
    feeHistory: [
      { id: 'F-201', amount: 1500, date: '2026-01-11', paymentMethod: 'PayPal', status: 'Paid', invoiceNumber: 'INV-2026-002' },
      { id: 'F-202', amount: 1500, date: '2026-04-11', paymentMethod: 'PayPal', status: 'Paid', invoiceNumber: 'INV-2026-105' },
      { id: 'F-203', amount: 1500, date: '2026-07-11', paymentMethod: 'PayPal', status: 'Paid', invoiceNumber: 'INV-2026-210' }
    ],
    timeline: [
      { id: 'TL-5', action: 'Admitted to Advanced AI track', date: '2026-01-18 11:00 AM', by: 'Admissions Office', type: 'success' },
      { id: 'TL-6', action: 'Assigned to Batch A Alpha', date: '2026-01-19 09:00 AM', by: 'Academic Head', type: 'info' }
    ],
    documents: [
      { id: 'DOC-4', name: 'Marcus_Transcript.pdf', type: 'pdf', size: '1.8 MB', uploadedAt: '2026-01-14' }
    ]
  },
  {
    id: 'STU-003',
    name: 'Elena Rostova',
    email: 'elena.r@vellisii.edu',
    phone: '+1 (555) 456-7890',
    rollNumber: 'V-2026-7731',
    admissionDate: '2026-02-01',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    parentName: 'Vladimir Rostov',
    parentEmail: 'vlad.rostov@gmail.com',
    parentPhone: '+1 (555) 123-9876',
    attendancePercentage: 88.0,
    courseId: 'CRS-002',
    batchId: 'BAT-002',
    feeHistory: [
      { id: 'F-301', amount: 1200, date: '2026-01-30', paymentMethod: 'Credit Card', status: 'Paid', invoiceNumber: 'INV-2026-015' },
      { id: 'F-302', amount: 1200, date: '2026-04-30', paymentMethod: 'Credit Card', status: 'Paid', invoiceNumber: 'INV-2026-121' },
      { id: 'F-303', amount: 1200, date: '2026-07-30', paymentMethod: 'Credit Card', status: 'Pending', invoiceNumber: 'INV-2026-302' }
    ],
    timeline: [
      { id: 'TL-7', action: 'Admitted to Full-Stack Web Development', date: '2026-02-01 02:00 PM', by: 'Admissions Office', type: 'success' }
    ],
    documents: [
      { id: 'DOC-5', name: 'Elena_Enrollment.pdf', type: 'pdf', size: '1.2 MB', uploadedAt: '2026-01-29' }
    ]
  },
  {
    id: 'STU-004',
    name: 'Amara Diop',
    email: 'amara.diop@vellisii.edu',
    phone: '+1 (555) 567-8901',
    rollNumber: 'V-2026-1289',
    admissionDate: '2026-02-10',
    status: 'Pending',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
    parentName: 'Ousmane Diop',
    parentEmail: 'ousmane.d@gmail.com',
    parentPhone: '+1 (555) 456-1234',
    attendancePercentage: 100.0,
    courseId: 'CRS-002',
    batchId: 'BAT-002',
    feeHistory: [
      { id: 'F-401', amount: 1200, date: '2026-02-08', paymentMethod: 'Pending', status: 'Pending', invoiceNumber: 'INV-2026-022' }
    ],
    timeline: [
      { id: 'TL-8', action: 'Applied for Full-Stack Web Development', date: '2026-02-10 11:00 AM', by: 'Online Portal', type: 'info' }
    ],
    documents: [
      { id: 'DOC-6', name: 'Amara_Passport_Copy.pdf', type: 'pdf', size: '3.1 MB', uploadedAt: '2026-02-09' }
    ]
  },
  {
    id: 'STU-005',
    name: 'Devon Miller',
    email: 'devon.miller@vellisii.edu',
    phone: '+1 (555) 678-9012',
    rollNumber: 'V-2026-6632',
    admissionDate: '2026-03-01',
    status: 'Suspended',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    parentName: 'Patricia Miller',
    parentEmail: 'pat.miller@gmail.com',
    parentPhone: '+1 (555) 789-1234',
    attendancePercentage: 62.4,
    courseId: 'CRS-003',
    batchId: 'BAT-003',
    feeHistory: [
      { id: 'F-501', amount: 900, date: '2026-02-28', paymentMethod: 'Credit Card', status: 'Paid', invoiceNumber: 'INV-2026-033' },
      { id: 'F-502', amount: 900, date: '2026-05-28', paymentMethod: 'Unpaid', status: 'Overdue', invoiceNumber: 'INV-2026-172' }
    ],
    timeline: [
      { id: 'TL-9', action: 'Admitted to Data Science Foundation', date: '2026-03-01 09:00 AM', by: 'Admissions Office', type: 'success' },
      { id: 'TL-10', action: 'Suspended due to prolonged consecutive absences', date: '2026-06-15 04:00 PM', by: 'Disciplinary Committee', type: 'danger' }
    ],
    documents: [
      { id: 'DOC-7', name: 'Devon_Miller_High_School.pdf', type: 'pdf', size: '2.1 MB', uploadedAt: '2026-02-25' }
    ]
  },
  {
    id: 'STU-006',
    name: 'Kenji Takahashi',
    email: 'kenji.t@vellisii.edu',
    phone: '+1 (555) 789-0123',
    rollNumber: 'V-2025-0012',
    admissionDate: '2025-06-01',
    status: 'Graduated',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    parentName: 'Isamu Takahashi',
    parentEmail: 'isamu.t@gmail.com',
    parentPhone: '+1 (555) 890-2345',
    attendancePercentage: 96.8,
    courseId: 'CRS-001',
    batchId: 'BAT-001',
    feeHistory: [
      { id: 'F-601', amount: 1500, date: '2025-06-01', paymentMethod: 'Credit Card', status: 'Paid', invoiceNumber: 'INV-2025-001' },
      { id: 'F-602', amount: 1500, date: '2025-09-01', paymentMethod: 'Credit Card', status: 'Paid', invoiceNumber: 'INV-2025-104' },
      { id: 'F-603', amount: 1500, date: '2025-12-01', paymentMethod: 'Bank Transfer', status: 'Paid', invoiceNumber: 'INV-2025-231' }
    ],
    timeline: [
      { id: 'TL-11', action: 'Graduated with high distinction honors', date: '2026-05-15 04:30 PM', by: 'Dean of Academics', type: 'success' }
    ],
    documents: [
      { id: 'DOC-8', name: 'Kenji_Diploma_Cert.pdf', type: 'pdf', size: '1.4 MB', uploadedAt: '2026-05-18' }
    ]
  }
];

export const INITIAL_COURSES: Course[] = [
  {
    id: 'CRS-001',
    name: 'Advanced AI & Deep Learning',
    code: 'AI-401',
    description: 'Master convolutional networks, transformers, reinforcement learning, and LLM fine-tuning using PyTorch and Tensorflow.',
    subjects: ['Machine Learning Basics', 'Deep Neural Networks', 'Transformer Architectures', 'LLM Alignment'],
    teachers: ['Dr. Andrew Ng (Guest)', 'Prof. Helen Clark'],
    duration: '12 Months',
    fees: 4500,
    batchesCount: 1,
    progress: 75,
    image: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=400'
  },
  {
    id: 'CRS-002',
    name: 'Full-Stack Web Engineering',
    code: 'FE-201',
    description: 'End-to-end modern web systems using React 19, Node.js, Express, PostgreSQL, Redis, and high-performance deployment architectures.',
    subjects: ['Advanced Typescript', 'React Systems & Architecture', 'Backend Design & Databases', 'System Scaling'],
    teachers: ['Dan Abramov (Guest)', 'Alex Rivers'],
    duration: '6 Months',
    fees: 3600,
    batchesCount: 1,
    progress: 45,
    image: 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=400'
  },
  {
    id: 'CRS-003',
    name: 'Data Science & Big Data Systems',
    code: 'DS-301',
    description: 'Harness big data streams using Hadoop, Spark, Spark Streaming, Airflow pipelines, and customized machine learning architectures.',
    subjects: ['Data Structures & Algorithmic Pipelines', 'Big Data Architecture', 'Predictive Analysis', 'Apache Airflow orchestrations'],
    teachers: ['Michael Vance'],
    duration: '8 Months',
    fees: 2700,
    batchesCount: 1,
    progress: 30,
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400'
  }
];

export const INITIAL_BATCHES: Batch[] = [
  {
    id: 'BAT-001',
    name: 'Batch A Alpha',
    courseId: 'CRS-001',
    strength: 32,
    startDate: '2026-01-15',
    endDate: '2027-01-15',
    timing: '09:00 AM - 12:00 PM (Mon-Wed)',
    teacherName: 'Prof. Helen Clark'
  },
  {
    id: 'BAT-002',
    name: 'Batch B Beta',
    courseId: 'CRS-002',
    strength: 28,
    startDate: '2026-02-01',
    endDate: '2026-08-01',
    timing: '01:00 PM - 04:00 PM (Tue-Thu)',
    teacherName: 'Alex Rivers'
  },
  {
    id: 'BAT-003',
    name: 'Batch C Gamma',
    courseId: 'CRS-003',
    strength: 15,
    startDate: '2026-03-01',
    endDate: '2026-11-01',
    timing: '06:00 PM - 09:00 PM (Fri-Sat)',
    teacherName: 'Michael Vance'
  }
];

export const INITIAL_TEACHERS: Teacher[] = [
  {
    id: 'TCH-001',
    name: 'Prof. Helen Clark',
    email: 'helen.clark@vellisii.edu',
    phone: '+1 (555) 111-2222',
    department: 'Artificial Intelligence',
    subject: 'Neural Networks & Deep Learning',
    salary: 8500,
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150'
  },
  {
    id: 'TCH-002',
    name: 'Alex Rivers',
    email: 'alex.rivers@vellisii.edu',
    phone: '+1 (555) 333-4444',
    department: 'Software Engineering',
    subject: 'React Architecture & Node Systems',
    salary: 7200,
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150'
  },
  {
    id: 'TCH-003',
    name: 'Michael Vance',
    email: 'michael.v@vellisii.edu',
    phone: '+1 (555) 555-6666',
    department: 'Data Science',
    subject: 'Big Data Processing & Hadoop',
    salary: 7500,
    status: 'On Leave',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150'
  }
];

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'EMP-001',
    empCode: 'EMP-001',
    name: 'Janice Henderson',
    email: 'janice.h@vellisii.edu',
    phone: '+1 (555) 777-8888',
    role: 'Admissions Lead',
    department: 'Administration',
    salary: 45000,
    joinDate: '2024-05-10',
    workShift: 'Morning (09:00 AM - 05:00 PM)',
    systemRole: 'Manager',
    emergencyContactName: 'Robert Henderson (Spouse)',
    emergencyContactPhone: '+1 (555) 777-9900',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    leaveRequests: [
      { id: 'LR-1', reason: 'Family medical checkup', startDate: '2026-07-20', endDate: '2026-07-21', days: 1, status: 'Pending', requestedAt: '2026-07-15' }
    ],
    dailyWorkNotes: []
  },
  {
    id: 'EMP-002',
    empCode: 'EMP-002',
    name: 'David Kojo',
    email: 'david.kojo@vellisii.edu',
    phone: '+1 (555) 999-0000',
    role: 'Senior System Admin',
    department: 'IT Support',
    salary: 58000,
    joinDate: '2025-01-15',
    workShift: 'General (10:00 AM - 06:00 PM)',
    systemRole: 'Employee',
    emergencyContactName: 'Mary Kojo (Mother)',
    emergencyContactPhone: '+1 (555) 999-1122',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150',
    leaveRequests: [
      { id: 'LR-2', reason: 'Summer holiday break', startDate: '2026-08-01', endDate: '2026-08-07', days: 6, status: 'Approved', requestedAt: '2026-07-10' }
    ],
    dailyWorkNotes: []
  },
  {
    id: 'EMP-003',
    empCode: 'EMP-003',
    name: 'Gautam',
    email: 'gautamstack@gmail.com',
    phone: '+91 93368 22265',
    role: 'Academic Counselor',
    department: 'Admissions & Counseling',
    salary: 45000,
    joinDate: '2026-08-07',
    workShift: 'Morning (09:00 AM - 05:00 PM)',
    systemRole: 'Employee',
    emergencyContactName: 'Primary Contact',
    emergencyContactPhone: '+91 93368 22265',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    leaveRequests: [],
    dailyWorkNotes: []
  }
];

export const INITIAL_LECTURES: Lecture[] = [
  {
    id: 'L-101',
    title: 'Transformer Attention Mechanics & Math',
    subject: 'Deep Neural Networks',
    teacherName: 'Prof. Helen Clark',
    meetingLink: 'https://zoom.us/j/9842103289',
    classroom: 'Hall A (Ground Floor)',
    time: '09:00 AM - 10:30 AM',
    day: 'Monday',
    materials: ['attention_paper.pdf', 'multihead_attention.ipynb']
  },
  {
    id: 'L-102',
    title: 'Reinforcement Learning from Human Feedback (RLHF)',
    subject: 'LLM Alignment',
    teacherName: 'Prof. Helen Clark',
    meetingLink: 'https://zoom.us/j/9842103289',
    classroom: 'Hall A (Ground Floor)',
    time: '10:45 AM - 12:15 PM',
    day: 'Monday',
    materials: ['rlhf_fundamentals.pdf', 'ppo_training_pipeline.py']
  },
  {
    id: 'L-201',
    title: 'Advanced State Management & React 19 Actions',
    subject: 'React Systems & Architecture',
    teacherName: 'Alex Rivers',
    meetingLink: 'https://zoom.us/j/1234567890',
    classroom: 'Lab 3 (Second Floor)',
    time: '01:00 PM - 02:30 PM',
    day: 'Tuesday',
    materials: ['react19_forms_actions.pdf', 'useActionState_exercise.zip']
  },
  {
    id: 'L-202',
    title: 'PostgreSQL Database Performance & Indexing Strategies',
    subject: 'Backend Design & Databases',
    teacherName: 'Alex Rivers',
    meetingLink: 'https://zoom.us/j/1234567890',
    classroom: 'Lab 3 (Second Floor)',
    time: '02:45 PM - 04:15 PM',
    day: 'Tuesday',
    materials: ['postgres_query_plan_guide.pdf']
  }
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'VEL/INV/25-26/0001',
    invoiceNumber: 'VEL/INV/25-26/0001',
    studentId: 'GUEST-001',
    studentName: 'Sophia Reynolds',
    category: 'Services',
    clientCompany: 'Vellisii Academy Scholar',
    clientAddress: 'A Sector, Naharlagun, Papum Pare, Arunachal Pradesh, 791110',
    clientEmail: 'sophia.reynolds@gmail.com',
    clientPhone: '+91 98622 24291',
    clientGstin: '12ABRPW9567A3Z5',
    placeOfSupply: 'Arunachal Pradesh (12)',
    reverseCharge: 'No',
    date: '2026-08-01',
    dueDate: '2026-08-15',
    subtotal: 50000,
    taxRate: 18,
    taxAmount: 9000,
    amount: 59000,
    status: 'Paid',
    items: [
      { description: 'Advance Cosmetology & Aesthetic Diploma Course Fee', duration: '6 Months', hsnSac: '999293', qty: 1, rate: 35000, price: 35000 },
      { description: 'Professional Salon & Aesthetic Practical Training Kit', duration: 'Course Duration', hsnSac: '998314', qty: 1, rate: 15000, price: 15000 }
    ]
  },
  {
    id: 'INV-SAL-102',
    studentId: 'GUEST-002',
    studentName: 'Aria Sharma',
    category: 'Products',
    clientCompany: 'Retail Customer',
    clientEmail: 'aria.sharma@outlook.com',
    clientPhone: '+91 98765 44332',
    date: '2026-08-02',
    dueDate: '2026-08-02',
    subtotal: 6000,
    taxRate: 18,
    taxAmount: 1080,
    amount: 7080,
    status: 'Paid',
    items: [
      { description: 'Kerastase Elixir Ultime Hair Serum (100ml)', hours: 1, rate: 3800, price: 3800 },
      { description: 'Dermalogica Daily Microfoliant Cleanser', hours: 1, rate: 2200, price: 2200 }
    ]
  },
  {
    id: 'INV-SAL-103',
    studentId: 'MEMB-003',
    studentName: 'Natasha Kapoor',
    category: 'Memberships',
    clientCompany: 'VIP Beauty & Spa Club',
    clientEmail: 'natasha.kapoor@vip.com',
    clientPhone: '+91 98765 88990',
    date: '2026-08-03',
    dueDate: '2026-08-17',
    subtotal: 30000,
    taxRate: 18,
    taxAmount: 5400,
    amount: 35400,
    status: 'Pending',
    items: [
      { description: 'Annual Diamond VIP Spa & Hair Club Pass (12 Months)', hours: 1, rate: 25000, price: 25000 },
      { description: 'Complimentary Deluxe Bridal Trial Session', hours: 1, rate: 5000, price: 5000 }
    ]
  },
  {
    id: 'INV-SAL-104',
    studentId: 'EMP-001',
    studentName: 'Marco Rossi',
    category: 'Employees',
    clientCompany: 'Master Hair Stylist',
    clientEmail: 'marco.rossi@villissi-salon.com',
    clientPhone: '+91 98765 99887',
    date: '2026-08-04',
    dueDate: '2026-08-10',
    subtotal: 25000,
    taxRate: 18,
    taxAmount: 4500,
    amount: 29500,
    status: 'Paid',
    items: [
      { description: 'Monthly Master Stylist Service Commission Payout', hours: 1, rate: 20000, price: 20000 },
      { description: 'Retail Product Sales Bonus & Incentive Allowance', hours: 1, rate: 5000, price: 5000 }
    ]
  }
];

export const INITIAL_NOTIFICATIONS: NotificationAnnouncement[] = [
  {
    id: 'NOT-001',
    title: 'Upcoming Hackathon: Vellisii Build 2026',
    content: 'Get ready for our annual educational builder challenge! ₹5,000 in grand prizes. Registrations open on July 20th for all active Students.',
    target: 'Students',
    channels: ['In-App', 'Email'],
    timestamp: '2026-07-15 09:00 AM',
    sender: 'Dr. Helen Clark'
  },
  {
    id: 'NOT-002',
    title: 'Mid-term Faculty Grading Alignment Meeting',
    content: 'Review meeting regarding Grade Distribution curves and student academic warnings for the Summer 2026 Term.',
    target: 'Teachers',
    channels: ['In-App', 'Email', 'WhatsApp'],
    timestamp: '2026-07-14 02:00 PM',
    sender: 'Janice Henderson (Admissions)'
  }
];

export const INITIAL_ATTENDANCE_CORRECTIONS: AttendanceCorrection[] = [
  {
    id: 'COR-001',
    name: 'Sarah Jenkins',
    role: 'Student',
    date: '2026-07-12',
    requestedStatus: 'Present',
    reason: 'Power outage grid disruption during online attendance mark. Logged into Zoom 5 min late but stayed the entire session.',
    status: 'Pending',
    requestedAt: '2026-07-13 10:30 AM'
  },
  {
    id: 'COR-002',
    name: 'Devon Miller',
    role: 'Student',
    date: '2026-06-12',
    requestedStatus: 'Late',
    reason: 'Medical checkup running overtime. Doctor note uploaded.',
    status: 'Approved',
    requestedAt: '2026-06-13 04:15 PM'
  }
];

export const INITIAL_TRANSACTIONS = [
  { id: 'TX-101', category: 'Tuition Fee Collection', type: 'Income', amount: 3000, date: '2026-07-10', method: 'Stripe Gateway' },
  { id: 'TX-102', category: 'Software Infrastructure (AWS/Vercel)', type: 'Expense', amount: 850, date: '2026-07-08', method: 'Corporate Card' },
  { id: 'TX-103', category: 'Admissions Campaign Marketing', type: 'Expense', amount: 1200, date: '2026-07-05', method: 'Wire Transfer' },
  { id: 'TX-104', category: 'Tuition Fee Collection', type: 'Income', amount: 1500, date: '2026-07-01', method: 'PayPal' },
  { id: 'TX-105', category: 'Staff Salaries (June)', type: 'Expense', amount: 15700, date: '2026-06-30', method: 'Automated ACH' }
];

export const INITIAL_DOCUMENTS = [
  { id: 'DOC-101', name: 'Vellisii_Student_Handbook_2026.pdf', category: 'Policy', size: '4.8 MB', uploadedBy: 'Academic Head', date: '2026-01-01' },
  { id: 'DOC-102', name: 'Tuition_Fee_Structure_Revised.xlsx', category: 'Finance', size: '1.2 MB', uploadedBy: 'Finance Controller', date: '2026-05-15' },
  { id: 'DOC-103', name: 'Curriculum_AI_and_Transformers.docx', category: 'Academic', size: '840 KB', uploadedBy: 'Prof. Helen Clark', date: '2026-01-10' },
  { id: 'DOC-104', name: 'Compliance_And_Accreditation_Report_2026.pdf', category: 'Policy', size: '12.4 MB', uploadedBy: 'Janice Henderson', date: '2026-03-22' }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'CUST-001',
    name: 'Robert Sterling',
    email: 'r.sterling@techsol.com',
    phone: '+1 (555) 912-3456',
    company: 'Sterling Tech Solutions',
    status: 'Qualified',
    source: 'Website Inquiry',
    assignedTo: 'Janice Henderson',
    followUpDate: '2026-07-26',
    notes: 'Interested in corporate enrollment for 5 team members in Advanced AI track.',
    createdAt: '2026-07-10',
    value: 7500,
    history: [
      { id: 'H-1', date: '2026-07-10', note: 'Lead created via Website Inquiry form', author: 'System Automator', type: 'note' },
      { id: 'H-2', date: '2026-07-12', note: 'Initial discovery call completed. High intent client.', author: 'Janice Henderson', type: 'call' }
    ]
  },
  {
    id: 'CUST-002',
    name: 'Emily Vance',
    email: 'emily.vance@gmail.com',
    phone: '+1 (555) 888-2341',
    company: 'Freelance Design',
    status: 'Contacted',
    source: 'Social Media Ad',
    assignedTo: 'Marcus Vance',
    followUpDate: '2026-07-25',
    notes: 'Inquired about Full-Stack Web Development evening batch.',
    createdAt: '2026-07-18',
    value: 1800,
    history: [
      { id: 'H-3', date: '2026-07-18', note: 'Instagram Lead Ad submission.', author: 'System Automator', type: 'note' }
    ]
  },
  {
    id: 'CUST-003',
    name: 'David Patel',
    email: 'dpatel@innovate.org',
    phone: '+1 (555) 777-9090',
    company: 'Innovate Org',
    status: 'Lead',
    source: 'Referral',
    assignedTo: 'Janice Henderson',
    followUpDate: '2026-07-27',
    notes: 'Referred by alumni Sarah Jenkins. Looking into Data Engineering curriculum.',
    createdAt: '2026-07-20',
    value: 2200,
    history: []
  },
  {
    id: 'CUST-004',
    name: 'Sophia Martinez',
    email: 'sophia.m@brightfuture.edu',
    phone: '+1 (555) 444-1122',
    company: 'Bright Future Academy',
    status: 'Converted',
    source: 'Direct Phone',
    assignedTo: 'Admissions Office',
    followUpDate: '2026-07-01',
    notes: 'Enrolled as student STU-001 (Sarah Jenkins relative) - tuition paid.',
    createdAt: '2026-06-15',
    value: 4500,
    history: [
      { id: 'H-4', date: '2026-06-20', note: 'Status changed to Converted upon payment received.', author: 'Finance Gateway', type: 'status_change' }
    ]
  }
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'APT-101',
    title: 'Admissions & Course Counseling',
    clientName: 'Robert Sterling',
    clientType: 'Customer',
    assignedStaff: 'Janice Henderson',
    dateTime: '2026-07-25 10:30 AM',
    status: 'Scheduled',
    location: 'Conference Room B / Zoom',
    notes: 'Discuss corporate batch package options and discount structure.',
    contactPhone: '+1 (555) 912-3456',
    contactEmail: 'r.sterling@techsol.com'
  },
  {
    id: 'APT-102',
    title: 'Academic Review & Doubt Clearing',
    clientName: 'Sarah Jenkins',
    clientType: 'Student',
    assignedStaff: 'Prof. Helen Clark',
    dateTime: '2026-07-26 02:00 PM',
    status: 'Scheduled',
    location: 'Faculty Office 204',
    notes: 'Reviewing transformer attention mechanism assignments.',
    contactPhone: '+1 (555) 234-5678',
    contactEmail: 'sarah.j@vellisii.edu'
  },
  {
    id: 'APT-103',
    title: 'Financial Aid & Fee Counseling',
    clientName: 'Emily Vance',
    clientType: 'Customer',
    assignedStaff: 'Finance Manager',
    dateTime: '2026-07-24 11:00 AM',
    status: 'Scheduled',
    location: 'Main Reception Desk',
    notes: 'Custom installment payment plan evaluation.',
    contactPhone: '+1 (555) 888-2341',
    contactEmail: 'emily.vance@gmail.com'
  },
  {
    id: 'APT-104',
    title: 'Parent-Teacher Progress Meeting',
    clientName: 'Marcus Chen',
    clientType: 'Student',
    assignedStaff: 'Janice Henderson',
    dateTime: '2026-07-20 04:00 PM',
    status: 'Completed',
    location: 'Virtual Zoom Meeting',
    notes: 'Discussed high performance (98.2% attendance) and placement readiness.',
    contactPhone: '+1 (555) 345-6789',
    contactEmail: 'marcus.chen@vellisii.edu'
  }
];

export const INITIAL_EMAIL_LOGS: EmailLog[] = [
  {
    id: 'EML-101',
    recipientEmail: 'sarah.j@vellisii.edu',
    recipientName: 'Sarah Jenkins',
    subject: 'Summer Term Registration Receipt & Timetable',
    body: 'Dear Sarah, your tuition payment has been confirmed. View your batch timetable on Vellisii Portal.',
    template: 'Course Enrollment Receipt',
    status: 'Delivered',
    sentBy: 'Finance Desk',
    sentAt: '2026-07-28 10:15 AM'
  },
  {
    id: 'EML-102',
    recipientEmail: 'marcus.chen@vellisii.edu',
    recipientName: 'Marcus Chen',
    subject: 'Attendance Warning: Monthly Audit Alert',
    body: 'Dear Student, your current attendance stands at 72%. Kindly submit an attendance correction request.',
    template: 'Attendance Alert Warning',
    status: 'Sent',
    sentBy: 'Academic Registrar',
    sentAt: '2026-07-26 04:30 PM'
  },
  {
    id: 'EML-103',
    recipientEmail: 'robert.s@sterlingtech.com',
    recipientName: 'Robert Sterling',
    subject: 'Vellisii Enterprise Program Consultation Follow-up',
    body: 'Thank you for consulting with our admissions team regarding corporate AI training cohorts.',
    template: 'CRM Candidate Follow-up',
    status: 'Delivered',
    sentBy: 'Janice Henderson',
    sentAt: '2026-07-24 01:00 PM'
  }
];

export const INITIAL_WHATSAPP_LOGS: WhatsAppLog[] = [
  {
    id: 'WA-201',
    recipientPhone: '+91 98765 43210',
    recipientName: 'Sarah Jenkins',
    templateId: 'fee_due_reminder_v1',
    message: 'Hello Sarah! Your Q3 tuition invoice Ref: INV-2026-209 is due in 3 days. Settle online at portal.vellisii.edu',
    status: 'Read',
    sentBy: 'Finance System',
    sentAt: '2026-07-29 09:30 AM'
  },
  {
    id: 'WA-202',
    recipientPhone: '+91 98765 88888',
    recipientName: 'David Zhang',
    templateId: 'appointment_scheduled_v2',
    message: 'Hi David, your academic consultation with Dr. Andrew Ng is scheduled for 2:00 PM tomorrow in Room 204.',
    status: 'Delivered',
    sentBy: 'Admissions Desk',
    sentAt: '2026-07-27 03:15 PM'
  },
  {
    id: 'WA-203',
    recipientPhone: '+91 98123 45678',
    recipientName: 'Prof. Helen Clark',
    templateId: 'class_reschedule_alert',
    message: 'Notice: Today\'s CS-301 lecture has been moved to Lab 4. Notification dispatched to all batch students.',
    status: 'Sent',
    sentBy: 'System Auto',
    sentAt: '2026-07-25 11:00 AM'
  }
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ANC-301',
    title: 'Campus Hackathon 2026: Vellisii AI Builder Challenge',
    content: 'Registration is now live for all Students and Faculty mentors! Compete for ₹5,000 in grand prizes. Tracks include Generative AI, Robotics & Web3.',
    category: 'Events',
    targetAudience: 'All',
    isPinned: true,
    postedBy: 'Super Admin',
    createdAt: '2026-07-25 09:00 AM'
  },
  {
    id: 'ANC-302',
    title: 'Mid-Term Exam Schedule & Quiet Hours Policy',
    content: 'Mid-term examinations commence on August 5th. Library hours extended to 24/7 effective July 30th. Please review exam room seating charts.',
    category: 'Academic',
    targetAudience: 'Students',
    isPinned: true,
    postedBy: 'Academic Registrar',
    createdAt: '2026-07-22 02:30 PM'
  },
  {
    id: 'ANC-303',
    title: 'System Maintenance: Vellisii Server Infrastructure Upgrade',
    content: 'Scheduled database optimization window this Saturday from 02:00 AM to 04:00 AM. Student and Portal access may experience brief 5-minute pauses.',
    category: 'Administrative',
    targetAudience: 'Employees',
    isPinned: false,
    postedBy: 'IT Admin',
    createdAt: '2026-07-18 05:00 PM'
  }
];

export const INITIAL_CERTIFICATES: Certificate[] = [
  {
    id: 'CERT-001',
    certificateNumber: 'VA-CERT-2026-001',
    studentId: 'STU-006',
    studentName: 'Kenji Takahashi',
    studentRollNumber: 'V-2025-0012',
    studentEmail: 'kenji.t@vellisii.edu',
    courseId: 'CRS-002',
    courseName: 'Full-Stack Web Engineering',
    batchId: 'BAT-002',
    batchName: 'Batch Beta Core',
    completionDate: '2026-06-01',
    issueDate: '2026-06-15',
    grade: 'Distinction (Grade A+)',
    status: 'Issued',
    instructorName: 'Alex Rivers',
    instructorTitle: 'Lead Technical Faculty',
    directorName: 'Kishan Kumar',
    directorTitle: 'Managing Director & Head of Academy',
    institutionName: 'Vellisii Academy & Revive Hub',
    registrationNumber: 'IMC/DEV-23/2023/547',
    verificationCode: 'VLS-9284-A1',
    description: 'Has successfully fulfilled all curriculum, practical lab project implementations, and professional assessment benchmarks with exemplary distinction.',
    issuedBy: 'Super Admin'
  },
  {
    id: 'CERT-002',
    certificateNumber: 'VA-CERT-2026-002',
    studentId: 'STU-001',
    studentName: 'Sarah Jenkins',
    studentRollNumber: 'V-2026-8942',
    studentEmail: 'sarah.j@vellisii.edu',
    courseId: 'CRS-001',
    courseName: 'Advanced AI & Deep Learning',
    batchId: 'BAT-001',
    batchName: 'Batch A Alpha',
    completionDate: '2026-07-15',
    issueDate: '2026-07-20',
    grade: 'First Class Honors (Grade A)',
    status: 'Issued',
    instructorName: 'Prof. Helen Clark',
    instructorTitle: 'Principal Academic Dean',
    directorName: 'Kishan Kumar',
    directorTitle: 'Managing Director & Head of Academy',
    institutionName: 'Vellisii Academy & Revive Hub',
    registrationNumber: 'IMC/DEV-23/2023/547',
    verificationCode: 'VLS-4122-B9',
    description: 'Has demonstrated mastery over theoretical concepts and applied capstone engineering, fulfilling all institutional certification requirements.',
    issuedBy: 'Super Admin'
  }
];

