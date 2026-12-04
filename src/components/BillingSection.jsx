import { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  Minus,
  Phone,
  Pill,
  Plus,
  Receipt,
  Search,
  ShoppingCart,
  Trash2,
  User,
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function BillingSection({
  medicines,
  bills,
  currency,
  onCreateBill,
  onPreviewDraft,
  onGoToMedicines,
}) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [medicineSearch, setMedicineSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [discountPercent, setDiscountPercent] = useState('0');
  const [taxPercent, setTaxPercent] = useState('0');
  const [error, setError] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Unique past customers for quick autofill
  const pastCustomers = useMemo(() => {
    const map = new Map();
    for (const bill of bills) {
      const key = `${bill.customerPhone}`.trim();
      if (key && !map.has(key)) {
        map.set(key, {
          name: bill.customerName,
          phone: bill.customerPhone,
        });
      }
    }
    return Array.from(map.values());
  }, [bills]);

  const matchingCustomers = useMemo(() => {
    const q = customerName.trim().toLowerCase();
    const pq = customerPhone.trim();
    if (!q && !pq) return [];
    return pastCustomers
      .filter(
        (c) =>
          (q && c.name.toLowerCase().includes(q)) ||
          (pq && c.phone.includes(pq))
      )
      .slice(0, 5);
  }, [pastCustomers, customerName, customerPhone]);

  const filteredMedicines = useMemo(() => {
    const q = medicineSearch.trim().toLowerCase();
    if (!q) return medicines;
    return medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        (m.unit && m.unit.toLowerCase().includes(q))
    );
  }, [medicines, medicineSearch]);

  const addToCart = (med) => {
    setError('');
    setCart((prev) => {
      const existing = prev.find((item) => item.medicineId === med.id);
      if (existing) {
        return prev.map((item) =>
          item.medicineId === med.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                total: Number(((item.quantity + 1) * item.price).toFixed(2)),
              }
            : item
        );
      }
      return [
        ...prev,
        {
          medicineId: med.id,
          name: med.name,
          unit: med.unit || 'Strip',
          price: med.price,
          quantity: 1,
          total: Number(med.price.toFixed(2)),
        },
      ];
    });
  };

  const updateCartQuantity = (medicineId, nextQty) => {
    const qty = parseInt(nextQty, 10);
    if (Number.isNaN(qty) || qty <= 0) {
      setCart((prev) => prev.filter((item) => item.medicineId !== medicineId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.medicineId === medicineId
          ? {
              ...item,
              quantity: qty,
              total: Number((qty * item.price).toFixed(2)),
            }
          : item
      )
    );
  };

  const removeFromCart = (medicineId) => {
    setCart((prev) => prev.filter((item) => item.medicineId !== medicineId));
  };

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
    const discPct = Math.min(
      100,
      Math.max(0, parseFloat(discountPercent) || 0)
    );
    const txPct = Math.min(100, Math.max(0, parseFloat(taxPercent) || 0));
    const discountAmount = Number(((subtotal * discPct) / 100).toFixed(2));
    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const taxAmount = Number(((afterDiscount * txPct) / 100).toFixed(2));
    const grandTotal = Number((afterDiscount + taxAmount).toFixed(2));

    return {
      subtotal: Number(subtotal.toFixed(2)),
      discountPercent: discPct,
      discountAmount,
      taxPercent: txPct,
      taxAmount,
      grandTotal,
    };
  }, [cart, discountPercent, taxPercent]);

  const validateBill = () => {
    if (!customerName.trim()) {
      setError('Please enter the customer name.');
      return false;
    }
    const digitsOnly = customerPhone.replace(/\D/g, '');
    if (digitsOnly.length < 7) {
      setError('Please enter a valid customer phone number (at least 7 digits).');
      return false;
    }
    if (cart.length === 0) {
      setError('Please add at least one medicine to the bill.');
      return false;
    }
    setError('');
    return true;
  };

  const buildDraftBill = () => ({
    invoiceNo: 'DRAFT-PREVIEW',
    createdAt: new Date().toISOString(),
    customerName: customerName.trim(),
    customerPhone: customerPhone.trim(),
    items: cart,
    ...totals,
  });

  const handleGenerateBill = (e) => {
    e.preventDefault();
    if (!validateBill()) return;

    onCreateBill({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      items: cart,
      ...totals,
    });

    // Reset form for next customer
    setCustomerName('');
    setCustomerPhone('');
    setCart([]);
    setDiscountPercent('0');
    setTaxPercent('0');
    setError('');
  };

  const handlePreview = () => {
    if (!validateBill()) return;
    onPreviewDraft(buildDraftBill());
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Column: Customer Info + Medicine Picker */}
      <div className="space-y-6 lg:col-span-7">
        {/* Customer Details Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Customer Details
              </h2>
              <p className="text-xs text-slate-500">
                Enter customer name and phone number for the PDF invoice
              </p>
            </div>
          </div>

          <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cust-name"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Customer Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="cust-name"
                  type="text"
                  value={customerName}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setShowSuggestions(true);
                    if (error) setError('');
                  }}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cust-phone"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="cust-phone"
                  type="tel"
                  value={customerPhone}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    setShowSuggestions(true);
                    if (error) setError('');
                  }}
                  placeholder="e.g. 9876543210"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            {showSuggestions && matchingCustomers.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-20 mt-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Returning Customers
                </p>
                {matchingCustomers.map((c) => (
                  <button
                    key={c.phone}
                    type="button"
                    onMouseDown={() => {
                      setCustomerName(c.name);
                      setCustomerPhone(c.phone);
                      setShowSuggestions(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition hover:bg-emerald-50"
                  >
                    <span className="font-medium text-slate-800">{c.name}</span>
                    <span className="text-xs text-slate-500">{c.phone}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Medicine Selector */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Pill className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Select Medicines
                </h2>
                <p className="text-xs text-slate-500">
                  Click + Add to include medicines in the customer bill
                </p>
              </div>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={medicineSearch}
                onChange={(e) => setMedicineSearch(e.target.value)}
                placeholder="Search medicine name..."
                className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div className="max-h-[400px] divide-y divide-slate-100 overflow-y-auto">
            {medicines.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-slate-700">
                  No medicines in inventory yet.
                </p>
                <button
                  type="button"
                  onClick={onGoToMedicines}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Medicines First
                </button>
              </div>
            ) : filteredMedicines.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No medicines match &ldquo;{medicineSearch}&rdquo;.
              </div>
            ) : (
              filteredMedicines.map((med) => {
                const inCart = cart.find((item) => item.medicineId === med.id);
                return (
                  <div
                    key={med.id}
                    className="flex items-center justify-between gap-3 px-5 py-3 transition hover:bg-slate-50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {med.name}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{med.unit || 'Strip'}</span>
                        <span>&bull;</span>
                        <span className="font-semibold text-emerald-700">
                          {formatCurrency(med.price, currency)}
                        </span>
                        <span>&bull;</span>
                        <span>Stock: {med.stock ?? 0}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => addToCart(med)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                        inCart
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-slate-900 text-white hover:bg-slate-800'
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {inCart ? `Added (${inCart.quantity})` : 'Add'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Right Column: Current Bill Summary & PDF Generation */}
      <div className="lg:col-span-5">
        <form
          onSubmit={handleGenerateBill}
          className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Receipt className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Customer Bill
                </h2>
                <p className="text-xs text-slate-500">
                  {cart.length} {cart.length === 1 ? 'medicine' : 'medicines'}{' '}
                  selected
                </p>
              </div>
            </div>

            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-xs font-medium text-rose-600 hover:underline"
              >
                Clear Items
              </button>
            )}
          </div>

          {/* Cart Items */}
          {cart.length === 0 ? (
            <div className="my-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center">
              <ShoppingCart className="mb-2.5 h-8 w-8 text-slate-300" />
              <p className="text-sm font-medium text-slate-600">
                Bill is empty
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Add medicines from the list on the left to build this bill.
              </p>
            </div>
          ) : (
            <div className="mb-4 max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={item.medicineId}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatCurrency(item.price, currency)} &times;{' '}
                      {item.quantity} ({item.unit})
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.medicineId, item.quantity - 1)
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) =>
                        updateCartQuantity(item.medicineId, e.target.value)
                      }
                      className="h-7 w-12 rounded-lg border border-slate-200 bg-white text-center text-xs font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.medicineId, item.quantity + 1)
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="w-20 text-right">
                    <p className="text-sm font-bold text-slate-900">
                      {formatCurrency(item.total, currency)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.medicineId)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Discount & Tax */}
          <div className="mb-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
            <div>
              <label
                htmlFor="bill-discount"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Discount (%)
              </label>
              <input
                id="bill-discount"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="bill-tax"
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                GST / Tax (%)
              </label>
              <input
                id="bill-tax"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={taxPercent}
                onChange={(e) => setTaxPercent(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Totals */}
          <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-medium text-slate-900">
                {formatCurrency(totals.subtotal, currency)}
              </span>
            </div>

            {totals.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({totals.discountPercent}%)</span>
                <span>-{formatCurrency(totals.discountAmount, currency)}</span>
              </div>
            )}

            {totals.taxAmount > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Tax / GST ({totals.taxPercent}%)</span>
                <span>+{formatCurrency(totals.taxAmount, currency)}</span>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
              <span>Grand Total</span>
              <span className="text-lg text-emerald-700">
                {formatCurrency(totals.grandTotal, currency)}
              </span>
            </div>
          </div>

          {error && (
            <p className="mt-3 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          {/* Action Buttons */}
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handlePreview}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Eye className="h-4 w-4" />
              Preview
            </button>
            <button
              type="submit"
              className="inline-flex flex-[1.6] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
            >
              <Download className="h-4 w-4" />
              Create Bill &amp; Download PDF
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
