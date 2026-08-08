import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import axiosInstance from '../lib/axios';

// ─────────────────────────────────────────────────────────────────────────────
// QUERY KEYS — centralized so invalidation is consistent
// ─────────────────────────────────────────────────────────────────────────────
export const QUERY_KEYS = {
  // Teacher-scoped
  teacherProfile: ['teacher', 'profile'] as const,
  teacherStudents: ['teacher', 'students'] as const,
  teacherLectures: ['teacher', 'lectures'] as const,
  teacherDoubts: ['teacher', 'doubts'] as const,
  teacherBatches: ['teacher', 'batches'] as const,
  teacherAttendanceRequests: ['teacher', 'attendance-requests'] as const,

  // Student-scoped
  studentProfile: ['student', 'profile'] as const,
  studentInvoices: ['student', 'invoices'] as const,
  studentAttendance: ['student', 'attendance'] as const,
  studentDoubts: ['student', 'doubts'] as const,
  studentSchedule: ['student', 'schedule'] as const,

  // Shared
  courses: ['courses'] as const,
  batches: ['batches'] as const,
  notifications: ['notifications'] as const,
  allStudents: ['students'] as const,
};

// ─────────────────────────────────────────────────────────────────────────────
// TEACHER HOOKS
// ─────────────────────────────────────────────────────────────────────────────

export function useTeacherProfile() {
  return useQuery({
    queryKey: QUERY_KEYS.teacherProfile,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/teacher/profile');
      return data.data;
    },
  });
}

export function useTeacherStudents() {
  return useQuery({
    queryKey: QUERY_KEYS.teacherStudents,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/teacher/students');
      return { students: data.data as any[], batches: data.batches as any[] };
    },
  });
}

export function useTeacherLectures() {
  return useQuery({
    queryKey: QUERY_KEYS.teacherLectures,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/teacher/lectures');
      return data.data as any[];
    },
  });
}

export function useTeacherDoubts() {
  return useQuery({
    queryKey: QUERY_KEYS.teacherDoubts,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/teacher/doubts');
      return data.data as any[];
    },
  });
}

export function useTeacherBatches() {
  return useQuery({
    queryKey: QUERY_KEYS.teacherBatches,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/teacher/batches');
      return data.data as any[];
    },
  });
}

export function useTeacherAttendanceRequests() {
  return useQuery({
    queryKey: QUERY_KEYS.teacherAttendanceRequests,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/teacher/attendance-requests');
      return data.data as any[];
    },
  });
}

// Mutation: Schedule a new lecture
export function useCreateLecture() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (lectureData: any) => {
      const { data } = await axiosInstance.post('/lectures', lectureData);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.teacherLectures });
      toast.success('Lecture scheduled and added to student calendars!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to schedule lecture.');
    },
  });
}

// Mutation: Mark student attendance
export function useMarkAttendance() {
  return useMutation({
    mutationFn: async (records: { studentId: string; status: 'Present' | 'Absent' | 'Late' }[]) => {
      const results = await Promise.all(
        records.map((r) =>
          axiosInstance.post('/attendance', {
            userId: r.studentId,
            date: new Date().toISOString().split('T')[0],
            status: r.status,
            remarks: 'Marked via Teacher Portal',
          })
        )
      );
      return results.map((r) => r.data.data);
    },
    onSuccess: () => {
      toast.success('Attendance saved for all students!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to save attendance.');
    },
  });
}

// Mutation: Answer a student's doubt
export function useAnswerDoubt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ doubtId, answer }: { doubtId: string; answer: string }) => {
      const { data } = await axiosInstance.post(`/doubts/${doubtId}/answer`, { answer });
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.teacherDoubts });
      toast.success('Answer published — student will be notified!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to publish answer.');
    },
  });
}

// Mutation: Post announcement
export function useCreateNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (notifData: any) => {
      const { data } = await axiosInstance.post('/notifications', notifData);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.notifications });
      toast.success('Announcement posted to target audience!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to post announcement.');
    },
  });
}

// Mutation: Approve attendance correction
export function useApproveCorrection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axiosInstance.post(`/attendance/requests/${id}/approve`);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.teacherAttendanceRequests });
      toast.success('Attendance correction approved!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to approve correction.');
    },
  });
}

// Mutation: Reject attendance correction
export function useRejectCorrection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axiosInstance.post(`/attendance/requests/${id}/reject`);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.teacherAttendanceRequests });
      toast.success('Correction request declined.');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to reject correction.');
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// STUDENT HOOKS
// ─────────────────────────────────────────────────────────────────────────────

export function useStudentProfile() {
  return useQuery({
    queryKey: QUERY_KEYS.studentProfile,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/student/profile');
      return data.data;
    },
  });
}

export function useStudentInvoices() {
  return useQuery({
    queryKey: QUERY_KEYS.studentInvoices,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/student/invoices');
      return data.data as any[];
    },
  });
}

export function useStudentAttendance() {
  return useQuery({
    queryKey: QUERY_KEYS.studentAttendance,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/student/attendance');
      return data.data as { logs: any[]; corrections: any[] };
    },
  });
}

export function useStudentDoubts() {
  return useQuery({
    queryKey: QUERY_KEYS.studentDoubts,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/student/doubts');
      return data.data as any[];
    },
  });
}

export function useStudentSchedule() {
  return useQuery({
    queryKey: QUERY_KEYS.studentSchedule,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/student/schedule');
      return data.data as any[];
    },
  });
}

// Mutation: Submit doubt
export function useSubmitDoubt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (doubtData: { student: string; course: string; query: string }) => {
      const { data } = await axiosInstance.post('/doubts', doubtData);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.studentDoubts });
      toast.success('Doubt submitted — your teacher will respond soon!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to submit doubt.');
    },
  });
}

// Mutation: Submit attendance correction request
export function useSubmitCorrection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (reqData: { name: string; date: string; requestedStatus: 'Present' | 'Absent' | 'Late'; reason: string }) => {
      const { data } = await axiosInstance.post('/attendance/requests', reqData);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.studentAttendance });
      toast.success('Correction request filed — pending review.');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to file correction request.');
    },
  });
}

// Mutation: Update student profile
export function useUpdateStudentProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updateData }: { id: string; updateData: any }) => {
      const { data } = await axiosInstance.put(`/students/${id}`, updateData);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.studentProfile });
      toast.success('Profile updated successfully!');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update profile.');
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// SHARED HOOKS
// ─────────────────────────────────────────────────────────────────────────────

export function useCourses() {
  return useQuery({
    queryKey: QUERY_KEYS.courses,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/courses');
      return data.data as any[];
    },
    staleTime: 5 * 60 * 1000, // Courses rarely change — cache for 5 min
  });
}

export function useBatches() {
  return useQuery({
    queryKey: QUERY_KEYS.batches,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/batches');
      return data.data as any[];
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: QUERY_KEYS.notifications,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/notifications');
      return data.data as any[];
    },
  });
}
