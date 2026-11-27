import { Student, Course, Batch, Lecture, Invoice, NotificationAnnouncement, AttendanceCorrection } from '../types';

const BASE_URL = '/api';

// Map frontend role to the correct user email for seamless authentication bypass
const ROLE_EMAILS: { [key: string]: string } = {
  'Super Admin': 'vellisiiofficial@gmail.com',
  'Admin': 'admin@vellisii.edu',
  'Manager': 'manager@vellisii.edu',
  'Teacher': 'helen.clark@vellisii.edu',
  'Employee': 'janice.h@vellisii.edu',
  'Student': 'sarah.j@vellisii.edu'
};

// Retrieve the JWT stored at login time and attach it to every outbound request
function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('token');
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
}

// Standard dynamic request helper – always sends auth headers
async function request(url: string, options: RequestInit = {}) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...getAuthHeaders(),
    ...(options.headers as Record<string, string> || {})
  };

  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    throw new Error(errorData.message || `API error (status: ${response.status})`);
  }

  // 204 No Content has no body
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  // 1. AUTHENTICATION & PORTAL IDENTITY SELECTION
  async loginForRole(role: string): Promise<any> {
    const email = ROLE_EMAILS[role] || 'kishan143ch@gmail.com';
    try {
      const res = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password: 'password' })
      });
      return res.data;
    } catch (err) {
      console.error(`Failed to switch to portal role: ${role}`, err);
      throw err;
    }
  },

  async logout(): Promise<any> {
    return await request('/auth/logout', {
      method: 'POST'
    });
  },

  async getProfile(): Promise<any> {
    const res = await request('/auth/profile');
    return res.data.profile;
  },

  // 2. STUDENTS OPERATIONS
  async getStudents(): Promise<Student[]> {
    const res = await request('/students?limit=100');
    return res.data;
  },

  // Fetch a single student by their DB id — used by Student portal to load own record
  async getStudentById(id: string): Promise<Student | null> {
    try {
      const res = await request(`/students/${id}`);
      return res.data;
    } catch {
      return null;
    }
  },

  async createStudent(student: Omit<Student, 'id' | 'rollNumber' | 'timeline' | 'documents' | 'feeHistory' | 'attendancePercentage'>): Promise<Student> {
    const res = await request('/students', {
      method: 'POST',
      body: JSON.stringify(student)
    });
    return res.data;
  },

  async updateStudent(id: string, updateData: Partial<Student>): Promise<Student> {
    const res = await request(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updateData)
    });
    return res.data;
  },

  async deleteStudent(id: string): Promise<any> {
    return await request(`/students/${id}`, {
      method: 'DELETE'
    });
  },

  // 3. COURSES OPERATIONS
  async getCourses(): Promise<Course[]> {
    const res = await request('/courses');
    return res.data;
  },

  async createCourse(course: Omit<Course, 'id' | 'batchesCount' | 'progress'>): Promise<Course> {
    const res = await request('/courses', {
      method: 'POST',
      body: JSON.stringify(course)
    });
    return res.data;
  },

  async updateCourse(id: string, course: Partial<Course>): Promise<Course> {
    const res = await request(`/courses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(course)
    });
    return res.data;
  },

  async deleteCourse(id: string): Promise<any> {
    return await request(`/courses/${id}`, {
      method: 'DELETE'
    });
  },

  // 4. LECTURE OPERATIONS
  async getLectures(): Promise<Lecture[]> {
    const res = await request('/lectures');
    return res.data;
  },

  async createLecture(lecture: Omit<Lecture, 'id'>): Promise<Lecture> {
    const res = await request('/lectures', {
      method: 'POST',
      body: JSON.stringify(lecture)
    });
    return res.data;
  },

  // 5. ATTENDANCE & CORRECTION SCHEDULING
  async markAttendance(studentId: string, status: 'Present' | 'Absent' | 'Late'): Promise<any> {
    const res = await request('/attendance', {
      method: 'POST',
      body: JSON.stringify({
        userId: studentId,
        date: new Date().toISOString().split('T')[0],
        status,
        remarks: `Attendance marked via CRM`
      })
    });
    return res.data;
  },

  async getAttendanceRequests(): Promise<AttendanceCorrection[]> {
    const res = await request('/attendance/requests');
    return res.data;
  },

  async createAttendanceRequest(reqData: { name: string; date: string; requestedStatus: 'Present' | 'Absent' | 'Late'; reason: string }): Promise<AttendanceCorrection> {
    const res = await request('/attendance/requests', {
      method: 'POST',
      body: JSON.stringify(reqData)
    });
    return res.data;
  },

  async approveAttendanceRequest(id: string): Promise<any> {
    const res = await request(`/attendance/requests/${id}/approve`, {
      method: 'POST'
    });
    return res.data;
  },

  async rejectAttendanceRequest(id: string): Promise<any> {
    const res = await request(`/attendance/requests/${id}/reject`, {
      method: 'POST'
    });
    return res.data;
  },

  // 6. DOUBTS OPERATIONS
  async getDoubts(): Promise<any[]> {
    const res = await request('/doubts');
    return res.data;
  },

  async createDoubt(doubt: { student: string; course: string; query: string }): Promise<any> {
    const res = await request('/doubts', {
      method: 'POST',
      body: JSON.stringify(doubt)
    });
    return res.data;
  },

  async answerDoubt(id: string, answer: string): Promise<any> {
    const res = await request(`/doubts/${id}/answer`, {
      method: 'POST',
      body: JSON.stringify({ answer })
    });
    return res.data;
  },

  // 7. NOTIFICATION OPERATIONS
  async getNotifications(): Promise<NotificationAnnouncement[]> {
    const res = await request('/notifications');
    return res.data;
  },

  async createNotification(notif: Omit<NotificationAnnouncement, 'id' | 'timestamp' | 'sender'>): Promise<NotificationAnnouncement> {
    const res = await request('/notifications', {
      method: 'POST',
      body: JSON.stringify({
        ...notif,
        channels: ['In-App']
      })
    });
    return res.data;
  },

  // 7b. SEPARATE COMMUNICATION MODULE
  async getEmailLogs(): Promise<any[]> {
    const res = await request('/communication/email');
    return res.data;
  },

  async sendEmail(emailData: any): Promise<any> {
    const res = await request('/communication/email', {
      method: 'POST',
      body: JSON.stringify(emailData)
    });
    return res.data;
  },

  async getWhatsAppLogs(): Promise<any[]> {
    const res = await request('/communication/whatsapp');
    return res.data;
  },

  async sendWhatsApp(waData: any): Promise<any> {
    const res = await request('/communication/whatsapp', {
      method: 'POST',
      body: JSON.stringify(waData)
    });
    return res.data;
  },

  async getAnnouncements(): Promise<any[]> {
    const res = await request('/communication/announcements');
    return res.data;
  },

  async createAnnouncement(ancData: any): Promise<any> {
    const res = await request('/communication/announcements', {
      method: 'POST',
      body: JSON.stringify(ancData)
    });
    return res.data;
  },

  async deleteAnnouncement(id: string): Promise<any> {
    return await request(`/communication/announcements/${id}`, { method: 'DELETE' });
  },

  async togglePinAnnouncement(id: string): Promise<any> {
    const res = await request(`/communication/announcements/${id}/pin`, { method: 'PATCH' });
    return res.data;
  },

  // 8. FEES & INVOICE MANAGEMENT
  async getInvoices(): Promise<Invoice[]> {
    const res = await request('/fees/invoices');
    return res.data;
  },

  async createInvoice(invoice: Omit<Invoice, 'id'>): Promise<Invoice> {
    const res = await request('/fees/invoices', {
      method: 'POST',
      body: JSON.stringify(invoice)
    });
    return res.data;
  },

  async payInvoice(id: string, amount: number, method: string): Promise<any> {
    const res = await request(`/fees/invoices/${id}/pay`, {
      method: 'POST',
      body: JSON.stringify({ amount, method })
    });
    return res.data;
  },

  async deleteInvoice(id: string): Promise<any> {
    const res = await request(`/fees/invoices/${id}`, {
      method: 'DELETE'
    });
    return res.data;
  },

  async shareInvoice(shareData: {
    invoiceId?: string;
    recipientEmail?: string;
    recipientName?: string;
    sendToSelf?: boolean;
    ccToSelf?: boolean;
    subject?: string;
    message?: string;
    invoiceData?: any;
    pdfBase64?: string;
    docMode?: 'invoice' | 'receipt';
  }): Promise<any> {
    const endpoint = shareData.invoiceId ? `/fees/invoices/${shareData.invoiceId}/share` : '/fees/invoices/share';
    const res = await request(endpoint, {
      method: 'POST',
      body: JSON.stringify(shareData)
    });
    return res.data;
  },

  // 9. FINANCIAL ACCOUNTING
  async getExpenses(): Promise<any[]> {
    const res = await request('/finance/expenses');
    return res.data;
  },

  async addExpense(expense: { title: string; amount: number; category: string; date: string }): Promise<any> {
    const res = await request('/finance/expenses', {
      method: 'POST',
      body: JSON.stringify(expense)
    });
    return res.data;
  },

  async getIncome(): Promise<any[]> {
    const res = await request('/finance/income');
    return res.data;
  },

  async addIncome(income: { source: string; amount: number; category: string; date: string }): Promise<any> {
    const res = await request('/finance/income', {
      method: 'POST',
      body: JSON.stringify(income)
    });
    return res.data;
  },

  // 10. GLOBAL SEARCH
  async search(query: string): Promise<any> {
    const res = await request(`/search?q=${encodeURIComponent(query)}`);
    return res.data;
  },

  // 11. CENTRALIZED DASHBOARD ANALYTICS STATS
  async getDashboardStats(): Promise<any> {
    const res = await request('/dashboard/stats');
    return res.data;
  },

  // 12. CRM & CUSTOMERS OPERATIONS
  async getCustomers(): Promise<any[]> {
    const res = await request('/customers');
    return res.data;
  },

  async createCustomer(customer: any): Promise<any> {
    const res = await request('/customers', {
      method: 'POST',
      body: JSON.stringify(customer)
    });
    return res.data;
  },

  async updateCustomer(id: string, updates: any): Promise<any> {
    const res = await request(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return res.data;
  },

  // 13. APPOINTMENTS OPERATIONS
  async getAppointments(): Promise<any[]> {
    const res = await request('/appointments');
    return res.data;
  },

  async createAppointment(appointment: any): Promise<any> {
    const res = await request('/appointments', {
      method: 'POST',
      body: JSON.stringify(appointment)
    });
    return res.data;
  },

  async updateAppointmentStatus(id: string, status: string): Promise<any> {
    const res = await request(`/appointments/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
    return res.data;
  },

  // 14. USERS & ROLES MANAGEMENT
  async getUsers(): Promise<any[]> {
    const res = await request('/users');
    return res.data;
  },

  async createUser(user: any): Promise<any> {
    const res = await request('/users', {
      method: 'POST',
      body: JSON.stringify(user)
    });
    return res.data;
  },

  async updateUser(id: string, updates: any): Promise<any> {
    const res = await request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return res.data;
  },

  async deleteUser(id: string): Promise<any> {
    return await request(`/users/${id}`, {
      method: 'DELETE'
    });
  }
};
