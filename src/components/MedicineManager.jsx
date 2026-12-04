import { useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  Package,
  Pill,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { UNIT_OPTIONS } from '../data/defaultData';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function MedicineManager({
  medicines,
  currency,
  onAddMedicine,
  onUpdateMedicine,
  onDeleteMedicine,
}) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('Strip');
  const [stock, setStock] = useState('50');
  const [formError, setFormError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');

  // Quick inline value (price) update state
  const [quickPriceId, setQuickPriceId] = useState(null);
  const [quickPriceValue, setQuickPriceValue] = useState('');

  // Full row edit state
  const [editingMed, setEditingMed] = useState(null);

  const filteredMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return medicines;
    return medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        (m.unit && m.unit.toLowerCase().includes(q))
    );
  }, [medicines, searchQuery]);

  const handleAddSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedPrice = parseFloat(price);
    const parsedStock = stock === '' ? 0 : parseInt(stock, 10);

    if (!trimmedName) {
      setFormError('Please enter the medicine name.');
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setFormError('Please enter a valid medicine value (price).');
      return;
    }
    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      setFormError('Stock quantity cannot be negative.');
      return;
    }

    const duplicate = medicines.some(
      (m) => m.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicate) {
      setFormError(
        `"${trimmedName}" already exists. You can update its value in the table below.`
      );
      return;
    }

    onAddMedicine({
      name: trimmedName,
      price: Number(parsedPrice.toFixed(2)),
      unit: unit || 'Strip',
      stock: parsedStock,
    });

    setName('');
    setPrice('');
    setUnit('Strip');
    setStock('50');
    setFormError('');
  };

  const startQuickPriceEdit = (med) => {
    setEditingMed(null);
    setQuickPriceId(med.id);
    setQuickPriceValue(String(med.price));
  };

  const saveQuickPriceEdit = (med) => {
    const parsed = parseFloat(quickPriceValue);
    if (Number.isNaN(parsed) || parsed < 0) return;
    onUpdateMedicine(med.id, { price: Number(parsed.toFixed(2)) });
    setQuickPriceId(null);
    setQuickPriceValue('');
  };

  const startFullEdit = (med) => {
    setQuickPriceId(null);
    setEditingMed({
      id: med.id,
      name: med.name,
      price: String(med.price),
      unit: med.unit || 'Strip',
      stock: String(med.stock ?? 0),
    });
  };

  const saveFullEdit = (e) => {
    e.preventDefault();
    if (!editingMed) return;
    const trimmedName = editingMed.name.trim();
    const parsedPrice = parseFloat(editingMed.price);
    const parsedStock =
      editingMed.stock === '' ? 0 : parseInt(editingMed.stock, 10);

    if (!trimmedName || Number.isNaN(parsedPrice) || parsedPrice < 0) return;

    onUpdateMedicine(editingMed.id, {
      name: trimmedName,
      price: Number(parsedPrice.toFixed(2)),
      unit: editingMed.unit || 'Strip',
      stock: Number.isNaN(parsedStock) || parsedStock < 0 ? 0 : parsedStock,
    });
    setEditingMed(null);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Add Medicine Form */}
      <section className="lg:col-span-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Plus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Add New Medicine
              </h2>
              <p className="text-xs text-slate-500">
                Add medicine name &amp; unit value to your store
              </p>
            </div>
          </div>

          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="med-name"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Medicine Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="med-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder="e.g. Paracetamol 500mg"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="med-price"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Value / Price ({currency}){' '}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  id="med-price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="0.00"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="med-stock"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Stock Qty
                </label>
                <input
                  id="med-stock"
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="50"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="med-unit"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Unit / Pack Type
              </label>
              <select
                id="med-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                {UNIT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {formError && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
            >
              <Plus className="h-4 w-4" />
              Add Medicine
            </button>
          </form>
        </div>
      </section>

      {/* Medicine Inventory & Quick Price Update */}
      <section className="lg:col-span-8">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Pill className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Medicine Inventory ({medicines.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Click any medicine value to update its price quickly
                </p>
              </div>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search medicines..."
                className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          {filteredMedicines.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <Package className="mb-3 h-10 w-10 text-slate-300" />
              <p className="text-sm font-medium text-slate-700">
                No medicines found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {searchQuery
                  ? 'Try a different search term.'
                  : 'Add your first medicine using the form on the left.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Medicine Name</th>
                    <th className="px-4 py-3.5">Unit</th>
                    <th className="px-4 py-3.5">Value (Price)</th>
                    <th className="px-4 py-3.5">Stock</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMedicines.map((med) => {
                    const isQuickEditing = quickPriceId === med.id;
                    const isFullEditing = editingMed?.id === med.id;

                    if (isFullEditing) {
                      return (
                        <tr key={med.id} className="bg-emerald-50/40">
                          <td className="px-5 py-3" colSpan={5}>
                            <form
                              onSubmit={saveFullEdit}
                              className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:items-center"
                            >
                              <input
                                type="text"
                                value={editingMed.name}
                                onChange={(e) =>
                                  setEditingMed({
                                    ...editingMed,
                                    name: e.target.value,
                                  })
                                }
                                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm sm:col-span-4"
                                placeholder="Medicine name"
                                required
                              />
                              <input
                                type="text"
                                value={editingMed.unit}
                                onChange={(e) =>
                                  setEditingMed({
                                    ...editingMed,
                                    unit: e.target.value,
                                  })
                                }
                                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm sm:col-span-2"
                                placeholder="Unit"
                              />
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={editingMed.price}
                                onChange={(e) =>
                                  setEditingMed({
                                    ...editingMed,
                                    price: e.target.value,
                                  })
                                }
                                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm sm:col-span-2"
                                placeholder="Price"
                                required
                              />
                              <input
                                type="number"
                                min="0"
                                value={editingMed.stock}
                                onChange={(e) =>
                                  setEditingMed({
                                    ...editingMed,
                                    stock: e.target.value,
                                  })
                                }
                                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm sm:col-span-2"
                                placeholder="Stock"
                              />
                              <div className="flex justify-end gap-1.5 sm:col-span-2">
                                <button
                                  type="submit"
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingMed(null)}
                                  className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </form>
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr
                        key={med.id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-slate-900">
                            {med.name}
                          </div>
                          {med.updatedAt && (
                            <div className="text-[11px] text-slate-400">
                              Updated {formatDateTime(med.updatedAt)}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">
                          {med.unit || 'Strip'}
                        </td>
                        <td className="px-4 py-3.5">
                          {isQuickEditing ? (
                            <div className="flex items-center gap-1.5">
                              <span className="text-slate-500">{currency}</span>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                autoFocus
                                value={quickPriceValue}
                                onChange={(e) =>
                                  setQuickPriceValue(e.target.value)
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    saveQuickPriceEdit(med);
                                  } else if (e.key === 'Escape') {
                                    setQuickPriceId(null);
                                  }
                                }}
                                className="w-24 rounded-lg border border-emerald-500 bg-white px-2 py-1 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                              />
                              <button
                                type="button"
                                onClick={() => saveQuickPriceEdit(med)}
                                className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                                title="Save new value"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setQuickPriceId(null)}
                                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
                                title="Cancel"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startQuickPriceEdit(med)}
                              className="group inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 transition hover:bg-emerald-100"
                              title="Click to update medicine value"
                            >
                              <span>{formatCurrency(med.price, currency)}</span>
                              <Edit3 className="h-3 w-3 opacity-60 group-hover:opacity-100" />
                            </button>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              (med.stock ?? 0) <= 10
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {med.stock ?? 0} in stock
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startQuickPriceEdit(med)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                            >
                              Update Value
                            </button>
                            <button
                              type="button"
                              onClick={() => startFullEdit(med)}
                              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                              title="Edit details"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteMedicine(med.id)}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                              title="Delete medicine"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
