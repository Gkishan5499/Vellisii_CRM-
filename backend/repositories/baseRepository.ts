import mongoose from 'mongoose';
import { checkDatabaseConnection } from '../config/database';
import * as models from '../models/schemas';

// InMemory cache synced from sample data
import { INITIAL_STUDENTS } from '../../frontend/src/data/sampleData';

// Let's hold local state for fallback operations
export const inMemoryDb: { [key: string]: any[] } = {
  User: [
    { id: 'usr-super', name: 'Vellisii Super Admin', email: 'vellisiiofficial@gmail.com', role: 'Super Admin', department: 'Management', isEmailVerified: true, avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150' },
    { id: 'usr-1', name: 'Kishan Kumar', email: 'kishan143ch@gmail.com', role: 'Super Admin', department: 'Management', isEmailVerified: true, avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150' },
    { id: 'usr-2', name: 'Sarah Jenkins', email: 'sarah.j@villissi.edu', role: 'Student', isEmailVerified: true, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150' },
    { id: 'usr-3', name: 'Prof. Helen Clark', email: 'helen.clark@villissi.edu', role: 'Teacher', isEmailVerified: true, avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150' },
    { id: 'usr-4', name: 'Janice Henderson', email: 'janice.h@villissi.edu', role: 'Employee', isEmailVerified: true, avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150' },
    { id: 'usr-5', name: 'Admin User', email: 'admin@villissi.edu', role: 'Admin', isEmailVerified: true, avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150' },
    { id: 'usr-6', name: 'Manager User', email: 'manager@villissi.edu', role: 'Manager', isEmailVerified: true, avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150' }
  ],
  Student: [...INITIAL_STUDENTS],
  Course: [
    { id: 'CRS-001', name: 'Advanced AI & Deep Learning', code: 'CRS-AI-001', category: 'Artificial Intelligence', description: 'Advanced Transformer architectures, Reinforcement Learning, and fine-tuning mechanics.', duration: '6 Months', fees: 4500, teacherName: 'Prof. Helen Clark', progress: 68 },
    { id: 'CRS-002', name: 'Full-Stack Web Development', code: 'CRS-WEB-002', category: 'Software Engineering', description: 'Comprehensive MERN/PERN stack training, microservices, and system design patterns.', duration: '6 Months', fees: 3600, teacherName: 'Marcus Aurelius', progress: 40 }
  ],
  Batch: [
    { id: 'BAT-001', name: 'Batch A Alpha', code: 'B-AI-2026A', teacherName: 'Prof. Helen Clark', studentsCount: 22, schedule: 'Mon, Wed, Fri (09:00 AM)', status: 'Active' },
    { id: 'BAT-002', name: 'Batch B Web', code: 'B-WEB-2026B', teacherName: 'Marcus Aurelius', studentsCount: 18, schedule: 'Tue, Thu, Sat (11:00 AM)', status: 'Active' }
  ],
  Lecture: [
    { id: 'LEC-101', title: 'Attention Mechanism & Transformers', subject: 'Deep Neural Networks', teacherName: 'Prof. Helen Clark', classroom: 'Hall A (Ground Floor)', time: '09:00 AM - 10:30 AM', day: 'Monday', meetingLink: 'https://zoom.us/j/9842103289', materials: [] },
    { id: 'LEC-102', title: 'RLHF & Alignment Strategies', subject: 'LLM Alignment', teacherName: 'Prof. Helen Clark', classroom: 'Lab 2 (First Floor)', time: '11:00 AM - 12:30 PM', day: 'Wednesday', meetingLink: 'https://zoom.us/j/9842103289', materials: [] }
  ],
  Attendance: [
    { id: 'ATT-1', userId: 'STU-001', date: '2026-07-15', status: 'Present', remarks: 'On time' },
    { id: 'ATT-2', userId: 'STU-001', date: '2026-07-14', status: 'Late', remarks: 'Commute delay' }
  ],
  AttendanceRequest: [
    { id: 'REQ-1', name: 'Sarah Jenkins', date: '2026-07-12', requestedStatus: 'Present', reason: 'Forgot to swipe card at gate entrance.', status: 'Pending' }
  ],
  Doubt: [
    { id: 'D-1', student: 'Sarah Jenkins', course: 'Advanced AI & Deep Learning', query: 'Why do we divide by the square root of key dimension in dot-product attention?', isAnswered: true, answer: 'Yes, exactly! As d_k grows large, the softmax function gets pushed into regions with extremely small gradients.' },
    { id: 'D-2', student: 'Marcus Chen', course: 'Advanced AI & Deep Learning', query: 'Is learning rate decay critical when training with AdamW, or does its internal adaptive momentum handle optimization sufficiently?', isAnswered: false, answer: '' }
  ],
  Notification: [
    { id: 'NTF-1', title: 'Tuition Fee Invoice Dispatched', content: 'Tuition fee for Quarter 3 is now overdue.', target: 'Students', channels: ['In-App', 'Email'], timestamp: '2026-07-15T09:00:00Z' }
  ],
  Invoice: [
    {
      id: 'INV-SAL-101',
      studentId: 'GUEST-001',
      studentName: 'Sophia Reynolds',
      category: 'Services',
      clientCompany: 'VIP Gold Salon Guest',
      clientEmail: 'sophia.reynolds@gmail.com',
      clientPhone: '+91 98765 11223',
      date: '2026-08-01',
      dueDate: '2026-08-01',
      subtotal: 12000,
      taxRate: 18,
      taxAmount: 2160,
      amount: 14160,
      status: 'Paid',
      items: [
        { description: 'Balayage Hair Color & Glossing Treatment (Senior Stylist)', hours: 1, rate: 8500, price: 8500 },
        { description: 'HydraFacial Skin Rejuvenation Therapy', hours: 1, rate: 3500, price: 3500 }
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
  ],
  Payment: [
    { id: 'PMT-1', invoiceNumber: 'INV-2026-209', studentName: 'Sarah Jenkins', amount: 1200, method: 'Stripe Credit Card', date: '2026-07-10', transactionId: 'TXN-998811' }
  ],
  Salary: [
    { id: 'SLR-1', staffName: 'Janice Henderson', role: 'Admissions Lead', department: 'Admissions & Support', baseSalary: 4200, allowances: 300, deductions: 100, netPaid: 4400, payPeriod: 'June 2026', status: 'Dispatched' }
  ],
  Leave: [
    { id: 'LVE-1', staffName: 'Janice Henderson', reason: 'Annual wellness dental screening.', startDate: '2026-07-20', endDate: '2026-07-20', totalDays: 1, status: 'Pending' }
  ],
  Finance: [
    { id: 'FIN-1', month: 'June 2026', revenue: 45000, expenses: 18000, profit: 27000 }
  ],
  Expense: [
    { id: 'EXP-1', title: 'Server Hosting Infrastructure', amount: 1200, category: 'Cloud Infrastructure', date: '2026-06-15', status: 'Cleared' }
  ],
  Income: [
    { id: 'INC-1', source: 'Student Course Fees', amount: 45000, category: 'Tuition', date: '2026-06-15' }
  ],
  Document: [
    { id: 'DOC-1', name: 'High_School_Transcript_Jenkins.pdf', type: 'pdf', category: 'Student', url: 'https://example.com/transcript.pdf', uploadedAt: '2026-01-12', size: '2.4 MB' }
  ],
  Appointment: [
    {
      id: 'APT-101',
      title: 'Consultation & Hair Styling Session',
      clientName: 'Sophia Reynolds',
      clientType: 'Customer',
      assignedStaff: 'Marco Rossi',
      dateTime: '2026-08-05T10:00:00',
      status: 'Scheduled',
      location: 'Main Salon Suite 1',
      notes: 'VIP guest consultation for bridal trial package.'
    },
    {
      id: 'APT-102',
      title: 'Aesthetic Skin Rejuvenation Therapy',
      clientName: 'Elena Rostova',
      clientType: 'Customer',
      assignedStaff: 'Janice Henderson',
      dateTime: '2026-08-06T14:30:00',
      status: 'Scheduled',
      location: 'Spa Room 3',
      notes: 'HydraFacial follow-up session.'
    }
  ]
};

export class Repository<T> {
  private modelName: string;

  constructor(modelName: string) {
    this.modelName = modelName;
  }

  // Get matching Mongoose model
  private getModel() {
    return (models as any)[this.modelName];
  }

  async create(data: any): Promise<any> {
    if (checkDatabaseConnection()) {
      const Model = this.getModel();
      const instance = new Model(data);
      return await instance.save();
    } else {
      const newRecord = { id: `${this.modelName.substring(0, 3).toUpperCase()}-${Date.now()}`, ...data, createdAt: new Date() };
      inMemoryDb[this.modelName] = inMemoryDb[this.modelName] || [];
      inMemoryDb[this.modelName].push(newRecord);
      return newRecord;
    }
  }

  async find(filter: any = {}, options: { page?: number; limit?: number; sort?: string; search?: string; searchFields?: string[] } = {}): Promise<{ data: any[]; total: number }> {
    if (checkDatabaseConnection()) {
      try {
        const Model = this.getModel();

        // Auto-seed empty MongoDB database collection if initial data exists
        if (Model && (await Model.countDocuments({})) === 0 && inMemoryDb[this.modelName]?.length > 0) {
          try {
            await Model.insertMany(inMemoryDb[this.modelName]);
          } catch (e) {
            console.warn(`Initial MongoDB seed warning for ${this.modelName}:`, e);
          }
        }

        let query = Model.find(filter);
        if (['Student', 'Employee', 'Teacher', 'Manager'].includes(this.modelName)) {
          query = query.populate('user');
        }

        // Simple Search Integration
        if (options.search && options.searchFields) {
          const searchRegex = new RegExp(options.search, 'i');
          const orConditions = options.searchFields.map(field => ({ [field]: searchRegex }));
          query = query.or(orConditions);
        }

        const total = await Model.countDocuments(filter);

        // Sort
        if (options.sort) {
          query = query.sort(options.sort);
        }

        // Pagination
        const page = options.page || 1;
        const limit = options.limit || 10;
        query = query.skip((page - 1) * limit).limit(limit);

        const docs = await query.exec();
        const data = docs.map((doc: any) => {
          const obj = doc.toObject ? doc.toObject({ virtuals: true }) : doc;
          return { id: obj.id || obj._id?.toString(), ...obj };
        });
        return { data, total };
      } catch (err) {
        console.warn(`MongoDB query fallback for ${this.modelName}:`, err);
        let list = inMemoryDb[this.modelName] || [];
        return { data: list, total: list.length };
      }
    } else {
      // In Memory Filter, Sort, Pagination
      let list = inMemoryDb[this.modelName] || [];

      // Filter matches
      list = list.filter(item => {
        for (const key in filter) {
          if (item[key] !== undefined && item[key] !== filter[key]) return false;
        }
        return true;
      });

      // Search matching
      if (options.search && options.searchFields) {
        const term = options.search.toLowerCase();
        list = list.filter(item => {
          return options.searchFields!.some(field => {
            return item[field] && String(item[field]).toLowerCase().includes(term);
          });
        });
      }

      const total = list.length;

      // Simple Sort
      if (options.sort) {
        const isDescending = options.sort.startsWith('-');
        const sortField = isDescending ? options.sort.substring(1) : options.sort;
        list.sort((a, b) => {
          if (a[sortField] < b[sortField]) return isDescending ? 1 : -1;
          if (a[sortField] > b[sortField]) return isDescending ? -1 : 1;
          return 0;
        });
      }

      // Paginate
      const page = options.page || 1;
      const limit = options.limit || 10;
      const start = (page - 1) * limit;
      const paginatedList = list.slice(start, start + limit);

      return { data: paginatedList, total };
    }
  }

  async findById(id: string): Promise<any> {
    if (!id || id === 'undefined') return null;
    if (checkDatabaseConnection()) {
      const Model = this.getModel();
      if (mongoose.Types.ObjectId.isValid(id)) {
        let query = Model.findById(id);
        if (['Student', 'Employee', 'Teacher', 'Manager'].includes(this.modelName)) {
          query = query.populate('user');
        }
        const doc = await query.exec();
        if (doc) return doc;
      }
      let query = Model.findOne({ id });
      if (['Student', 'Employee', 'Teacher', 'Manager'].includes(this.modelName)) {
        query = query.populate('user');
      }
      const customDoc = await query.exec();
      if (customDoc) return customDoc;

      const list = inMemoryDb[this.modelName] || [];
      return list.find(item => item.id === id || item._id === id || item._id?.toString() === id);
    } else {
      const list = inMemoryDb[this.modelName] || [];
      return list.find(item => item.id === id || item._id === id || item._id?.toString() === id);
    }
  }

  async findOne(filter: any): Promise<any> {
    if (checkDatabaseConnection()) {
      const Model = this.getModel();
      let queryFilter = { ...filter };
      if (filter.email && typeof filter.email === 'string') {
        queryFilter.email = { $regex: new RegExp(`^${filter.email.trim().replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}$`, 'i') };
      }
      let query = Model.findOne(queryFilter);
      if (['Student', 'Employee', 'Teacher', 'Manager'].includes(this.modelName)) {
        query = query.populate('user');
      }
      const result = await query.exec();
      if (result) return result;
      return await Model.findOne(filter).exec();
    } else {
      const list = inMemoryDb[this.modelName] || [];
      return list.find(item => {
        for (const key in filter) {
          if (key === 'email' && typeof filter.email === 'string') {
            if (item.email?.trim().toLowerCase() !== filter.email.trim().toLowerCase()) return false;
          } else if (item[key] !== filter[key]) return false;
        }
        return true;
      });
    }
  }

  async updateById(id: string, updateData: any): Promise<any> {
    if (!id || id === 'undefined') return null;
    if (checkDatabaseConnection()) {
      const Model = this.getModel();
      if (mongoose.Types.ObjectId.isValid(id)) {
        const updated = await Model.findByIdAndUpdate(id, updateData, { new: true }).exec();
        if (updated) return updated;
      }
      const customUpdated = await Model.findOneAndUpdate({ id }, updateData, { new: true }).exec();
      if (customUpdated) return customUpdated;

      const list = inMemoryDb[this.modelName] || [];
      const idx = list.findIndex(item => item.id === id || item._id === id || item._id?.toString() === id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...updateData, updatedAt: new Date() };
        return list[idx];
      }
      return null;
    } else {
      const list = inMemoryDb[this.modelName] || [];
      const idx = list.findIndex(item => item.id === id || item._id === id || item._id?.toString() === id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...updateData, updatedAt: new Date() };
        return list[idx];
      }
      return null;
    }
  }

  async deleteById(id: string): Promise<boolean> {
    if (!id || id === 'undefined') return false;
    if (checkDatabaseConnection()) {
      const Model = this.getModel();
      if (mongoose.Types.ObjectId.isValid(id)) {
        const result = await Model.findByIdAndDelete(id).exec();
        if (result !== null) return true;
      }
      const customResult = await Model.findOneAndDelete({ id }).exec();
      if (customResult !== null) return true;

      const list = inMemoryDb[this.modelName] || [];
      const idx = list.findIndex(item => item.id === id || item._id === id || item._id?.toString() === id);
      if (idx !== -1) {
        list.splice(idx, 1);
        return true;
      }
      return false;
    } else {
      const list = inMemoryDb[this.modelName] || [];
      const idx = list.findIndex(item => item.id === id || item._id === id || item._id?.toString() === id);
      if (idx !== -1) {
        list.splice(idx, 1);
        return true;
      }
      return false;
    }
  }

  async update(id: string, updateData: any): Promise<any> {
    return this.updateById(id, updateData);
  }

  async delete(id: string): Promise<boolean> {
    return this.deleteById(id);
  }
}
