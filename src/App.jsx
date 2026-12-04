import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import BillHistory from './components/BillHistory';
import BillingSection from './components/BillingSection';
import BillPreviewModal from './components/BillPreviewModal';
import MedicineManager from './components/MedicineManager';
import Navbar from './components/Navbar';
import ShopSettingsModal from './components/ShopSettingsModal';
import {
  COMPANY_NAME,
  DEFAULT_MEDICINES,
  DEFAULT_SHOP_INFO,
  STORAGE_KEYS,
  loadFromStorage,
  saveToStorage,
} from './data/defaultData';
import { generateInvoiceNumber } from './utils/formatters';
import { downloadBillPdf } from './utils/pdfGenerator';

export function App() {
  const [activeTab, setActiveTab] = useState('billing');

  const [medicines, setMedicines] = useState(() =>
    loadFromStorage(STORAGE_KEYS.MEDICINES, DEFAULT_MEDICINES)
  );
  const [bills, setBills] = useState(() =>
    loadFromStorage(STORAGE_KEYS.BILLS, [])
  );
  const [shopInfo, setShopInfo] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SHOP_INFO, DEFAULT_SHOP_INFO)
  );

  const [previewState, setPreviewState] = useState(null); // { bill, isSaved }
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.MEDICINES, medicines);
  }, [medicines]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.BILLS, bills);
  }, [bills]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SHOP_INFO, shopInfo);
    document.title = `${shopInfo.shopName || 'Medical Store'} — ${COMPANY_NAME}`;
  }, [shopInfo]);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__medcareToastTimer);
    window.__medcareToastTimer = window.setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const handleAddMedicine = (medData) => {
    const newMed = {
      id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...medData,
      updatedAt: new Date().toISOString(),
    };
    setMedicines((prev) => [newMed, ...prev]);
    showToast(`Added "${newMed.name}" to inventory.`);
  };

  const handleUpdateMedicine = (id, updates) => {
    let updatedName = '';
    setMedicines((prev) =>
      prev.map((med) => {
        if (med.id !== id) return med;
        updatedName = updates.name ?? med.name;
        return {
          ...med,
          ...updates,
          updatedAt: new Date().toISOString(),
        };
      })
    );
    showToast(`Updated "${updatedName || 'medicine'}" value.`);
  };

  const handleDeleteMedicine = (id) => {
    const target = medicines.find((m) => m.id === id);
    if (!target) return;
    setMedicines((prev) => prev.filter((m) => m.id !== id));
    showToast(`Removed "${target.name}" from inventory.`);
  };

  const handleCreateBill = (billPayload) => {
    const newBill = {
      id: `bill-${Date.now()}`,
      invoiceNo: generateInvoiceNumber(bills),
      createdAt: new Date().toISOString(),
      ...billPayload,
    };

    // Deduct billed quantities from stock (floor at 0)
    setMedicines((prev) =>
      prev.map((med) => {
        const billedItem = newBill.items.find(
          (item) => item.medicineId === med.id
        );
        if (!billedItem) return med;
        const currentStock = Number(med.stock ?? 0);
        return {
          ...med,
          stock: Math.max(0, currentStock - billedItem.quantity),
        };
      })
    );

    setBills((prev) => [newBill, ...prev]);

    // Trigger immediate PDF download and show bill confirmation modal
    downloadBillPdf(newBill, shopInfo);
    setPreviewState({ bill: newBill, isSaved: true });
    showToast(`PDF Bill ${newBill.invoiceNo} created & downloaded!`);
  };

  const handleDeleteBill = (id) => {
    setBills((prev) => prev.filter((b) => b.id !== id));
    showToast('Bill removed from history.');
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        shopInfo={shopInfo}
        medicineCount={medicines.length}
        billCount={bills.length}
        onOpenSettings={() => setShowSettings(true)}
        onUpdateShopName={(nextName) => {
          setShopInfo((prev) => ({ ...prev, shopName: nextName }));
          showToast(`Shop name updated to "${nextName}".`);
        }}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {activeTab === 'billing' && (
          <BillingSection
            medicines={medicines}
            bills={bills}
            currency={shopInfo.currency || '₹'}
            onCreateBill={handleCreateBill}
            onPreviewDraft={(draftBill) =>
              setPreviewState({ bill: draftBill, isSaved: false })
            }
            onGoToMedicines={() => setActiveTab('medicines')}
          />
        )}

        {activeTab === 'medicines' && (
          <MedicineManager
            medicines={medicines}
            currency={shopInfo.currency || '₹'}
            onAddMedicine={handleAddMedicine}
            onUpdateMedicine={handleUpdateMedicine}
            onDeleteMedicine={handleDeleteMedicine}
          />
        )}

        {activeTab === 'history' && (
          <BillHistory
            bills={bills}
            shopInfo={shopInfo}
            onViewBill={(bill) => setPreviewState({ bill, isSaved: true })}
            onDeleteBill={handleDeleteBill}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-3.5 text-center text-xs text-slate-500">
        <span className="font-semibold text-slate-800">{COMPANY_NAME}</span>{' '}
        &bull; Medical Inventory &amp; PDF Billing Software
      </footer>

      {previewState && (
        <BillPreviewModal
          bill={previewState.bill}
          shopInfo={shopInfo}
          isSaved={previewState.isSaved}
          onClose={() => setPreviewState(null)}
        />
      )}

      {showSettings && (
        <ShopSettingsModal
          shopInfo={shopInfo}
          onSave={(nextInfo) => {
            setShopInfo(nextInfo);
            showToast('Shop details updated.');
          }}
          onClose={() => setShowSettings(false)}
        />
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
