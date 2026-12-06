import { useCallback, useEffect, useState } from 'react';
import {
  FAQS as SEED_FAQS,
  PRODUCTS,
  type CategoryId,
  type ProductItem,
  type FaqItem,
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
  paymentMethod: 'cod' | 'upi' | 'cashfree';
  status: OrderStatus;
  courierName: string;
  shippingProvider: 'shipmozo' | 'internal' | 'bluedart';
  shipmentAWB?: string;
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
  shippingIntegration: 'shipmozo' | 'internal';
  shipmozoApiKey: string;
  paymentGateway: 'cashfree' | 'cod_upi';
  cashfreeAppId: string;
}

export interface PharmacyState {
  products: InventoryProduct[];
  orders: OrderRecord[];
  prescriptions: PrescriptionRecord[];
  faqs: FaqItem[];
  settings: StoreSettings;
}

const STORAGE_KEY = 'dev_medical_admin_store_v3';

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
      paymentMethod: 'cashfree',
      status: 'out_for_delivery',
      courierName: 'Shipmozo Express (AWB: SMZ-8849102)',
      shippingProvider: 'shipmozo',
      shipmentAWB: 'SMZ-8849102',
      createdAt: '2026-12-05T09:14:00',
      etaLabel: '28 mins remaining via Shipmozo',
      notes: 'Cashfree payment gateway verified (TXN_99281094).',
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
      paymentMethod: 'cashfree',
      status: 'packing',
      courierName: 'Shipmozo Logistics (Pending Pickup)',
      shippingProvider: 'shipmozo',
      shipmentAWB: 'SMZ-8849108',
      createdAt: '2026-12-05T08:52:00',
      etaLabel: 'Shipmozo label generated',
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
  ];

  const settings: StoreSettings = {
    storeName: 'Dev Medical',
    domain: 'coppercells.in',
    supportPhone: '+91 22 4890 1200',
    supportEmail: 'care@coppercells.in',
    hubAddress: 'Plot 14, Linking Road, Bandra West, Mumbai 400050',
    expressBannerText: 'Express 2-hour doorstep delivery via Shipmozo',
    freeDeliveryThreshold: 999,
    expressDeliveryFee: 49,
    expressWindow: '7:00 AM – 10:00 PM IST',
    acceptingExpressOrders: true,
    pharmacistOnDuty: 'Dr. Siddharth Verma (Reg. #MH-RPH-44912)',
    shippingIntegration: 'shipmozo',
    shipmozoApiKey: 'smz_live_8849102948102948',
    paymentGateway: 'cashfree',
    cashfreeAppId: 'cf_live_99281094819024',
  };

  return {
    products,
    orders,
    prescriptions,
    faqs: SEED_FAQS,
    settings,
  };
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
      faqs: Array.isArray(parsed.faqs) && parsed.faqs.length > 0 ? parsed.faqs : seed.faqs,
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
      // Ignore
    }
  }, [state]);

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
      paymentMethod: 'cod' | 'upi' | 'cashfree';
      notes?: string;
    }) => {
      const awb = `SMZ-${Math.floor(1000000 + Math.random() * 9000000)}`;
      const newOrder: OrderRecord = {
        ...payload,
        status: 'pending_verification',
        courierName: `Shipmozo Express (AWB: ${awb})`,
        shippingProvider: 'shipmozo',
        shipmentAWB: awb,
        createdAt: new Date().toISOString(),
        etaLabel: 'Within 2 Hours (Shipmozo)',
      };
      setState((prev) => {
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
          const awb = `SMZ-${Math.floor(1000000 + Math.random() * 9000000)}`;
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
            paymentMethod: 'cashfree',
            status: 'packing',
            courierName: `Shipmozo Express (AWB: ${awb})`,
            shippingProvider: 'shipmozo',
            shipmentAWB: awb,
            createdAt: new Date().toISOString(),
            etaLabel: 'Packing for Shipmozo 2-hr express',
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

  const saveFaq = useCallback((faq: FaqItem) => {
    setState((prev) => {
      const exists = prev.faqs.some((f) => f.id === faq.id);
      return {
        ...prev,
        faqs: exists
          ? prev.faqs.map((f) => (f.id === faq.id ? faq : f))
          : [...prev.faqs, faq],
      };
    });
  }, []);

  const deleteFaq = useCallback((faqId: string) => {
    setState((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((f) => f.id !== faqId),
    }));
  }, []);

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
      // Ignore
    }
  }, []);

  return {
    state,
    addOrder,
    updateOrder,
    addPrescription,
    reviewPrescription,
    saveFaq,
    deleteFaq,
    saveProduct,
    adjustProductStock,
    toggleProductStatus,
    deleteProduct,
    updateSettings,
    resetDemoData,
  };
}
