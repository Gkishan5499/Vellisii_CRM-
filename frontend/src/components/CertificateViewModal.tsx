import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Printer,
  Share2,
  Award,
  CheckCircle2,
  Calendar,
  Hash,
  Sparkles,
  QrCode,
  Edit3,
  Save,
  RotateCcw,
  Check,
  Building,
  User,
  GraduationCap,
  FileText,
  ShieldCheck
} from 'lucide-react';
import { Certificate } from '../types';
import { VELLISII_LOGO_BASE64 } from '../data/logoBase64';

interface CertificateViewModalProps {
  isOpen: boolean;
  certificate: Certificate | null;
  onClose: () => void;
  showToast?: (title: string, message: string, type?: 'success' | 'error' | 'info') => void;
  canEdit?: boolean;
  initialEditMode?: boolean;
  onUpdateCertificate?: (updatedCert: Certificate) => void;
}

export const CertificateViewModal: React.FC<CertificateViewModalProps> = ({
  isOpen,
  certificate,
  onClose,
  showToast,
  canEdit = false,
  initialEditMode = false,
  onUpdateCertificate
}) => {
  const printRef = useRef<HTMLDivElement>(null);

  // Editable certificate state
  const [formData, setFormData] = useState<Certificate | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Sync state when certificate changes or modal opens
  useEffect(() => {
    if (certificate) {
      setFormData({
        ...certificate,
        certificateTitle: certificate.certificateTitle || 'Certificate of Completion',
        certificateSubtitle:
          certificate.certificateSubtitle || 'Official Credential of Professional Academic & Technical Achievement',
        institutionName: certificate.institutionName || 'Vellisii Academy & Revive Hub',
        description:
          certificate.description ||
          'for successfully fulfilling all academic coursework, practical clinical and technical lab proficiencies, and graduation benchmarks for the professional program:',
        footerMotto: certificate.footerMotto || 'Empowering Skills • Elevating Excellence'
      });
      setIsEditing(initialEditMode && canEdit);
    }
  }, [certificate, initialEditMode, canEdit, isOpen]);

  if (!isOpen || !certificate || !formData) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: `${formData.certificateTitle || 'Certificate'} - ${formData.studentName}`,
          text: `Official ${formData.certificateTitle || 'Certificate'} awarded to ${formData.studentName} for ${formData.courseName}. Verification ID: ${formData.certificateNumber}`,
          url: window.location.href
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(
        `Official ${formData.certificateTitle || 'Certificate'} - ${formData.studentName} | ${formData.courseName} | ID: ${formData.certificateNumber}`
      );
      if (showToast) {
        showToast('Link Copied', 'Certificate details copied to clipboard.', 'success');
      }
    }
  };

  const handleFieldChange = (field: keyof Certificate, value: any) => {
    setFormData((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const handleSaveEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;

    if (onUpdateCertificate) {
      onUpdateCertificate(formData);
    }

    setIsEditing(false);
    if (showToast) {
      showToast('Certificate Updated', `Official details for ${formData.studentName} have been saved.`, 'success');
    }
  };

  const handleReset = () => {
    if (certificate) {
      setFormData({ ...certificate });
      if (showToast) {
        showToast('Changes Reverted', 'Restored to original certificate details.', 'info');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:fixed print:inset-0">
      <div className="w-full max-w-5xl my-auto space-y-3">
        {/* Top Control Toolbar (Hidden in Print) */}
        <div className="print:hidden bg-slate-900/95 text-white border border-slate-700/80 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-2xl">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center overflow-hidden shrink-0">
              <img
                src={VELLISII_LOGO_BASE64 || '/logo.jpeg'}
                alt="Vellisii Emblem"
                className="w-full h-full object-cover rounded-xl"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/logo.jpeg';
                }}
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-100">
                  {formData.certificateTitle || 'Official Certificate Credential'}
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {formData.certificateNumber}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {formData.status}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Awarded to <span className="font-semibold text-slate-200">{formData.studentName}</span> • {formData.courseName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Admin Edit Button */}
            {canEdit && (
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className={`px-3.5 py-1.5 font-bold text-xs rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5 transition-all ${
                  isEditing
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/40 hover:border-amber-400'
                }`}
                title="Edit Certificate Name, Details, Dates and Signatures"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isEditing ? 'Exit Edit Mode' : 'Edit Certificate'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer flex items-center gap-1.5 transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1.5 transition-all"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-700 flex items-center justify-center cursor-pointer transition-colors"
              title="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════
            ADMIN EDIT PANEL (Collapsible, shown when isEditing === true)
        ══════════════════════════════════════════════════════════════ */}
        {isEditing && canEdit && (
          <div className="print:hidden bg-slate-900/98 text-slate-100 border border-amber-500/40 rounded-2xl p-4 sm:p-5 shadow-2xl animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                  <Edit3 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-amber-300">Admin Certificate Customization Panel</h3>
                  <p className="text-[11px] text-slate-400">
                    Live edit certificate titles, graduate credentials, dates, evaluation grade, and signatory authorities.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-2.5 py-1 text-[11px] font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg border border-slate-700 inline-flex items-center gap-1 cursor-pointer"
                  title="Reset to initial values"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveEdits} className="space-y-4">
              {/* Row 1: Certificate Title, Subtitle, Institution */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Certificate Name / Title</label>
                  <input
                    type="text"
                    value={formData.certificateTitle || ''}
                    onChange={(e) => handleFieldChange('certificateTitle', e.target.value)}
                    placeholder="e.g. CERTIFICATE OF COMPLETION"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-amber-300 font-semibold focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Header Citation / Subtitle</label>
                  <input
                    type="text"
                    value={formData.certificateSubtitle || ''}
                    onChange={(e) => handleFieldChange('certificateSubtitle', e.target.value)}
                    placeholder="e.g. OFFICIAL CREDENTIAL OF PROFESSIONAL ACHIEVEMENT"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Institution Name</label>
                  <input
                    type="text"
                    value={formData.institutionName || ''}
                    onChange={(e) => handleFieldChange('institutionName', e.target.value)}
                    placeholder="e.g. Vellisii Academy & Revive Hub"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Row 2: Student Name, Candidate ID, Batch */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Student / Candidate Name</label>
                  <input
                    type="text"
                    value={formData.studentName}
                    onChange={(e) => handleFieldChange('studentName', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-100 font-bold focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Candidate ID / Roll No</label>
                  <input
                    type="text"
                    value={formData.studentRollNumber || ''}
                    onChange={(e) => handleFieldChange('studentRollNumber', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Batch / Cohort</label>
                  <input
                    type="text"
                    value={formData.batchName || ''}
                    onChange={(e) => handleFieldChange('batchName', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Row 3: Course Program Name & Standing / Grade */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Course / Program Title</label>
                  <input
                    type="text"
                    value={formData.courseName}
                    onChange={(e) => handleFieldChange('courseName', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-amber-200 font-semibold focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Academic Standing / Grade</label>
                  <input
                    type="text"
                    value={formData.grade}
                    onChange={(e) => handleFieldChange('grade', e.target.value)}
                    placeholder="e.g. Distinction (Grade A+)"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                    required
                  />
                </div>
              </div>

              {/* Row 4: Achievement Citation Text */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Conferral Citation / Body Description</label>
                <textarea
                  rows={2}
                  value={formData.description || ''}
                  onChange={(e) => handleFieldChange('description', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
                  placeholder="Citation describing completion benchmarks..."
                />
              </div>

              {/* Row 5: Dates, Registration No & Verification Hash */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Issue Date</label>
                  <input
                    type="date"
                    value={formData.issueDate}
                    onChange={(e) => handleFieldChange('issueDate', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Completion Date</label>
                  <input
                    type="date"
                    value={formData.completionDate}
                    onChange={(e) => handleFieldChange('completionDate', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Registration Ref</label>
                  <input
                    type="text"
                    value={formData.registrationNumber || ''}
                    onChange={(e) => handleFieldChange('registrationNumber', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Verification Code / Hash</label>
                  <input
                    type="text"
                    value={formData.verificationCode || ''}
                    onChange={(e) => handleFieldChange('verificationCode', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              {/* Row 6: Signatory Authorities */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-950/60 rounded-xl border border-slate-800">
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold text-amber-400 flex items-center gap-1.5">
                    <span>Signatory 1: Lead Academic / Instructor</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-0.5">Faculty Name</label>
                      <input
                        type="text"
                        value={formData.instructorName}
                        onChange={(e) => handleFieldChange('instructorName', e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-0.5">Faculty Title</label>
                      <input
                        type="text"
                        value={formData.instructorTitle || ''}
                        onChange={(e) => handleFieldChange('instructorTitle', e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold text-amber-400 flex items-center gap-1.5">
                    <span>Signatory 2: Managing Director / Head</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-0.5">Director Name</label>
                      <input
                        type="text"
                        value={formData.directorName}
                        onChange={(e) => handleFieldChange('directorName', e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-0.5">Director Title</label>
                      <input
                        type="text"
                        value={formData.directorTitle || ''}
                        onChange={(e) => handleFieldChange('directorTitle', e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 7: Footer Motto & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Certificate Footer Motto</label>
                  <input
                    type="text"
                    value={formData.footerMotto || ''}
                    onChange={(e) => handleFieldChange('footerMotto', e.target.value)}
                    placeholder="e.g. Empowering Skills • Elevating Excellence"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 italic"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">Certificate Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleFieldChange('status', e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Issued">Issued (Active)</option>
                    <option value="Pending">Pending Verification</option>
                    <option value="Revoked">Revoked / Suspended</option>
                  </select>
                </div>
              </div>

              {/* Save & Cancel Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 border border-slate-700 text-slate-300 hover:bg-slate-800 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl shadow-lg cursor-pointer transition-all text-xs flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Save All Changes</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            LUXURY CERTIFICATE DOCUMENT (LANDSCAPE A4 CERTIFICATE CANVAS)
        ══════════════════════════════════════════════════════════════ */}
        <div
          ref={printRef}
          className="certificate-print-sheet bg-[#FCFBF7] text-slate-900 border-8 border-[#C9A253] rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden select-text print:border-8 print:shadow-none print:m-0 print:w-full print:rounded-none"
          style={{ minHeight: '620px' }}
        >
          {/* Outer Ornamental Corner Knots */}
          <div className="absolute top-2 left-2 w-12 h-12 border-t-2 border-l-2 border-[#A88234]" />
          <div className="absolute top-2 right-2 w-12 h-12 border-t-2 border-r-2 border-[#A88234]" />
          <div className="absolute bottom-2 left-2 w-12 h-12 border-b-2 border-l-2 border-[#A88234]" />
          <div className="absolute bottom-2 right-2 w-12 h-12 border-b-2 border-r-2 border-[#A88234]" />

          {/* Inner Golden Inset Border */}
          <div className="border border-[#DECDBB] rounded-2xl p-6 sm:p-8 relative h-full flex flex-col justify-between bg-gradient-to-b from-[#FFFDF9] via-[#FAF7F0] to-[#FFFDF9]">
            {/* Header: Official Academy Circular Logo & Crest */}
            <div className="text-center space-y-1 relative">
              <div className="flex items-center justify-center gap-3 mb-2.5">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-[#B58B54] bg-[#FCFBF7] p-1 flex items-center justify-center shadow-md">
                  <img
                    src={VELLISII_LOGO_BASE64 || '/logo.jpeg'}
                    alt="Vellisii Academy Crest"
                    className="w-full h-full object-contain rounded-full"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/logo.jpeg';
                    }}
                  />
                </div>
              </div>

              <p className="text-[11px] font-bold tracking-[0.25em] text-[#8C6D31] uppercase">
                {formData.institutionName || 'Vellisii Academy & Revive Hub'}
              </p>
              <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-wider text-[#4A1521] uppercase">
                {formData.certificateTitle || 'Certificate of Completion'}
              </h1>
              <p className="text-[10px] tracking-[0.18em] text-slate-500 uppercase font-semibold">
                {formData.certificateSubtitle || 'Official Credential of Professional Academic & Technical Achievement'}
              </p>
            </div>

            {/* Recipient Presentation Block */}
            <div className="text-center my-6 space-y-2">
              <p className="text-xs italic font-serif text-slate-600">
                This credential is proud and officially conferred upon
              </p>

              {/* Student Name */}
              <div className="py-2">
                <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#6B1F2D] border-b-2 border-[#DECDBB] inline-block px-8 pb-1 tracking-wide">
                  {formData.studentName}
                </h2>
                <div className="flex items-center justify-center gap-3 text-[11px] font-mono text-slate-500 mt-1.5">
                  <span>Candidate ID: <strong>{formData.studentRollNumber || formData.studentId}</strong></span>
                  <span>•</span>
                  <span>Batch: <strong>{formData.batchName || 'Cohort Alpha'}</strong></span>
                </div>
              </div>

              {/* Course Title & Citation */}
              <p className="text-xs text-slate-600 max-w-2xl mx-auto leading-relaxed pt-1">
                {formData.description ||
                  'for successfully fulfilling all academic coursework, practical clinical and technical lab proficiencies, and graduation benchmarks for the professional program:'}
              </p>

              <div className="py-2">
                <span className="inline-block bg-[#F4E8D3] border border-[#D8BE93] text-[#5C1D2A] font-serif font-bold text-base sm:text-lg px-6 py-1.5 rounded-full shadow-2xs">
                  {formData.courseName}
                </span>
              </div>

              {/* Grade / Distinction Badge */}
              <div className="flex items-center justify-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8C6D31] bg-[#FCF6EB] border border-[#E7D2B1] px-3.5 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Standing: <strong>{formData.grade || 'First Class with Distinction'}</strong></span>
                </span>
              </div>
            </div>

            {/* Verification & Signatures Footer */}
            <div className="pt-6 border-t border-[#DECDBB] grid grid-cols-3 items-end text-xs">
              {/* Left Signatory: Instructor / Faculty */}
              <div className="text-center space-y-1">
                <div className="font-serif italic text-base text-[#4A1521] select-none">
                  {formData.instructorName}
                </div>
                <div className="w-36 h-px bg-slate-300 mx-auto" />
                <p className="text-[11px] font-bold text-slate-800">{formData.instructorName}</p>
                <p className="text-[10px] text-slate-500">{formData.instructorTitle || 'Principal Faculty Mentor'}</p>
              </div>

              {/* Center: Official Seal & Verification */}
              <div className="text-center space-y-1.5 flex flex-col items-center">
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#A88234] bg-[#FAF2E4] p-1 flex items-center justify-center shadow-inner">
                  <div className="w-full h-full rounded-full border border-[#C9A253] flex flex-col items-center justify-center text-[7px] font-bold text-[#8C6D31] uppercase text-center leading-tight">
                    <span>Vellisii</span>
                    <span>Official</span>
                    <span>Seal</span>
                  </div>
                </div>

                <div className="text-[10px] font-mono text-slate-500">
                  <span>Issue Date: <strong>{formData.issueDate}</strong></span>
                </div>
                <div className="text-[9px] font-mono text-slate-400">
                  Ref: {formData.registrationNumber || 'IMC/DEV-23/2023/547'}
                </div>
              </div>

              {/* Right Signatory: Director */}
              <div className="text-center space-y-1">
                <div className="font-serif italic text-base text-[#4A1521] select-none">
                  {formData.directorName}
                </div>
                <div className="w-36 h-px bg-slate-300 mx-auto" />
                <p className="text-[11px] font-bold text-slate-800">{formData.directorName}</p>
                <p className="text-[10px] text-slate-500">{formData.directorTitle || 'Managing Director'}</p>
              </div>
            </div>

            {/* Bottom Tagline & Unique Verification Code */}
            <div className="flex items-center justify-between text-[9px] text-slate-400 pt-3 border-t border-slate-100 font-mono mt-4">
              <span>Authenticity Hash: {formData.verificationCode || 'VLS-AUTH-VALID'}</span>
              <span className="font-serif italic text-[#8C6D31]">
                {formData.footerMotto || 'Empowering Skills • Elevating Excellence'}
              </span>
              <span>Doc No: {formData.certificateNumber}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
