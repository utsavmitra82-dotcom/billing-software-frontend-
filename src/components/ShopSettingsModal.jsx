import { useState } from 'react';
import { Lock, Store, X } from 'lucide-react';
import { COMPANY_NAME } from '../data/defaultData';

export default function ShopSettingsModal({
  shopInfo,
  onSave,
  onClose,
}) {
  const [form, setForm] = useState(shopInfo);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      shopName: form.shopName.trim() || 'MedCare Pharmacy',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Store className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">
              Shop Details (Printed on PDF Bills)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label
              htmlFor="shop-name-input"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Medical Shop Name
            </label>
            <input
              id="shop-name-input"
              type="text"
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label
              htmlFor="shop-address-input"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Shop Address
            </label>
            <input
              id="shop-address-input"
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="shop-phone-input"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Shop Phone
              </label>
              <input
                id="shop-phone-input"
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="shop-currency-input"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Currency Symbol
              </label>
              <select
                id="shop-currency-input"
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              >
                <option value="₹">₹ (INR)</option>
                <option value="$">$ (USD)</option>
                <option value="€">€ (EUR)</option>
                <option value="£">£ (GBP)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="shop-dl-input"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Drug License No.
              </label>
              <input
                id="shop-dl-input"
                type="text"
                value={form.dlNumber}
                onChange={(e) => setForm({ ...form, dlNumber: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="shop-gst-input"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                GSTIN (Optional)
              </label>
              <input
                id="shop-gst-input"
                type="text"
                value={form.gstNumber}
                onChange={(e) =>
                  setForm({ ...form, gstNumber: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Lock className="h-3.5 w-3.5 text-slate-400" />
              Software by <strong className="text-slate-800">{COMPANY_NAME}</strong>
            </span>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Save Details
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
