import { useCallback, useEffect, useState } from 'react';
import {
  PRODUCTS,
  type CategoryId,
  type ProductItem,
} from '../data/pharmacyData';

export interface InventoryProduct extends ProductItem {
  sku: string;
  stock: number;
  reorderLevel: number;
  batchNumber: string;
  expiryDate: string;
  status: 'active' | 'draft';
}

export type OrderStatus =
  | 'pending_verification'
  | 'packing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface OrderLineItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderRecord {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  pincode: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: 'cod' | 'upi';
  status: OrderStatus;
  courierName: string;
  createdAt: string;
  etaLabel: string;
  notes?: string;
}

export type PrescriptionStatus =
  | 'pending_review'
  | 'approved'
  | 'clarification_needed'
  | 'rejected';

export interface PrescriptionRecord {
  id: string;
  patientName: string;
  phone: string;
  pincode: string;
  fileName: string;
  preference: 'full' | 'call';
  notes: string;
  submittedAt: string;
  status: PrescriptionStatus;
  reviewedBy?: string;
  pharmacistNote?: string;
  linkedOrderId?: string;
  estimatedTotal: number;
}

export type ConsultationStatus =
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface ConsultationRecord {
  id: string;
  type: 'physician' | 'pharmacist';
  doctorName: string;
  patientName: string;
  phone: string;
  slot: string;
  concern: string;
  fee: number;
  status: ConsultationStatus;
  createdAt: string;
  clinicalNotes: string;
  digitalRxIssued: boolean;
}

export interface StoreSettings {
  storeName: string;
  domain: string;
  supportPhone: string;
  supportEmail: string;
  hubAddress: string;
  expressBannerText: string;
  freeDeliveryThreshold: number;
  expressDeliveryFee: number;
  expressWindow: string;
  acceptingExpressOrders: boolean;
  pharmacistOnDuty: string;
}

export interface PharmacyState {
  products: InventoryProduct[];
  orders: OrderRecord[];
  prescriptions: PrescriptionRecord[];
  consultations: ConsultationRecord[];
  settings: StoreSettings;
}

const STORAGE_KEY = 'dev_medical_admin_store_v1';

const INITIAL_INVENTORY_META: Record<
  string,
  { sku: string; stock: number; reorderLevel: number; batchNumber: string; expiryDate: string }
> = {
  'glucocheck-kit': { sku: 'DM-DIA-101', stock: 42, reorderLevel: 15, batchNumber: 'CC-2608A', expiryDate: '2028-04' },
  'nordicpure-omega3': { sku: 'DM-CAR-204', stock: 12, reorderLevel: 18, batchNumber: 'NP-2605C', expiryDate: '2027-11' },
  'thermosense-ir': { sku: 'DM-DEV-309', stock: 29, reorderLevel: 10, batchNumber: 'MT-2607B', expiryDate: '2029-01' },
  'vitamind3-drops': { sku: 'DM-IMM-118', stock: 64, reorderLevel: 20, batchNumber: 'CC-2609D', expiryDate: '2027-09' },
  'armcare-bp': { sku: 'DM-CAR-402', stock: 8, reorderLevel: 12, batchNumber: 'AC-2604A', expiryDate: '2029-06' },
  'florabalance-probiotic': { sku: 'DM-IMM-221', stock: 37, reorderLevel: 15, batchNumber: 'BF-2606F', expiryDate: '2027-07' },
  'hydracell-electrolyte': { sku: 'DM-PAIN-501', stock: 96, reorderLevel: 30, batchNumber: 'HC-2610A', expiryDate: '2027-12' },
  'dermashield-spf50': { sku: 'DM-SKN-310', stock: 6, reorderLevel: 15, batchNumber: 'DS-2603K', expiryDate: '2027-08' },
  'bonestrength-d3': { sku: 'DM-PAIN-512', stock: 48, reorderLevel: 20, batchNumber: 'CC-2609M', expiryDate: '2027-10' },
  'cardiopure-epadha': { sku: 'DM-CAR-209', stock: 22, reorderLevel: 12, batchNumber: 'NP-2606R', expiryDate: '2028-01' },
  'sugartrack-kit': { sku: 'DM-DIA-108', stock: 0, reorderLevel: 10, batchNumber: 'CC-2602S', expiryDate: '2027-06' },
  'tempscan-dual': { sku: 'DM-BAB-604', stock: 19, reorderLevel: 10, batchNumber: 'MT-2608T', expiryDate: '2029-03' },
};

