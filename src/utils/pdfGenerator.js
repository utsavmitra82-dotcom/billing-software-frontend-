import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDateTime, formatPdfCurrency } from './formatters';

function buildBillPdfDocument(bill, shopInfo) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const currency = shopInfo.currency || '₹';

  // Header Banner
  doc.setFillColor(5, 150, 105); // Emerald 600
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(shopInfo.shopName || 'Medical Store', margin, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const subLines = [];
  if (shopInfo.address) subLines.push(shopInfo.address);
  const contactParts = [];
  if (shopInfo.phone) contactParts.push(`Ph: ${shopInfo.phone}`);
  if (shopInfo.dlNumber) contactParts.push(`DL No: ${shopInfo.dlNumber}`);
  if (shopInfo.gstNumber) contactParts.push(`GSTIN: ${shopInfo.gstNumber}`);
  if (contactParts.length > 0) subLines.push(contactParts.join('  |  '));

  subLines.forEach((line, idx) => {
    doc.text(line, margin, 21 + idx * 5);
  });

  // Invoice Label on top right
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('TAX INVOICE / BILL', pageWidth - margin, 14, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Invoice No: ${bill.invoiceNo}`, pageWidth - margin, 21, {
    align: 'right',
  });
  doc.text(
    `Date: ${formatDateTime(bill.createdAt)}`,
    pageWidth - margin,
    26,
    { align: 'right' }
  );

  // Customer Details Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, 42, pageWidth - margin * 2, 24, 2, 2, 'FD');

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('BILLED TO (CUSTOMER DETAILS)', margin + 4, 48.5);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(bill.customerName, margin + 4, 55.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Phone: ${bill.customerPhone}`, margin + 4, 61.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Items: ${bill.items.reduce((sum, item) => sum + item.quantity, 0)} units (${bill.items.length} medicines)`,
    pageWidth - margin - 4,
    55.5,
    { align: 'right' }
  );

  // Medicines Table
  const tableRows = bill.items.map((item, idx) => [
    String(idx + 1),
    item.name,
    item.unit || 'Strip',
    formatPdfCurrency(item.price, currency),
    String(item.quantity),
    formatPdfCurrency(item.total, currency),
  ]);

  autoTable(doc, {
    startY: 73,
    margin: { left: margin, right: margin },
    head: [['#', 'Medicine Name', 'Unit', 'Rate', 'Qty', 'Amount']],
    body: tableRows,
    theme: 'striped',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9.5,
      halign: 'left',
    },
    bodyStyles: {
      fontSize: 9.5,
      textColor: [30, 41, 59],
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 28 },
      3: { cellWidth: 26, halign: 'right' },
      4: { cellWidth: 16, halign: 'center' },
      5: { cellWidth: 30, halign: 'right', fontStyle: 'bold' },
    },
    didParseCell(data) {
      if (data.section === 'head') {
        if (data.column.index === 0 || data.column.index === 4) {
          data.cell.styles.halign = 'center';
        } else if (data.column.index === 3 || data.column.index === 5) {
          data.cell.styles.halign = 'right';
        }
      }
    },
  });

  // Totals Summary Box
  const finalY = (doc.lastAutoTable?.finalY ?? 110) + 8;
  const summaryWidth = 76;
  const summaryX = pageWidth - margin - summaryWidth;
  let currentY = finalY;

  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.text('Subtotal', summaryX, currentY);
  doc.setTextColor(15, 23, 42);
  doc.text(
    formatPdfCurrency(bill.subtotal, currency),
    pageWidth - margin,
    currentY,
    { align: 'right' }
  );

  if (bill.discountPercent > 0) {
    currentY += 6;
    doc.setTextColor(71, 85, 105);
    doc.text(`Discount (${bill.discountPercent}%)`, summaryX, currentY);
    doc.setTextColor(22, 163, 74);
    doc.text(
      `- ${formatPdfCurrency(bill.discountAmount, currency)}`,
      pageWidth - margin,
      currentY,
      { align: 'right' }
    );
  }

  if (bill.taxPercent > 0) {
    currentY += 6;
    doc.setTextColor(71, 85, 105);
    doc.text(`GST / Tax (${bill.taxPercent}%)`, summaryX, currentY);
    doc.setTextColor(15, 23, 42);
    doc.text(
      `+ ${formatPdfCurrency(bill.taxAmount, currency)}`,
      pageWidth - margin,
      currentY,
      { align: 'right' }
    );
  }

  currentY += 4;
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(16, 185, 129);
  doc.roundedRect(summaryX - 4, currentY, summaryWidth + 4, 11, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(6, 95, 70);
  doc.text('GRAND TOTAL', summaryX, currentY + 7.2);
  doc.text(
    formatPdfCurrency(bill.grandTotal, currency),
    pageWidth - margin,
    currentY + 7.2,
    { align: 'right' }
  );

  // Footer
  const pageHeight = doc.internal.pageSize.getHeight();
  const footerY = Math.max(currentY + 26, pageHeight - 28);

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, footerY - 6, pageWidth - margin, footerY - 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Please verify medicines & expiry before leaving the counter.',
    margin,
    footerY
  );
  doc.text(
    `Thank you for visiting ${shopInfo.shopName || 'our pharmacy'}!`,
    margin,
    footerY + 5
  );

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(51, 65, 85);
  doc.text('Authorized Signatory', pageWidth - margin, footerY + 5, {
    align: 'right',
  });

  return doc;
}

export function downloadBillPdf(bill, shopInfo) {
  const doc = buildBillPdfDocument(bill, shopInfo);
  const safeName = (bill.customerName || 'Customer')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_');
  doc.save(`${bill.invoiceNo}_${safeName}.pdf`);
}

export function openBillPdfInNewTab(bill, shopInfo) {
  const doc = buildBillPdfDocument(bill, shopInfo);
  const blobUrl = doc.output('bloburl');
  window.open(blobUrl, '_blank', 'noopener,noreferrer');
}
