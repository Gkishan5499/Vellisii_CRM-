import React, { useState, useEffect } from 'react';
import {
  Mail, X, Send, CheckCircle2, ShieldCheck, AlertCircle, FileText,
  Receipt, User, Copy, Loader2, Sparkles, Check
} from 'lucide-react';
import { Invoice } from '../types';
import { api } from '../services/api';
import { jsPDF } from 'jspdf';

// Generate vector PDF directly on client if DOM generator not available
const generateQuickClientPdf = (inv: Invoice, mode: 'invoice' | 'receipt'): string | null => {
  try {
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const isReceipt = mode === 'receipt';
    const title = isReceipt ? 'GST PAYMENT RECEIPT' : 'TAX INVOICE';
    const invNum = inv.invoiceNumber || inv.id || 'INV-001';

    // Header Dark Navy
    pdf.setFillColor(15, 23, 42);
    pdf.rect(0, 0, 210, 32, 'F');
    pdf.setFillColor(217, 119, 6); // Amber
    pdf.rect(0, 32, 210, 1.5, 'F');

    pdf.setTextColor(245, 158, 11);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text('REVIVE UNISEX SALON & AESTHETIC HUB', 14, 14);

    pdf.setTextColor(203, 213, 225);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.text('Vellisii Academy • Unit of Revive Unisex Salon and Aesthetic Hub', 14, 20);
    pdf.text('Naharlagun, Arunachal Pradesh - 791110 | GSTIN: 12AAHFR7288N1Z4', 14, 25);

    // Title badge
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(245, 158, 11);
    pdf.text(`${title} #${invNum}`, 140, 18);

    // Details Box
    pdf.setFillColor(248, 250, 252);
    pdf.roundedRect(14, 38, 182, 30, 2, 2, 'F');
    pdf.setDrawColor(226, 232, 240);
    pdf.roundedRect(14, 38, 182, 30, 2, 2, 'S');

    pdf.setTextColor(100, 116, 139);
    pdf.setFontSize(8);
    pdf.text('BILLED TO:', 18, 45);
    pdf.setTextColor(15, 23, 42);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.text(inv.studentName || 'Client', 18, 52);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(71, 85, 105);
    if (inv.clientEmail) pdf.text(`Email: ${inv.clientEmail}`, 18, 58);
    if (inv.clientPhone) pdf.text(`Phone: ${inv.clientPhone}`, 18, 63);

    pdf.setTextColor(100, 116, 139);
    pdf.text('DOCUMENT INFO:', 120, 45);
    pdf.setTextColor(15, 23, 42);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`Date: ${inv.date || new Date().toISOString().split('T')[0]}`, 120, 52);
    pdf.text(`Status: ${inv.status || 'Paid'}`, 120, 58);
    pdf.text(`Method: ${inv.paymentMethod || 'UPI / Bank Transfer'}`, 120, 63);

    // Items table header
    pdf.setFillColor(15, 23, 42);
    pdf.rect(14, 73, 182, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8);
    pdf.text('DESCRIPTION', 18, 78);
    pdf.text('QTY', 120, 78);
    pdf.text('RATE (INR)', 140, 78);
    pdf.text('AMOUNT (INR)', 170, 78);

    // Rows
    let y = 88;
    const items = (inv.items && inv.items.length > 0) ? inv.items : [{ description: 'Salon & Aesthetic Services', qty: 1, rate: inv.amount || 0, price: inv.amount || 0 }];
    items.forEach((it: any) => {
      pdf.setTextColor(30, 41, 59);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.text(it.description || 'Service', 18, y);
      pdf.text(String(it.qty || 1), 122, y);
      pdf.text((it.rate || it.price || 0).toLocaleString('en-IN'), 142, y);
      pdf.setFont('helvetica', 'bold');
      pdf.text((it.price || ((it.rate || 0) * (it.qty || 1))).toLocaleString('en-IN'), 172, y);
      pdf.setDrawColor(241, 245, 249);
      pdf.line(14, y + 3, 196, y + 3);
      y += 9;
    });

    // Totals
    const subtotal = inv.subtotal || inv.amount || 0;
    const taxRate = inv.taxRate ?? 18;
    const taxAmount = inv.taxAmount ?? Math.round(subtotal * (taxRate / 100));
    const grandTotal = inv.amount || (subtotal + taxAmount);
    const amountPaid = inv.amountPaid ?? (inv.status === 'Paid' ? grandTotal : 0);
    const balance = inv.balanceAmount ?? Math.max(0, grandTotal - amountPaid);

    const totalsY = Math.max(y + 8, 130);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text('Subtotal:', 130, totalsY);
    pdf.text(`INR ${subtotal.toLocaleString('en-IN')}`, 172, totalsY);

    pdf.text(`GST (${taxRate}%):`, 130, totalsY + 6);
    pdf.text(`INR ${taxAmount.toLocaleString('en-IN')}`, 172, totalsY + 6);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(217, 119, 6);
    pdf.text('Grand Total:', 130, totalsY + 14);
    pdf.text(`INR ${grandTotal.toLocaleString('en-IN')}`, 172, totalsY + 14);

    pdf.setFontSize(8);
    pdf.setTextColor(5, 150, 105);
    pdf.text('Amount Paid:', 130, totalsY + 21);
    pdf.text(`INR ${amountPaid.toLocaleString('en-IN')}`, 172, totalsY + 21);

    if (balance > 0) {
      pdf.setTextColor(220, 38, 38);
      pdf.text('Balance Due:', 130, totalsY + 27);
      pdf.text(`INR ${balance.toLocaleString('en-IN')}`, 172, totalsY + 27);
    }

    // Bank Details
    pdf.setFillColor(248, 250, 252);
    pdf.roundedRect(14, totalsY, 105, 30, 2, 2, 'F');
    pdf.setDrawColor(226, 232, 240);
    pdf.roundedRect(14, totalsY, 105, 30, 2, 2, 'S');

    pdf.setTextColor(15, 23, 42);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.text('BANK PAYMENT DETAILS:', 18, totalsY + 7);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(71, 85, 105);
    pdf.text('A/C Name: REVIVE UNISEX SALON & AESTHETIC HUB', 18, totalsY + 13);
    pdf.text('A/C No: 44018792023 | IFSC: SBIN0012976', 18, totalsY + 19);
    pdf.text('Bank: State Bank of India, SME Naharlagun', 18, totalsY + 25);

    return pdf.output('datauristring');
  } catch (e) {
    console.warn('Quick PDF error:', e);
    return null;
  }
};