function createSeedState(): PharmacyState {
  const products: InventoryProduct[] = PRODUCTS.map((p) => {
    const meta = INITIAL_INVENTORY_META[p.id] ?? {
      sku: `DM-GEN-${p.id.slice(0, 4).toUpperCase()}`,
      stock: 25,
      reorderLevel: 10,
      batchNumber: 'CC-2611A',
      expiryDate: '2028-01',
    };
    return {
      ...p,
      ...meta,
      status: 'active',
    };
  });

  const orders: OrderRecord[] = [
    {
      id: 'DM-849210',
      customerName: 'Ananya Deshmukh',
      phone: '+91 98204 51290',
      address: 'Flat 602, Sea Breeze Residency, Perry Cross Rd, Bandra West',
      pincode: '400050',
      items: [
        { productId: 'armcare-bp', name: 'ArmCare Digital BP Monitor', quantity: 1, unitPrice: 1850 },
        { productId: 'nordicpure-omega3', name: 'NordicPure Omega-3 Softgels', quantity: 2, unitPrice: 649 },
      ],
      subtotal: 3148,
      deliveryFee: 0,
      total: 3148,
      paymentMethod: 'upi',
      status: 'out_for_delivery',
      courierName: 'Rajesh Sawant (Cold-Chain Bike #04)',
      createdAt: '2026-12-05T09:14:00',
      etaLabel: '28 mins remaining',
      notes: 'Temperature-checked pouch sealed at 09:32 AM.',
    },
    {
      id: 'DM-849208',
      customerName: 'Rohan Kulkarni',
      phone: '+91 98192 33418',
      address: '14B, Kalpataru Sparkle, Bandra East, Mumbai',
      pincode: '400051',
      items: [
        { productId: 'vitamind3-drops', name: 'Vitamin D3 + K2 Oral Drops', quantity: 2, unitPrice: 449 },
        { productId: 'florabalance-probiotic', name: 'FloraBalance Daily Probiotic', quantity: 1, unitPrice: 780 },
      ],
      subtotal: 1678,
      deliveryFee: 0,
      total: 1678,
      paymentMethod: 'upi',
      status: 'packing',
      courierName: 'Unassigned',
      createdAt: '2026-12-05T08:52:00',
      etaLabel: 'Dispatching within 45 mins',
    },
    {
      id: 'DM-849204',
      customerName: 'Meera Nair',
      phone: '+91 98670 88211',
      address: '304, Palm Crest, 16th Road, Khar West, Mumbai',
      pincode: '400052',
      items: [
        { productId: 'glucocheck-kit', name: 'GlucoCheck Smart Monitor Kit', quantity: 1, unitPrice: 1199 },
        { productId: 'dermashield-spf50', name: 'DermaShield SPF 50 Gel', quantity: 1, unitPrice: 540 },
      ],
      subtotal: 1739,
      deliveryFee: 0,
      total: 1739,
      paymentMethod: 'cod',
      status: 'pending_verification',
      courierName: 'Unassigned',
      createdAt: '2026-12-05T08:30:00',
      etaLabel: 'Awaiting pharmacist check',
    },
    {
      id: 'DM-849195',
      customerName: 'Vikramaditya Joshi',
      phone: '+91 98211 40922',
      address: 'Plot 8, Gulmohar Cross Rd 7, Juhu, Mumbai',
      pincode: '400049',
      items: [
        { productId: 'cardiopure-epadha', name: 'CardioPure EPA+DHA 90ct', quantity: 2, unitPrice: 920 },
        { productId: 'hydracell-electrolyte', name: 'HydraCell Electrolyte Sachets', quantity: 3, unitPrice: 295 },
      ],
      subtotal: 2725,
      deliveryFee: 0,
      total: 2725,
      paymentMethod: 'upi',
      status: 'delivered',
      courierName: 'Deepak More (Express Hub #02)',
      createdAt: '2026-12-04T18:10:00',
      etaLabel: 'Delivered in 78 mins',
    },
    {
      id: 'DM-849188',
      customerName: 'Priya Menon',
      phone: '+91 99205 67123',
      address: '701, Emerald Court, Hiranandani Gardens, Powai',
      pincode: '400076',
      items: [
        { productId: 'tempscan-dual', name: 'TempScan Dual Thermometer', quantity: 1, unitPrice: 1050 },
        { productId: 'bonestrength-d3', name: 'BoneStrength D3 30ml', quantity: 1, unitPrice: 390 },
      ],
      subtotal: 1440,
      deliveryFee: 0,
      total: 1440,
      paymentMethod: 'cod',
      status: 'delivered',
      courierName: 'Sanjay Patil (Express Hub #01)',
      createdAt: '2026-12-04T14:25:00',
      etaLabel: 'Delivered in 94 mins',
    },
    {
      id: 'DM-849176',
      customerName: 'Arjun Malhotra',
      phone: '+91 98331 29044',
      address: '21, Silver Sands, Carter Road, Bandra West',
      pincode: '400050',
      items: [
        { productId: 'thermosense-ir', name: 'ThermoSense IR Thermometer', quantity: 1, unitPrice: 899 },
      ],
      subtotal: 899,
      deliveryFee: 49,
      total: 948,
      paymentMethod: 'upi',
      status: 'delivered',
      courierName: 'Rajesh Sawant (Cold-Chain Bike #04)',
      createdAt: '2026-12-03T11:40:00',
      etaLabel: 'Delivered in 64 mins',
    },
  ];

  const prescriptions: PrescriptionRecord[] = [
    {
      id: 'RX-702418',
      patientName: 'Suresh Deshmukh (Senior Care)',
      phone: '+91 98204 51290',
      pincode: '400050',
      fileName: 'cardiac_followup_rx_dec2026.pdf',
      preference: 'full',
      notes: 'Monthly refill — Telmisartan 40mg + Atorvastatin 10mg (30 days supply).',
      submittedAt: '2026-12-05T09:05:00',
      status: 'pending_review',
      estimatedTotal: 1280,
    },
    {
      id: 'RX-702411',
      patientName: 'Kavita Shah',
      phone: '+91 98207 44120',
      pincode: '400052',
      fileName: 'dr_rao_thyroid_prescription.jpg',
      preference: 'call',
      notes: 'Please confirm brand availability and morning dosage timing.',
      submittedAt: '2026-12-05T08:18:00',
      status: 'pending_review',
      estimatedTotal: 640,
    },
    {
      id: 'RX-702399',
      patientName: 'Nikhil Gokhale',
      phone: '+91 98195 19002',
      pincode: '400049',
      fileName: 'dermatology_rx_scan.png',
      preference: 'full',
      notes: 'Dermatologist prescribed SPF 50 gel + topical niacinamide.',
      submittedAt: '2026-12-04T19:42:00',
      status: 'approved',
      reviewedBy: 'Dr. Siddharth Verma, RPh',
      pharmacistNote: 'Verified NMC reg #MH-48219. Dispatched via express courier.',
      linkedOrderId: 'DM-849195',
      estimatedTotal: 1120,
    },
    {
      id: 'RX-702384',
      patientName: 'Farida Merchant',
      phone: '+91 98200 77814',
      pincode: '400050',
      fileName: 'blurred_slip_photo.jpg',
      preference: 'call',
      notes: 'Need 10 days antibiotic course.',
      submittedAt: '2026-12-04T16:10:00',
      status: 'clarification_needed',
      reviewedBy: 'Neha Kulkarni, RPh',
      pharmacistNote: 'Doctor signature & date cropped in image; requested clearer re-upload.',
      estimatedTotal: 490,
    },
  ];

  const consultations: ConsultationRecord[] = [
    {
      id: 'CON-58102',
      type: 'physician',
      doctorName: 'Dr. Kavita Rao (MD, General Medicine)',
      patientName: 'Siddharth Rao',
      phone: '+91 98201 99104',
      slot: '10:30 AM',
      concern: 'Persistent seasonal dry cough and mild low-grade fever for 2 days.',
      fee: 299,
      status: 'scheduled',
      createdAt: '2026-12-05T08:45:00',
      clinicalNotes: '',
      digitalRxIssued: false,
    },
    {
      id: 'CON-58098',
      type: 'pharmacist',
      doctorName: 'Dr. Siddharth Verma (Clinical Pharmacist)',
      patientName: 'Rohan Kulkarni',
      phone: '+91 98192 33418',
      slot: '11:15 AM',
      concern: 'Checking Vitamin D3 + K2 timing alongside daily blood pressure tablets.',
      fee: 0,
      status: 'in_progress',
      createdAt: '2026-12-05T08:10:00',
      clinicalNotes: 'Advised taking Vitamin D3 + K2 after breakfast with dietary fat; no interaction with Amlodipine.',
      digitalRxIssued: false,
    },
    {
      id: 'CON-58089',
      type: 'physician',
      doctorName: 'Dr. Kavita Rao (MD, General Medicine)',
      patientName: 'Meera Nair',
      phone: '+91 98670 88211',
      slot: '09:15 AM',
      concern: 'Quarterly HbA1c review and fasting blood sugar strip calibration.',
      fee: 299,
      status: 'completed',
      createdAt: '2026-12-04T17:30:00',
      clinicalNotes: 'HbA1c improved to 6.4%. Continue Metformin 500mg BD; re-check in 90 days.',
      digitalRxIssued: true,
    },
  ];

  const settings: StoreSettings = {
    storeName: 'Dev Medical',
    domain: 'coppercells.in',
    supportPhone: '+91 22 4890 1200',
    supportEmail: 'care@coppercells.in',
    hubAddress: 'Plot 14, Linking Road, Bandra West, Mumbai 400050',
    expressBannerText: 'Express 2-hour doorstep delivery on verified orders',
    freeDeliveryThreshold: 999,
    expressDeliveryFee: 49,
    expressWindow: '7:00 AM – 10:00 PM IST',
    acceptingExpressOrders: true,
    pharmacistOnDuty: 'Dr. Siddharth Verma (Reg. #MH-RPH-44912)',
  };

  return { products, orders, prescriptions, consultations, settings };
}

