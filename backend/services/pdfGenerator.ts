/**
 * Server-Side PDF Generator for Vellisii CRM Tax Invoices & Receipts
 * Produces standards-compliant PDF-1.4 documents without native binary dependencies.
 */

export interface InvoicePdfData {
  invoiceNumber?: string;
  id?: string;
  studentName?: string;
  clientEmail?: string;
  clientPhone?: string;
  clientAddress?: string;
  clientGstin?: string;
  date?: string;
  dueDate?: string;
  status?: string;
  paymentMethod?: string;
  subtotal?: number;
  taxRate?: number;
  taxAmount?: number;
  amount?: number;
  amountPaid?: number;
  balanceAmount?: number;
  items?: Array<{
    description: string;
    qty?: number;
    rate?: number;
    price?: number;
  }>;
}

function escapePdfText(text: string): string {
  if (!text) return '';
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ' '); // Keep printable ASCII
}

export function generateInvoicePdfBuffer(
  invoice: InvoicePdfData,
  docMode: 'invoice' | 'receipt' = 'invoice'
): Buffer {
  const isReceipt = docMode === 'receipt';
  const docTitle = isReceipt ? 'GST PAYMENT RECEIPT' : 'TAX INVOICE';
  const invNumber = invoice.invoiceNumber || invoice.id || 'VEL/INV/2026/001';
  const invDate = invoice.date || new Date().toISOString().split('T')[0];
  const clientName = invoice.studentName || 'Valued Client';
  const status = (invoice.status || 'Paid').toUpperCase();

  const subtotal = invoice.subtotal || invoice.amount || 0;
  const taxRate = invoice.taxRate ?? 18;
  const taxAmount = invoice.taxAmount ?? Math.round(subtotal * (taxRate / 100));
  const grandTotal = invoice.amount || (subtotal + taxAmount);
  const amountPaid = invoice.amountPaid ?? (status === 'PAID' ? grandTotal : 0);
  const balance = invoice.balanceAmount ?? Math.max(0, grandTotal - amountPaid);

  const rawItems = (invoice.items && invoice.items.length > 0)
    ? invoice.items
    : [{ description: 'Salon & Aesthetic Services / Course Tuition', qty: 1, rate: subtotal, price: subtotal }];

  // PDF Page Size: A4 = 595.28 x 841.89 points
  // Origin (0,0) is bottom-left
  const pageW = 595.28;
  const pageH = 841.89;

  let stream = '';

  // Background Header Banner (Dark Navy)
  stream += `0.06 0.09 0.16 rg\n`; // #0f172a
  stream += `0 740 ${pageW} 102 re f\n`;

  // Gold Accent Strip
  stream += `0.85 0.53 0.05 rg\n`; // #d97706
  stream += `0 736 ${pageW} 4 re f\n`;

  // Header Title
  stream += `BT\n`;
  stream += `/F2 16 Tf\n`; // Bold
  stream += `1 0.7 0.1 rg\n`; // Gold text
  stream += `40 805 Td (${escapePdfText('REVIVE UNISEX SALON & AESTHETIC HUB')}) Tj\n`;
  stream += `ET\n`;

  // Header Subtitle
  stream += `BT\n`;
  stream += `/F1 9 Tf\n`;
  stream += `0.8 0.85 0.9 rg\n`;
  stream += `40 790 Td (${escapePdfText('Vellisii Academy • Unit of Revive Unisex Salon and Aesthetic Hub')}) Tj\n`;
  stream += `40 777 Td (${escapePdfText('645, Opposite to Youth Hostel Road, A Sector, Naharlagun, Arunachal Pradesh - 791110')}) Tj\n`;
  stream += `40 764 Td (${escapePdfText('GSTIN: 12AAHFR7288N1Z4 • Phone: +91 94360 41234 • Email: enquiry@vellisii.com')}) Tj\n`;
  stream += `ET\n`;

  // Document Badge (Right Side)
  stream += `0.15 0.22 0.35 rg\n`;
  stream += `410 770 145 28 re f\n`;
  stream += `0.85 0.53 0.05 RG 1.5 w\n`;
  stream += `410 770 145 28 re S\n`;
  stream += `BT\n`;
  stream += `/F2 11 Tf\n`;
  stream += `1 0.85 0.3 rg\n`;
  stream += `420 780 Td (${escapePdfText(docTitle)}) Tj\n`;
  stream += `ET\n`;

  // Invoice Meta & Billed To Card (Background)
  stream += `0.97 0.98 0.99 rg\n`;
  stream += `40 620 515 95 re f\n`;
  stream += `0.88 0.91 0.94 RG 1 w\n`;
  stream += `40 620 515 95 re S\n`;

  // Left Column: Bill To
  stream += `BT\n`;
  stream += `/F2 9 Tf 0.45 0.52 0.6 rg\n`;
  stream += `55 698 Td (BILLED TO:) Tj\n`;
  stream += `/F2 12 Tf 0.08 0.12 0.2 rg\n`;
  stream += `55 683 Td (${escapePdfText(clientName)}) Tj\n`;
  stream += `/F1 9 Tf 0.3 0.35 0.4 rg\n`;
  if (invoice.clientEmail) {
    stream += `55 668 Td (${escapePdfText('Email: ' + invoice.clientEmail)}) Tj\n`;
  }
  if (invoice.clientPhone) {
    stream += `55 654 Td (${escapePdfText('Phone: ' + invoice.clientPhone)}) Tj\n`;
  }
  if (invoice.clientGstin) {
    stream += `55 640 Td (${escapePdfText('Client GSTIN: ' + invoice.clientGstin)}) Tj\n`;
  }
  stream += `ET\n`;

  // Right Column: Doc Meta
  stream += `BT\n`;
  stream += `/F2 9 Tf 0.45 0.52 0.6 rg\n`;
  stream += `360 698 Td (DOCUMENT DETAILS:) Tj\n`;
  stream += `/F1 9 Tf 0.2 0.25 0.3 rg\n`;
  stream += `360 683 Td (${escapePdfText(docTitle + ' No: #' + invNumber)}) Tj\n`;
  stream += `360 669 Td (${escapePdfText('Issue Date: ' + invDate)}) Tj\n`;
  stream += `360 655 Td (${escapePdfText('Payment Status: ' + status)}) Tj\n`;
  stream += `360 641 Td (${escapePdfText('Payment Method: ' + (invoice.paymentMethod || 'UPI / Bank Transfer'))}) Tj\n`;
  stream += `ET\n`;

  // Items Table Header
  const tableY = 580;
  stream += `0.1 0.15 0.25 rg\n`;
  stream += `40 ${tableY} 515 22 re f\n`;

  stream += `BT\n`;
  stream += `/F2 9 Tf 1 1 1 rg\n`;
  stream += `50 ${tableY + 6} Td (DESCRIPTION / SERVICE / COURSE) Tj\n`;
  stream += `330 ${tableY + 6} Td (QTY) Tj\n`;
  stream += `400 ${tableY + 6} Td (RATE INR) Tj\n`;
  stream += `480 ${tableY + 6} Td (AMOUNT INR) Tj\n`;
  stream += `ET\n`;

  // Items Rows
  let curY = tableY - 22;
  rawItems.forEach((it: any, index: number) => {
    const isEven = index % 2 === 0;
    if (isEven) {
      stream += `0.98 0.99 1 rg\n`;
      stream += `40 ${curY} 515 20 re f\n`;
    }
    // Bottom border
    stream += `0.9 0.92 0.95 RG 0.5 w\n`;
    stream += `40 ${curY} m 555 ${curY} l S\n`;

    const desc = escapePdfText(it.description || 'Service/Product');
    const qty = String(it.qty || 1);
    const rate = String((it.rate || it.price || 0).toLocaleString('en-IN'));
    const amt = String((it.price || ((it.rate || 0) * (it.qty || 1))).toLocaleString('en-IN'));

    stream += `BT\n`;
    stream += `/F1 9 Tf 0.15 0.2 0.25 rg\n`;
    stream += `50 ${curY + 5} Td (${desc}) Tj\n`;
    stream += `340 ${curY + 5} Td (${qty}) Tj\n`;
    stream += `405 ${curY + 5} Td (${rate}) Tj\n`;
    stream += `/F2 9 Tf\n`;
    stream += `485 ${curY + 5} Td (${amt}) Tj\n`;
    stream += `ET\n`;

    curY -= 20;
  });

  // Totals Section Box
  const totalsY = Math.max(curY - 15, 340);

  // Bank Info Box (Left side)
  stream += `0.96 0.97 0.98 rg\n`;
  stream += `40 ${totalsY - 90} 250 85 re f\n`;
  stream += `0.88 0.9 0.93 RG 1 w\n`;
  stream += `40 ${totalsY - 90} 250 85 re S\n`;

  stream += `BT\n`;
  stream += `/F2 9 Tf 0.2 0.4 0.65 rg\n`;
  stream += `50 ${totalsY - 20} Td (OFFICIAL BANK ACCOUNT DETAILS:) Tj\n`;
  stream += `/F1 8.5 Tf 0.2 0.25 0.3 rg\n`;
  stream += `50 ${totalsY - 35} Td (Bank: State Bank of India (SBI)) Tj\n`;
  stream += `50 ${totalsY - 48} Td (A/C Name: REVIVE UNISEX SALON & AESTHETIC HUB) Tj\n`;
  stream += `50 ${totalsY - 61} Td (A/C No: 44018792023  |  IFSC: SBIN0012976) Tj\n`;
  stream += `50 ${totalsY - 74} Td (Branch: SME Naharlagun Bazar Branch) Tj\n`;
  stream += `ET\n`;

  // Summary Totals (Right side)
  stream += `BT\n`;
  stream += `/F1 9 Tf 0.4 0.45 0.5 rg\n`;
  stream += `340 ${totalsY - 18} Td (Subtotal:) Tj\n`;
  stream += `340 ${totalsY - 33} Td (CGST (9%):) Tj\n`;
  stream += `340 ${totalsY - 48} Td (SGST (9%):) Tj\n`;
  stream += `/F2 11 Tf 0.08 0.12 0.2 rg\n`;
  stream += `340 ${totalsY - 68} Td (Grand Total:) Tj\n`;
  stream += `/F1 9 Tf 0.05 0.6 0.3 rg\n`;
  stream += `340 ${totalsY - 84} Td (Amount Paid:) Tj\n`;
  stream += `/F1 9 Tf 0.8 0.15 0.15 rg\n`;
  stream += `340 ${totalsY - 99} Td (Balance Due:) Tj\n`;
  stream += `ET\n`;

  // Summary Amounts (Aligned right)
  stream += `BT\n`;
  stream += `/F2 9 Tf 0.15 0.2 0.25 rg\n`;
  stream += `480 ${totalsY - 18} Td (INR ${subtotal.toLocaleString('en-IN')}) Tj\n`;
  stream += `480 ${totalsY - 33} Td (INR ${Math.round(taxAmount / 2).toLocaleString('en-IN')}) Tj\n`;
  stream += `480 ${totalsY - 48} Td (INR ${Math.round(taxAmount / 2).toLocaleString('en-IN')}) Tj\n`;
  stream += `/F2 12 Tf 0.85 0.45 0.05 rg\n`;
  stream += `480 ${totalsY - 68} Td (INR ${grandTotal.toLocaleString('en-IN')}) Tj\n`;
  stream += `/F2 9 Tf 0.05 0.6 0.3 rg\n`;
  stream += `480 ${totalsY - 84} Td (INR ${amountPaid.toLocaleString('en-IN')}) Tj\n`;
  stream += `/F2 9 Tf 0.8 0.15 0.15 rg\n`;
  stream += `480 ${totalsY - 99} Td (INR ${balance.toLocaleString('en-IN')}) Tj\n`;
  stream += `ET\n`;

  // Divider above footer
  stream += `0.85 0.88 0.9 RG 1 w\n`;
  stream += `40 120 m 555 120 l S\n`;

  // Signature Block (Right side)
  stream += `BT\n`;
  stream += `/F2 9 Tf 0.2 0.25 0.3 rg\n`;
  stream += `380 95 Td (For Revive Unisex Salon & Aesthetic Hub) Tj\n`;
  stream += `/F1 8 Tf 0.45 0.5 0.55 rg\n`;
  stream += `410 70 Td (Authorized Signatory) Tj\n`;
  stream += `ET\n`;

  // Footer Disclaimer
  stream += `BT\n`;
  stream += `/F1 8 Tf 0.55 0.6 0.65 rg\n`;
  stream += `40 45 Td (This is a computer-generated official document. No physical signature is required.) Tj\n`;
  stream += `40 32 Td (Thank you for choosing Vellisii Academy & Revive Unisex Salon and Aesthetic Hub.) Tj\n`;
  stream += `ET\n`;

  // Assemble PDF Object Structure
  const streamBytes = Buffer.from(stream, 'utf8');
  const streamLen = streamBytes.length;

  const objects: string[] = [
    `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj`,
    `2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj`,
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj`,
    `4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj`,
    `5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj`,
    `6 0 obj\n<< /Length ${streamLen} >>\nstream\n${stream}\nendstream\nendobj`,
  ];

  let body = '%PDF-1.4\n';
  const xref: number[] = [0];

  for (const obj of objects) {
    xref.push(body.length);
    body += obj + '\n';
  }

  const startXref = body.length;
  body += `xref\n0 ${xref.length}\n`;
  body += `0000000000 65535 f \n`;

  for (let i = 1; i < xref.length; i++) {
    const offset = String(xref[i]).padStart(10, '0');
    body += `${offset} 00000 n \n`;
  }

  body += `trailer\n<< /Size ${xref.length} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF\n`;

  return Buffer.from(body, 'binary');
}
