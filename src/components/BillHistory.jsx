import { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  FileText,
  Phone,
  Search,
  Trash2,
} from 'lucide-react';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { downloadBillPdf } from '../utils/pdfGenerator';

export default function BillHistory({
  bills,
  shopInfo,
  onViewBill,
  onDeleteBill,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const currency = shopInfo.currency || '₹';

  const filteredBills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return bills;
    return bills.filter(
      (b) =>
        b.customerName.toLowerCase().includes(q) ||
        b.customerPhone.toLowerCase().includes(q) ||
        b.invoiceNo.toLowerCase().includes(q)
    );
  }, [bills, searchQuery]);

  const totalRevenue = useMemo(
    () => bills.reduce((sum, b) => sum + (b.grandTotal || 0), 0),
    [bills]
  );

  return (
    <div className="space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Bills</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {bills.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Sales</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">
            {formatCurrency(totalRevenue, currency)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            Unique Customers
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {new Set(bills.map((b) => b.customerPhone.trim())).size}
          </p>
        </div>
      </div>

      {/* Bills Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Customer Bill History
              </h2>
              <p className="text-xs text-slate-500">
                Download or preview any customer PDF invoice anytime
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, invoice..."
              className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        {filteredBills.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <FileText className="mb-3 h-10 w-10 text-slate-300" />
            <p className="text-sm font-medium text-slate-700">No bills yet</p>
            <p className="mt-1 text-xs text-slate-500">
              {searchQuery
                ? 'No bills match your search.'
                : 'Create your first customer bill in the Create Bill tab.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Invoice #</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Medicines</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5 text-right">Total</th>
                  <th className="px-5 py-3.5 text-right">PDF &amp; Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBills.map((bill) => (
                  <tr
                    key={bill.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {bill.invoiceNo}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-slate-900">
                        {bill.customerName}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                        <Phone className="h-3 w-3" />
                        <span>{bill.customerPhone}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {bill.items.length}{' '}
                      {bill.items.length === 1 ? 'item' : 'items'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {formatDateTime(bill.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-emerald-700">
                      {formatCurrency(bill.grandTotal, currency)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewBill(bill)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadBillPdf(bill, shopInfo)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteBill(bill.id)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                          title="Delete bill"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
