/**
 * Format a numeric amount for UI display with the configured currency symbol.
 */
export function formatCurrency(amount, currency = '₹') {
  const numeric = Number(amount) || 0;
  return `${currency}${numeric.toFixed(2)}`;
}

/**
 * Map Unicode currency symbols to ASCII-safe strings for jsPDF standard fonts.
 */
export function getPdfCurrencyPrefix(currency = '₹') {
  const map = {
    '₹': 'Rs. ',
    '$': '$',
    '€': 'EUR ',
    '£': 'GBP ',
  };
  return map[currency] ?? `${currency} `;
}

export function formatPdfCurrency(amount, currency = '₹') {
  const numeric = Number(amount) || 0;
  return `${getPdfCurrencyPrefix(currency)}${numeric.toFixed(2)}`;
}

/**
 * Generate a readable sequential-style invoice number based on current date & counter.
 */
export function generateInvoiceNumber(existingBills = []) {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const datePart = `${y}${m}${d}`;
  const todayCount = existingBills.filter((b) =>
    b.invoiceNo?.startsWith(`INV-${datePart}`)
  ).length;
  return `INV-${datePart}-${String(todayCount + 1).padStart(3, '0')}`;
}

export function formatDateTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