interface ShareInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
  currentUser?: any;
  currentRole?: string;
  initialDocMode?: 'invoice' | 'receipt';
  onPdfGenerate?: () => Promise<string | null>;
  showToast?: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const ShareInvoiceModal: React.FC<ShareInvoiceModalProps> = ({
  isOpen,
  onClose,
  invoice,
  currentUser,
  currentRole,
  initialDocMode = 'invoice',
  onPdfGenerate,
  showToast,
}) => {
  // Determine effective role & email of logged-in user
  const effectiveRole = currentUser?.role || currentRole || 'Super Admin';
  const isAuthorized = ['Super Admin', 'Admin', 'Manager'].includes(effectiveRole);

  const myEmail = currentUser?.email || (
    effectiveRole === 'Manager' ? 'manager@vellisii.edu' :
    effectiveRole === 'Admin' ? 'admin@vellisii.edu' :
    'kishan143ch@gmail.com'
  );

  const myName = currentUser?.name || effectiveRole;

  // Form states
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [targetType, setTargetType] = useState<'my_email' | 'client_email' | 'custom'>('my_email');
  const [docMode, setDocMode] = useState<'invoice' | 'receipt'>(initialDocMode);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [ccToSelf, setCcToSelf] = useState(false);
  const [attachPdf, setAttachPdf] = useState(true);
  const [isSending, setIsSending] = useState(false);

  // Sync state whenever modal opens or invoice changes
  useEffect(() => {
    if (isOpen && invoice) {
      const invNum = invoice.invoiceNumber || invoice.id || 'VEL/INV/0001';
      const mode = initialDocMode;
      setDocMode(mode);

      // Default target: "Send to My Email" (as requested for Manager and Admin)
      setTargetType('my_email');
      setRecipientEmail(myEmail);
      setRecipientName(myName);
      setCcToSelf(false);

      const title = mode === 'receipt' ? 'GST Payment Receipt' : 'Tax Invoice';
      setSubject(`${title} #${invNum} - ${invoice.studentName}`);
      setMessage(
        `Dear ${invoice.studentName},\n\nPlease find enclosed your official ${title.toLowerCase()} from Revive Unisex Salon & Aesthetic Hub / Vellisii Academy.\n\nTotal Amount: ₹${(invoice.amount || 0).toLocaleString('en-IN')}\nStatus: ${invoice.status || 'Paid'}\n\nThank you for choosing Vellisii.\nBest regards,\n${myName} (${effectiveRole})`
      );
    }
  }, [isOpen, invoice, initialDocMode, myEmail, myName, effectiveRole]);

  // Handle switching presets
  const handleSelectPreset = (preset: 'my_email' | 'client_email' | 'custom') => {
    setTargetType(preset);
    if (preset === 'my_email') {
      setRecipientEmail(myEmail);
      setRecipientName(myName);
      setCcToSelf(false);
    } else if (preset === 'client_email') {
      setRecipientEmail(invoice?.clientEmail || '');
      setRecipientName(invoice?.studentName || '');
      setCcToSelf(true); // Default to sending a copy to self as well
    } else {
      setRecipientEmail('');
      setRecipientName('');
    }
  };

  // Handle Document Mode Change
  const handleDocModeChange = (mode: 'invoice' | 'receipt') => {
    setDocMode(mode);
    if (invoice) {
      const invNum = invoice.invoiceNumber || invoice.id || 'VEL/INV/0001';
      const title = mode === 'receipt' ? 'GST Payment Receipt' : 'Tax Invoice';
      setSubject(`${title} #${invNum} - ${invoice.studentName}`);
    }
  };

  // Handle Send
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice) return;

    if (!isAuthorized) {
      if (showToast) {
        showToast('Permission Denied', 'Only Manager and Admin accounts can share invoices to email.', 'error');
      }
      return;
    }

    if (!recipientEmail || !recipientEmail.includes('@')) {
      if (showToast) {
        showToast('Invalid Email', 'Please enter a valid recipient email address.', 'error');
      }
      return;
    }

    setIsSending(true);

    try {
      let pdfBase64: string | undefined = undefined;

      // Generate PDF if requested
      if (attachPdf) {
        if (onPdfGenerate) {
          try {
            const generated = await onPdfGenerate();
            if (generated) {
              pdfBase64 = generated;
            }
          } catch (pdfErr) {
            console.warn('DOM PDF generation fallback:', pdfErr);
          }
        }

        // If onPdfGenerate wasn't provided or returned null, use built-in vector generator
        if (!pdfBase64 && invoice) {
          try {
            const clientGenerated = generateQuickClientPdf(invoice, docMode);
            if (clientGenerated) {
              pdfBase64 = clientGenerated;
            }
          } catch (genErr) {
            console.warn('Vector PDF generation error:', genErr);
          }
        }
      }

      await api.shareInvoice({
        invoiceId: invoice.id,
        recipientEmail: recipientEmail.trim(),
        recipientName: recipientName.trim() || undefined,
        sendToSelf: targetType === 'my_email',
        ccToSelf: ccToSelf && targetType !== 'my_email',
        subject: subject.trim(),
        message: message.trim(),
        invoiceData: invoice,
        pdfBase64,
        docMode,
      });

      if (showToast) {
        showToast(
          'Invoice Shared',
          `Successfully sent ${docMode === 'receipt' ? 'GST Receipt' : 'Tax Invoice'} to ${recipientEmail}${ccToSelf ? ` (and copy to ${myEmail})` : ''}.`,
          'success'
        );
      }
      onClose();
    } catch (err: any) {
      console.error('Error sharing invoice:', err);
      if (showToast) {
        showToast('Sharing Failed', err?.message || 'Could not send invoice email. Please try again.', 'error');
      }
    } finally {
      setIsSending(false);
    }
  };

  if (!isOpen || !invoice) return null;

  const invNum = invoice.invoiceNumber || invoice.id || 'VEL/INV/0001';

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-4 text-slate-900 dark:text-slate-100 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white p-4 sm:p-5 border-b border-slate-800">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shadow-xs">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-base text-white">Share Invoice to Email</h3>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    <ShieldCheck className="w-3 h-3" />
                    {effectiveRole} Authorized
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ref: <span className="font-mono font-bold text-amber-300">{invNum}</span> • Billed To: {invoice.studentName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isSending}
              className="w-8 h-8 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Permission Notice if Not Authorized */}
        {!isAuthorized ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-500 mx-auto flex items-center justify-center">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-base text-slate-800 dark:text-slate-100">Access Restricted</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Only users with <strong>Manager</strong> or <strong>Admin</strong> privileges can share invoices to email. Your current role is <strong>{effectiveRole}</strong>.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-semibold"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="p-4 sm:p-5 space-y-4 text-xs">
            {/* Quick Presets: Send to My Email vs Client Email */}
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5 uppercase text-[11px] tracking-wider">
                Select Destination
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {/* 1. Send to My Email */}
                <button
                  type="button"
                  onClick={() => handleSelectPreset('my_email')}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                    targetType === 'my_email'
                      ? 'bg-amber-500/10 border-amber-500/50 dark:bg-amber-500/15 text-slate-900 dark:text-white ring-2 ring-amber-500/30'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-[11px] flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                      <User className="w-3.5 h-3.5" />
                      Send to My Email
                    </span>
                    {targetType === 'my_email' && <Check className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />}
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate" title={myEmail}>
                    {myEmail}
                  </p>
                </button>

                {/* 2. Send to Client */}
                <button
                  type="button"
                  onClick={() => handleSelectPreset('client_email')}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                    targetType === 'client_email'
                      ? 'bg-blue-500/10 border-blue-500/50 dark:bg-blue-500/15 text-slate-900 dark:text-white ring-2 ring-blue-500/30'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-[11px] flex items-center gap-1.5 text-blue-700 dark:text-blue-400">
                      <Mail className="w-3.5 h-3.5" />
                      Client Email
                    </span>
                    {targetType === 'client_email' && <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />}
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate" title={invoice.clientEmail || 'No email on file'}>
                    {invoice.clientEmail || 'Direct Client'}
                  </p>
                </button>

                {/* 3. Custom Email */}
                <button
                  type="button"
                  onClick={() => handleSelectPreset('custom')}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                    targetType === 'custom'
                      ? 'bg-emerald-500/10 border-emerald-500/50 dark:bg-emerald-500/15 text-slate-900 dark:text-white ring-2 ring-emerald-500/30'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-[11px] flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                      <Sparkles className="w-3.5 h-3.5" />
                      Custom Recipient
                    </span>
                    {targetType === 'custom' && <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    Enter any email
                  </p>
                </button>
              </div>
            </div>

            {/* Recipient Details Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Recipient Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="e.g. manager@vellisii.edu"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Recipient Name
                </label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="e.g. Sophia Reynolds / Manager"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                />
              </div>
            </div>

            {/* CC to Self Checkbox (When sending to someone else) */}
            {recipientEmail.toLowerCase() !== myEmail.toLowerCase() && (
              <div className="bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="ccToSelf"
                    checked={ccToSelf}
                    onChange={(e) => setCcToSelf(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500"
                  />
                  <label htmlFor="ccToSelf" className="text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    Also send a copy to my email: <strong className="font-mono text-amber-600 dark:text-amber-400">{myEmail}</strong>
                  </label>
                </div>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
              </div>
            )}

            {/* Document Type Toggle */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700/60">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Format:
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleDocModeChange('invoice')}
                  className={`px-3 py-1 rounded-lg font-bold text-xs cursor-pointer transition-all flex items-center gap-1 ${
                    docMode === 'invoice'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <FileText className="w-3 h-3" />
                  Tax Invoice
                </button>
                <button
                  type="button"
                  onClick={() => handleDocModeChange('receipt')}
                  className={`px-3 py-1 rounded-lg font-bold text-xs cursor-pointer transition-all flex items-center gap-1 ${
                    docMode === 'receipt'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Receipt className="w-3 h-3" />
                  GST Receipt
                </button>
              </div>
            </div>

            {/* Subject Line */}
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Subject Line
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
            </div>

            {/* Message Body / Note */}
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Personal Message / Notes
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/40 resize-none"
              />
            </div>

            {/* Attachment Option */}
            <div className="flex items-center justify-between p-2.5 bg-amber-500/5 dark:bg-amber-500/10 rounded-xl border border-amber-500/20">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="attachPdf"
                  checked={attachPdf}
                  onChange={(e) => setAttachPdf(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
                />
                <label htmlFor="attachPdf" className="text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <strong>Attach Official PDF</strong> (Generated single-page document)
                </label>
              </div>
              <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold">
                .PDF
              </span>
            </div>

            {/* Footer Buttons */}
            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                disabled={isSending}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSending}
                className="px-5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer flex items-center gap-2 transition-all disabled:opacity-50"
              >
                {isSending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending Email...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Invoice to Email</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
