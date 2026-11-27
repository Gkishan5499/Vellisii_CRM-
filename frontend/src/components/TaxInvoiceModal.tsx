import React, { useState, useRef, useEffect } from 'react';
import {
  Printer, Download, X, Eye, FileText, CheckCircle2,
  MapPin, Phone, Mail, Globe, Landmark, GraduationCap,
  FileCheck, Shield, BookOpen, Award, Users, Scale, AlertOctagon, Heart,
  Loader2, Layers, ChevronLeft, Send
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Invoice, InvoiceItem } from '../types';
import { VELLISII_LOGO_BASE64 } from '../data/logoBase64';
import { ShareInvoiceModal } from './ShareInvoiceModal';
import { api } from '../services/api';

interface TaxInvoiceModalProps {
  isOpen: boolean;
  invoice: Invoice | null;
  onClose: () => void;
  showToast?: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
  initialMode?: 'invoice' | 'receipt';
  currentUser?: any;
  currentRole?: string;
  embedded?: boolean;
  onBack?: () => void;
}

// Convert numbers to Indian Rupees words
export function numberToWordsIndian(amount: number): string {
  if (!amount || isNaN(amount) || amount === 0) return 'Rupees Zero Only';

  const single = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const double = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function convertTwoDigits(n: number): string {
    if (n === 0) return '';
    if (n < 10) return single[n];
    if (n < 20) return double[n - 10];
    const unit = n % 10;
    return `${tens[Math.floor(n / 10)]}${unit ? ' ' + single[unit] : ''}`;
  }

  function convertThreeDigits(n: number): string {
    const hundred = Math.floor(n / 100);
    const rest = n % 100;
    let res = '';
    if (hundred > 0) res += `${single[hundred]} Hundred`;
    if (rest > 0) res += `${res ? ' ' : ''}${convertTwoDigits(rest)}`;
    return res;
  }

  const rounded = Math.round(amount);
  const crore = Math.floor(rounded / 10000000);
  const lakh = Math.floor((rounded % 10000000) / 100000);
  const thousand = Math.floor((rounded % 100000) / 1000);
  const remainder = rounded % 1000;

  let words = '';
  if (crore > 0) words += `${convertTwoDigits(crore)} Crore `;
  if (lakh > 0) words += `${convertTwoDigits(lakh)} Lakh `;
  if (thousand > 0) words += `${convertTwoDigits(thousand)} Thousand `;
  if (remainder > 0) words += `${convertThreeDigits(remainder)} `;

  return `Rupees ${words.trim()} Only`;
}

