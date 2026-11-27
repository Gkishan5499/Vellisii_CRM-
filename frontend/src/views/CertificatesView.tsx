import React, { useState, useMemo } from 'react';
import {
  Award,
  Search,
  Plus,
  Eye,
  Printer,
  Download,
  Share2,
  CheckCircle2,
  Clock,
  Sparkles,
  GraduationCap,
  FileCheck,
  ShieldAlert,
  UserCheck,
  ChevronRight,
  Filter,
  X,
  Edit3
} from 'lucide-react';
import { Student, Course, Batch, Certificate, UserRole } from '../types';
import { CertificateViewModal } from '../components/CertificateViewModal';

interface CertificatesViewProps {
  students: Student[];
  courses: Course[];
  batches?: Batch[];
  currentUser?: any;
  currentRole?: UserRole | string;
  certificates: Certificate[];
  onAddCertificate: (cert: Certificate) => void;
  onUpdateCertificate?: (cert: Certificate) => void;
  showToast?: (title: string, message: string, type?: 'success' | 'error' | 'info') => void;
}

export const CertificatesView: React.FC<CertificatesViewProps> = ({
  students,
  courses,
  batches = [],
  currentUser,
  currentRole,
  certificates,
  onAddCertificate,
  onUpdateCertificate,
  showToast
}) => {
  // Role Protection: Only Admin and Super Admin can create/issue certificates
  const effectiveRole = (currentUser?.role || currentRole || '').toString().toLowerCase();
  const isAdmin = effectiveRole.includes('admin');

  // View state
  const [activeTab, setActiveTab] = useState<'issued' | 'eligible'>('issued');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModeActive, setIsEditModeActive] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Form State for Admin Certificate Creation
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [formCertTitle, setFormCertTitle] = useState<string>('Certificate of Completion');
  const [formCertSubtitle, setFormCertSubtitle] = useState<string>('Official Credential of Professional Academic & Technical Achievement');
  const [formCertNumber, setFormCertNumber] = useState<string>(`VA-CERT-2026-${String(certificates.length + 1).padStart(3, '0')}`);
  const [formCourseName, setFormCourseName] = useState<string>('');
  const [formIssueDate, setFormIssueDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [formCompletionDate, setFormCompletionDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [formGrade, setFormGrade] = useState<string>('Distinction (Grade A+)');
  const [formInstructorName, setFormInstructorName] = useState<string>('Prof. Helen Clark');
  const [formInstructorTitle, setFormInstructorTitle] = useState<string>('Principal Academic Dean');
  const [formDirectorName, setFormDirectorName] = useState<string>(currentUser?.name || 'Kishan Kumar');
  const [formDirectorTitle, setFormDirectorTitle] = useState<string>('Managing Director & Head of Academy');
  const [formRegNumber, setFormRegNumber] = useState<string>('IMC/DEV-23/2023/547');
  const [formDescription, setFormDescription] = useState<string>(
    'Has successfully fulfilled all curriculum, practical lab project implementations, and professional assessment benchmarks with exemplary distinction.'
  );

  // Eligible students who completed course (status === 'Graduated' or active)
  const completedStudents = useMemo(() => {
    return students.filter(s => s.status === 'Graduated');
  }, [students]);

  // All students for fallback selection
  const allEligibleCandidates = useMemo(() => {
    return completedStudents.length > 0 ? completedStudents : students;
  }, [completedStudents, students]);

  // Filtered issued certificates
  const filteredCertificates = useMemo(() => {
    return certificates.filter(cert => {
      const matchSearch =
        cert.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cert.certificateNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cert.courseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (cert.studentRollNumber && cert.studentRollNumber.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchCourse =
        selectedCourseFilter === 'all' || cert.courseName.toLowerCase().includes(selectedCourseFilter.toLowerCase());

      return matchSearch && matchCourse;
    });
  }, [certificates, searchQuery, selectedCourseFilter]);

  // Handle open create modal pre-filled for a specific student
  const handleOpenCreateForStudent = (student: Student) => {
    if (!isAdmin) {
      if (showToast) {
        showToast('Access Restricted', 'Only Administrators can issue official certificates.', 'error');
      }
      return;
    }

    const matchedCourse = courses.find(c => c.id === student.courseId);
    const courseTitle = matchedCourse ? matchedCourse.name : 'Advanced Cosmetology & Aesthetic Diploma';

    setSelectedStudentId(student.id);
    setFormCertNumber(`VA-CERT-2026-${String(certificates.length + 1).padStart(3, '0')}`);
    setFormCourseName(courseTitle);
    setFormIssueDate(new Date().toISOString().split('T')[0]);
    setFormCompletionDate(student.admissionDate || new Date().toISOString().split('T')[0]);
    setIsCreateModalOpen(true);
  };

  // When student selection changes in the form
  const handleStudentSelectChange = (studentId: string) => {
    setSelectedStudentId(studentId);
    const stu = students.find(s => s.id === studentId);
    if (stu) {
      const matchedCourse = courses.find(c => c.id === stu.courseId);
      if (matchedCourse) {
        setFormCourseName(matchedCourse.name);
      }
    }
  };

  // Submit certificate issuance
  const handleCreateCertificateSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAdmin) {
      if (showToast) {
        showToast('Access Denied', 'Only Admin or Super Admin can create official certificates.', 'error');
      }
      return;
    }

    const stu = students.find(s => s.id === selectedStudentId);
    if (!stu) {
      if (showToast) {
        showToast('Validation Error', 'Please select a qualified candidate.', 'error');
      }
      return;
    }

    const newCert: Certificate = {
      id: `CERT-${Date.now()}`,
      certificateNumber: formCertNumber,
      certificateTitle: formCertTitle || 'Certificate of Completion',
      certificateSubtitle: formCertSubtitle || 'Official Credential of Professional Academic & Technical Achievement',
      studentId: stu.id,
      studentName: stu.name,
      studentRollNumber: stu.rollNumber || stu.id,
      studentEmail: stu.email,
      courseName: formCourseName,
      batchName: 'Cohort Alpha',
      completionDate: formCompletionDate,
      issueDate: formIssueDate,
      grade: formGrade,
      status: 'Issued',
      instructorName: formInstructorName,
      instructorTitle: formInstructorTitle,
      directorName: formDirectorName,
      directorTitle: formDirectorTitle,
      institutionName: 'Vellisii Academy & Revive Hub',
      registrationNumber: formRegNumber,
      verificationCode: `VLS-${Math.floor(1000 + Math.random() * 9000)}-${formGrade.charAt(0)}`,
      description: formDescription,
      footerMotto: 'Empowering Skills • Elevating Excellence',
      issuedBy: currentUser?.name || 'Administrator'
    };

    onAddCertificate(newCert);
    setIsCreateModalOpen(false);
    setSelectedCertificate(newCert);
    setIsViewModalOpen(true);

    if (showToast) {
      showToast('Certificate Issued', `Official Certificate ${formCertNumber} conferred upon ${stu.name}.`, 'success');
    }
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto animate-in fade-in duration-150 text-slate-800 text-xs">
      {/* 1. Header with Breadcrumb & Admin Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 pb-0.5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Academic &amp; Professional Certification</h1>
            <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
              OFFICIAL CREDENTIALS
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Issue, authenticate, and manage graduation certificates and diplomas for qualified candidates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isAdmin ? (
            <button
              type="button"
              onClick={() => {
                if (allEligibleCandidates.length > 0) {
                  handleOpenCreateForStudent(allEligibleCandidates[0]);
                } else {
                  setIsCreateModalOpen(true);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Issue New Certificate</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-500 rounded-xl text-xs font-medium border border-slate-200">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
              <span>Admin Access Required to Issue</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-slate-200/90 p-4 rounded-xl shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
            <span>Total Issued Certificates</span>
            <span className="p-1 rounded-md bg-amber-50 text-amber-600 border border-amber-100">
              <Award className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-xl font-bold text-slate-900 mt-1.5 font-mono">{certificates.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Verified digital diplomas</div>
        </div>

        <div className="bg-white border border-slate-200/90 p-4 rounded-xl shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
            <span>Graduated / Completed</span>
            <span className="p-1 rounded-md bg-emerald-50 text-emerald-600 border border-emerald-100">
              <UserCheck className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-xl font-bold text-emerald-700 mt-1.5 font-mono">{completedStudents.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Students completed curriculum</div>
        </div>

        <div className="bg-white border border-slate-200/90 p-4 rounded-xl shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
            <span>Active Programs</span>
            <span className="p-1 rounded-md bg-blue-50 text-blue-600 border border-blue-100">
              <GraduationCap className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-xl font-bold text-blue-700 mt-1.5 font-mono">{courses.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Certified academy tracks</div>
        </div>

        <div className="bg-white border border-slate-200/90 p-4 rounded-xl shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
            <span>Accreditation Status</span>
            <span className="p-1 rounded-md bg-purple-50 text-purple-600 border border-purple-100">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="text-sm font-bold text-purple-900 mt-1.5 truncate">Govt. Verified</div>
          <div className="text-[11px] text-slate-400 mt-0.5 font-mono truncate">IMC/DEV-23/2023/547</div>
        </div>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-2" aria-label="Tabs">
          <button
            type="button"
            onClick={() => setActiveTab('issued')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'issued'
                ? 'border-amber-600 text-amber-700'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <FileCheck className="w-4 h-4" />
            <span>Issued Certificates Ledger</span>
            <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-600">
              {certificates.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('eligible')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'eligible'
                ? 'border-amber-600 text-amber-700'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Completed Students (Eligible)</span>
            <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
              {completedStudents.length}
            </span>
          </button>
        </nav>
      </div>

      {/* 4. Tab 1: Issued Certificates Ledger */}
      {activeTab === 'issued' && (
        <div className="space-y-3">
          {/* Search & Filter Bar */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-3 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search certificate, student, roll no..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedCourseFilter}
                onChange={(e) => setSelectedCourseFilter(e.target.value)}
                className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                <option value="all">All Academic Tracks</option>
                {courses.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white border border-slate-200/90 rounded-2xl shadow-2xs overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Certificate ID</th>
                  <th className="py-3 px-4">Graduate Name</th>
                  <th className="py-3 px-4">Course Program</th>
                  <th className="py-3 px-4">Issue Date</th>
                  <th className="py-3 px-4">Standing / Grade</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredCertificates.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No certificates match your query.
                    </td>
                  </tr>
                ) : (
                  filteredCertificates.map((cert) => (
                    <tr key={cert.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-amber-800">
                        {cert.certificateNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{cert.studentName}</div>
                        <div className="text-[11px] font-mono text-slate-400">Roll: {cert.studentRollNumber}</div>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-700 max-w-xs truncate">
                        {cert.courseName}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">
                        {cert.issueDate}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 font-semibold text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          <Sparkles className="w-3 h-3 text-amber-500" />
                          <span>{cert.grade}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{cert.status}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCertificate(cert);
                              setIsEditModeActive(false);
                              setIsViewModalOpen(true);
                            }}
                            className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200/90 rounded-lg text-xs font-semibold shadow-2xs inline-flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Eye className="w-3 h-3 text-slate-500" />
                            <span>View</span>
                          </button>

                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCertificate(cert);
                                setIsEditModeActive(true);
                                setIsViewModalOpen(true);
                              }}
                              className="px-2.5 py-1 bg-white hover:bg-amber-50 text-amber-700 hover:text-amber-800 border border-amber-200/90 rounded-lg text-xs font-semibold shadow-2xs inline-flex items-center gap-1 cursor-pointer transition-colors"
                              title="Edit Certificate Details, Dates and Signatures"
                            >
                              <Edit3 className="w-3 h-3 text-amber-600" />
                              <span>Edit</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCertificate(cert);
                              setIsEditModeActive(false);
                              setIsViewModalOpen(true);
                              setTimeout(() => window.print(), 300);
                            }}
                            className="px-2.5 py-1 bg-white hover:bg-amber-50 text-amber-800 hover:text-amber-900 border border-amber-200/90 rounded-lg text-xs font-semibold shadow-2xs inline-flex items-center gap-1 cursor-pointer transition-colors"
                            title="Print / Save PDF"
                          >
                            <Printer className="w-3 h-3 text-amber-600" />
                            <span>Print</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Tab 2: Eligible Completed Students for Certification */}
      {activeTab === 'eligible' && (
        <div className="space-y-3">
          <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">Graduation &amp; Course Completion Register</h3>
                <p className="text-xs text-slate-600">
                  Students who have finished their training program and are qualified for institutional credential issuance.
                </p>
              </div>
            </div>
            <div className="text-xs font-bold font-mono text-amber-800 bg-white px-3 py-1 rounded-xl border border-amber-200">
              {completedStudents.length} Students Qualified
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {allEligibleCandidates.map((stu) => {
              const matchedCourse = courses.find(c => c.id === stu.courseId);
              const alreadyIssued = certificates.some(c => c.studentId === stu.id);

              return (
                <div
                  key={stu.id}
                  className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs flex flex-col justify-between space-y-3 hover:border-amber-400 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={stu.avatar}
                      alt={stu.name}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-sm text-slate-900 truncate">{stu.name}</h4>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          stu.status === 'Graduated'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}>
                          {stu.status}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-slate-400">Roll: {stu.rollNumber || stu.id}</p>
                      <p className="text-xs font-medium text-slate-700 truncate mt-1">
                        {matchedCourse ? matchedCourse.name : 'Cosmetology & Aesthetics Diploma'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <div className="text-slate-500 font-mono">
                      Admission: {stu.admissionDate || '2026-01-15'}
                    </div>

                    {alreadyIssued ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Certificate Issued
                      </span>
                    ) : isAdmin ? (
                      <button
                        type="button"
                        onClick={() => handleOpenCreateForStudent(stu)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg cursor-pointer transition-colors shadow-2xs"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Issue Certificate</span>
                      </button>
                    ) : (
                      <span className="text-slate-400 italic">Admin issue only</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. Admin Create Certificate Modal Dialog */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-2xl w-full my-6 text-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-amber-50 to-orange-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow-xs">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Issue Academic &amp; Technical Certificate</h3>
                  <p className="text-[11px] text-slate-500">Confer official diploma credential for completed training program</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateCertificateSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              {/* Select Student */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Candidate / Graduate *</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => handleStudentSelectChange(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 bg-white focus:ring-1 focus:ring-amber-500 outline-none"
                  required
                >
                  <option value="">-- Choose Candidate --</option>
                  {allEligibleCandidates.map((stu) => (
                    <option key={stu.id} value={stu.id}>
                      {stu.name} (Roll: {stu.rollNumber || stu.id}) • Status: {stu.status}
                    </option>
                  ))}
                </select>
              </div>

              {/* Certificate Title & Subtitle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Certificate Name / Title *</label>
                  <input
                    type="text"
                    required
                    value={formCertTitle}
                    onChange={(e) => setFormCertTitle(e.target.value)}
                    placeholder="e.g. Certificate of Completion"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 bg-white focus:ring-1 focus:ring-amber-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Header Subtitle / Citation</label>
                  <input
                    type="text"
                    value={formCertSubtitle}
                    onChange={(e) => setFormCertSubtitle(e.target.value)}
                    placeholder="e.g. Official Credential of Professional Achievement"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 bg-white focus:ring-1 focus:ring-amber-500 outline-none"
                  />
                </div>
              </div>

              {/* Dynamic Fields Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Certificate Number *</label>
                  <input
                    type="text"
                    required
                    value={formCertNumber}
                    onChange={(e) => setFormCertNumber(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-bold text-amber-800 bg-white focus:ring-1 focus:ring-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Graduation Standing / Grade *</label>
                  <select
                    value={formGrade}
                    onChange={(e) => setFormGrade(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 bg-white focus:ring-1 focus:ring-amber-500 outline-none"
                  >
                    <option value="Distinction (Grade A+)">Distinction (Grade A+)</option>
                    <option value="Outstanding (Grade O)">Outstanding Honors (Grade O)</option>
                    <option value="First Class Honors (Grade A)">First Class Honors (Grade A)</option>
                    <option value="Merit (Grade B+)">Merit (Grade B+)</option>
                    <option value="Successful Completion">Successful Completion</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Program / Course Specialization *</label>
                <input
                  type="text"
                  required
                  value={formCourseName}
                  onChange={(e) => setFormCourseName(e.target.value)}
                  placeholder="e.g. Advanced Cosmetology & Aesthetic Diploma"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 bg-white focus:ring-1 focus:ring-amber-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Completion Date</label>
                  <input
                    type="date"
                    value={formCompletionDate}
                    onChange={(e) => setFormCompletionDate(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 bg-white focus:ring-1 focus:ring-amber-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Official Issue Date</label>
                  <input
                    type="date"
                    value={formIssueDate}
                    onChange={(e) => setFormIssueDate(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 bg-white focus:ring-1 focus:ring-amber-500 outline-none"
                  />
                </div>
              </div>

              {/* Signatories */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
                <span className="font-bold text-xs text-slate-800 block">Authorized Signatories &amp; Accreditation</span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 text-[11px] mb-1 font-medium">Instructor / Faculty Mentor</label>
                    <input
                      type="text"
                      value={formInstructorName}
                      onChange={(e) => setFormInstructorName(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 text-[11px] mb-1 font-medium">Managing Director / Head</label>
                    <input
                      type="text"
                      value={formDirectorName}
                      onChange={(e) => setFormDirectorName(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-500 text-[11px] mb-1 font-medium">Registration / License Reference</label>
                  <input
                    type="text"
                    value={formRegNumber}
                    onChange={(e) => setFormRegNumber(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-800 bg-white"
                  />
                </div>
              </div>

              {/* Certificate Description */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Citation / Achievement Description</label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 bg-white focus:ring-1 focus:ring-amber-500 outline-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl font-medium text-slate-600 hover:bg-slate-50 cursor-pointer text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold rounded-xl shadow-md cursor-pointer transition-all text-xs flex items-center gap-1.5"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Issue &amp; Preview Certificate</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. Certificate View / Print Modal */}
      <CertificateViewModal
        isOpen={isViewModalOpen}
        certificate={selectedCertificate}
        onClose={() => {
          setIsViewModalOpen(false);
          setIsEditModeActive(false);
        }}
        showToast={showToast}
        canEdit={isAdmin}
        initialEditMode={isEditModeActive}
        onUpdateCertificate={(updated) => {
          if (onUpdateCertificate) {
            onUpdateCertificate(updated);
          }
          setSelectedCertificate(updated);
        }}
      />
    </div>
  );
};