function loadState(): PharmacyState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as Partial<PharmacyState>;
    const seed = createSeedState();
    return {
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : seed.products,
      orders: Array.isArray(parsed.orders) ? parsed.orders : seed.orders,
      prescriptions: Array.isArray(parsed.prescriptions) ? parsed.prescriptions : seed.prescriptions,
      consultations: Array.isArray(parsed.consultations) ? parsed.consultations : seed.consultations,
      settings: parsed.settings ? { ...seed.settings, ...parsed.settings } : seed.settings,
    };
  } catch {
    return createSeedState();
  }
}

export function usePharmacyStore() {
  const [state, setState] = useState<PharmacyState>(() => loadState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted browsers
    }
  }, [state]);

  // Orders
  const addOrder = useCallback(
    (payload: {
      id: string;
      customerName: string;
      phone: string;
      address: string;
      pincode: string;
      items: OrderLineItem[];
      subtotal: number;
      deliveryFee: number;
      total: number;
      paymentMethod: 'cod' | 'upi';
      notes?: string;
    }) => {
      const newOrder: OrderRecord = {
        ...payload,
        status: 'pending_verification',
        courierName: 'Unassigned',
        createdAt: new Date().toISOString(),
        etaLabel: 'Within 2 Hours',
      };
      setState((prev) => {
        // Deduct inventory for ordered quantities
        const updatedProducts = prev.products.map((prod) => {
          const line = payload.items.find((i) => i.productId === prod.id);
          if (!line) return prod;
          return { ...prod, stock: Math.max(0, prod.stock - line.quantity) };
        });
        return {
          ...prev,
          products: updatedProducts,
          orders: [newOrder, ...prev.orders],
        };
      });
      return newOrder;
    },
    []
  );

  const updateOrder = useCallback(
    (orderId: string, patch: Partial<Pick<OrderRecord, 'status' | 'courierName' | 'etaLabel' | 'notes'>>) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((order) =>
          order.id === orderId ? { ...order, ...patch } : order
        ),
      }));
    },
    []
  );

  // Prescriptions
  const addPrescription = useCallback(
    (payload: {
      id: string;
      patientName: string;
      phone: string;
      pincode: string;
      fileName: string;
      preference: 'full' | 'call';
      notes: string;
    }) => {
      const record: PrescriptionRecord = {
        ...payload,
        submittedAt: new Date().toISOString(),
        status: 'pending_review',
        estimatedTotal: 950,
      };
      setState((prev) => ({
        ...prev,
        prescriptions: [record, ...prev.prescriptions],
      }));
      return record;
    },
    []
  );

  const reviewPrescription = useCallback(
    (
      rxId: string,
      status: PrescriptionStatus,
      pharmacistNote: string,
      convertToOrder?: boolean
    ) => {
      setState((prev) => {
        const target = prev.prescriptions.find((r) => r.id === rxId);
        if (!target) return prev;

        let createdOrder: OrderRecord | null = null;
        if (convertToOrder && !target.linkedOrderId) {
          const orderId = `DM-${Math.floor(850000 + Math.random() * 140000)}`;
          const subtotal = target.estimatedTotal || 950;
          const deliveryFee =
            subtotal >= prev.settings.freeDeliveryThreshold
              ? 0
              : prev.settings.expressDeliveryFee;
          createdOrder = {
            id: orderId,
            customerName: target.patientName,
            phone: target.phone,
            address: `Verified Prescription Dispatch · PIN ${target.pincode}`,
            pincode: target.pincode,
            items: [
              {
                productId: 'rx-dispense',
                name: `Verified Rx Fulfillment (${target.id})`,
                quantity: 1,
                unitPrice: subtotal,
              },
            ],
            subtotal,
            deliveryFee,
            total: subtotal + deliveryFee,
            paymentMethod: 'cod',
            status: 'packing',
            courierName: 'Unassigned',
            createdAt: new Date().toISOString(),
            etaLabel: 'Packing for 2-hr express',
            notes: `Converted from ${target.id}. ${pharmacistNote}`.trim(),
          };
        }

        return {
          ...prev,
          orders: createdOrder ? [createdOrder, ...prev.orders] : prev.orders,
          prescriptions: prev.prescriptions.map((r) =>
            r.id === rxId
              ? {
                  ...r,
                  status,
                  pharmacistNote,
                  reviewedBy: prev.settings.pharmacistOnDuty.split(' (')[0],
                  linkedOrderId: createdOrder ? createdOrder.id : r.linkedOrderId,
                }
              : r
          ),
        };
      });
    },
    []
  );

  // Consultations
  const addConsultation = useCallback(
    (payload: {
      id: string;
      type: 'physician' | 'pharmacist';
      patientName: string;
      phone: string;
      slot: string;
      concern: string;
    }) => {
      const record: ConsultationRecord = {
        ...payload,
        doctorName:
          payload.type === 'physician'
            ? 'Dr. Kavita Rao (MD, General Medicine)'
            : 'Dr. Siddharth Verma (Clinical Pharmacist)',
        fee: payload.type === 'physician' ? 299 : 0,
        status: 'scheduled',
        createdAt: new Date().toISOString(),
        clinicalNotes: '',
        digitalRxIssued: false,
      };
      setState((prev) => ({
        ...prev,
        consultations: [record, ...prev.consultations],
      }));
      return record;
    },
    []
  );

  const updateConsultation = useCallback(
    (
      consultId: string,
      patch: Partial<Pick<ConsultationRecord, 'status' | 'slot' | 'clinicalNotes' | 'digitalRxIssued'>>
    ) => {
      setState((prev) => ({
        ...prev,
        consultations: prev.consultations.map((c) =>
          c.id === consultId ? { ...c, ...patch } : c
        ),
      }));
    },
    []
  );

  // Products / Inventory CRUD
  const saveProduct = useCallback((product: InventoryProduct) => {
    setState((prev) => {
      const exists = prev.products.some((p) => p.id === product.id);
      return {
        ...prev,
        products: exists
          ? prev.products.map((p) => (p.id === product.id ? product : p))
          : [product, ...prev.products],
      };
    });
  }, []);

  const adjustProductStock = useCallback((productId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      ),
    }));
  }, []);

  const toggleProductStatus = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId
          ? { ...p, status: p.status === 'active' ? 'draft' : 'active' }
          : p
      ),
    }));
  }, []);

  const deleteProduct = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
  }, []);

  // Settings
  const updateSettings = useCallback((patch: Partial<StoreSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage error
    }
  }, []);

  return {
    state,
    addOrder,
    updateOrder,
    addPrescription,
    reviewPrescription,
    addConsultation,
    updateConsultation,
    saveProduct,
    adjustProductStock,
    toggleProductStatus,
    deleteProduct,
    updateSettings,
    resetDemoData,
  };
}

export type AdminCategoryOption = Exclude<CategoryId, 'all'>;