export const TaxInvoiceModal: React.FC<TaxInvoiceModalProps> = ({
  isOpen,
  invoice,
  onClose,
  showToast,
  initialMode = 'receipt',
  currentUser,
  currentRole,
  embedded = false,
  onBack
}) => {
  const [useBlankTemplate, setUseBlankTemplate] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isQuickSending, setIsQuickSending] = useState(false);
  const [docMode, setDocMode] = useState<'invoice' | 'receipt'>(initialMode);
  const [settlementStatus, setSettlementStatus] = useState<'paid_full' | 'partial' | 'unpaid'>('paid_full');
  const [balanceOption, setBalanceOption] = useState<'nil' | 'zero'>('nil');
  const [customPaidAmount, setCustomPaidAmount] = useState<number>(0);

  const effectiveRole = currentUser?.role || currentRole || 'Super Admin';
  const myEmail = currentUser?.email || (
    effectiveRole === 'Manager' ? 'manager@vellisii.edu' :
    effectiveRole === 'Admin' ? 'admin@vellisii.edu' :
    'kishan143ch@gmail.com'
  );
  const myName = currentUser?.name || effectiveRole;
  const isManagerOrAdmin = ['Super Admin', 'Admin', 'Manager'].includes(effectiveRole);

  const invoiceSheetRef = useRef<HTMLDivElement>(null);

  // Manage print class on body
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('has-print-modal');
    }
    return () => {
      document.body.classList.remove('has-print-modal');
    };
  }, [isOpen]);

  // Sync settlement state with invoice prop
  useEffect(() => {
    if (invoice) {
      if (invoice.status === 'Paid') {
        setSettlementStatus('paid_full');
        setCustomPaidAmount(invoice.amountPaid ?? (invoice.amount || 0));
      } else if (invoice.status === 'Partially Paid') {
        setSettlementStatus('partial');
        setCustomPaidAmount(invoice.amountPaid ?? Math.round((invoice.amount || 0) / 2));
      } else {
        setSettlementStatus('unpaid');
        setCustomPaidAmount(0);
      }
      if (initialMode) {
        setDocMode(initialMode);
      }
    }
  }, [invoice, isOpen, initialMode]);

  if (!isOpen || !invoice) return null;

  // Defaults matching the exact reference invoice
  const invNumber = invoice.invoiceNumber || invoice.id || 'VEL/INV/25-26/0001';
  const invDate = invoice.date || '10/10/2026';
  const invDueDate = invoice.dueDate || '25/10/2026';
  const placeOfSupply = invoice.placeOfSupply || 'Arunachal Pradesh (12)';
  const reverseCharge = invoice.reverseCharge || 'No';
  const receiptNumber = invoice.receiptNumber || (invoice.id ? invoice.id.replace('INV', 'REC') : 'REC/25-26/0001');
  const paymentMethod = invoice.paymentMethod || 'UPI / QR Code';
  const paymentDate = invoice.paymentDate || invDate;

  // Company Details
  const companyName = 'REVIVE UNISEX SALON & AESTHETIC HUB';
  const companyUnit = '( UNIT OF REVIVE UNISEX SALON AND AESTHETIC HUB )';
  const companyAddress = '645, Opposite to Youth Hostel Road, A Sector, Naharlagun, Papum Pare, Arunachal Pradesh, 791110';
  const companyPhone = '9862224291 (Call & WhatsApp)';
  const companyEmail = 'enquiry@vellisii.com';
  const companyWeb = 'www.vellisii.com';
  const companyGstin = '12ABRPW9567A3Z5';
  const companyLicence = 'IMC/DEV-23/2023/547';

  // Bank Details
  const bankName = 'REVIVE UNISEX SALON & AESTHETIC HUB';
  const bankAccount = '44018792023';
  const bankIfsc = 'SBIN0012976';
  const bankAccountType = 'CURRENT ACCOUNT';
  const bankBranch = 'SME NAHARLAGUN BAZAR BRANCH';

  // Financial calculations
  const items = (invoice.items && invoice.items.length > 0)
    ? invoice.items
    : [
        {
          description: 'Advance Cosmetology & Aesthetic Diploma Course Fee',
          duration: '6 Months',
          hsnSac: '999293',
          qty: 1,
          rate: invoice.amount ? Math.round(invoice.amount / 1.18) : 12000,
          price: invoice.amount ? Math.round(invoice.amount / 1.18) : 12000
        }
      ];

  const subtotal = invoice.subtotal ?? items.reduce((sum, it) => sum + (it.price || ((it.rate || 0) * (it.qty || 1))), 0);
  const taxRate = invoice.taxRate ?? 18;
  const halfTaxRate = taxRate / 2; // CGST 9% & SGST 9%
  const cgstAmount = Math.round(subtotal * (halfTaxRate / 100));
  const sgstAmount = Math.round(subtotal * (halfTaxRate / 100));
  const totalGstAmount = invoice.taxAmount ?? (cgstAmount + sgstAmount);
  const grandTotal = invoice.amount && invoice.amount !== subtotal ? invoice.amount : (subtotal + totalGstAmount);
  const grandTotalInWords = numberToWordsIndian(grandTotal);

  // Settlement calculations: Amount Paid & Balance Amount
  const effectivePaid = settlementStatus === 'paid_full'
    ? grandTotal
    : settlementStatus === 'unpaid'
      ? 0
      : (customPaidAmount || 0);

  const rawBalance = Math.max(0, grandTotal - effectivePaid);

  const effectiveBalanceDisplay = (settlementStatus === 'paid_full' || rawBalance === 0)
    ? (balanceOption === 'nil' ? 'Nil' : '₹ 0.00')
    : `₹ ${rawBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  // Fill up to 5 rows to reflect the authentic 5-row structured format from the design
  const paddedRows: (InvoiceItem | null)[] = [...items];
  while (paddedRows.length < 5) {
    paddedRows.push(null);
  }

  // 100% Reliable Print Function: Exactly 1 sheet of paper without overflow
  const handlePrint = () => {
    try {
      let iframe = document.getElementById('print-tax-invoice-iframe') as HTMLIFrameElement;
      if (!iframe) {
        iframe = document.createElement('iframe');
        iframe.id = 'print-tax-invoice-iframe';
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        document.body.appendChild(iframe);
      }

      const sheetElement = invoiceSheetRef.current;
      const sheetHtml = sheetElement ? sheetElement.outerHTML : '';

      const headStyles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
        .map(el => el.outerHTML)
        .join('\n');

      const printDoc = iframe.contentWindow?.document;
      if (!printDoc) {
        window.print();
        return;
      }

      printDoc.open();
      printDoc.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <title>${docMode === 'receipt' ? 'GST Payment Receipt' : 'Tax Invoice'} - ${invNumber}</title>
            <link rel="preconnect" href="https://fonts.googleapis.com">
            <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
            <link href="https://fonts.googleapis.com/css2?family=Alex+Brush&family=Cinzel:wght@600;700;800;900&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600;1,700&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">
            ${headStyles}
            <style>
              @page {
                size: A4 portrait;
                margin: 0;
              }
              html, body {
                margin: 0 !important;
                padding: 0 !important;
                background: #FAF7F2 !important;
                width: 100% !important;
                height: 100% !important;
                max-height: 297mm !important;
                overflow: hidden !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              .printable-area {
                box-shadow: none !important;
                border: none !important;
                border-radius: 0 !important;
                margin: 0 auto !important;
                padding: 18px 24px !important;
                width: 100% !important;
                max-width: 794px !important;
                max-height: 296mm !important;
                box-sizing: border-box !important;
                background: #FAF7F2 !important;
                page-break-inside: avoid !important;
                break-inside: avoid !important;
                page-break-after: avoid !important;
                break-after: avoid !important;
                overflow: hidden !important;
              }
            </style>
          </head>
          <body>
            ${sheetHtml}
          </body>
        </html>
      `);
      printDoc.close();

      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      }, 400);
    } catch (err) {
      console.error('Print iframe error, using fallback:', err);
      window.print();
    }
  };

  // Handle PDF Export: Fits cleanly on exactly 1 single A4 page
  const handleDownloadPDF = async () => {
    setIsDownloading(true);

    try {
      const sheetElement = invoiceSheetRef.current;
      if (!sheetElement) throw new Error('Invoice element not found');

      const canvas = await html2canvas(sheetElement, {
        scale: 2.3,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#FAF7F2',
        logging: false,
        scrollX: 0,
        scrollY: 0,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      const pdfPageWidth = 210;
      const pdfPageHeight = 297;
      const margin = 4;
      const printableWidth = pdfPageWidth - (margin * 2);
      const availableHeight = pdfPageHeight - (margin * 2);

      const imgHeight = (canvas.height * printableWidth) / canvas.width;

      if (imgHeight <= availableHeight) {
        // Fits comfortably on single page
        pdf.addImage(imgData, 'JPEG', margin, margin, printableWidth, imgHeight, undefined, 'FAST');
      } else {
        // Scale to guarantee exact single page fit with 0 overflow
        const scaledWidth = (canvas.width * availableHeight) / canvas.height;
        const xOffset = (pdfPageWidth - scaledWidth) / 2;
        pdf.addImage(imgData, 'JPEG', xOffset, margin, scaledWidth, availableHeight, undefined, 'FAST');
      }

      const filename = docMode === 'receipt'
        ? `GST_Payment_Receipt_${invNumber.replace(/[\/\\]/g, '_')}.pdf`
        : `Tax_Invoice_${invNumber.replace(/[\/\\]/g, '_')}.pdf`;
      pdf.save(filename);

      if (showToast) {
        showToast(
          'PDF Downloaded',
          `Successfully downloaded ${docMode === 'receipt' ? 'GST Payment Receipt' : 'Tax Invoice'} ${invNumber}.`,
          'success'
        );
      }
    } catch (e: any) {
      console.error('PDF Generation Error:', e);
      if (showToast) {
        showToast('Download Error', `Could not export PDF: ${e?.message || 'Please use Print / Save as PDF.'}`, 'error');
      }
    } finally {
      setIsDownloading(false);
    }
  };

  // Generate Base64 PDF string for email attachment
  const generatePdfBase64 = async (): Promise<string | null> => {
    try {
      const sheetElement = invoiceSheetRef.current;
      if (!sheetElement) return null;

      const canvas = await html2canvas(sheetElement, {
        scale: 2.0,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#FAF7F2',
        logging: false,
        scrollX: 0,
        scrollY: 0,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      const pdfPageWidth = 210;
      const pdfPageHeight = 297;
      const margin = 4;
      const printableWidth = pdfPageWidth - (margin * 2);
      const availableHeight = pdfPageHeight - (margin * 2);
      const imgHeight = (canvas.height * printableWidth) / canvas.width;

      if (imgHeight <= availableHeight) {
        pdf.addImage(imgData, 'JPEG', margin, margin, printableWidth, imgHeight, undefined, 'FAST');
      } else {
        const scaledWidth = (canvas.width * availableHeight) / canvas.height;
        const xOffset = (pdfPageWidth - scaledWidth) / 2;
        pdf.addImage(imgData, 'JPEG', xOffset, margin, scaledWidth, availableHeight, undefined, 'FAST');
      }

      return pdf.output('datauristring');
    } catch (err) {
      console.error('PDF Base64 Generation Error:', err);
      return null;
    }
  };

  // Quick 1-Click Send to My Email (for Manager & Admin)
  const handleQuickSendToMyEmail = async () => {
    if (!invoice) return;
    setIsQuickSending(true);
    try {
      let pdfBase64: string | undefined = undefined;
      const generated = await generatePdfBase64();
      if (generated) pdfBase64 = generated;

      await api.shareInvoice({
        invoiceId: invoice.id,
        recipientEmail: myEmail,
        recipientName: myName,
        sendToSelf: true,
        subject: `${docMode === 'receipt' ? 'GST Payment Receipt' : 'Tax Invoice'} #${invNumber} - ${invoice.studentName}`,
        message: `Official copy of ${docMode === 'receipt' ? 'GST Payment Receipt' : 'Tax Invoice'} #${invNumber} sent to ${myEmail}.`,
        invoiceData: invoice,
        pdfBase64,
        docMode,
      });

      if (showToast) {
        showToast('Invoice Sent to Your Email', `Dispatched official ${docMode === 'receipt' ? 'GST Receipt' : 'Tax Invoice'} to ${myEmail}`, 'success');
      }
    } catch (err: any) {
      console.error('Quick send error:', err);
      if (showToast) {
        showToast('Send Failed', err?.message || 'Could not send invoice email.', 'error');
      }
    } finally {
      setIsQuickSending(false);
    }
  };

  return (
    <div className={embedded ? "w-full max-w-4xl mx-auto my-2 sm:my-3 relative animate-in fade-in duration-150" : "print-modal-overlay fixed inset-0 z-[70] flex justify-center items-start p-2 sm:p-4 bg-slate-950/75 backdrop-blur-xs overflow-y-auto"}>
      {/* Container Card */}
      <div className="w-full relative">
        {/* Floating Top Control Toolbar (Hidden in Print) */}
        <div className="print:hidden bg-slate-900/95 backdrop-blur-md text-white border border-slate-700/80 rounded-2xl p-3 mb-3 shadow-xl space-y-2.5">
          {/* Row 1: Document Info & Primary Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {embedded && onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 cursor-pointer text-xs font-semibold transition-colors mr-1"
                  title="Back to Invoices list"
                >
                  <ChevronLeft className="w-4 h-4 text-amber-400" />
                  <span>Back to Invoices</span>
                </button>
              )}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold border ${
                docMode === 'receipt'
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
              }`}>
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm text-slate-100">
                    {docMode === 'receipt' ? 'GST Payment Receipt & Bill' : 'Tax Invoice Document'}
                  </span>
                  <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {invNumber}
                  </span>
                  {docMode === 'receipt' && (
                    <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      REC: {receiptNumber}
                    </span>
                  )}
                  <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Official 1-Page
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">
                  {docMode === 'receipt'
                    ? 'Official Itemized GST Bill with Amount Paid & Settled Balance'
                    : 'Official Itemized Tax Invoice (Vellisii Academy & Revive Salon)'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Document Mode Toggle: Receipt with GST vs Standard Invoice */}
              <div className="bg-slate-800/90 p-0.5 rounded-xl border border-slate-700 flex items-center">
                <button
                  type="button"
                  onClick={() => setDocMode('receipt')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    docMode === 'receipt'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>GST Receipt</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDocMode('invoice')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    docMode === 'invoice'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileText className="w-3 h-3" />
                  <span>Tax Invoice</span>
                </button>
              </div>

              {/* Toggle Blank / Filled Template */}
              <button
                onClick={() => setUseBlankTemplate(!useBlankTemplate)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs cursor-pointer transition-all flex items-center gap-1.5 border ${
                  useBlankTemplate
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-xs'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{useBlankTemplate ? 'Showing Blank' : 'Blank Format'}</span>
              </button>

              {/* Print / Save as PDF Button */}
              <button
                onClick={handlePrint}
                className="px-3.5 py-1.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer flex items-center gap-1.5 transition-all"
              >
                <Printer className="w-3.5 h-3.5" /> Print / Save PDF
              </button>

              {/* Download PDF Button */}
              <button
                onClick={handleDownloadPDF}
                disabled={isDownloading}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                {isDownloading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                    <span>Exporting...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </>
                )}
              </button>

              {/* Send to My Email Button (One-Click for Manager and Admin) */}
              {isManagerOrAdmin && (
                <button
                  type="button"
                  onClick={handleQuickSendToMyEmail}
                  disabled={isQuickSending}
                  className="px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer flex items-center gap-1.5 transition-all disabled:opacity-50"
                  title={`Send invoice copy directly to my email (${myEmail})`}
                >
                  {isQuickSending ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending to me...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send to My Email</span>
                    </>
                  )}
                </button>
              )}

              {/* Share to Email Button */}
              <button
                type="button"
                onClick={() => setIsShareModalOpen(true)}
                className="px-3.5 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer flex items-center gap-1.5 transition-all"
                title="Share invoice to manager/admin email or client email"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Share to Email</span>
              </button>

              {/* Close */}
              {!embedded && (
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-700 flex items-center justify-center cursor-pointer transition-colors"
                  title="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Payment Settlement Adjustment Bar (Paid in Full / Partial / Unpaid & Balance Option: Nil / Zero) */}
          <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Payment Adjustment:
              </span>

              {/* Settlement Status Options */}
              <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg border border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    setSettlementStatus('paid_full');
                    setCustomPaidAmount(grandTotal);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                    settlementStatus === 'paid_full'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  ✓ Paid in Full
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSettlementStatus('partial');
                    if (customPaidAmount === 0 || customPaidAmount >= grandTotal) {
                      setCustomPaidAmount(Math.round(grandTotal / 2));
                    }
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                    settlementStatus === 'partial'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Partial Paid
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSettlementStatus('unpaid');
                    setCustomPaidAmount(0);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                    settlementStatus === 'unpaid'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Unpaid / Due
                </button>
              </div>

              {/* Balance Amount Selector: "Nil" or "₹ 0.00" option */}
              <div className="flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded-lg border border-slate-700">
                <span className="text-[10px] text-slate-400 font-medium">Balance Format:</span>
                <button
                  type="button"
                  onClick={() => setBalanceOption('nil')}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-all ${
                    balanceOption === 'nil'
                      ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-400/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Display remaining balance as 'Nil' when settled"
                >
                  "Nil" (Default)
                </button>
                <button
                  type="button"
                  onClick={() => setBalanceOption('zero')}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-all ${
                    balanceOption === 'zero'
                      ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-400/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Display remaining balance as ₹ 0.00"
                >
                  "₹ 0.00"
                </button>
              </div>
            </div>

            {/* Custom Amount Paid input when Partial */}
            {settlementStatus === 'partial' && (
              <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-lg">
                <span className="text-[11px] font-bold text-amber-300">Amount Paid (₹):</span>
                <input
                  type="number"
                  min="0"
                  max={grandTotal}
                  value={customPaidAmount}
                  onChange={(e) => setCustomPaidAmount(Number(e.target.value))}
                  className="w-24 bg-slate-900 border border-slate-600 rounded px-2 py-0.5 text-xs font-mono font-bold text-white text-right outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setCustomPaidAmount(Math.round(grandTotal / 2))}
                  className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-amber-200 rounded border border-slate-700"
                >
                  50%
                </button>
                <button
                  type="button"
                  onClick={() => setCustomPaidAmount(Math.round(grandTotal * 0.75))}
                  className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-amber-200 rounded border border-slate-700"
                >
                  75%
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════
            PRINTABLE SHEET: EXACT 1-PAGE TAX INVOICE DESIGN
            Width and heights are calibrated to guarantee 100% fit on
            exactly 1 single A4 sheet with 0 extra blank pages.
        ══════════════════════════════════════════════════════════════ */}
        <div className="overflow-x-auto w-full pb-4">
          <div
            ref={invoiceSheetRef}
            id="tax-invoice-printable-sheet"
            className="printable-area bg-[#FAF7F2] text-[#2C241E] rounded-2xl shadow-2xl border border-[#DECDBB] p-5 sm:p-6 relative overflow-hidden font-sans print:shadow-none print:border-none print:p-5 print:rounded-none min-w-[760px] max-w-[794px] mx-auto"
          >
            {/* Subtle warm luxury watermark */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.025] bg-[radial-gradient(#8C5832_1px,transparent_1px)] [background-size:16px_16px]"></div>

            {/* 1. TOP HEADER: LOGO (LEFT) & TAX INVOICE BADGE (RIGHT) */}
            <div className="flex flex-row justify-between items-start gap-4 mb-3.5">
              {/* Top Left: Logo & Academy Identity */}
              <div className="flex flex-col items-start text-left">
                <div className="relative mb-1">
                  <img
                    src={VELLISII_LOGO_BASE64}
                    alt="Vellisii Academy Emblem"
                    className="w-20 h-20 object-contain drop-shadow-sm rounded-full"
                  />
                </div>
                <h1 className="font-cinzel text-lg font-black tracking-[0.2em] text-[#78361E]">
                  VELLISII
                </h1>
                <p className="text-[10px] font-semibold tracking-[0.35em] text-[#26211D] -mt-0.5">
                  ACADEMY
                </p>
                <p className="text-[7px] font-medium tracking-[0.14em] text-[#6E5D52] mt-0.5">
                  BEAUTY EDUCATION · SALON · AESTHETIC · WELLNESS
                </p>
              </div>

              {/* Top Right: TAX INVOICE & Meta Fields */}
              <div className="flex flex-col items-end">
                {/* Ornamental Filigree Wings */}
                <div className="flex items-center justify-center gap-1.5 mb-1 text-[#B58B54]">
                  <svg className="w-14 h-2.5 text-[#B58B54]" viewBox="0 0 80 12" fill="currentColor">
                    <path d="M0 6 C20 0, 30 12, 40 6 C35 3, 20 2, 0 6 Z" />
                    <circle cx="40" cy="6" r="2.5" />
                    <path d="M80 6 C60 0, 50 12, 40 6 C45 3, 60 2, 80 6 Z" />
                  </svg>
                </div>

                <h2 className="font-cinzel text-xl font-extrabold text-[#5C1824] tracking-wider text-right">
                  {docMode === 'receipt' ? 'TAX INVOICE & PAYMENT RECEIPT' : 'TAX INVOICE'}
                </h2>

                {/* Maroon Invoice / Receipt Number Pills */}
                <div className="flex items-center justify-end gap-1.5 my-1 flex-wrap">
                  <div className="bg-[#6E1E2B] text-white px-3 py-0.5 rounded-full text-[9.5px] font-bold tracking-wide shadow-sm">
                    INVOICE NO. {invNumber}
                  </div>
                  {docMode === 'receipt' && (
                    <div className="bg-[#1B5E20] text-white px-2.5 py-0.5 rounded-full text-[9px] font-bold tracking-wide shadow-sm flex items-center gap-1">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      REC NO. {receiptNumber}
                    </div>
                  )}
                </div>

                {/* Meta Fields List */}
                <div className="text-[9.5px] text-[#40352C] space-y-1 font-medium mt-1 w-64">
                  <div className="flex justify-between items-baseline gap-2">
                    <span className="text-[#69584B] font-semibold">DATE OF INVOICE</span>
                    <span className="font-mono font-bold text-[#2A2018]">{useBlankTemplate ? '__________________' : invDate}</span>
                  </div>
                  {docMode === 'receipt' && (
                    <div className="flex justify-between items-baseline gap-2">
                      <span className="text-[#69584B] font-semibold">DATE OF PAYMENT</span>
                      <span className="font-mono font-bold text-[#1B5E20]">{useBlankTemplate ? '__________________' : paymentDate}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline gap-2">
                    <span className="text-[#69584B] font-semibold">PLACE OF SUPPLY</span>
                    <span className="font-medium text-[#2A2018]">{placeOfSupply}</span>
                  </div>
                  <div className="flex justify-between items-baseline gap-2">
                    <span className="text-[#69584B] font-semibold">REVERSE CHARGE</span>
                    <span className="font-medium text-[#2A2018]">{reverseCharge}</span>
                  </div>
                  <div className="flex justify-between items-baseline gap-2">
                    <span className="text-[#69584B] font-semibold">
                      {docMode === 'receipt' ? 'PAYMENT STATUS' : 'PAYMENT DUE DATE'}
                    </span>
                    <span className={`font-mono font-bold ${
                      docMode === 'receipt'
                        ? (settlementStatus === 'paid_full' ? 'text-[#1B5E20]' : settlementStatus === 'partial' ? 'text-[#B45309]' : 'text-[#DC2626]')
                        : 'text-[#2A2018]'
                    }`}>
                      {useBlankTemplate
                        ? '__________________'
                        : (docMode === 'receipt'
                            ? (settlementStatus === 'paid_full' ? 'PAID IN FULL (SETTLED)' : settlementStatus === 'partial' ? 'PARTIALLY PAID' : 'PENDING / DUE')
                            : invDueDate)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. TWO SIDE-BY-SIDE CARDS: COMPANY INFO (LEFT) & BILL TO (RIGHT) */}
            <div className="grid grid-cols-2 gap-3.5 mb-3.5">
              {/* Left Card: Company Information */}
              <div className="relative bg-[#FFFDF9] border border-[#DFCBB6] rounded-xl p-3 shadow-xs flex flex-col justify-between overflow-hidden">
                <div>
                  <h3 className="font-bold text-[11px] text-[#6E1E2B] tracking-tight">
                    {companyName}
                  </h3>
                  <p className="text-[8px] font-semibold text-[#8C3A46] tracking-wide mt-0.5">
                    {companyUnit}
                  </p>

                  <div className="mt-1.5 space-y-1 text-[9px] text-[#4F4135] leading-tight">
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-2.5 h-2.5 text-[#B58B54] shrink-0 mt-0.5" />
                      <span>{companyAddress}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-2.5 h-2.5 text-[#B58B54] shrink-0" />
                      <span>{companyPhone}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-2.5 h-2.5 text-[#B58B54] shrink-0" />
                      <span>{companyEmail}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Globe className="w-2.5 h-2.5 text-[#B58B54] shrink-0" />
                      <span>{companyWeb}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-1.5 mt-1.5 border-t border-[#E8DACB] text-[8px] text-[#69584B] font-semibold flex flex-wrap gap-x-2">
                  <span><strong className="text-[#3E3228]">GSTIN:</strong> {companyGstin}</span>
                  <span>|</span>
                  <span><strong className="text-[#3E3228]">Trade Licence:</strong> {companyLicence}</span>
                </div>
              </div>

              {/* Right Card: BILL TO */}
              <div className="bg-[#FFFDF9] border border-[#DFCBB6] rounded-xl p-3 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="inline-block bg-[#8C502B] text-white px-2.5 py-0.5 rounded-full text-[8.5px] font-bold tracking-wider uppercase mb-1.5 shadow-xs">
                    BILL TO
                  </div>

                  <div className="space-y-1.5 text-[9.5px] text-[#3E3228] font-medium leading-tight">
                    <div className="flex items-baseline">
                      <span className="w-28 text-[#756252] font-semibold shrink-0">Name / Institution :</span>
                      <span className="font-bold text-[#2A2018] flex-1 border-b border-[#DECDBB] pb-0.5 min-h-[16px]">
                        {useBlankTemplate ? '' : (invoice.studentName || 'Sophia Reynolds')}
                      </span>
                    </div>

                    <div className="flex items-baseline">
                      <span className="w-28 text-[#756252] font-semibold shrink-0">Address :</span>
                      <span className="text-[#3E3228] flex-1 border-b border-[#DECDBB] pb-0.5 min-h-[16px]">
                        {useBlankTemplate ? '' : (invoice.clientAddress || 'Naharlagun, Arunachal Pradesh')}
                      </span>
                    </div>

                    <div className="flex items-baseline">
                      <span className="w-28 text-[#756252] font-semibold shrink-0">Email :</span>
                      <span className="text-[#3E3228] flex-1 border-b border-[#DECDBB] pb-0.5 min-h-[16px]">
                        {useBlankTemplate ? '' : (invoice.clientEmail || '—')}
                      </span>
                    </div>

                    <div className="flex items-baseline">
                      <span className="w-28 text-[#756252] font-semibold shrink-0">GSTIN (If Applicable) :</span>
                      <span className="font-mono text-[#3E3228] flex-1 border-b border-[#DECDBB] pb-0.5 min-h-[16px]">
                        {useBlankTemplate ? '' : (invoice.clientGstin || '—')}
                      </span>
                    </div>

                    <div className="flex items-baseline">
                      <span className="w-28 text-[#756252] font-semibold shrink-0">Contact No. :</span>
                      <span className="font-mono text-[#3E3228] flex-1 border-b border-[#DECDBB] pb-0.5 min-h-[16px]">
                        {useBlankTemplate ? '' : (invoice.clientPhone || '+91 98622 24291')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. ITEMIZED TABLE SECTION */}
            <div className="border border-[#DFCBB6] rounded-xl overflow-hidden mb-3.5 shadow-xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#6E1E2B] text-white text-[8.5px] font-bold uppercase tracking-wider">
                    <th className="py-2 px-2.5 border-r border-[#852C3B] text-center w-10">SR. NO.</th>
                    <th className="py-2 px-2.5 border-r border-[#852C3B]">COURSE / SERVICE DESCRIPTION</th>
                    <th className="py-2 px-2 border-r border-[#852C3B] text-center w-20">DURATION</th>
                    <th className="py-2 px-2 border-r border-[#852C3B] text-center w-20">HSN / SAC</th>
                    <th className="py-2 px-2 border-r border-[#852C3B] text-center w-12">QTY</th>
                    <th className="py-2 px-2.5 border-r border-[#852C3B] text-right w-24">UNIT PRICE (₹)</th>
                    <th className="py-2 px-2.5 text-right w-24">AMOUNT (₹)</th>
                  </tr>
                </thead>
                <tbody className="bg-[#FFFDF9] divide-y divide-[#EADCCF] text-[9.5px] text-[#2E241D]">
                  {paddedRows.map((item, index) => {
                    const hasData = item && !useBlankTemplate;
                    const unitPrice = item ? (item.rate || item.price) : 0;
                    const itemAmount = item ? (item.price || (unitPrice * (item.qty || 1))) : 0;

                    return (
                      <tr key={index} className="h-8">
                        <td className="py-1.5 px-2.5 border-r border-[#EADCCF] text-center font-semibold text-[#665446]">
                          {index + 1}.
                        </td>
                        <td className="py-1.5 px-2.5 border-r border-[#EADCCF] font-medium text-[#2E241D]">
                          {hasData ? item.description : ''}
                        </td>
                        <td className="py-1.5 px-2 border-r border-[#EADCCF] text-center text-[#554436]">
                          {hasData ? (item.duration || '6 Months') : ''}
                        </td>
                        <td className="py-1.5 px-2 border-r border-[#EADCCF] text-center font-mono text-[#554436]">
                          {hasData ? (item.hsnSac || '999293') : ''}
                        </td>
                        <td className="py-1.5 px-2 border-r border-[#EADCCF] text-center font-mono font-medium">
                          {hasData ? (item.qty || item.hours || 1) : ''}
                        </td>
                        <td className="py-1.5 px-2.5 border-r border-[#EADCCF] text-right font-mono text-[#4A3B2F]">
                          {hasData ? unitPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : ''}
                        </td>
                        <td className="py-1.5 px-2.5 text-right font-mono font-semibold text-[#2E241D]">
                          {hasData ? itemAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '–'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* 4. TOTAL IN WORDS (LEFT) & CALCULATED BREAKDOWN (RIGHT) */}
            <div className="grid grid-cols-12 gap-3 items-start mb-3">
              {/* Left: Total in words & Receipt Settlement Summary */}
              <div className="col-span-6 flex flex-col justify-start">
                <div className="text-[9.5px] text-[#4A3B2F] flex flex-wrap items-baseline gap-1.5 mb-2">
                  <span className="font-bold text-[#6E1E2B] shrink-0">Total (in words):</span>
                  <span className="font-semibold text-[#261E17] border-b border-[#DECDBB] pb-0.5 flex-1 min-w-[160px]">
                    {useBlankTemplate ? '________________________________________________' : grandTotalInWords}
                  </span>
                </div>

                {/* Receipt Settlement Acknowledgement Badge Card */}
                {docMode === 'receipt' && !useBlankTemplate && (
                  <div className="border border-[#D2C2B0] bg-[#FFFDF9] rounded-xl p-2.5 text-[8.5px] text-[#42342A] shadow-xs">
                    <div className="flex items-center justify-between border-b border-[#EADCCF] pb-1.5 mb-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-[#1B5E20]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span className="uppercase tracking-wider">Payment Receipt Settlement</span>
                      </div>
                      <span className="font-mono font-bold text-[8px] px-1.5 py-0.5 rounded-sm bg-[#E8F5E9] text-[#1B5E20] border border-[#C8E6C9]">
                        {settlementStatus === 'paid_full' ? 'SETTLED IN FULL' : settlementStatus === 'partial' ? 'PARTIAL' : 'DUE'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 leading-tight">
                      <div>
                        <span className="text-[#756252]">Payment Method:</span>{' '}
                        <strong className="text-[#261E17]">{paymentMethod}</strong>
                      </div>
                      <div>
                        <span className="text-[#756252]">Receipt Ref:</span>{' '}
                        <strong className="font-mono text-[#261E17]">{receiptNumber}</strong>
                      </div>
                      <div>
                        <span className="text-[#756252]">Amount Received:</span>{' '}
                        <strong className="font-mono text-[#1B5E20] font-bold">
                          ₹ {effectivePaid.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#756252]">Balance Settlement:</span>{' '}
                        <strong className={settlementStatus === 'paid_full' || rawBalance === 0 ? 'text-[#1B5E20] font-extrabold' : 'text-[#6E1E2B] font-extrabold'}>
                          {effectiveBalanceDisplay}
                        </strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Subtotal, CGST, SGST, Total GST, Grand Total, AMOUNT PAID & BALANCE AMOUNT */}
              <div className="col-span-6">
                <div className="border border-[#DFCBB6] rounded-xl overflow-hidden bg-[#FFFDF9] text-[9px] shadow-xs">
                  <div className="divide-y divide-[#EADCCF]">
                    <div className="flex justify-between py-1 px-3.5 font-semibold text-[#544335]">
                      <span>SUB TOTAL</span>
                      <span className="font-mono text-[#261E17]">
                        ₹ {useBlankTemplate ? '0.00' : subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <div className="flex justify-between py-1 px-3.5 font-semibold text-[#544335]">
                      <span>CGST @ {halfTaxRate}%</span>
                      <span className="font-mono text-[#261E17]">
                        ₹ {useBlankTemplate ? '0.00' : cgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    <div className="flex justify-between py-1 px-3.5 font-semibold text-[#544335]">
                      <span>SGST @ {halfTaxRate}%</span>
                      <span className="font-mono text-[#261E17]">
                        ₹ {useBlankTemplate ? '0.00' : sgstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    {/* Highlighted Maroon Row: TOTAL GST */}
                    <div className="flex justify-between py-1 px-3.5 bg-[#6E1E2B] text-white font-bold">
                      <span>TOTAL GST @ {taxRate}%</span>
                      <span className="font-mono">
                        ₹ {useBlankTemplate ? '0.00' : totalGstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    {/* Highlighted Gold / Bronze Row: GRAND TOTAL */}
                    <div className="flex justify-between py-1.5 px-3.5 bg-[#A47835] text-white font-bold text-[10px]">
                      <span>GRAND TOTAL (INCL. GST)</span>
                      <span className="font-mono font-extrabold">
                        ₹ {useBlankTemplate ? '0.00' : grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    {/* Highlighted Forest Green Row: AMOUNT PAID */}
                    <div className="flex justify-between py-1.5 px-3.5 bg-[#1F5A36] text-white font-bold text-[10px]">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>AMOUNT PAID</span>
                      </div>
                      <span className="font-mono font-extrabold">
                        ₹ {useBlankTemplate ? '0.00' : effectivePaid.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>

                    {/* Balance Amount Row: displays "Nil" or balance */}
                    <div className={`flex justify-between py-1.5 px-3.5 font-bold text-[10px] ${
                      settlementStatus === 'paid_full' || rawBalance === 0
                        ? 'bg-[#E8F5E9] text-[#1B5E20]'
                        : 'bg-[#FDEDEC] text-[#922B21]'
                    }`}>
                      <div className="flex items-center gap-1.5">
                        <span>BALANCE AMOUNT</span>
                        {(settlementStatus === 'paid_full' || rawBalance === 0) && (
                          <span className="text-[7.5px] uppercase font-bold px-1.5 py-0.2 rounded-full bg-white text-[#1B5E20] border border-[#A5D6A7]">
                            Settled
                          </span>
                        )}
                      </div>
                      <span className="font-mono font-extrabold text-[10.5px]">
                        {useBlankTemplate ? 'Nil' : effectiveBalanceDisplay}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. PAYMENT DETAILS (LEFT) & SIGNATURE / STAMP (RIGHT) */}
            <div className="grid grid-cols-12 gap-3 items-center mb-3.5">
              {/* Left Box: Payment Details */}
              <div className="col-span-7 bg-[#FFFDF9] border border-[#DFCBB6] rounded-xl p-2.5 shadow-xs">
                <div className="flex items-center gap-1.5 mb-1">
                  <Landmark className="w-3 h-3 text-[#8C502B]" />
                  <h4 className="font-bold text-[9.5px] text-[#6E1E2B] uppercase tracking-wider">
                    PAYMENT DETAILS
                  </h4>
                </div>

                <div className="grid grid-cols-1 gap-1 text-[9px] text-[#4A3B2F] font-medium leading-tight">
                  <div className="flex">
                    <span className="w-24 text-[#756252] font-semibold shrink-0">BANK NAME</span>
                    <span>: <strong className="text-[#261E17] font-semibold">{bankName}</strong></span>
                  </div>
                  <div className="flex">
                    <span className="w-24 text-[#756252] font-semibold shrink-0">A/C NO.</span>
                    <span>: <strong className="font-mono text-[#261E17]">{bankAccount}</strong></span>
                  </div>
                  <div className="flex">
                    <span className="w-24 text-[#756252] font-semibold shrink-0">IFSC CODE</span>
                    <span>: <strong className="font-mono text-[#261E17]">{bankIfsc}</strong></span>
                  </div>
                  <div className="flex">
                    <span className="w-24 text-[#756252] font-semibold shrink-0">ACCOUNT TYPE</span>
                    <span>: <strong className="text-[#261E17]">{bankAccountType}</strong></span>
                  </div>
                  <div className="flex">
                    <span className="w-24 text-[#756252] font-semibold shrink-0">BRANCH</span>
                    <span>: <strong className="text-[#261E17]">{bankBranch}</strong></span>
                  </div>
                </div>

                <div className="mt-1.5 pt-1 border-t border-[#E8DACB] flex items-center justify-between">
                  <p className="text-[8px] text-[#7A695B] font-medium">
                    Please make the payment within the due date.
                  </p>
                  <p className="font-script text-base text-[#8C4624] tracking-wide">
                    Thank you for choosing Vellisii. ♡
                  </p>
                </div>
              </div>

              {/* Right: Authorised Signature & Stamp */}
              <div className="col-span-5 flex flex-col items-end justify-center text-right space-y-2">
                <div className="flex flex-col items-end">
                  <p className="font-script text-xl text-[#5C1824] leading-tight">
                    Authorised Signature
                  </p>
                  <div className="w-36 border-b border-[#9C7F69] my-0.5"></div>
                  <p className="text-[9px] font-semibold text-[#544335]">
                    For Revive Unisex Salon & Aesthetic Hub
                  </p>
                </div>

                {/* Stamp Outline */}
                <div className="w-32 h-14 rounded-lg border border-dashed border-[#BCA58F] bg-[#FFFDF9]/60 flex items-center justify-center text-[8.5px] font-semibold text-[#8C7662]">
                  ( Official Stamp )
                </div>
              </div>
            </div>

            {/* 6. TERMS & CONDITIONS SECTION (3 COLUMNS) - EXACTLY LIKE REFERENCE PHOTO */}
            <div className="pt-2.5 border-t border-[#DECDBB]">
              {/* Header with decorative wings */}
              <div className="flex items-center justify-center gap-1.5 mb-2 text-[#8C502B]">
                <span className="text-[#B58B54] text-[10px]">~ 🙞</span>
                <h4 className="font-cinzel text-[9.5px] font-bold tracking-widest text-[#6E1E2B] uppercase">
                  TERMS & CONDITIONS
                </h4>
                <span className="text-[#B58B54] text-[10px]">🙜 ~</span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-[8px] leading-tight text-[#4A3B2F]">
                {/* Column 1 */}
                <div className="space-y-2">
                  <div className="flex items-start gap-1.5">
                    <div className="w-4.5 h-4.5 rounded-full border border-[#C5A88C] text-[#8C502B] flex items-center justify-center shrink-0 bg-white mt-0.5">
                      <GraduationCap className="w-2.5 h-2.5" />
                    </div>
                    <div>
                      <h5 className="font-bold text-[8px] text-[#5C1824] uppercase">
                        COURSE ENROLMENT & PAYMENT
                      </h5>
                      <p className="text-[#59493C] mt-0.5 text-[7.5px]">
                        Enrolment is confirmed only after full payment (or as per agreed terms). All fees are non-transferable.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5">
                    <div className="w-4.5 h-4.5 rounded-full border border-[#C5A88C] text-[#8C502B] flex items-center justify-center shrink-0 bg-white mt-0.5">
                      <FileCheck className="w-2.5 h-2.5" />
                    </div>
                    <div>
                      <h5 className="font-bold text-[8px] text-[#5C1824] uppercase">
                        REFUND & CANCELLATION
                      </h5>
                      <p className="text-[#59493C] mt-0.5 text-[7.5px]">
                        No refund once training has commenced. Refund may be considered only in exceptional cases at our sole discretion.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5">
                    <div className="w-4.5 h-4.5 rounded-full border border-[#C5A88C] text-[#8C502B] flex items-center justify-center shrink-0 bg-white mt-0.5">
                      <BookOpen className="w-2.5 h-2.5" />
                    </div>
                    <div>
                      <h5 className="font-bold text-[8px] text-[#5C1824] uppercase">
                        COURSE VALIDITY & ACCESS
                      </h5>
                      <p className="text-[#59493C] mt-0.5 text-[7.5px]">
                        Course validity, access to materials, recordings and assignments are as per course structure communicated at enrolment.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Column 2 */}
                <div className="space-y-2">
                  <div className="flex items-start gap-1.5">
                    <div className="w-4.5 h-4.5 rounded-full border border-[#C5A88C] text-[#8C502B] flex items-center justify-center shrink-0 bg-white mt-0.5">
                      <Award className="w-2.5 h-2.5" />
                    </div>
                    <div>
                      <h5 className="font-bold text-[8px] text-[#5C1824] uppercase">
                        CERTIFICATION
                      </h5>
                      <p className="text-[#59493C] mt-0.5 text-[7.5px]">
                        Certificate will be issued only upon completion of course, attendance criteria and assessment (if applicable).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5">
                    <div className="w-4.5 h-4.5 rounded-full border border-[#C5A88C] text-[#8C502B] flex items-center justify-center shrink-0 bg-white mt-0.5">
                      <Shield className="w-2.5 h-2.5" />
                    </div>
                    <div>
                      <h5 className="font-bold text-[8px] text-[#5C1824] uppercase">
                        PRACTICAL TRAINING & SAFETY
                      </h5>
                      <p className="text-[#59493C] mt-0.5 text-[7.5px]">
                        Students must follow all safety guidelines. Vellisii is not liable for injury or allergic reactions from sensitivity.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5">
                    <div className="w-4.5 h-4.5 rounded-full border border-[#C5A88C] text-[#8C502B] flex items-center justify-center shrink-0 bg-white mt-0.5">
                      <Heart className="w-2.5 h-2.5" />
                    </div>
                    <div>
                      <h5 className="font-bold text-[8px] text-[#5C1824] uppercase">
                        INTELLECTUAL PROPERTY
                      </h5>
                      <p className="text-[#59493C] mt-0.5 text-[7.5px]">
                        All course content, notes, designs and materials are intellectual property of Vellisii. Reproduction prohibited.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Column 3 */}
                <div className="space-y-2">
                  <div className="flex items-start gap-1.5">
                    <div className="w-4.5 h-4.5 rounded-full border border-[#C5A88C] text-[#8C502B] flex items-center justify-center shrink-0 bg-white mt-0.5">
                      <Users className="w-2.5 h-2.5" />
                    </div>
                    <div>
                      <h5 className="font-bold text-[8px] text-[#5C1824] uppercase">
                        PROFESSIONAL OUTCOME
                      </h5>
                      <p className="text-[#59493C] mt-0.5 text-[7.5px]">
                        Results vary from person to person. We do not guarantee employment, income, business growth or specific outcome.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5">
                    <div className="w-4.5 h-4.5 rounded-full border border-[#C5A88C] text-[#8C502B] flex items-center justify-center shrink-0 bg-white mt-0.5">
                      <Scale className="w-2.5 h-2.5" />
                    </div>
                    <div>
                      <h5 className="font-bold text-[8px] text-[#5C1824] uppercase">
                        LIABILITY
                      </h5>
                      <p className="text-[#59493C] mt-0.5 text-[7.5px]">
                        Vellisii shall not be liable for indirect damages. Total liability is limited strictly to course fee paid.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5">
                    <div className="w-4.5 h-4.5 rounded-full border border-[#C5A88C] text-[#8C502B] flex items-center justify-center shrink-0 bg-white mt-0.5">
                      <AlertOctagon className="w-2.5 h-2.5" />
                    </div>
                    <div>
                      <h5 className="font-bold text-[8px] text-[#5C1824] uppercase">
                        GOVERNING LAW & FORCE MAJEURE
                      </h5>
                      <p className="text-[#59493C] mt-0.5 text-[7.5px]">
                        Governed by laws of India (Naharlagun jurisdiction). We are not liable for delays from unforeseen circumstances.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 7. FOOTER TAGLINE (FLANKED BY LOTUS FLOURISHES) */}
            <div className="mt-3 pt-2 border-t border-[#DECDBB] flex items-center justify-center gap-2 text-center">
              <svg className="w-3 h-3 text-[#B58B54] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 4c-1.5 3-4 5.5-7 7 3 0 5.5 2 6 5 .5-3 3-5 6-5-3-1.5-5.5-4-7-7z" />
                <path d="M12 16c-1 2-2 3-4 4 2 0 4-1 4-4z" />
                <path d="M12 16c1 2 2 3 4 4-2 0-4-1-4-4z" />
              </svg>

              <span className="font-garamond italic font-semibold text-[9.5px] text-[#875529] tracking-wider">
                Empowering Skills. Elevating Beauty. Enriching Lives.
              </span>

              <svg className="w-3 h-3 text-[#B58B54] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 4c-1.5 3-4 5.5-7 7 3 0 5.5 2 6 5 .5-3 3-5 6-5-3-1.5-5.5-4-7-7z" />
                <path d="M12 16c-1 2-2 3-4 4 2 0 4-1 4-4z" />
                <path d="M12 16c1 2 2 3 4 4-2 0-4-1-4-4z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Share Invoice via Email Modal */}
      <ShareInvoiceModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        invoice={invoice}
        currentUser={currentUser}
        currentRole={currentRole}
        initialDocMode={docMode}
        onPdfGenerate={generatePdfBase64}
        showToast={showToast}
      />
    </div>
  );
};
