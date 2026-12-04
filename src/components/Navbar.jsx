import { useState } from 'react';
import {
  Check,
  Edit3,
  FileText,
  History,
  Pill,
  Settings,
  Stethoscope,
  X,
} from 'lucide-react';
import { COMPANY_NAME } from '../data/defaultData';

export default function Navbar({
  activeTab,
  setActiveTab,
  shopInfo,
  medicineCount,
  billCount,
  onOpenSettings,
  onUpdateShopName,
}) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(shopInfo.shopName);

  const tabs = [
    {
      id: 'billing',
      label: 'Create Bill',
      icon: FileText,
    },
    {
      id: 'medicines',
      label: 'Medicines',
      icon: Pill,
      badge: medicineCount,
    },
    {
      id: 'history',
      label: 'Bill History',
      icon: History,
      badge: billCount,
    },
  ];

  const startEditing = () => {
    setDraftName(shopInfo.shopName);
    setIsEditingName(true);
  };

  const saveShopName = (e) => {
    e?.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed) return;
    onUpdateShopName(trimmed);
    setIsEditingName(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <Stethoscope className="h-5 w-5" />
          </div>
          <div>
            {isEditingName ? (
              <form
                onSubmit={saveShopName}
                className="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  autoFocus
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setIsEditingName(false);
                  }}
                  placeholder="Enter shop name"
                  aria-label="Shop Name"
                  className="w-56 rounded-lg border border-emerald-500 bg-white px-2.5 py-1 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 sm:w-64"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 p-1.5 text-white transition hover:bg-emerald-700"
                  title="Save shop name"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingName(false)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-100"
                  title="Cancel"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-1.5">
                <h1 className="text-base font-bold leading-tight text-slate-900 sm:text-lg">
                  {shopInfo.shopName}
                </h1>
                <button
                  type="button"
                  onClick={startEditing}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                  title="Change shop name"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Edit Shop</span>
                </button>
              </div>
            )}
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <span>Powered by</span>
              <span className="inline-flex items-center rounded bg-slate-900 px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-white select-none">
                {COMPANY_NAME}
              </span>
            </div>
          </div>
        </div>

        <nav className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      isActive
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          title="Shop Settings"
        >
          <Settings className="h-4 w-4 text-slate-500" />
          <span className="hidden sm:inline">Shop Settings</span>
        </button>
      </div>
    </header>
  );
}
