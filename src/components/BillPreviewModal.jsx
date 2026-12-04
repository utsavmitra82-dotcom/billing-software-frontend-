import { CheckCircle2, Download, ExternalLink, X } from 'lucide-react';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { downloadBillPdf, openBillPdfInNewTab } from '../utils/pdfGenerator';

export default function BillPreviewModal({
  bill,
  shopInfo,
  isSaved = false,
  onClose,
}) {
  if (!bill) return null;

  const currency = shopInfo.currency || '₹';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            {isSaved && (
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            )}
            <h3 className="text-base font-bold text-slate-900">
              {isSaved ? 'Bill Created & Saved' : 'Bill Preview'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Invoice Card Preview */}
        <div className="p-6">
          <div className="overflow-hidden rounded-xl border border-slate-200">
            {/* Header */}
            <div className="flex flex-col justify-between gap-3 bg-emerald-600 p-5 text-white sm:flex-row sm:items-start">
              <div>
                <h4 className="text-lg font-bold">{shopInfo.shopName}</h4>
                {shopInfo.address && (
                  <p className="mt-0.5 text-xs text-emerald-50">
                    {shopInfo.address}
                  </p>
                )}
                <p className="mt-1 text-xs text-emerald-100">
                  {[
                    shopInfo.phone && `Ph: ${shopInfo.phone}`,
                    shopInfo.dlNumber && `DL: ${shopInfo.dlNumber}`,
                    shopInfo.gstNumber && `GSTIN: ${shopInfo.gstNumber}`,
                  ]
                    .filter(Boolean)
                    .join(' | ')}
                </p>
              </div>
              <div className="sm:text-right">
                <span className="inline-block rounded-md bg-white/15 px-2.5 py-1 text-xs font-bold tracking-wide">
                  INVOICE
                </span>
                <p className="mt-1.5 text-sm font-semibold">{bill.invoiceNo}</p>
                <p className="text-xs text-emerald-100">
                  {formatDateTime(bill.createdAt)}
                </p>
              </div>
            </div>

            {/* Customer Info */}
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Billed To
              </p>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">
                  {bill.customerName}
                </p>
                <p className="text-sm font-medium text-slate-600">
                  Phone: {bill.customerPhone}
                </p>
              </div>
            </div>

            {/* Items Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-white text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Medicine</th>
                    <th className="px-4 py-3">Unit</th>
                    <th className="px-4 py-3 text-right">Rate</th>
                    <th className="px-4 py-3 text-center">Qty</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bill.items.map((item, index) => (
                    <tr key={`${item.medicineId}-${index}`}>
                      <td className="px-4 py-2.5 text-slate-500">
                        {index + 1}
                      </td>
                      <td className="px-4 py-2.5 font-medium text-slate-900">
                        {item.name}
                      </td>
                      <td className="px-4 py-2.5 text-slate-500">
                        {item.unit}
                      </td>
                      <td className="px-4 py-2.5 text-right text-slate-700">
                        {formatCurrency(item.price, currency)}
                      </td>
                      <td className="px-4 py-2.5 text-center text-slate-700">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-slate-900">
                        {formatCurrency(item.total, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Summary */}
            <div className="border-t border-slate-200 bg-slate-50 p-5">
              <div className="ml-auto max-w-xs space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatCurrency(bill.subtotal, currency)}</span>
                </div>
                {bill.discountPercent > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({bill.discountPercent}%)</span>
                    <span>
                      -{formatCurrency(bill.discountAmount, currency)}
                    </span>
                  </div>
                )}
                {bill.taxPercent > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>GST / Tax ({bill.taxPercent}%)</span>
                    <span>+{formatCurrency(bill.taxAmount, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                  <span>Grand Total</span>
                  <span className="text-emerald-700">
                    {formatCurrency(bill.grandTotal, currency)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => openBillPdfInNewTab(bill, shopInfo)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ExternalLink className="h-4 w-4" />
              Open PDF in Tab
            </button>
            <button
              type="button"
              onClick={() => downloadBillPdf(bill, shopInfo)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
