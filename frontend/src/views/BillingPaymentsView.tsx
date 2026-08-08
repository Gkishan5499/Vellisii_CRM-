import React, { useState, useEffect } from 'react';
import {
  IndianRupee, Clock, AlertCircle, Plus, Search, Filter, Download,
  Printer, FileText, CheckCircle2, CreditCard, Send, Mail, MessageSquare,
  X, Sparkles, Receipt, Calendar, ShieldCheck, ChevronRight, Trash2, MapPin, Phone,
  TrendingDown, TrendingUp, BarChart3, Wallet, Users, Briefcase, DollarSign,
  GraduationCap, Wrench, Package, UserCheck, Scissors, Crown, ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import { Invoice, InvoiceItem, Student, Customer, Employee, Teacher } from '../types';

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

  // Modals state
  const [isCreateInvoiceOpen, setIsCreateInvoiceOpen] = useState(false);
  const [isPaymentEntryOpen, setIsPaymentEntryOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [selectedPaymentReceipt, setSelectedPaymentReceipt] = useState<PaymentRecord | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Form state for creating Itemized Invoice
  const [clientName, setClientName] = useState('Sophia Reynolds');
  const [clientAddress, setClientAddress] = useState('742 Luxury Avenue, Suite 100');
  const [clientEmail, setClientEmail] = useState('sophia.reynolds@gmail.com');
  const [clientPhone, setClientPhone] = useState('+91 98765 11223');
  const [fromAddress, setFromAddress] = useState<string>('742 Luxury Avenue, Suite 100');
  const [fromEmail, setFromEmail] = useState<string>('billing@vellisii.com');
  const [fromGst, setFromGst] = useState<string>('27AABCV1234H1Z0');
  const [invCategory, setInvCategory] = useState<'Services' | 'Products' | 'Memberships' | 'Employees'>('Services');
  const [invDate, setInvDate] = useState(new Date().toISOString().split('T')[0]);
  const [invDueDate, setInvDueDate] = useState('2026-08-15');
  const [taxRate, setTaxRate] = useState<number>(18);
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [notes, setNotes] = useState<string>('Notes or payment details (optional)\nSaying things like thanks for your business! is also a good idea...');
  const [terms, setTerms] = useState<string>('Terms and conditions.');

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
  const revenueTotal = validCategorizedInvoices
    .filter((inv) => inv.status === 'Paid')
    .reduce((acc, curr) => acc + curr.amount, 0);
  const pendingTotal = validCategorizedInvoices
    .filter((inv) => inv.status === 'Pending')
    .reduce((acc, curr) => acc + curr.amount, 0);
  const overdueTotal = validCategorizedInvoices
    .filter((inv) => inv.status === 'Overdue')
    .reduce((acc, curr) => acc + curr.amount, 0);
  const totalPaymentsCollected = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalExpensesAmount = expenses.reduce((acc, e) => acc + e.amount, 0);

  const filteredInvoices = validCategorizedInvoices.filter(inv => {
    const matchesSearch =
      inv.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (inv.clientCompany && inv.clientCompany.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = selectedStatus === 'All' || inv.status === selectedStatus;
    const matchesCategory = selectedCategory === 'All' || inv.category === selectedCategory;
    return matchesSearch && matchesStatus && matchesCategory;
  });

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

    if (field === 'hours' || field === 'rate') {
      const h = field === 'hours' ? Number(value) : (item.hours || 0);
      const r = field === 'rate' ? Number(value) : (item.rate || 0);
      item.price = h * r;
    }

    updated[index] = item;
    setLineItems(updated);
  };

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

    onAddInvoice({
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
      status: 'Pending',
      items: lineItems,
      logoUrl: logoUrl || undefined,
      fromAddress: fromAddress || undefined,
      fromEmail: fromEmail || undefined,
      fromGst: fromGst || undefined,
      notes: notes || undefined,
      terms: terms || undefined
    });

    setIsCreateInvoiceOpen(false);
    setActiveTab('invoices');
    showToast('Invoice Generated', `Issued itemized invoice to ${clientName} totaling ₹${calculatedGrandTotal.toLocaleString()} (Incl. ${taxRate}% GST).`, 'success');
  };

  const handleRecordPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !paymentAmount) {
      showToast('Validation Error', 'Candidate Name and Payment Amount are required.', 'error');
      return;
    }

    const selectedInv = invoices.find(i => i.id === paymentInvoiceId);
    const invoiceNum = selectedInv ? selectedInv.id : `INV-${Math.floor(100000 + Math.random() * 900000)}`;

    onRecordPayment({
      invoiceNumber: invoiceNum,
      studentName: clientName,
      amount: Number(paymentAmount),
      method: paymentMethod,
      date: new Date().toISOString().split('T')[0],
      transactionId: paymentTxnId || `TXN-${Date.now()}`,
      notes: paymentNotes || 'Payment recorded via Billing & Payments module',
      recordedBy: 'Finance Staff'
    });

    setIsPaymentEntryOpen(false);
    setPaymentTxnId('');
    setPaymentNotes('');
    showToast('Payment Recorded', `Payment entry of ₹${paymentAmount} logged successfully.`, 'success');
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
    switch (activeTab) {
      case 'fees': return 'Student Fees & Tuition Management';
      case 'invoices': return 'Itemized Invoices & Billing Statements';
      case 'payments': return 'Payment Receipts & Collection Ledger';
      case 'expenses': return 'Operational Expenses & Outflows';
      case 'salary': return 'Faculty & Staff Payroll / Salary Register';
      case 'reports': return 'Financial Intelligence & Profitability';
      default: return 'Finance & Accounting Hub';
    }
  };

  const getHeaderSubtitle = () => {
    switch (activeTab) {
      case 'fees': return 'Manage student fee allocation, tuition schedules, dues tracking, and payment reminders.';
      case 'invoices': return 'Generate itemized bills, track billing statements, and export digital PDF invoices in Rupees (₹).';
      case 'payments': return 'Real-time payment receipt log, transaction ID verification, and digital channel analytics.';
      case 'expenses': return 'Track office rent, software SaaS, utilities, and operational vouchers with instant logging.';
      case 'salary': return 'Faculty & staff monthly salary disbursal register, tax deductions, and pay slip slips.';
      case 'reports': return 'Revenue vs Expense analytics, cashflow surplus, profitability report, and financial exports.';
      default: return 'Centralized financial management portal.';
    }
  };

  return (
    <div className="space-y-6 text-xs animate-fade-in">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800">
              {getHeaderTitle()}
            </h1>
            <p className="text-slate-500 text-xs mt-0.5">
              {getHeaderSubtitle()}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {activeTab === 'expenses' && (
            <button
              onClick={() => setIsAddExpenseOpen(true)}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Log Expense Voucher</span>
            </button>
          )}
          <button
            onClick={() => setIsPaymentEntryOpen(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5"
          >
            <CreditCard className="w-4 h-4" />
            <span>Record Payment Entry</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('invoices');
              setIsCreateInvoiceOpen(!isCreateInvoiceOpen);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>{isCreateInvoiceOpen ? 'View Statements List' : 'Create Itemized Invoice'}</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Settled Fees & Revenue</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-800 mt-2">₹{revenueTotal.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500 mt-1">Paid in full</div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Pending Dues</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-800 mt-2">₹{pendingTotal.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500 mt-1">Awaiting client payment</div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Total Operational Expenses</span>
            <TrendingDown className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-extrabold text-rose-600 mt-2">₹{totalExpensesAmount.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500 mt-1">{expenses.length} logged vouchers</div>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>Total Collections</span>
            <Sparkles className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-blue-600 mt-2">₹{totalPaymentsCollected.toLocaleString()}</div>
          <div className="text-[11px] text-slate-500 mt-1">{payments.length} receipts logged</div>
        </div>
      </div>

      {/* Finance Navigation Sub-Tabs Bar */}
      <div className="bg-white border border-slate-200/80 p-3 rounded-2xl shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex bg-slate-100 p-1 rounded-xl overflow-x-auto max-w-full">
          {[
            { id: 'fees', label: 'Fees', icon: CreditCard },
            { id: 'invoices', label: 'Invoices', icon: FileText },
            { id: 'payments', label: 'Payments', icon: Wallet },
            { id: 'expenses', label: 'Expenses', icon: TrendingDown },
            { id: 'salary', label: 'Salary', icon: IndianRupee },
            { id: 'reports', label: 'Reports', icon: BarChart3 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${isActive ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search Input for Invoices & Payments */}
        {(activeTab === 'invoices' || activeTab === 'payments' || activeTab === 'fees') && (
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search ref, candidate or status..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>
        )}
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
        <div className="space-y-4">
          {/* Sub-Navigation Bar to switch between Form and Statements List */}
          <div className="flex flex-wrap items-center justify-between bg-slate-100/90 p-1.5 rounded-2xl border border-slate-200/80 gap-2 mb-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsCreateInvoiceOpen(false)}
                className={`px-4 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center gap-2 ${!isCreateInvoiceOpen
                    ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
              >
                <FileText className="w-4 h-4 text-blue-600" />
                <span>Billing Statements List ({validCategorizedInvoices.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setIsCreateInvoiceOpen(true)}
                className={`px-4 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center gap-2 ${isCreateInvoiceOpen
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                  }`}
              >
                <Plus className="w-4 h-4" />
                <span>Create New Itemized Invoice</span>
              </button>
            </div>
            {isCreateInvoiceOpen && (
              <button
                type="button"
                onClick={() => setIsCreateInvoiceOpen(false)}
                className="text-slate-500 hover:text-slate-800 text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-slate-200/60 transition-all flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Back to Statements List
              </button>
            )}
          </div>

          {/* Render Form OR Statements List separately */}
          {isCreateInvoiceOpen ? (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white border border-blue-200 rounded-2xl shadow-sm p-6 space-y-4 text-slate-800"
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-blue-600" />
                  <h3 className="font-extrabold text-base text-slate-800">Generate Itemized Invoice & Bill</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreateInvoiceOpen(false)}
                  className="text-slate-500 hover:text-slate-700 rounded-lg p-1 cursor-pointer flex items-center gap-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 px-2.5 py-1"
                >
                  <X className="h-4 w-4" /> Close Form
                </button>
              </div>

              <form onSubmit={handleCreateInvoiceSubmit} className="space-y-4 text-xs">
                {/* Top Logo Upload & From Address Section */}
                <div className="bg-slate-50/70 p-4 rounded-xl border border-dashed border-slate-300 space-y-4">
                  <div>
                    <label className="block font-bold text-emerald-800 text-xs mb-1">Company / Brand Logo</label>
                    {logoUrl ? (
                      <div className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-slate-200 shadow-xs max-w-md">
                        <img src={logoUrl} alt="Logo" className="h-12 w-auto max-w-[140px] object-contain rounded-md" />
                        <div>
                          <p className="text-xs font-bold text-slate-800">Uploaded Logo</p>
                          <button
                            type="button"
                            onClick={() => setLogoUrl('')}
                            className="text-[11px] text-rose-600 font-bold hover:underline cursor-pointer"
                          >
                            Remove Logo
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-3 bg-white hover:bg-emerald-50/20 transition-all cursor-pointer text-center group max-w-md">
                        <Sparkles className="w-5 h-5 text-slate-400 group-hover:text-emerald-600 transition-colors mb-1" />
                        <span className="text-xs font-bold text-blue-600 group-hover:text-emerald-700">Upload logo file <span className="text-slate-500 font-normal">(PNG/JPG)</span></span>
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
                    <label className="block font-bold text-emerald-800 text-xs mb-1.5">From / Billing Company Details</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-600 text-[11px] mb-1">Address *</label>
                        <input
                          type="text"
                          value={fromAddress}
                          onChange={(e) => setFromAddress(e.target.value)}
                          placeholder="742 Luxury Avenue, Suite 100"
                          className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium text-xs text-slate-800 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-600 text-[11px] mb-1">Email *</label>
                        <input
                          type="email"
                          value={fromEmail}
                          onChange={(e) => setFromEmail(e.target.value)}
                          placeholder="billing@vellisii.com"
                          className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium text-xs text-slate-800 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-600 text-[11px] mb-1">GST No / Tax ID *</label>
                        <input
                          type="text"
                          value={fromGst}
                          onChange={(e) => setFromGst(e.target.value)}
                          placeholder="27AABCV1234H1Z0"
                          className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium text-xs text-slate-800 bg-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Category Selection Cards */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Select Salon Invoice Category *</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: 'Services', label: 'Salon Services', icon: Scissors, desc: 'Hair, Facials, Spa & Nails' },
                      { id: 'Products', label: 'Retail Products', icon: ShoppingBag, desc: 'Professional Hair & Skincare' },
                      { id: 'Memberships', label: 'Memberships', icon: Crown, desc: 'VIP Club & Spa Passes' },
                      { id: 'Employees', label: 'Stylist Payouts', icon: Briefcase, desc: 'Commissions & Claims' },
                    ].map((item) => {
                      const Icon = item.icon;
                      const isSel = invCategory === item.id;
                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => handleCategoryChange(item.id as any)}
                          className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${isSel
                              ? 'bg-blue-50/80 border-blue-500 ring-2 ring-blue-200 text-blue-900 shadow-xs'
                              : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600'
                            }`}
                        >
                          <div className="flex items-center gap-2 font-bold text-xs">
                            <Icon className={`w-4 h-4 ${isSel ? 'text-blue-600' : 'text-slate-500'}`} />
                            <span>{item.label}</span>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5">{item.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Entity Fields & Dates adapted for category */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {invCategory === 'Employees' ? (
                    <div>
                      <label className="block font-bold text-slate-600 mb-1">Select Stylist / Therapist *</label>
                      <select
                        value={clientName}
                        onChange={(e) => {
                          const selectedName = e.target.value;
                          setClientName(selectedName);
                          const matched = (employees as any[])?.concat(teachers as any[])?.find(emp => emp.name === selectedName);
                          if (matched && matched.email) setClientEmail(matched.email);
                        }}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold text-slate-800 bg-slate-50/50"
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
                      <label className="block font-bold text-slate-600 mb-1">
                        {invCategory === 'Memberships' ? 'VIP Member Name *' : invCategory === 'Products' ? 'Customer / Buyer Name *' : 'Salon Guest Name *'}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={invCategory === 'Memberships' ? 'e.g. Natasha Kapoor' : invCategory === 'Products' ? 'e.g. Aria Sharma' : 'e.g. Sophia Reynolds'}
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium text-slate-800 focus:border-blue-500 bg-slate-50/50"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Billing Email *</label>
                    <input
                      type="email"
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium text-slate-800 focus:border-blue-500 bg-slate-50/50"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Tax Rate (GST)</label>
                    <select
                      value={taxRate}
                      onChange={(e) => setTaxRate(Number(e.target.value))}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-bold text-slate-800 bg-slate-50/50"
                    >
                      <option value={0}>0% (Tax Exempt)</option>
                      <option value={5}>5% GST (Essential Cosmetics)</option>
                      <option value={12}>12% GST</option>
                      <option value={18}>18% GST (Standard Salon Services)</option>
                      <option value={28}>28% GST (Luxury Spa)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Issue Date</label>
                    <input
                      type="date"
                      value={invDate}
                      onChange={(e) => setInvDate(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium text-slate-800 bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Due Date</label>
                    <input
                      type="date"
                      value={invDueDate}
                      onChange={(e) => setInvDueDate(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 outline-none font-medium text-slate-800 bg-slate-50/50"
                    />
                  </div>
                </div>

                {/* Category-tailored Line items section */}
                <div className="space-y-2 pt-1 border-t border-slate-100">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <label className="font-bold text-slate-800 text-xs">
                      {invCategory === 'Services' && 'Beauty & Salon Treatment Line Items *'}
                      {invCategory === 'Products' && 'Retail Products & Skincare Line Items *'}
                      {invCategory === 'Memberships' && 'VIP Club & Package Line Items *'}
                      {invCategory === 'Employees' && 'Stylist Commission & Bonus Line Items *'}
                    </label>

                    {/* Preset Quick Add Buttons tailored per Category */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {invCategory === 'Services' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleAddPresetItem('Balayage & Hair Color Glossing', 1, 7500)}
                            className="text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2 py-1 rounded-md border border-emerald-200"
                          >
                            + Hair Color (₹7,500)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddPresetItem('HydraFacial Skin Glow Therapy', 1, 4500)}
                            className="text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2 py-1 rounded-md border border-emerald-200"
                          >
                            + HydraFacial (₹4,500)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddPresetItem('Gel Manicure & Deluxe Pedicure Spa', 1, 2500)}
                            className="text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2 py-1 rounded-md border border-emerald-200"
                          >
                            + Mani/Pedi (₹2,500)
                          </button>
                        </>
                      )}
                      {invCategory === 'Products' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleAddPresetItem('Kerastase Elixir Ultime Hair Serum', 1, 3800)}
                            className="text-[10px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-2 py-1 rounded-md border border-amber-200"
                          >
                            + Hair Serum (₹3,800)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddPresetItem('Dermalogica Daily Microfoliant Cleanser', 1, 2200)}
                            className="text-[10px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-2 py-1 rounded-md border border-amber-200"
                          >
                            + Face Cleanser (₹2,200)
                          </button>
                        </>
                      )}
                      {invCategory === 'Memberships' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleAddPresetItem('Annual Diamond VIP Spa & Hair Pass', 1, 30000)}
                            className="text-[10px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 px-2 py-1 rounded-md border border-purple-200"
                          >
                            + Annual VIP Pass (₹30,000)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddPresetItem('Luxury Deluxe Bridal Glow Package', 1, 18000)}
                            className="text-[10px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 px-2 py-1 rounded-md border border-purple-200"
                          >
                            + Bridal Pack (₹18,000)
                          </button>
                        </>
                      )}
                      {invCategory === 'Employees' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleAddPresetItem('Stylist Service Commission Payout', 1, 15000)}
                            className="text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded-md border border-blue-200"
                          >
                            + Stylist Commission (₹15,000)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddPresetItem('Product Sales Incentive Bonus', 1, 5000)}
                            className="text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded-md border border-blue-200"
                          >
                            + Bonus (₹5,000)
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={handleAddLineItem}
                        className="text-blue-600 hover:text-blue-800 font-bold text-xs flex items-center gap-1 cursor-pointer bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Custom Service
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {lineItems.map((item, idx) => (
                      <div key={idx} className="flex gap-2 items-center bg-slate-50/80 p-2 border border-slate-200 rounded-xl">
                        <input
                          type="text"
                          placeholder={
                            invCategory === 'Services' ? 'Treatment / Service Name (e.g. Hair Spa, Facial)' :
                              invCategory === 'Products' ? 'Product Name (e.g. Serum, Shampoo)' :
                                invCategory === 'Memberships' ? 'Membership / Package Name' : 'Commission / Claim Description'
                          }
                          value={item.description}
                          onChange={(e) => handleUpdateLineItem(idx, 'description', e.target.value)}
                          className="flex-1 border border-slate-200 bg-white rounded-lg px-2.5 py-1.5 outline-none text-xs font-medium"
                        />
                        <input
                          type="number"
                          placeholder="Qty"
                          min="1"
                          value={item.hours || 1}
                          onChange={(e) => handleUpdateLineItem(idx, 'hours', e.target.value)}
                          className="w-16 border border-slate-200 bg-white rounded-lg px-2 py-1.5 outline-none text-xs text-center font-mono"
                        />
                        <input
                          type="number"
                          placeholder="Price (₹)"
                          min="0"
                          value={item.rate || 0}
                          onChange={(e) => handleUpdateLineItem(idx, 'rate', e.target.value)}
                          className="w-24 border border-slate-200 bg-white rounded-lg px-2 py-1.5 outline-none text-xs text-right font-mono"
                        />
                        <span className="w-24 text-right font-bold font-mono text-slate-800 text-xs">
                          ₹{(item.price || 0).toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveLineItem(idx)}
                          className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notes & Terms Textareas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                  <div>
                    <label className="block font-bold text-emerald-800 text-xs mb-1">Notes</label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Notes or payment details (optional)... Saying things like thanks for your business! is also a good idea..."
                      className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs text-slate-700 bg-slate-50/50 focus:bg-white focus:border-emerald-500 transition-all font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-emerald-800 text-xs mb-1">Terms</label>
                    <textarea
                      rows={3}
                      value={terms}
                      onChange={(e) => setTerms(e.target.value)}
                      placeholder="Terms and conditions..."
                      className="w-full border border-slate-200 rounded-xl p-3 outline-none text-xs text-slate-700 bg-slate-50/50 focus:bg-white focus:border-emerald-500 transition-all font-medium"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-3 border-t border-slate-100">
                  <div className="space-y-0.5 text-xs text-slate-600">
                    <div>Subtotal: <span className="font-mono font-bold text-slate-800">₹{calculatedSubtotal.toLocaleString()}</span></div>
                    <div>Tax / GST ({taxRate}%): <span className="font-mono font-bold text-slate-800">+₹{calculatedTaxAmount.toLocaleString()}</span></div>
                    <div className="text-xs font-extrabold text-slate-900">Total Amount: <span className="font-mono text-blue-700 font-extrabold text-sm">₹{calculatedGrandTotal.toLocaleString()}</span></div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsCreateInvoiceOpen(false)}
                      className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md cursor-pointer transition-colors text-xs"
                    >
                      Issue Invoice & Dispatch
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex flex-wrap justify-between items-center gap-3 bg-slate-50/50">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span>Beauty & Salon Billing Statements</span>
                </h3>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center bg-slate-200/60 p-0.5 rounded-xl text-xs">
                    {['All', 'Services', 'Products', 'Memberships', 'Employees'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-2.5 py-1 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer ${selectedCategory === cat
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                          }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    {['All', 'Paid', 'Pending', 'Overdue'].map((status) => (
                      <button
                        key={status}
                        onClick={() => setSelectedStatus(status)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${selectedStatus === status
                            ? 'bg-slate-900 text-white shadow-xs'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                          }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      <th className="py-3 px-4">Invoice Ref</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Client / Candidate</th>
                      <th className="py-3 px-4">Issue Date</th>
                      <th className="py-3 px-4">Due Date</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredInvoices.map((inv) => {
                      const cat = inv.category || 'Services';
                      const catBadgeStyle =
                        cat === 'Services' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          cat === 'Products' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            cat === 'Memberships' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                              'bg-blue-50 text-blue-700 border-blue-200';

                      return (
                        <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-4 font-mono font-bold text-blue-600">{inv.id}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${catBadgeStyle}`}>
                              {cat}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-bold text-slate-800">{inv.studentName}</p>
                            <p className="text-[10px] text-slate-400">{inv.clientEmail || 'Salon Guest'}</p>
                          </td>
                          <td className="py-3 px-4 text-slate-600 font-mono">{inv.date}</td>
                          <td className="py-3 px-4 text-slate-600 font-mono">{inv.dueDate}</td>
                          <td className="py-3 px-4 font-bold text-slate-900">₹{inv.amount.toLocaleString()}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(inv.status)}`}>
                              {inv.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right space-x-2">
                            <button
                              onClick={() => {
                                setSelectedInvoice(inv);
                                setIsPrintModalOpen(true);
                              }}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[11px] font-bold cursor-pointer transition-all inline-flex items-center gap-1"
                            >
                              <Printer className="w-3 h-3" /> View/Print
                            </button>
                            <button
                              onClick={() => downloadPDFInvoiceMock(inv)}
                              className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 rounded-lg text-[11px] font-bold cursor-pointer transition-all inline-flex items-center gap-1"
                            >
                              <Download className="w-3 h-3" /> Download
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to delete invoice ${inv.id}?`)) {
                                  if (onDeleteInvoice) {
                                    onDeleteInvoice(inv.id);
                                  } else {
                                    showToast('Invoice Deleted', `Removed invoice Ref: ${inv.id}`, 'info');
                                  }
                                }
                              }}
                              className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 rounded-lg text-[11px] font-bold cursor-pointer transition-all inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" /> Delete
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
        </div>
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

      {/* Invoice Printable View Modal */}
      <AnimatePresence>
        {isPrintModalOpen && selectedInvoice && (
          <div className="print-modal-overlay fixed inset-0 z-[70] flex justify-center items-start p-4 sm:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
            <div className="printable-area bg-white border border-slate-300 rounded-2xl shadow-2xl p-6 sm:p-8 print:p-0 max-w-3xl w-full text-slate-900 font-sans my-6 sm:my-10 relative max-h-[90vh] overflow-y-auto print:max-h-none print:overflow-visible">
              {/* Executive Header Redesign */}
              <div className="border-b-2 border-slate-900 pb-4 mb-4 print:pb-3 print:mb-3">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  {/* Left: Brand Identity & Billing Company Info */}
                  <div className="flex items-start gap-4">
                    {selectedInvoice.logoUrl ? (
                      <img src={selectedInvoice.logoUrl} alt="Logo" className="h-14 w-auto max-w-[150px] object-contain rounded-lg shrink-0 border border-slate-200 p-1" />
                    ) : logoUrl ? (
                      <img src={logoUrl} alt="Uploaded Logo" className="h-14 w-auto max-w-[150px] object-contain rounded-lg shrink-0 border border-slate-200 p-1" />
                    ) : (
                      <div className="h-14 w-14 bg-gradient-to-tr from-blue-900 via-blue-800 to-indigo-900 text-white rounded-xl flex items-center justify-center shrink-0 shadow-md border border-blue-700/50">
                        <GraduationCap className="h-8 w-8 text-white" />
                      </div>
                    )}
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-xl font-black text-blue-950 tracking-tight">VELLISII CRM SYSTEM</h2>
                        <span className="bg-blue-100 text-blue-900 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md tracking-wider">
                          {selectedInvoice.category || 'Services'}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-500">Official Bill & Itemized Statement</p>
                      <p className="text-[11px] text-slate-600 font-medium leading-relaxed mt-1">
                        📍 {selectedInvoice.fromAddress || fromAddress || '742 Luxury Avenue, Suite 100'}
                      </p>
                      <p className="text-[11px] text-slate-600 font-medium">
                        ✉️ {selectedInvoice.fromEmail || fromEmail || 'billing@vellisii.com'} • <span className="font-semibold text-slate-700">GSTIN:</span> {selectedInvoice.fromGst || fromGst || '27AABCV1234H1Z0'}
                      </p>
                    </div>
                  </div>

                  {/* Right: Invoice Reference Badge Box */}
                  <div className="w-full sm:w-auto bg-slate-50 p-3.5 rounded-xl border border-slate-200 shrink-0 text-left sm:text-right">
                    <p className="text-[10px] font-black uppercase text-blue-900 tracking-wider">TAX INVOICE</p>
                    <p className="text-base font-black font-mono text-blue-950 tracking-tight whitespace-nowrap my-0.5">
                      {selectedInvoice.id || selectedInvoice.invoiceNumber}
                    </p>
                    <div className="text-[11px] text-slate-600 space-y-0.5">
                      <p><span className="font-semibold text-slate-500">Issue Date:</span> {selectedInvoice.date}</p>
                      <p><span className="font-semibold text-slate-500">Due Date:</span> {selectedInvoice.dueDate}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Billed To & Payment Status Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 print:mb-3 print:gap-3 text-xs">
                <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200">
                  <p className="font-extrabold text-blue-900 uppercase text-[10px] tracking-wider mb-1">BILLED TO / CLIENT:</p>
                  <p className="font-black text-sm text-slate-900">{selectedInvoice.studentName}</p>
                  {selectedInvoice.clientCompany && (
                    <p className="text-xs font-bold text-slate-700 mt-0.5">{selectedInvoice.clientCompany}</p>
                  )}
                  <div className="mt-1.5 space-y-0.5 text-[11px] text-slate-600 font-medium">
                    <p>✉️ {selectedInvoice.clientEmail || 'client@vellisii.com'}</p>
                    <p>📞 {selectedInvoice.clientPhone || '+91 98765 43210'}</p>
                    {selectedInvoice.clientAddress && (
                      <p>📍 {selectedInvoice.clientAddress}</p>
                    )}
                  </div>
                </div>

                <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200 flex flex-col justify-between items-start sm:items-end text-left sm:text-right">
                  <div>
                    <p className="font-extrabold text-blue-900 uppercase text-[10px] tracking-wider mb-1">PAYMENT STATUS:</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border shadow-2xs ${getStatusBadgeClass(selectedInvoice.status)}`}>
                      {selectedInvoice.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium mt-2">
                    <p>Payment Term: Net 15 Days</p>
                    <p className="font-bold text-slate-700">Due: {selectedInvoice.dueDate}</p>
                  </div>
                </div>
              </div>

              {/* Itemized Table */}
              <div className="overflow-hidden rounded-xl border border-slate-200 mb-4 print:mb-3">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-wider">
                      <th className="py-2.5 px-3 print:py-2">Description</th>
                      <th className="py-2.5 px-3 print:py-2 text-center">Qty / Hours</th>
                      <th className="py-2.5 px-3 print:py-2 text-right">Rate</th>
                      <th className="py-2.5 px-3 print:py-2 text-right">Total Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {selectedInvoice.items && selectedInvoice.items.length > 0 ? (
                      selectedInvoice.items.map((item, idx) => (
                        <tr key={idx} className={idx % 2 === 1 ? 'bg-slate-50/50' : ''}>
                          <td className="py-2.5 px-3 print:py-1.5 font-semibold text-slate-800">{item.description}</td>
                          <td className="py-2.5 px-3 print:py-1.5 text-center font-mono font-medium">{item.hours || 1}</td>
                          <td className="py-2.5 px-3 print:py-1.5 text-right font-mono text-slate-700">₹{(item.rate || item.price).toLocaleString()}</td>
                          <td className="py-2.5 px-3 print:py-1.5 text-right font-mono font-bold text-slate-900">₹{item.price.toLocaleString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="py-2.5 px-3 print:py-1.5 font-semibold text-slate-800">Academic Program Tuition / Service Fee</td>
                        <td className="py-2.5 px-3 print:py-1.5 text-center font-mono font-medium">1</td>
                        <td className="py-2.5 px-3 print:py-1.5 text-right font-mono text-slate-700">₹{selectedInvoice.amount.toLocaleString()}</td>
                        <td className="py-2.5 px-3 print:py-1.5 text-right font-mono font-bold text-slate-900">₹{selectedInvoice.amount.toLocaleString()}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Calculation Totals */}
              {(() => {
                const itemsSubtotal = selectedInvoice.subtotal ?? (
                  selectedInvoice.items && selectedInvoice.items.length > 0
                    ? selectedInvoice.items.reduce((sum, item) => sum + (item.price || 0), 0)
                    : selectedInvoice.amount
                );
                const currentTaxRate = selectedInvoice.taxRate ?? 18;
                const currentTaxAmount = selectedInvoice.taxAmount ?? Math.round(itemsSubtotal * (currentTaxRate / 100));
                const grandTotal = selectedInvoice.amount && selectedInvoice.amount !== itemsSubtotal
                  ? selectedInvoice.amount
                  : (itemsSubtotal + currentTaxAmount);

                return (
                  <div className="space-y-4 print:space-y-3">
                    <div className="flex flex-col items-end space-y-2">
                      <div className="flex justify-between w-72 text-xs font-semibold text-slate-600 px-1">
                        <span>SUBTOTAL:</span>
                        <span className="font-mono text-slate-900 font-bold">₹{itemsSubtotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between w-72 text-xs font-semibold text-slate-600 px-1">
                        <span>TAX / GST ({currentTaxRate}%):</span>
                        <span className="font-mono text-slate-900 font-bold">₹{currentTaxAmount.toLocaleString()}</span>
                      </div>
                      <div className="bg-blue-950 text-white p-3.5 rounded-xl flex justify-between items-center w-72 shadow-md">
                        <span className="text-xs font-black uppercase tracking-wider">TOTAL AMOUNT:</span>
                        <span className="font-mono text-xl font-black text-amber-300">₹{grandTotal.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Notes & Terms & Conditions Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                        <p className="font-black text-blue-900 text-[11px] uppercase tracking-wider mb-1">Notes</p>
                        <p className="text-slate-600 whitespace-pre-line text-[11px] leading-relaxed">
                          {selectedInvoice.notes || notes || 'Thank you for your business! Please retain this itemized bill statement for tax & accounting records.'}
                        </p>
                      </div>
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                        <p className="font-black text-blue-900 text-[11px] uppercase tracking-wider mb-1">Terms & Conditions</p>
                        <p className="text-slate-600 whitespace-pre-line text-[11px] leading-relaxed">
                          {selectedInvoice.terms || terms || 'Payment is due within 15 days from invoice date. Late payments are subject to a 2% interest rate per month.'}
                        </p>
                      </div>
                    </div>

                    {/* Bank Remittance & Authorized Signatory */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 text-xs">
                      <div className="bg-blue-50/60 p-3.5 rounded-xl border border-blue-200/80">
                        <p className="font-black text-blue-900 text-[11px] mb-1.5 uppercase tracking-wider">Bank Transfer & Remittance</p>
                        <div className="space-y-0.5 text-[11px]">
                          <p className="text-slate-700 font-bold">Bank Name: <span className="font-normal text-slate-600">HDFC Bank Ltd</span></p>
                          <p className="text-slate-700 font-bold">A/C Name: <span className="font-normal text-slate-600">Vellisii CRM Solutions Pvt Ltd</span></p>
                          <p className="text-slate-700 font-bold">A/C Number: <span className="font-mono font-normal text-slate-600">9988 4411 2233</span></p>
                          <p className="text-slate-700 font-bold">IFSC / SWIFT: <span className="font-mono font-normal text-slate-600">HDFC0001234</span></p>
                        </div>
                      </div>
                      <div className="flex flex-col justify-end items-end p-3 text-right">
                        <div className="w-40 border-b-2 border-slate-800 mb-1.5"></div>
                        <p className="font-black text-slate-900 text-xs">Authorized Signatory</p>
                        <p className="text-slate-500 text-[10px] font-semibold">Vellisii CRM Finance Dept.</p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="flex justify-between items-center pt-4 border-t border-slate-200 print:hidden">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> Print Document
                </button>
                <button
                  onClick={() => setIsPrintModalOpen(false)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-100 font-bold text-xs rounded-xl text-slate-700 cursor-pointer"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
