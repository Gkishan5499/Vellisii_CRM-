import React, { useState, useEffect } from 'react';
import {
  IndianRupee, Clock, AlertCircle, Plus, Search, Filter, Download,
  Printer, FileText, CheckCircle2, CreditCard, Send, Mail, MessageSquare,
  X, Sparkles, Receipt, Calendar, ShieldCheck, ChevronRight, Trash2, MapPin, Phone,
  TrendingDown, TrendingUp, BarChart3, Wallet, Users, Briefcase, DollarSign,
  GraduationCap, Wrench, Package, UserCheck, Scissors, Crown, ShoppingBag,
  MoreVertical, Eye, ChevronLeft, ChevronDown, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import { Invoice, InvoiceItem, Student, Customer, Employee, Teacher } from '../types';
import { TaxInvoiceModal } from '../components/TaxInvoiceModal';
import { ShareInvoiceModal } from '../components/ShareInvoiceModal';
import { api } from '../services/api';

export interface PaymentRecord {
  id: string;
  receiptNumber: string;
  invoiceNumber: string;
  studentName: string;
  amount: number;
  method: string;
  date: string;
  transactionId: string;
  notes?: string;
  recordedBy?: string;
}

export interface ExpenseRecord {
  id: string;
  category: 'Office Rent' | 'Software SaaS' | 'Utilities & Bills' | 'Marketing & Ads' | 'Supplies & Maintenance' | 'Other';
  description: string;
  amount: number;
  date: string;
  paymentMethod: string;
  approvedBy: string;
}

interface BillingPaymentsViewProps {
  currentView?: string;
  invoices: Invoice[];
  payments: PaymentRecord[];
  students: Student[];
  customers: Customer[];
  employees?: Employee[];
  teachers?: Teacher[];
  currentUser?: any;
  currentRole?: string;
  onAddInvoice: (newInv: Omit<Invoice, 'id'>) => void;
  onRecordPayment: (payment: Omit<PaymentRecord, 'id' | 'receiptNumber'>) => void;
  onDeleteInvoice?: (id: string) => void;
  showToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const BillingPaymentsView: React.FC<BillingPaymentsViewProps> = ({
  currentView,
  invoices,
  payments,
  students,
  customers,
  employees = [],
  teachers = [],
  currentUser,
  currentRole,
  onAddInvoice,
  onRecordPayment,
  onDeleteInvoice,
  showToast
}) => {
  const getInitialTab = (view?: string): 'fees' | 'invoices' | 'payments' | 'expenses' | 'salary' | 'reports' => {
    if (view === 'finance-invoices') return 'invoices';
    if (view === 'finance-payments') return 'payments';
    if (view === 'finance-expenses') return 'expenses';
    if (view === 'finance-salary') return 'salary';
    if (view === 'finance-reports') return 'reports';
    return 'fees';
  };

  const [activeTab, setActiveTab] = useState<'fees' | 'invoices' | 'payments' | 'expenses' | 'salary' | 'reports'>(() => getInitialTab(currentView));

  useEffect(() => {
    if (currentView) {
      setActiveTab(getInitialTab(currentView));
    }
  }, [currentView]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const [actionMenuOpenId, setActionMenuOpenId] = useState<string | null>(null);

  useEffect(() => {
    const handleOutsideClick = () => {
      setActionMenuOpenId(null);
    };
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  // Modals & In-Page View State
  const [invoiceSubView, setInvoiceSubView] = useState<'list' | 'create' | 'view'>('list');
  const [isPaymentEntryOpen, setIsPaymentEntryOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [invoiceToShare, setInvoiceToShare] = useState<Invoice | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [selectedPaymentReceipt, setSelectedPaymentReceipt] = useState<PaymentRecord | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printModalMode, setPrintModalMode] = useState<'invoice' | 'receipt'>('receipt');

  // Automatic Email Dispatch on Invoice Creation (Manager & Admin)
  const [shareToMyEmailOnCreate, setShareToMyEmailOnCreate] = useState<boolean>(true);
  const [shareToClientOnCreate, setShareToClientOnCreate] = useState<boolean>(false);
  const [createShareNotes, setCreateShareNotes] = useState<string>('');

  const effectiveRole = currentUser?.role || currentRole || 'Super Admin';
  const myEmail = currentUser?.email || (
    effectiveRole === 'Manager' ? 'manager@vellisii.edu' :
    effectiveRole === 'Admin' ? 'admin@vellisii.edu' :
    'kishan143ch@gmail.com'
  );
  const myName = currentUser?.name || effectiveRole;
  const isManagerOrAdmin = ['Super Admin', 'Admin', 'Manager'].includes(effectiveRole);

  // Payment settlement state for new itemized invoice creation
  const [invoiceSettlementStatus, setInvoiceSettlementStatus] = useState<'paid_full' | 'partial' | 'unpaid'>('paid_full');
  const [invoiceBalanceOption, setInvoiceBalanceOption] = useState<'nil' | 'zero'>('nil');
  const [invoicePaidAmount, setInvoicePaidAmount] = useState<number>(0);
  const [invoicePaymentMethod, setInvoicePaymentMethod] = useState<string>('UPI / QR Code');

  // Form state for creating Itemized Invoice
  const [clientName, setClientName] = useState('Sophia Reynolds');
  const [clientAddress, setClientAddress] = useState('A Sector, Naharlagun, Papum Pare, Arunachal Pradesh, 791110');
  const [clientEmail, setClientEmail] = useState('sophia.reynolds@gmail.com');
  const [clientPhone, setClientPhone] = useState('+91 98622 24291');
  const [fromAddress, setFromAddress] = useState<string>('645, Opposite to Youth Hostel Road, A Sector, Naharlagun, Papum Pare, Arunachal Pradesh, 791110');
  const [fromEmail, setFromEmail] = useState<string>('enquiry@vellisii.com');
  const [fromGst, setFromGst] = useState<string>('12ABRPW9567A3Z5');
  const [invCategory, setInvCategory] = useState<'Services' | 'Products' | 'Memberships' | 'Employees'>('Services');
  const [invDate, setInvDate] = useState(new Date().toISOString().split('T')[0]);
  const [invDueDate, setInvDueDate] = useState('2026-08-15');
  const [taxRate, setTaxRate] = useState<number>(18);
  const [logoUrl, setLogoUrl] = useState<string>('/logo.jpeg');
  const [notes, setNotes] = useState<string>('Please make the payment within the due date.\nThank you for choosing Vellisii. ♡');
  const [terms, setTerms] = useState<string>('All course and service fees are subject to Vellisii Academy terms and conditions.');

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        showToast('File Too Large', 'Please upload a logo image smaller than 2MB.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoUrl(reader.result as string);
        showToast('Logo Uploaded', 'Company logo attached to invoice template.', 'success');
      };
      reader.readAsDataURL(file);
    }
  };

  // Dynamic Line items array
  const [lineItems, setLineItems] = useState<InvoiceItem[]>([
    { description: 'Created mockups', hours: 8, rate: 1500, price: 12000 },
    { description: 'Edited mockups & built prototypes', hours: 5, rate: 1500, price: 7500 },
    { description: 'Finalized prototypes & design system', hours: 8, rate: 1500, price: 12000 },
    { description: 'Built brand assets & frontend integration', hours: 4, rate: 1500, price: 6000 }
  ]);

  // Payment entry form state
  const [paymentInvoiceId, setPaymentInvoiceId] = useState('');
  const [paymentAmount, setPaymentAmount] = useState(37500);
  const [paymentMethod, setPaymentMethod] = useState('UPI / QR Code');
  const [paymentTxnId, setPaymentTxnId] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');

  // Expenses State & Modal
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([
    { id: 'EXP-101', category: 'Office Rent', description: 'Monthly Campus Facility Lease', amount: 45000, date: '2026-07-01', paymentMethod: 'Bank Wire', approvedBy: 'Finance Board' },
    { id: 'EXP-102', category: 'Software SaaS', description: 'Cloud Infrastructure & CRM Licenses', amount: 12500, date: '2026-07-05', paymentMethod: 'Corporate Card', approvedBy: 'IT Admin' },
    { id: 'EXP-103', category: 'Marketing & Ads', description: 'Social Media & Search Ad Campaigns', amount: 18000, date: '2026-07-10', paymentMethod: 'Stripe Gateway', approvedBy: 'Marketing Desk' },
    { id: 'EXP-104', category: 'Utilities & Bills', description: 'Electricity & Fiber Optic Internet', amount: 8400, date: '2026-07-12', paymentMethod: 'UPI AutoPay', approvedBy: 'Operations' },
  ]);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [expCategory, setExpCategory] = useState<ExpenseRecord['category']>('Software SaaS');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState(5000);
  const [expMethod, setExpMethod] = useState('UPI / QR Code');

  // Salary Disbursal State
  const [disbursedSalaries, setDisbursedSalaries] = useState<Record<string, boolean>>({
    'EMP-001': true,
    'TCH-001': true
  });

  // Auto-calculate dynamic subtotal, tax & grand total for Invoice
  const calculatedSubtotal = lineItems.reduce((sum, item) => sum + (item.price || (item.hours || 0) * (item.rate || 0)), 0);
  const calculatedTaxAmount = Math.round(calculatedSubtotal * (taxRate / 100));
  const calculatedGrandTotal = calculatedSubtotal + calculatedTaxAmount;

  // Ensure all invoices are valid and categorized cleanly
  const validCategorizedInvoices = invoices.map((inv) => ({
    ...inv,
    category: inv.category || 'Services'
  }));

  // Financial KPI Calculations
  const totalInvoicedAmount = validCategorizedInvoices.reduce((acc, curr) => acc + curr.amount, 0);
  const revenueTotal = validCategorizedInvoices
    .filter((inv) => inv.status === 'Paid')
    .reduce((acc, curr) => acc + curr.amount, 0);
  const pendingTotal = validCategorizedInvoices
    .filter((inv) => inv.status === 'Pending' || inv.status === 'Partially Paid')
    .reduce((acc, curr) => acc + (curr.balanceAmount ?? (curr.status === 'Pending' ? curr.amount : 0)), 0);
  const overdueInvoices = validCategorizedInvoices.filter((inv) => inv.status === 'Overdue');
  const overdueTotal = overdueInvoices.reduce((acc, curr) => acc + curr.amount, 0);
  const overdueCount = overdueInvoices.length;
  const totalPaymentsCollected = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalExpensesAmount = expenses.reduce((acc, e) => acc + e.amount, 0);

  const filteredInvoices = validCategorizedInvoices.filter(inv => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q ||
      inv.studentName.toLowerCase().includes(q) ||
      inv.id.toLowerCase().includes(q) ||
      (inv.invoiceNumber && inv.invoiceNumber.toLowerCase().includes(q)) ||
      (inv.clientEmail && inv.clientEmail.toLowerCase().includes(q)) ||
      (inv.clientCompany && inv.clientCompany.toLowerCase().includes(q));
    const matchesStatus = selectedStatus === 'All' || inv.status === selectedStatus;
    const matchesCategory = selectedCategory === 'All' || inv.category === selectedCategory;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage) || 1;
  const paginatedInvoices = filteredInvoices.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const filteredPayments = payments.filter(p => {
    return (
      p.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.receiptNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.transactionId.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleAddLineItem = () => {
    setLineItems([...lineItems, { description: 'New Service Item', hours: 1, rate: 1000, price: 1000 }]);
  };

  const handleUpdateLineItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const updated = [...lineItems];
    const item = { ...updated[index], [field]: value };

    if (field === 'hours' || field === 'qty' || field === 'rate') {
      const q = field === 'qty' ? Number(value) : field === 'hours' ? Number(value) : (item.qty || item.hours || 1);
      const r = field === 'rate' ? Number(value) : (item.rate || 0);
      item.price = q * r;
    }

    updated[index] = item;
    setLineItems(updated);
  };

  const handleLineItemChange = handleUpdateLineItem;

  const handleRemoveLineItem = (index: number) => {
    if (lineItems.length === 1) {
      showToast('Validation Error', 'Invoice must have at least one line item.', 'error');
      return;
    }
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleCategoryChange = (cat: 'Services' | 'Products' | 'Memberships' | 'Employees') => {
    setInvCategory(cat);
    if (cat === 'Services') {
      setClientName('Sophia Reynolds');
      setClientEmail('sophia.reynolds@gmail.com');
      setLineItems([
        { description: 'Balayage Hair Color & Glossing Treatment (Senior Stylist)', hours: 1, rate: 8500, price: 8500 },
        { description: 'HydraFacial Skin Rejuvenation Therapy', hours: 1, rate: 3500, price: 3500 }
      ]);
    } else if (cat === 'Products') {
      setClientName('Aria Sharma');
      setClientEmail('aria.sharma@outlook.com');
      setLineItems([
        { description: 'Kerastase Elixir Ultime Hair Serum (100ml)', hours: 1, rate: 3800, price: 3800 },
        { description: 'Dermalogica Daily Microfoliant Cleanser', hours: 1, rate: 2200, price: 2200 }
      ]);
    } else if (cat === 'Memberships') {
      setClientName('Natasha Kapoor');
      setClientEmail('natasha.kapoor@vip.com');
      setLineItems([
        { description: 'Annual Diamond VIP Spa & Hair Club Pass (12 Months)', hours: 1, rate: 25000, price: 25000 },
        { description: 'Complimentary Deluxe Bridal Trial Session', hours: 1, rate: 5000, price: 5000 }
      ]);
    } else if (cat === 'Employees') {
      const firstEmp = (employees as any[])?.concat(teachers as any[])?.[0]?.name || 'Marco Rossi';
      const firstEmail = (employees as any[])?.concat(teachers as any[])?.[0]?.email || 'marco.rossi@villissi-salon.com';
      setClientName(firstEmp);
      setClientEmail(firstEmail);
      setLineItems([
        { description: 'Monthly Master Stylist Service Commission Payout', hours: 1, rate: 20000, price: 20000 },
        { description: 'Retail Product Sales Bonus & Incentive Allowance', hours: 1, rate: 5000, price: 5000 }
      ]);
    }
  };

  const handleAddPresetItem = (description: string, defaultQty: number, defaultRate: number) => {
    setLineItems([...lineItems, { description, hours: defaultQty, rate: defaultRate, price: defaultQty * defaultRate }]);
  };

  const handleCreateInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName) {
      showToast('Validation Error', 'Client/Candidate Name is required.', 'error');
      return;
    }

    const isPaidFull = invoiceSettlementStatus === 'paid_full';
    const isPartial = invoiceSettlementStatus === 'partial';
    const finalPaid = isPaidFull
      ? calculatedGrandTotal
      : isPartial
        ? (invoicePaidAmount || Math.round(calculatedGrandTotal / 2))
        : 0;
    const finalBalance = Math.max(0, calculatedGrandTotal - finalPaid);
    const invoiceNum = `VEL/INV/25-26/${Math.floor(1000 + Math.random() * 9000)}`;
    const receiptNum = `REC-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const todayDate = new Date().toISOString().split('T')[0];

    const newInvoiceData: Omit<Invoice, 'id'> = {
      invoiceNumber: invoiceNum,
      studentId: `CLIENT-${Math.floor(100 + Math.random() * 900)}`,
      studentName: clientName,
      category: invCategory,
      clientCompany: clientName,
      clientAddress: clientAddress,
      clientEmail: clientEmail,
      clientPhone: clientPhone,
      date: invDate,
      dueDate: invDueDate,
      subtotal: calculatedSubtotal,
      taxRate: taxRate,
      taxAmount: calculatedTaxAmount,
      amount: calculatedGrandTotal,
      status: isPaidFull ? 'Paid' : isPartial ? 'Partially Paid' : 'Pending',
      amountPaid: finalPaid,
      balanceAmount: finalBalance,
      paymentMethod: isPaidFull || isPartial ? invoicePaymentMethod : undefined,
      paymentDate: isPaidFull || isPartial ? todayDate : undefined,
      receiptNumber: isPaidFull || isPartial ? receiptNum : undefined,
      items: lineItems,
      logoUrl: logoUrl || undefined,
      fromAddress: fromAddress || undefined,
      fromEmail: fromEmail || undefined,
      fromGst: fromGst || undefined,
      notes: notes || 'Please make the payment within the due date.\nThank you for choosing Vellisii. ♡',
      terms: terms || 'Course Enrolment & Payment • Refund & Cancellation • Course Validity & Access • Certification • Practical Training & Safety • Intellectual Property • Professional Outcome • Liability • Governing Law & Force Majeure'
    };

    onAddInvoice(newInvoiceData);

    // If marked Paid or Partial, also record in payments ledger
    if (isPaidFull || isPartial) {
      onRecordPayment({
        invoiceNumber: invoiceNum,
        studentName: clientName,
        amount: finalPaid,
        method: invoicePaymentMethod,
        date: todayDate,
        transactionId: `TXN-${Date.now()}`,
        notes: `Payment for invoice with GST (${isPaidFull ? 'Paid in Full - Balance Nil' : 'Partially Paid'})`,
        recordedBy: 'Finance Desk'
      });
    }

    // Auto-launch the generated Payment Receipt / Invoice directly IN-PAGE (not in popup)
    const fullInvoiceForModal: Invoice = {
      id: invoiceNum,
      ...newInvoiceData
    };
    setSelectedInvoice(fullInvoiceForModal);
    setPrintModalMode(isPaidFull || isPartial ? 'receipt' : 'invoice');
    setInvoiceSubView('view');
    setActiveTab('invoices');

    // Auto-share to Manager/Admin email if enabled
    if (shareToMyEmailOnCreate || shareToClientOnCreate) {
      const targetEmail = shareToMyEmailOnCreate ? myEmail : clientEmail;
      api.shareInvoice({
        invoiceId: invoiceNum,
        recipientEmail: targetEmail,
        recipientName: shareToMyEmailOnCreate ? myName : clientName,
        sendToSelf: shareToMyEmailOnCreate,
        ccToSelf: shareToClientOnCreate && shareToMyEmailOnCreate,
        subject: `${isPaidFull || isPartial ? 'GST Payment Receipt' : 'Tax Invoice'} #${invoiceNum} - ${clientName}`,
        message: createShareNotes || `Official invoice issued by ${myName} (${effectiveRole}). Total: ₹${calculatedGrandTotal.toLocaleString('en-IN')}`,
        invoiceData: fullInvoiceForModal,
        docMode: isPaidFull || isPartial ? 'receipt' : 'invoice',
      }).then(() => {
        showToast('Invoice Emailed', `Official copy dispatched to ${targetEmail}`, 'info');
      }).catch((err) => {
        console.warn('Auto-share email error:', err);
      });
    }

    showToast(
      isPaidFull ? 'Receipt & Bill Generated' : 'Invoice Generated',
      isPaidFull
        ? `Created Payment Receipt with GST for ${clientName} totaling ₹${calculatedGrandTotal.toLocaleString()} (Paid in full, Balance: Nil).`
        : `Issued invoice to ${clientName} totaling ₹${calculatedGrandTotal.toLocaleString()} (Incl. ${taxRate}% GST).`,
      'success'
    );
  };

  const handleRecordPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !paymentAmount) {
      showToast('Validation Error', 'Candidate Name and Payment Amount are required.', 'error');
      return;
    }

    const selectedInv = invoices.find(i => i.id === paymentInvoiceId);
    const invoiceNum = selectedInv ? selectedInv.id : `INV-${Math.floor(100000 + Math.random() * 900000)}`;
    const todayDate = new Date().toISOString().split('T')[0];

    onRecordPayment({
      invoiceNumber: invoiceNum,
      studentName: clientName,
      amount: Number(paymentAmount),
      method: paymentMethod,
      date: todayDate,
      transactionId: paymentTxnId || `TXN-${Date.now()}`,
      notes: paymentNotes || 'Payment recorded via Billing & Payments module',
      recordedBy: 'Finance Staff'
    });

    setIsPaymentEntryOpen(false);
    setPaymentTxnId('');
    setPaymentNotes('');

    // Open receipt modal for the payment
    const paymentReceiptInv: Invoice = selectedInv ? {
      ...selectedInv,
      status: Number(paymentAmount) >= selectedInv.amount ? 'Paid' : 'Partially Paid',
      amountPaid: Number(paymentAmount),
      balanceAmount: Math.max(0, selectedInv.amount - Number(paymentAmount)),
      paymentMethod: paymentMethod,
      paymentDate: todayDate,
      receiptNumber: `REC-${Date.now().toString().slice(-6)}`
    } : {
      id: invoiceNum,
      studentId: `STU-${Date.now().toString().slice(-4)}`,
      studentName: clientName,
      category: 'Services',
      date: todayDate,
      dueDate: todayDate,
      amount: Number(paymentAmount),
      subtotal: Math.round(Number(paymentAmount) / 1.18),
      taxRate: 18,
      taxAmount: Math.round(Number(paymentAmount) - Math.round(Number(paymentAmount) / 1.18)),
      status: 'Paid',
      amountPaid: Number(paymentAmount),
      balanceAmount: 0,
      paymentMethod: paymentMethod,
      paymentDate: todayDate,
      receiptNumber: `REC-${Date.now().toString().slice(-6)}`,
      items: [
        {
          description: `Salon & Aesthetic Services - Payment Entry`,
          duration: 'Standard',
          hsnSac: '999293',
          qty: 1,
          rate: Math.round(Number(paymentAmount) / 1.18),
          price: Math.round(Number(paymentAmount) / 1.18)
        }
      ]
    };

    setSelectedInvoice(paymentReceiptInv);
    setPrintModalMode('receipt');
    setInvoiceSubView('view');
    setActiveTab('invoices');

    showToast('Payment Recorded', `Payment entry of ₹${paymentAmount} logged & GST receipt prepared.`, 'success');
  };

  const handleAddExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expDesc || !expAmount) {
      showToast('Validation Error', 'Description and Amount are required for expense entry.', 'error');
      return;
    }
    const newExp: ExpenseRecord = {
      id: `EXP-${Math.floor(100 + Math.random() * 900)}`,
      category: expCategory,
      description: expDesc,
      amount: Number(expAmount),
      date: new Date().toISOString().split('T')[0],
      paymentMethod: expMethod,
      approvedBy: 'Finance Manager'
    };
    setExpenses([newExp, ...expenses]);
    setIsAddExpenseOpen(false);
    setExpDesc('');
    showToast('Expense Voucher Logged', `Logged ${expCategory} expense of ₹${expAmount.toLocaleString()}.`, 'success');
  };

  const handleDisburseSalary = (id: string, name: string, amount: number) => {
    setDisbursedSalaries(prev => ({ ...prev, [id]: true }));
    showToast('Salary Disbursed', `Processed monthly salary payment of ₹${amount.toLocaleString()} to ${name}.`, 'success');
  };

  const handleSendFeeReminder = (studentName: string) => {
    showToast('Fee Reminder Sent', `Dispatched SMS & Email fee reminder notice to ${studentName}.`, 'info');
  };

  const downloadPDFInvoiceMock = (inv: Invoice) => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Header Banner Background Accent
      doc.setFillColor(248, 250, 252);
      doc.rect(0, 0, 210, 40, 'F');

      doc.setFillColor(37, 99, 235);
      doc.rect(0, 0, 210, 4, 'F');

      // Title & Header Information (with optional Logo rendering)
      if (inv.logoUrl) {
        try {
          doc.addImage(inv.logoUrl, 'PNG', 15, 6, 24, 16);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(16);
          doc.setTextColor(30, 58, 138);
          doc.text('VELLISII SALON & SPA', 42, 16);

          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(100, 116, 139);
          doc.text('742 Luxury Avenue, Suite 100 • Contact: billing@vellisii.com', 42, 22);
          doc.text('Official Itemized Tax Invoice & Payment Statement', 42, 27);
        } catch (e) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(20);
          doc.setTextColor(30, 58, 138);
          doc.text('VELLISII SALON & SPA', 15, 18);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9);
          doc.setTextColor(100, 116, 139);
          doc.text('742 Luxury Avenue, Suite 100 • Contact: billing@vellisii.com', 15, 25);
          doc.text('Official Itemized Tax Invoice & Payment Statement', 15, 30);
        }
      } else {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(20);
        doc.setTextColor(30, 58, 138);
        doc.text('VELLISII SALON & SPA', 15, 18);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text('742 Luxury Avenue, Suite 100 • Contact: billing@vellisii.com', 15, 25);
        doc.text('Official Itemized Tax Invoice & Payment Statement', 15, 30);
      }

      // Invoice Ref & Status Box
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(30, 41, 59);
      doc.text(`INVOICE: ${inv.id}`, 145, 18);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(`Issue Date: ${inv.date}`, 145, 25);
      doc.text(`Due Date: ${inv.dueDate}`, 145, 30);

      // Status Badge
      const statusText = (inv.status || 'PAID').toUpperCase();
      const statusFill = inv.status === 'Paid' ? [220, 252, 231] : inv.status === 'Pending' ? [254, 243, 199] : [254, 226, 226];
      const statusTextCol = inv.status === 'Paid' ? [21, 128, 61] : inv.status === 'Pending' ? [180, 83, 9] : [225, 29, 72];
      doc.setFillColor(statusFill[0], statusFill[1], statusFill[2]);
      doc.roundedRect(145, 33, 24, 6, 1.5, 1.5, 'F');
      doc.setFontSize(8);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(statusTextCol[0], statusTextCol[1], statusTextCol[2]);
      doc.text(statusText, 150, 37);

      // Divider line
      doc.setDrawColor(226, 232, 240);
      doc.line(15, 45, 195, 45);

      // Customer Details Section
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(51, 65, 85);
      doc.text('BILLED TO / CUSTOMER DETAILS:', 15, 54);

      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(inv.studentName || 'Salon Guest', 15, 61);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`Category: ${inv.category || 'Salon Services'}`, 15, 67);
      doc.text(`Email: ${inv.clientEmail || 'N/A'}`, 15, 73);
      if (inv.clientPhone) doc.text(`Phone: ${inv.clientPhone}`, 15, 79);

      // Table Header Row
      let yPos = 90;
      doc.setFillColor(241, 245, 249);
      doc.rect(15, yPos, 180, 8, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text('DESCRIPTION / SERVICE ITEM', 20, yPos + 5.5);
      doc.text('QTY', 125, yPos + 5.5);
      doc.text('RATE (INR)', 145, yPos + 5.5);
      doc.text('TOTAL (INR)', 172, yPos + 5.5);

      yPos += 12;

      // Table Body Rows
      const items = inv.items && inv.items.length > 0 ? inv.items : [
        { description: 'Salon & Beauty Service', hours: 1, rate: inv.amount, price: inv.amount }
      ];

      items.forEach((item, index) => {
        if (index % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(15, yPos - 4, 180, 8, 'F');
        }

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(30, 41, 59);

        const desc = item.description.length > 50 ? item.description.substring(0, 47) + '...' : item.description;
        doc.text(desc, 20, yPos);
        doc.text(String(item.hours || 1), 127, yPos);
        doc.text(`Rs. ${(item.rate || item.price).toLocaleString()}`, 145, yPos);
        doc.text(`Rs. ${item.price.toLocaleString()}`, 172, yPos);

        yPos += 8;
      });

      // Totals Box
      yPos += 4;
      doc.setDrawColor(226, 232, 240);
      doc.line(15, yPos, 195, yPos);
      yPos += 8;

      const subtotal = inv.subtotal || Math.round(inv.amount / 1.18);
      const taxRate = inv.taxRate || 18;
      const taxAmount = inv.taxAmount || (inv.amount - subtotal);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text('Subtotal:', 135, yPos);
      doc.text(`Rs. ${subtotal.toLocaleString()}`, 172, yPos);

      yPos += 6;
      doc.text(`Tax / GST (${taxRate}%):`, 135, yPos);
      doc.text(`Rs. ${taxAmount.toLocaleString()}`, 172, yPos);

      yPos += 8;
      doc.setFillColor(239, 246, 255);
      doc.rect(130, yPos - 5, 65, 10, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(29, 78, 216);
      doc.text('Grand Total:', 135, yPos + 1.5);
      doc.text(`Rs. ${inv.amount.toLocaleString()}`, 170, yPos + 1.5);

      // Notes & Payment Details
      if (inv.notes) {
        yPos += 14;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(22, 101, 52);
        doc.text('Notes / Payment Details:', 15, yPos);
        yPos += 5;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(71, 85, 105);
        const splitNotes = doc.splitTextToSize(inv.notes, 180);
        doc.text(splitNotes, 15, yPos);
        yPos += splitNotes.length * 4;
      }

      // Terms & Conditions
      if (inv.terms) {
        yPos += 4;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(22, 101, 52);
        doc.text('Terms & Conditions:', 15, yPos);
        yPos += 5;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(71, 85, 105);
        const splitTerms = doc.splitTextToSize(inv.terms, 180);
        doc.text(splitTerms, 15, yPos);
      }

      // Footer Note
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text('Thank you for choosing Vellisii Salon & Spa! Computer generated PDF invoice.', 105, 275, { align: 'center' });

      // Save PDF with .pdf extension
      doc.save(`Invoice_${inv.id}_Vellisii.pdf`);
      showToast('PDF Downloaded', `Downloaded PDF invoice Ref: ${inv.id}.`, 'success');
    } catch (err) {
      console.error('PDF Generation Error:', err);
      showToast('Download Error', 'Could not generate PDF invoice.', 'error');
    }
  };

  const getStatusBadgeClass = (status: Invoice['status']) => {
    switch (status) {
      case 'Paid': return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
      case 'Pending': return 'bg-amber-50 text-amber-700 border-amber-200/80';
      case 'Overdue': return 'bg-rose-50 text-rose-700 border-rose-200/80';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  // Content render helper based on active tab
  const getHeaderTitle = () => {
    if (activeTab === 'invoices') {
      if (invoiceSubView === 'create') return 'Create Itemized Tax Invoice';
      if (invoiceSubView === 'view') return `Invoice #${selectedInvoice?.id || ''} Document`;
      return 'Itemized Invoices & Billing Statements';
    }
    switch (activeTab) {
      case 'fees': return 'Student Fees & Tuition Management';
      case 'payments': return 'Payment Receipts & Collection Ledger';
      case 'expenses': return 'Operational Expenses & Outflows';
      case 'salary': return 'Faculty & Staff Payroll / Salary Register';
      case 'reports': return 'Financial Intelligence & Profitability';
      default: return 'Finance & Accounting Hub';
    }
  };

  const getHeaderSubtitle = () => {
    if (activeTab === 'invoices') {
      if (invoiceSubView === 'create') return 'Generate official billing statements with GST, live itemization, and direct Manager & Admin email dispatch.';
      if (invoiceSubView === 'view') return 'Official itemized invoice & GST payment receipt document view, PDF export, and email sharing.';
      return 'Generate itemized bills, track billing statements, and export digital PDF invoices in Rupees (₹).';
    }
    switch (activeTab) {
      case 'fees': return 'Manage student fee allocation, tuition schedules, dues tracking, and payment reminders.';
      case 'payments': return 'Real-time payment receipt log, transaction ID verification, and digital channel analytics.';
      case 'expenses': return 'Track office rent, software SaaS, utilities, and operational vouchers with instant logging.';
      case 'salary': return 'Faculty & staff monthly salary disbursal register, tax deductions, and pay slip slips.';
      case 'reports': return 'Revenue vs Expense analytics, cashflow surplus, profitability report, and financial exports.';
      default: return 'Centralized financial management portal.';
    }
  };

  // In-Page Create Invoice Component (Renders directly in page, NOT in popup)
  const renderCreateInvoicePage = () => (
    <div className="space-y-4 max-w-4xl mx-auto animate-in fade-in duration-150 text-slate-800">
      {/* Top Banner */}
      <div className="flex items-center justify-between bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setInvoiceSubView('list')}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
            title="Back to Invoices list"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-base text-slate-900">Create Tax Invoice &amp; GST Bill</h2>
              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                IN-PAGE CREATOR
              </span>
            </div>
            <p className="text-xs text-slate-500">Official itemized billing statement • Manager &amp; Admin email dispatch console</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInvoiceSubView('list')}
            className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>

      {/* Form Container */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 sm:p-6">
        <form onSubmit={handleCreateInvoiceSubmit} className="space-y-4 text-xs">
          {/* Brand Logo & Billing From Details */}
          <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 space-y-3">
            <div>
              <label className="block font-semibold text-slate-700 text-xs mb-1.5">Company / Brand Logo</label>
              {logoUrl ? (
                <div className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs max-w-sm">
                  <img src={logoUrl} alt="Logo" className="h-10 w-auto max-w-[120px] object-contain rounded" />
                  <div>
                    <p className="text-xs font-semibold text-slate-800">Uploaded Logo</p>
                    <button
                      type="button"
                      onClick={() => setLogoUrl('')}
                      className="text-[11px] text-rose-600 font-medium hover:underline cursor-pointer"
                    >
                      Remove Logo
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 border border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-3 bg-white hover:bg-blue-50/20 transition-all cursor-pointer text-center group max-w-sm">
                  <Sparkles className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                  <span className="text-xs font-semibold text-blue-600">Upload logo image <span className="text-slate-400 font-normal">(PNG/JPG)</span></span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <div>
              <label className="block font-semibold text-slate-700 text-xs mb-1.5">From / Billing Entity Details</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-500 text-[11px] mb-1 font-medium">Business Address *</label>
                  <input
                    type="text"
                    value={fromAddress}
                    onChange={(e) => setFromAddress(e.target.value)}
                    placeholder="Address"
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none text-xs text-slate-800 bg-white focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 text-[11px] mb-1 font-medium">Billing Email *</label>
                  <input
                    type="email"
                    value={fromEmail}
                    onChange={(e) => setFromEmail(e.target.value)}
                    placeholder="billing@vellisii.com"
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none text-xs text-slate-800 bg-white focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 text-[11px] mb-1 font-medium">GSTIN / Tax ID *</label>
                  <input
                    type="text"
                    value={fromGst}
                    onChange={(e) => setFromGst(e.target.value)}
                    placeholder="GST Number"
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none text-xs text-slate-800 bg-white focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Category Selection Cards */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">Invoice Category *</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'Services', label: 'Salon Services', icon: Scissors, desc: 'Hair, Facials, Spa & Nails' },
                { id: 'Products', label: 'Retail Products', icon: ShoppingBag, desc: 'Cosmetics & Care' },
                { id: 'Memberships', label: 'Memberships', icon: Crown, desc: 'VIP Club & Passes' },
                { id: 'Employees', label: 'Stylist Payouts', icon: Briefcase, desc: 'Commissions & Claims' },
              ].map((item) => {
                const Icon = item.icon;
                const isSel = invCategory === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => handleCategoryChange(item.id as any)}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                      isSel
                        ? 'bg-blue-50/70 border-blue-500 ring-1 ring-blue-500 text-blue-900 shadow-2xs'
                        : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-semibold text-xs">
                      <Icon className={`w-3.5 h-3.5 ${isSel ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">{item.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Client / Entity Fields & GST */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {invCategory === 'Employees' ? (
              <div>
                <label className="block font-medium text-slate-600 text-[11px] mb-1">Select Stylist / Therapist *</label>
                <select
                  value={clientName}
                  onChange={(e) => {
                    const selectedName = e.target.value;
                    setClientName(selectedName);
                    const matched = (employees as any[])?.concat(teachers as any[])?.find(emp => emp.name === selectedName);
                    if (matched && matched.email) setClientEmail(matched.email);
                  }}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none font-semibold text-slate-800 bg-white focus:ring-1 focus:ring-blue-500"
                >
                  {employees && employees.map((e) => (
                    <option key={e.id} value={e.name}>{e.name} ({e.designation || e.role || e.department})</option>
                  ))}
                  {teachers && teachers.map((t) => (
                    <option key={t.id} value={t.name}>{t.name} (Stylist)</option>
                  ))}
                  <option value="Marco Rossi">Marco Rossi (Master Hair Stylist)</option>
                  <option value="Elena Rostova">Elena Rostova (Senior Aesthetician)</option>
                </select>
              </div>
            ) : (
              <div>
                <label className="block font-medium text-slate-600 text-[11px] mb-1">
                  {invCategory === 'Memberships' ? 'VIP Member Name *' : invCategory === 'Products' ? 'Customer Name *' : 'Client / Guest Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={invCategory === 'Memberships' ? 'e.g. Natasha Kapoor' : invCategory === 'Products' ? 'e.g. Aria Sharma' : 'e.g. Sophia Reynolds'}
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none text-slate-800 bg-white focus:ring-1 focus:ring-blue-500"
                />
              </div>
            )}

            <div>
              <label className="block font-medium text-slate-600 text-[11px] mb-1">Billing Email *</label>
              <input
                type="email"
                required
                placeholder="client@example.com"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none text-slate-800 bg-white focus:ring-1 focus:ring-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-600 text-[11px] mb-1">Client Phone / WhatsApp</label>
              <input
                type="text"
                placeholder="+91 98622 24291"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none text-slate-800 bg-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-600 text-[11px] mb-1">Client Physical Address</label>
              <input
                type="text"
                placeholder="Address"
                value={clientAddress}
                onChange={(e) => setClientAddress(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none text-slate-800 bg-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 text-[11px] mb-1">Issue Date &amp; Due Date</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={invDate}
                  onChange={(e) => setInvDate(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-2 py-1.5 outline-none text-slate-800 bg-white text-xs"
                />
                <input
                  type="date"
                  value={invDueDate}
                  onChange={(e) => setInvDueDate(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-2 py-1.5 outline-none text-slate-800 bg-white text-xs"
                />
              </div>
            </div>
          </div>

          {/* Dynamic Itemized Services / Products Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
            <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
              <span className="font-bold text-xs text-slate-700">Line Items &amp; Services</span>
              <button
                type="button"
                onClick={handleAddLineItem}
                className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {lineItems.map((item, index) => (
                <div key={index} className="p-3 grid grid-cols-12 gap-2 items-center hover:bg-slate-50/50">
                  <div className="col-span-5">
                    <input
                      type="text"
                      placeholder="Item description / service"
                      value={item.description}
                      onChange={(e) => handleUpdateLineItem(index, 'description', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none text-xs text-slate-800 bg-white"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="text"
                      placeholder="Duration"
                      value={item.duration || ''}
                      onChange={(e) => handleUpdateLineItem(index, 'duration', e.target.value)}
                      className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none text-xs text-slate-800 bg-white text-center"
                    />
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      placeholder="Rate ₹"
                      value={item.rate || ''}
                      onChange={(e) => handleUpdateLineItem(index, 'rate', Number(e.target.value))}
                      className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none text-xs text-slate-800 bg-white text-right font-mono"
                    />
                  </div>
                  <div className="col-span-2 text-right font-mono font-bold text-slate-800 text-xs">
                    ₹{(item.price || ((item.rate || 0) * (item.qty || 1))).toLocaleString()}
                  </div>
                  <div className="col-span-1 text-center">
                    {lineItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveLineItem(index)}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded cursor-pointer"
                        title="Remove row"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Settlement & Balance */}
          <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-700 text-xs uppercase tracking-wider">
                Settlement Status:
              </span>
              <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setInvoiceSettlementStatus('paid_full');
                    setInvoicePaidAmount(calculatedGrandTotal);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    invoiceSettlementStatus === 'paid_full'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  ✓ Paid in Full
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInvoiceSettlementStatus('partial');
                    setInvoicePaidAmount(Math.round(calculatedGrandTotal / 2));
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    invoiceSettlementStatus === 'partial'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Partial Paid
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInvoiceSettlementStatus('unpaid');
                    setInvoicePaidAmount(0);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    invoiceSettlementStatus === 'unpaid'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Unpaid / Due
                </button>
              </div>
            </div>

            {invoiceSettlementStatus !== 'unpaid' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/60">
                <div>
                  <label className="block text-slate-600 text-[11px] mb-1 font-medium">Payment Channel</label>
                  <select
                    value={invoicePaymentMethod}
                    onChange={(e) => setInvoicePaymentMethod(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none text-xs text-slate-800 bg-white"
                  >
                    <option value="UPI / QR Code">UPI / QR Code (GPay / PhonePe / Paytm)</option>
                    <option value="Credit / Debit Card">Credit / Debit Card (POS)</option>
                    <option value="Net Banking / NEFT">Net Banking / NEFT / IMPS</option>
                    <option value="Cash Desk">Cash Counter / Salon Cash Desk</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 text-[11px] mb-1 font-medium">Amount Received (₹)</label>
                  <input
                    type="number"
                    min="0"
                    max={calculatedGrandTotal}
                    value={invoicePaidAmount || (invoiceSettlementStatus === 'paid_full' ? calculatedGrandTotal : Math.round(calculatedGrandTotal / 2))}
                    onChange={(e) => setInvoicePaidAmount(Number(e.target.value))}
                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none font-mono font-bold text-slate-800 bg-white text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Manager & Admin Email Dispatch Option */}
          {isManagerOrAdmin && (
            <div className="bg-gradient-to-r from-blue-50/90 via-indigo-50/90 to-blue-50/90 border border-blue-200/90 rounded-2xl p-4 space-y-3 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">Manager &amp; Admin Email Dispatch</h4>
                    <p className="text-[11px] text-slate-500">Automatically share invoice details and PDF to email upon creation</p>
                  </div>
                </div>
                <span className="text-[10px] uppercase font-bold font-mono px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                  {effectiveRole} Access
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <label className="flex items-start gap-2.5 p-3 bg-white rounded-xl border border-blue-200 cursor-pointer shadow-2xs hover:border-blue-400 transition-colors">
                  <input
                    type="checkbox"
                    checked={shareToMyEmailOnCreate}
                    onChange={(e) => setShareToMyEmailOnCreate(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <div>
                    <span className="font-semibold text-xs text-slate-800 block">Send copy to my email</span>
                    <span className="text-[11px] text-slate-500 font-mono truncate block" title={myEmail}>
                      {myEmail}
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3 bg-white rounded-xl border border-blue-200 cursor-pointer shadow-2xs hover:border-blue-400 transition-colors">
                  <input
                    type="checkbox"
                    checked={shareToClientOnCreate}
                    onChange={(e) => setShareToClientOnCreate(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <div>
                    <span className="font-semibold text-xs text-slate-800 block">Send to client email</span>
                    <span className="text-[11px] text-slate-500 font-mono truncate block" title={clientEmail || 'Enter client email above'}>
                      {clientEmail || 'Direct Guest (Enter above)'}
                    </span>
                  </div>
                </label>
              </div>

              <div>
                <input
                  type="text"
                  placeholder="Optional note / custom message to include in email..."
                  value={createShareNotes}
                  onChange={(e) => setCreateShareNotes(e.target.value)}
                  className="w-full bg-white border border-blue-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          {/* Footer Totals & Actions */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-3 border-t border-slate-100">
            <div className="space-y-0.5 text-xs text-slate-600">
              <div>Subtotal: <span className="font-mono font-semibold text-slate-800">₹{calculatedSubtotal.toLocaleString()}</span></div>
              <div>Tax / GST ({taxRate}%): <span className="font-mono font-semibold text-slate-800">+₹{calculatedTaxAmount.toLocaleString()}</span></div>
              <div className="text-xs font-bold text-slate-900">Total Amount: <span className="font-mono text-blue-700 font-bold text-sm">₹{calculatedGrandTotal.toLocaleString()}</span></div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setInvoiceSubView('list')}
                className="px-4 py-2 border border-slate-200 rounded-xl font-medium text-slate-600 hover:bg-slate-50 cursor-pointer text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-md cursor-pointer transition-all text-xs flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Issue &amp; {shareToMyEmailOnCreate ? 'Share to My Email' : 'Dispatch Invoice'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );

  return (
    <div className="space-y-5 text-xs animate-fade-in max-w-7xl mx-auto">
      {/* 1. Clean Page Header with Title and Single Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 pb-0.5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            {getHeaderTitle()}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {getHeaderSubtitle()}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'invoices' && invoiceSubView !== 'list' && (
            <button
              type="button"
              onClick={() => setInvoiceSubView('list')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 text-slate-600" />
              <span>Back to Invoices</span>
            </button>
          )}
          {activeTab === 'invoices' && invoiceSubView === 'list' && (
            <button
              type="button"
              onClick={() => setInvoiceSubView('create')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Invoice</span>
            </button>
          )}
          {activeTab === 'payments' && (
            <button
              onClick={() => setIsPaymentEntryOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>Record Payment</span>
            </button>
          )}
          {activeTab === 'expenses' && (
            <button
              onClick={() => setIsAddExpenseOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Log Expense</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Compact Financial Summary (Showing only relevant metrics without visual clutter) */}
      {activeTab === 'invoices' ? (
        invoiceSubView === 'list' ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white border border-slate-200/90 p-4 rounded-xl shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
              <span>Total Invoiced</span>
              <span className="p-1 rounded-md bg-slate-50 text-slate-500 border border-slate-100">
                <FileText className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="text-xl font-bold text-slate-900 mt-1.5 font-mono">
              ₹{totalInvoicedAmount.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {validCategorizedInvoices.length} billing statements
            </div>
          </div>

          <div className="bg-white border border-slate-200/90 p-4 rounded-xl shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
              <span>Amount Received</span>
              <span className="p-1 rounded-md bg-emerald-50 text-emerald-600 border border-emerald-100">
                <IndianRupee className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="text-xl font-bold text-emerald-700 mt-1.5 font-mono">
              ₹{revenueTotal.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Paid in full & settled
            </div>
          </div>

          <div className="bg-white border border-slate-200/90 p-4 rounded-xl shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
              <span>Pending Balance</span>
              <span className="p-1 rounded-md bg-amber-50 text-amber-600 border border-amber-100">
                <Clock className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="text-xl font-bold text-amber-700 mt-1.5 font-mono">
              ₹{pendingTotal.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Awaiting settlement
            </div>
          </div>

          <div className="bg-white border border-slate-200/90 p-4 rounded-xl shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
              <span>Overdue Invoices</span>
              <span className="p-1 rounded-md bg-rose-50 text-rose-600 border border-rose-100">
                <AlertCircle className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="text-xl font-bold text-rose-600 mt-1.5 font-mono">
              ₹{overdueTotal.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {overdueCount} {overdueCount === 1 ? 'statement' : 'statements'} past due
            </div>
          </div>
        </div>
        ) : null
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white border border-slate-200/90 p-4 rounded-xl shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
              <span>Settled Revenue</span>
              <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="text-xl font-bold text-slate-900 mt-1.5 font-mono">₹{revenueTotal.toLocaleString()}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Paid in full</div>
          </div>

          <div className="bg-white border border-slate-200/90 p-4 rounded-xl shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
              <span>Pending Dues</span>
              <Clock className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <div className="text-xl font-bold text-slate-900 mt-1.5 font-mono">₹{pendingTotal.toLocaleString()}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Awaiting collection</div>
          </div>

          <div className="bg-white border border-slate-200/90 p-4 rounded-xl shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
              <span>Total Expenses</span>
              <TrendingDown className="w-3.5 h-3.5 text-rose-600" />
            </div>
            <div className="text-xl font-bold text-rose-600 mt-1.5 font-mono">₹{totalExpensesAmount.toLocaleString()}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{expenses.length} vouchers</div>
          </div>

          <div className="bg-white border border-slate-200/90 p-4 rounded-xl shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 font-medium text-[11px]">
              <span>Collections</span>
              <Wallet className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="text-xl font-bold text-blue-600 mt-1.5 font-mono">₹{totalPaymentsCollected.toLocaleString()}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{payments.length} receipts</div>
          </div>
        </div>
      )}

      {/* 3. Single Finance Navigation Section (Clean horizontal tabs) */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-1 overflow-x-auto pb-px" aria-label="Finance Tabs">
          {[
            { id: 'invoices', label: 'Invoices', icon: FileText, count: validCategorizedInvoices.length },
            { id: 'payments', label: 'Payments', icon: Wallet, count: payments.length },
            { id: 'fees', label: 'Fees', icon: CreditCard },
            { id: 'expenses', label: 'Expenses', icon: TrendingDown, count: expenses.length },
            { id: 'salary', label: 'Payroll', icon: IndianRupee },
            { id: 'reports', label: 'Reports', icon: BarChart3 }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setCurrentPage(1);
                }}
                className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'border-blue-600 text-blue-600 font-semibold'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    isActive ? 'bg-blue-100 text-blue-700 font-bold' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* ══════════════════════════════════════════════════════
          TAB 1: FEES (Student Fees & Tuition Management)
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'fees' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-blue-600" />
              <span>Student Fee Dues & Tuition Allocation Register</span>
            </h3>
            <span className="text-slate-400 text-xs font-medium">{students.length} Enrolled Students</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Roll Number</th>
                  <th className="py-3 px-4">Total Tuition Fee</th>
                  <th className="py-3 px-4">Paid Amount</th>
                  <th className="py-3 px-4">Balance Dues</th>
                  <th className="py-3 px-4">Fee Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {students.map((stu) => {
                  const paidSum = stu.feeHistory ? stu.feeHistory.filter(f => f.status === 'Paid').reduce((a, c) => a + c.amount, 0) : 4500;
                  const totalFee = 6000;
                  const balanceDue = Math.max(0, totalFee - paidSum);
                  const status = balanceDue === 0 ? 'Paid' : paidSum > 0 ? 'Partial' : 'Overdue';

                  return (
                    <tr key={stu.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-800 flex items-center gap-2.5">
                        <img src={stu.avatar} alt={stu.name} className="w-7 h-7 rounded-full object-cover border border-slate-200" />
                        <div>
                          <p className="font-bold text-slate-800">{stu.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{stu.email}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 font-semibold">{stu.rollNumber}</td>
                      <td className="py-3 px-4 font-bold text-slate-800">₹{totalFee.toLocaleString()}</td>
                      <td className="py-3 px-4 font-bold text-emerald-600">₹{paidSum.toLocaleString()}</td>
                      <td className="py-3 px-4 font-bold text-rose-600">₹{balanceDue.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${status === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            status === 'Partial' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                              'bg-rose-50 text-rose-700 border-rose-200'
                          }`}>
                          {status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        {balanceDue > 0 && (
                          <button
                            onClick={() => handleSendFeeReminder(stu.name)}
                            className="px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 rounded-lg text-[11px] font-bold cursor-pointer transition-all inline-flex items-center gap-1"
                          >
                            <Send className="w-3 h-3" /> Remind
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setClientName(stu.name);
                            setPaymentAmount(balanceDue > 0 ? balanceDue : 1500);
                            setIsPaymentEntryOpen(true);
                          }}
                          className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 rounded-lg text-[11px] font-bold cursor-pointer transition-all inline-flex items-center gap-1"
                        >
                          <CreditCard className="w-3 h-3" /> Collect Fee
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          TAB 2: INVOICES (Itemized Billing Statements)
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'invoices' && (
        <>
          {/* VIEW 1: IN-PAGE TAX INVOICE & GST RECEIPT VIEW (NOT IN POPUP) */}
          {invoiceSubView === 'view' && selectedInvoice && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <TaxInvoiceModal
                isOpen={true}
                embedded={true}
                invoice={selectedInvoice}
                onBack={() => setInvoiceSubView('list')}
                onClose={() => setInvoiceSubView('list')}
                showToast={showToast}
                initialMode={printModalMode}
                currentUser={currentUser}
                currentRole={currentRole}
              />
            </div>
          )}

          {/* VIEW 2: IN-PAGE CREATE INVOICE WORKSPACE (NOT IN POPUP) */}
          {invoiceSubView === 'create' && renderCreateInvoicePage()}

          {/* VIEW 3: INVOICES LIST & TABLE */}
          {invoiceSubView === 'list' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              {/* Single Unified Search & Filter Toolbar */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-3 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              {/* Search Field */}
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search invoice, client, email..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-8 pr-7 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setCurrentPage(1);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Status Filter Dropdown */}
              <div className="flex items-center gap-1.5">
                <select
                  value={selectedStatus}
                  onChange={(e) => {
                    setSelectedStatus(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="All">All Statuses</option>
                  <option value="Paid">Paid</option>
                  <option value="Partially Paid">Partially Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Overdue">Overdue</option>
                </select>

                {/* Category Filter Dropdown */}
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-8 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="All">All Categories</option>
                  <option value="Services">Salon Services</option>
                  <option value="Products">Retail Products</option>
                  <option value="Memberships">Memberships</option>
                  <option value="Employees">Stylist Payouts</option>
                </select>

                {(searchQuery || selectedStatus !== 'All' || selectedCategory !== 'All') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedStatus('All');
                      setSelectedCategory('All');
                      setCurrentPage(1);
                    }}
                    className="h-8 px-2.5 text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg font-medium transition-colors cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2 text-xs text-slate-500 font-medium pt-1 md:pt-0 border-t md:border-t-0 border-slate-100">
              <span>{filteredInvoices.length} {filteredInvoices.length === 1 ? 'invoice' : 'invoices'} found</span>
            </div>
          </div>

          {/* Professional Invoice Table */}
          <div className="bg-white border border-slate-200/90 rounded-xl shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] uppercase font-semibold text-slate-500 tracking-wider">
                    <th className="py-3 px-4">Invoice</th>
                    <th className="py-3 px-4">Client / Entity</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Issued</th>
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedInvoices.length > 0 ? (
                    paginatedInvoices.map((inv) => {
                      const isOverdue = inv.status === 'Overdue';
                      return (
                        <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="font-mono font-bold text-slate-900">{inv.id}</span>
                            {inv.invoiceNumber && inv.invoiceNumber !== inv.id && (
                              <p className="text-[10px] text-slate-400 font-mono">{inv.invoiceNumber}</p>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-900">{inv.studentName}</div>
                            <div className="text-[11px] text-slate-400 truncate max-w-[200px]">
                              {inv.clientEmail || 'Direct Guest'}
                            </div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200/70">
                              {inv.category || 'Services'}
                            </span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap font-mono text-slate-600">
                            {inv.date}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap font-mono">
                            <span className={isOverdue ? 'text-rose-600 font-semibold' : 'text-slate-600'}>
                              {inv.dueDate}
                            </span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="font-bold text-slate-900 font-mono">
                              ₹{inv.amount.toLocaleString()}
                            </div>
                            {inv.status === 'Partially Paid' && inv.balanceAmount !== undefined && (
                              <div className="text-[10px] text-amber-600 font-mono font-medium">
                                Bal: ₹{inv.balanceAmount.toLocaleString()}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusBadgeClass(inv.status)}`}>
                              <span
                                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                                  inv.status === 'Paid'
                                    ? 'bg-emerald-500'
                                    : inv.status === 'Partially Paid'
                                    ? 'bg-amber-500'
                                    : inv.status === 'Overdue'
                                    ? 'bg-rose-500'
                                    : 'bg-slate-400'
                                }`}
                              />
                              {inv.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {/* Primary Row Action: View In-Page */}
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedInvoice(inv);
                                  setPrintModalMode('invoice');
                                  setInvoiceSubView('view');
                                }}
                                className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200/90 rounded-lg text-xs font-semibold shadow-2xs inline-flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Eye className="w-3 h-3 text-slate-500" />
                                <span>View</span>
                              </button>

                              {/* Quick Share Action */}
                              <button
                                type="button"
                                onClick={() => {
                                  setInvoiceToShare(inv);
                                  setIsShareModalOpen(true);
                                }}
                                className="px-2.5 py-1 bg-white hover:bg-blue-50 text-blue-700 hover:text-blue-900 border border-blue-200/90 rounded-lg text-xs font-semibold shadow-2xs inline-flex items-center gap-1 cursor-pointer transition-colors"
                                title="Share invoice to email"
                              >
                                <Mail className="w-3 h-3 text-blue-600" />
                                <span>Share</span>
                              </button>

                              {/* Three-Dot Action Menu */}
                              <div className="relative inline-block text-left">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActionMenuOpenId(actionMenuOpenId === inv.id ? null : inv.id);
                                  }}
                                  className={`p-1 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer ${
                                    actionMenuOpenId === inv.id ? 'bg-slate-100 text-slate-800' : ''
                                  }`}
                                  title="More actions"
                                >
                                  <MoreVertical className="w-3.5 h-3.5" />
                                </button>

                                {actionMenuOpenId === inv.id && (
                                  <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-30 animate-fade-in text-left"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActionMenuOpenId(null);
                                        setSelectedInvoice(inv);
                                        setPrintModalMode('receipt');
                                        setInvoiceSubView('view');
                                      }}
                                      className="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2 cursor-pointer transition-colors font-medium"
                                    >
                                      <Receipt className="w-3.5 h-3.5 text-emerald-600" />
                                      <span>GST Receipt</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActionMenuOpenId(null);
                                        setSelectedInvoice(inv);
                                        setPrintModalMode('invoice');
                                        setInvoiceSubView('view');
                                      }}
                                      className="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2 cursor-pointer transition-colors font-medium"
                                    >
                                      <Printer className="w-3.5 h-3.5 text-slate-500" />
                                      <span>Print Invoice</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActionMenuOpenId(null);
                                        downloadPDFInvoiceMock(inv);
                                      }}
                                      className="w-full px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-slate-900 flex items-center gap-2 cursor-pointer transition-colors font-medium"
                                    >
                                      <Download className="w-3.5 h-3.5 text-blue-600" />
                                      <span>Download PDF</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActionMenuOpenId(null);
                                        setInvoiceToShare(inv);
                                        setIsShareModalOpen(true);
                                      }}
                                      className="w-full px-3 py-1.5 text-xs text-blue-600 hover:bg-blue-50 flex items-center gap-2 cursor-pointer transition-colors font-medium"
                                    >
                                      <Mail className="w-3.5 h-3.5 text-blue-600" />
                                      <span>Share to Email</span>
                                    </button>
                                    <div className="my-1 border-t border-slate-100" />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActionMenuOpenId(null);
                                        if (window.confirm(`Are you sure you want to delete invoice ${inv.id}?`)) {
                                          if (onDeleteInvoice) {
                                            onDeleteInvoice(inv.id);
                                          } else {
                                            showToast('Invoice Deleted', `Removed invoice Ref: ${inv.id}`, 'info');
                                          }
                                        }
                                      }}
                                      className="w-full px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer transition-colors font-medium"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                      <span>Delete Invoice</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="py-12 text-center">
                        <div className="flex flex-col items-center justify-center max-w-xs mx-auto text-slate-500">
                          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2">
                            <FileText className="w-5 h-5" />
                          </div>
                          <p className="text-sm font-semibold text-slate-700">No invoices found</p>
                          <p className="text-xs text-slate-400 mt-1 text-center">
                            {searchQuery || selectedStatus !== 'All' || selectedCategory !== 'All'
                              ? 'Try adjusting your search criteria or clearing active filters.'
                              : 'No billing statements have been created yet.'}
                          </p>
                          {(searchQuery || selectedStatus !== 'All' || selectedCategory !== 'All') && (
                            <button
                              type="button"
                              onClick={() => {
                                setSearchQuery('');
                                setSelectedStatus('All');
                                setSelectedCategory('All');
                                setCurrentPage(1);
                              }}
                              className="mt-3 text-xs text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
                            >
                              Clear all filters
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            {filteredInvoices.length > 0 && (
              <div className="px-4 py-3 border-t border-slate-200/80 bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-xs text-slate-500 font-medium">
                  Showing <span className="font-semibold text-slate-700">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                  <span className="font-semibold text-slate-700">
                    {Math.min(currentPage * itemsPerPage, filteredInvoices.length)}
                  </span>{' '}
                  of <span className="font-semibold text-slate-700">{filteredInvoices.length}</span> invoices
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      className="px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer inline-flex items-center gap-1 transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>
                    <div className="flex items-center gap-1 px-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          type="button"
                          onClick={() => setCurrentPage(page)}
                          className={`w-7 h-7 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                            currentPage === page
                              ? 'bg-blue-600 text-white'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {page}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      className="px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer inline-flex items-center gap-1 transition-colors"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )}

      {/* ══════════════════════════════════════════════════════
          TAB 3: PAYMENTS (Payment Ledger & Collections)
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'payments' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-600" />
              <span>Payment Receipts & Transaction Ledger</span>
            </h3>
            <span className="text-slate-400 text-xs font-medium">{filteredPayments.length} Total Receipts</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  <th className="py-3 px-4">Receipt No.</th>
                  <th className="py-3 px-4">Invoice Ref</th>
                  <th className="py-3 px-4">Candidate / Client</th>
                  <th className="py-3 px-4">Payment Method</th>
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-center">Receipt Bill</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-emerald-600">{p.receiptNumber}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{p.invoiceNumber}</td>
                    <td className="py-3 px-4 font-bold text-slate-800">{p.studentName}</td>
                    <td className="py-3 px-4 font-semibold text-slate-700">{p.method}</td>
                    <td className="py-3 px-4 font-mono text-slate-500">{p.transactionId}</td>
                    <td className="py-3 px-4 text-slate-500">{p.date}</td>
                    <td className="py-3 px-4 text-right font-extrabold text-slate-900">₹{p.amount.toLocaleString()}</td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => {
                          const matchedInvoice = invoices.find(i => i.id === p.invoiceNumber || i.invoiceNumber === p.invoiceNumber) || {
                            id: p.invoiceNumber || `INV-${p.id}`,
                            invoiceNumber: p.invoiceNumber,
                            studentId: `STU-${p.id}`,
                            studentName: p.studentName,
                            category: 'Services',
                            clientCompany: p.studentName,
                            date: p.date,
                            dueDate: p.date,
                            amount: p.amount,
                            subtotal: Math.round(p.amount / 1.18),
                            taxRate: 18,
                            taxAmount: Math.round(p.amount - Math.round(p.amount / 1.18)),
                            status: 'Paid',
                            amountPaid: p.amount,
                            balanceAmount: 0,
                            paymentMethod: p.method,
                            paymentDate: p.date,
                            receiptNumber: p.receiptNumber,
                            items: [
                              {
                                description: `Beauty & Salon Services (Payment Receipt Ref: ${p.receiptNumber})`,
                                duration: 'Standard',
                                hsnSac: '999293',
                                qty: 1,
                                rate: Math.round(p.amount / 1.18),
                                price: Math.round(p.amount / 1.18)
                              }
                            ]
                          };
                          setSelectedInvoice(matchedInvoice as Invoice);
                          setPrintModalMode('receipt');
                          setInvoiceSubView('view');
                          setActiveTab('invoices');
                        }}
                        className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-[11px] font-bold cursor-pointer transition-all inline-flex items-center gap-1"
                        title="View / Print Payment Receipt with GST & Settled Balance"
                      >
                        <Receipt className="w-3 h-3 text-emerald-600" /> GST Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          TAB 4: EXPENSES (Operational Expenses & Outflows)
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'expenses' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-rose-600" />
              <span>Operational Expense Vouchers & Expenditures</span>
            </h3>
            <button
              onClick={() => setIsAddExpenseOpen(true)}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs shadow-xs cursor-pointer flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Log Voucher
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  <th className="py-3 px-4">Voucher ID</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Payment Method</th>
                  <th className="py-3 px-4">Approved By</th>
                  <th className="py-3 px-4 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {expenses.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-rose-600">{e.id}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-md font-bold text-[10px]">
                        {e.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{e.description}</td>
                    <td className="py-3 px-4 text-slate-500 font-mono">{e.date}</td>
                    <td className="py-3 px-4 text-slate-600">{e.paymentMethod}</td>
                    <td className="py-3 px-4 text-slate-500">{e.approvedBy}</td>
                    <td className="py-3 px-4 text-right font-extrabold text-rose-600">₹{e.amount.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          TAB 5: SALARY (Faculty & Staff Payroll / Salary Register)
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'salary' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-blue-600" />
              <span>Faculty & Staff Monthly Payroll Register</span>
            </h3>
            <span className="text-slate-500 text-xs font-medium">Monthly Cycle: July 2026</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  <th className="py-3 px-4">Employee / Faculty</th>
                  <th className="py-3 px-4">Role & Dept</th>
                  <th className="py-3 px-4">Monthly Salary</th>
                  <th className="py-3 px-4">Disbursal Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {[
                  ...employees.map(e => ({ id: e.id, name: e.name, role: e.role, dept: e.department, salary: e.salary || 38000, avatar: e.avatar })),
                  ...teachers.map(t => ({ id: t.id, name: t.name, role: 'Faculty Teacher', dept: 'Academic Faculty', salary: t.salary || 45000, avatar: t.avatar }))
                ].map((emp) => {
                  const isPaid = disbursedSalaries[emp.id];
                  return (
                    <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-800 flex items-center gap-2.5">
                        <img src={emp.avatar} alt={emp.name} className="w-7 h-7 rounded-full object-cover border border-slate-200" />
                        <span>{emp.name}</span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-700">{emp.role}</p>
                        <p className="text-[10px] text-slate-400">{emp.dept}</p>
                      </td>
                      <td className="py-3 px-4 font-extrabold text-slate-900">₹{emp.salary.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${isPaid ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                          {isPaid ? 'Disbursed' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        {!isPaid ? (
                          <button
                            onClick={() => handleDisburseSalary(emp.id, emp.name, emp.salary)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold cursor-pointer transition-all shadow-xs"
                          >
                            Disburse Salary
                          </button>
                        ) : (
                          <button
                            onClick={() => showToast('Pay Slip Preview', `Generated July 2026 Pay Slip for ${emp.name}.`, 'info')}
                            className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold cursor-pointer transition-all inline-flex items-center gap-1"
                          >
                            <Printer className="w-3 h-3" /> Pay Slip
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          TAB 6: REPORTS (Financial Intelligence & Cash Flow)
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm space-y-2">
              <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">Gross Income</span>
              <p className="text-2xl font-extrabold text-emerald-600">₹{(revenueTotal + totalPaymentsCollected).toLocaleString()}</p>
              <p className="text-xs text-slate-500">Collected tuition fees & payments</p>
            </div>
            <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm space-y-2">
              <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">Gross Expenditures</span>
              <p className="text-2xl font-extrabold text-rose-600">₹{totalExpensesAmount.toLocaleString()}</p>
              <p className="text-xs text-slate-500">Operational costs & office rent</p>
            </div>
            <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm space-y-2">
              <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">Net Surplus Margin</span>
              <p className="text-2xl font-extrabold text-blue-600">₹{(revenueTotal + totalPaymentsCollected - totalExpensesAmount).toLocaleString()}</p>
              <p className="text-xs text-slate-500">Net operating profit margin</p>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                <span>Monthly Cash Flow Breakdown (2026)</span>
              </h3>
              <button
                onClick={() => showToast('Report Exported', 'Downloaded complete financial statement (CSV/PDF).', 'success')}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Export Statement
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-6 gap-3 pt-2">
              {[
                { month: 'Jan', revenue: 45000, expense: 12000 },
                { month: 'Feb', revenue: 52000, expense: 14000 },
                { month: 'Mar', revenue: 61000, expense: 15000 },
                { month: 'Apr', revenue: 58000, expense: 16500 },
                { month: 'May', revenue: 72000, expense: 19000 },
                { month: 'Jun', revenue: 84000, expense: 22000 },
              ].map((m) => (
                <div key={m.month} className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl text-center space-y-1">
                  <p className="font-bold text-slate-700 text-xs">{m.month}</p>
                  <p className="text-[11px] font-bold text-emerald-600">₹{m.revenue.toLocaleString()}</p>
                  <p className="text-[10px] text-rose-500 font-mono">-₹{m.expense.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          MODALS & PRINTER VIEW
      ══════════════════════════════════════════════════════ */}



      {/* Record Payment Entry Modal */}
      <AnimatePresence>
        {isPaymentEntryOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 max-w-lg w-full space-y-4 text-slate-800"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-emerald-600" />
                  <h3 className="font-bold text-sm text-slate-800">Record Payment Entry & Issue Receipt</h3>
                </div>
                <button onClick={() => setIsPaymentEntryOpen(false)} className="text-slate-400 hover:text-slate-600 rounded-lg p-1">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleRecordPaymentSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Candidate / Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ABC Company"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Associated Invoice Ref</label>
                    <select
                      value={paymentInvoiceId}
                      onChange={(e) => {
                        setPaymentInvoiceId(e.target.value);
                        const found = invoices.find(i => i.id === e.target.value);
                        if (found) {
                          setClientName(found.studentName);
                          setPaymentAmount(found.amount);
                        }
                      }}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold text-slate-800"
                    >
                      <option value="">-- Choose Invoice --</option>
                      {invoices.map(i => (
                        <option key={i.id} value={i.id}>{i.id} - {i.studentName} (₹{i.amount})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Payment Method *</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold text-slate-800"
                    >
                      <option value="UPI Payment">UPI / QR Code</option>
                      <option value="Bank Transfer">Bank Transfer / NEFT / RTGS</option>
                      <option value="Credit/Debit Card">Credit / Debit Card</option>
                      <option value="Cash Entry">Cash Desk Entry</option>
                      <option value="Stripe Gateway">Stripe Gateway</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Amount Paid (₹ INR) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(Number(e.target.value))}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono text-slate-800 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Transaction ID / Reference</label>
                    <input
                      type="text"
                      placeholder="UPI/NEFT-9023412"
                      value={paymentTxnId}
                      onChange={(e) => setPaymentTxnId(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono text-slate-800"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsPaymentEntryOpen(false)}
                    className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md cursor-pointer transition-colors"
                  >
                    Log Payment & Issue Receipt
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Log Expense Voucher Modal */}
      <AnimatePresence>
        {isAddExpenseOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 max-w-md w-full space-y-4 text-slate-800"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <TrendingDown className="h-5 w-5 text-rose-600" />
                  <h3 className="font-bold text-sm text-slate-800">Log Operational Expense Voucher</h3>
                </div>
                <button onClick={() => setIsAddExpenseOpen(false)} className="text-slate-400 hover:text-slate-600 rounded-lg p-1">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleAddExpenseSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Expense Category *</label>
                  <select
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value as any)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold text-slate-800"
                  >
                    <option value="Office Rent">Office Rent & Facility</option>
                    <option value="Software SaaS">Software & SaaS Subscriptions</option>
                    <option value="Utilities & Bills">Utilities, Power & Fiber Net</option>
                    <option value="Marketing & Ads">Marketing, Ad Campaigns & Events</option>
                    <option value="Supplies & Maintenance">Office Supplies & Maintenance</option>
                    <option value="Other">Other Expenditures</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Description / Voucher Purpose *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. AWS Server Infrastructure Bill"
                    value={expDesc}
                    onChange={(e) => setExpDesc(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Amount (₹) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={expAmount}
                      onChange={(e) => setExpAmount(Number(e.target.value))}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-mono font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Payment Method</label>
                    <select
                      value={expMethod}
                      onChange={(e) => setExpMethod(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-semibold text-slate-800"
                    >
                      <option value="UPI / QR Code">UPI AutoPay</option>
                      <option value="Corporate Credit Card">Corporate Card</option>
                      <option value="Bank Wire">Bank Wire Transfer</option>
                      <option value="Cash Entry">Petty Cash</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsAddExpenseOpen(false)}
                    className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-md cursor-pointer transition-colors"
                  >
                    Log Expense Voucher
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Standalone Email Share Modal */}
      <ShareInvoiceModal
        isOpen={isShareModalOpen}
        onClose={() => {
          setIsShareModalOpen(false);
          setInvoiceToShare(null);
        }}
        invoice={invoiceToShare || selectedInvoice}
        currentUser={currentUser}
        currentRole={currentRole}
        initialDocMode={printModalMode}
        showToast={showToast}
      />

      {/* Luxury Branded Tax Invoice Modal fallback */}
      <TaxInvoiceModal
        isOpen={isPrintModalOpen}
        invoice={selectedInvoice}
        onClose={() => setIsPrintModalOpen(false)}
        showToast={showToast}
        initialMode={printModalMode}
        currentUser={currentUser}
        currentRole={currentRole}
      />
    </div>
  );
};
