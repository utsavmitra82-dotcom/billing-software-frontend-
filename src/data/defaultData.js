export const COMPANY_NAME = 'AMaudiax';

export const STORAGE_KEYS = {
  MEDICINES: 'medcare_medicines_v1',
  BILLS: 'medcare_bills_v1',
  SHOP_INFO: 'medcare_shop_info_v1',
};

export const DEFAULT_SHOP_INFO = {
  shopName: 'MedCare Pharmacy & Medical Store',
  address: '124 Health Plaza, Main Market Road',
  phone: '+91 98765 43210',
  dlNumber: 'DL-20B/21B-44892',
  gstNumber: '27AABCU9603R1ZM',
  currency: '₹',
};

export const DEFAULT_MEDICINES = [
  {
    id: 'med-1',
    name: 'Paracetamol 500mg (Dolo)',
    price: 32.0,
    unit: 'Strip (15 Tabs)',
    stock: 120,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'med-2',
    name: 'Amoxicillin 500mg',
    price: 95.5,
    unit: 'Strip (10 Caps)',
    stock: 65,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'med-3',
    name: 'Cetirizine 10mg',
    price: 22.0,
    unit: 'Strip (10 Tabs)',
    stock: 90,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'med-4',
    name: 'Pantoprazole 40mg',
    price: 118.0,
    unit: 'Strip (15 Tabs)',
    stock: 75,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'med-5',
    name: 'Azithromycin 500mg',
    price: 126.0,
    unit: 'Strip (5 Tabs)',
    stock: 48,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'med-6',
    name: 'Benadryl Cough Syrup 100ml',
    price: 138.0,
    unit: 'Bottle',
    stock: 34,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'med-7',
    name: 'Electral ORS Powder',
    price: 21.5,
    unit: 'Sachet',
    stock: 150,
    updatedAt: new Date().toISOString(),
  },
];

export const UNIT_OPTIONS = [
  'Strip',
  'Tablet',
  'Capsule',
  'Bottle',
  'Syrup',
  'Tube',
  'Sachet',
  'Box',
  'Injection',
  'Drops',
];

export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
