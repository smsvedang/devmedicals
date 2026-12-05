import type {
  ConsultationStatus,
  OrderStatus,
  PrescriptionStatus,
} from '../../store/usePharmacyStore';

export type AdminTabId =
  | 'overview'
  | 'orders'
  | 'prescriptions'
  | 'inventory'
  | 'consultations'
  | 'customers'
  | 'settings';

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; textClass: string; bgClass: string; icon: string }
> = {
  pending_verification: {
    label: 'Pending Verification',
    textClass: 'text-warning',
    bgClass: 'bg-warning/10',
    icon: 'hourglass_top',
  },
  packing: {
    label: 'Packing at Hub',
    textClass: 'text-teal-deep',
    bgClass: 'bg-teal-soft/70',
    icon: 'inventory_2',
  },
  out_for_delivery: {
    label: 'Out for Delivery',
    textClass: 'text-primary',
    bgClass: 'bg-powder-blue/40',
    icon: 'local_shipping',
  },
  delivered: {
    label: 'Delivered',
    textClass: 'text-success',
    bgClass: 'bg-success/10',
    icon: 'check_circle',
  },
  cancelled: {
    label: 'Cancelled',
    textClass: 'text-error',
    bgClass: 'bg-error/10',
    icon: 'cancel',
  },
};

export const RX_STATUS_META: Record<
  PrescriptionStatus,
  { label: string; textClass: string; bgClass: string; icon: string }
> = {
  pending_review: {
    label: 'Pending Review',
    textClass: 'text-warning',
    bgClass: 'bg-warning/10',
    icon: 'clinical_notes',
  },
  approved: {
    label: 'Verified & Approved',
    textClass: 'text-success',
    bgClass: 'bg-success/10',
    icon: 'verified',
  },
  clarification_needed: {
    label: 'Clarification Needed',
    textClass: 'text-teal-deep',
    bgClass: 'bg-teal-soft/70',
    icon: 'contact_phone',
  },
  rejected: {
    label: 'Rejected',
    textClass: 'text-error',
    bgClass: 'bg-error/10',
    icon: 'block',
  },
};

export const CONSULT_STATUS_META: Record<
  ConsultationStatus,
  { label: string; textClass: string; bgClass: string; icon: string }
> = {
  scheduled: {
    label: 'Scheduled',
    textClass: 'text-teal-deep',
    bgClass: 'bg-teal-soft/70',
    icon: 'schedule',
  },
  in_progress: {
    label: 'In Session',
    textClass: 'text-warning',
    bgClass: 'bg-warning/10',
    icon: 'videocam',
  },
  completed: {
    label: 'Completed',
    textClass: 'text-success',
    bgClass: 'bg-success/10',
    icon: 'task_alt',
  },
  cancelled: {
    label: 'Cancelled',
    textClass: 'text-error',
    bgClass: 'bg-error/10',
    icon: 'event_busy',
  },
};

export const COURIERS = [
  'Unassigned',
  'Rajesh Sawant (Cold-Chain Bike #04)',
  'Deepak More (Express Hub #02)',
  'Sanjay Patil (Express Hub #01)',
  'Imran Shaikh (Bandra West Rider #07)',
];

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
