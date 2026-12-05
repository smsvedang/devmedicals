import { useMemo, useState } from 'react';
import type { OrderRecord, OrderStatus } from '../../store/usePharmacyStore';
import {
  COURIERS,
  downloadCsv,
  formatInr,
  formatTimestamp,
  ORDER_STATUS_META,
} from './adminUtils';

interface OrdersTabProps {
  orders: OrderRecord[];
  onUpdateOrder: (
    orderId: string,
    patch: Partial<Pick<OrderRecord, 'status' | 'courierName' | 'etaLabel' | 'notes'>>
  ) => void;
}

const STATUS_TABS: { id: 'all' | OrderStatus; label: string }[] = [
  { id: 'all', label: 'All Orders' },
  { id: 'pending_verification', label: 'Pending Check' },
  { id: 'packing', label: 'Packing' },
  { id: 'out_for_delivery', label: 'Out for Delivery' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
];

export function OrdersTab({ orders, onUpdateOrder }: OrdersTabProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.pincode.includes(q) ||
        order.phone.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, search]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId]
  );

  const openOrderDrawer = (order: OrderRecord) => {
    setSelectedOrderId(order.id);
    setNoteDraft(order.notes ?? '');
  };

  const handleExportCsv = () => {
    downloadCsv(
      `dev-medical-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Order ID', 'Customer', 'Phone', 'PIN', 'Items', 'Payment', 'Status', 'Courier', 'Total (INR)', 'Timestamp'],
      filteredOrders.map((o) => [
        o.id,
        o.customerName,
        o.phone,
        o.pincode,
        o.items.map((i) => `${i.name} x${i.quantity}`).join('; '),
        o.paymentMethod.toUpperCase(),
        ORDER_STATUS_META[o.status].label,
        o.courierName,
        o.total,
        o.createdAt,
      ])
    );
  };

  const handleStatusChange = (order: OrderRecord, nextStatus: OrderStatus) => {
    const defaultEta: Record<OrderStatus, string> = {
      pending_verification: 'Awaiting pharmacist check',
      packing: 'Packing at Bandra West hub',
      out_for_delivery: 'ETA 35 mins via cold-chain courier',
      delivered: 'Delivered & verified',
      cancelled: 'Order cancelled',
    };
    onUpdateOrder(order.id, {
      status: nextStatus,
      etaLabel: defaultEta[nextStatus],
    });
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Filter Toolbar */}
      <div className="bg-surface border border-outline-light rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-sand rounded-md">
          {STATUS_TABS.map((tab) => {
            const count =
              tab.id === 'all'
                ? orders.length
                : orders.filter((o) => o.status === tab.id).length;
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-surface text-primary shadow-xs'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                {tab.label} <span className="tabular-nums opacity-75">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <span
              className="material-symbols-outlined text-[18px] text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, customer, PIN..."
              className="w-full rounded-md border border-outline-light bg-alabaster pl-9 pr-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
            />
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-md border border-outline-light bg-surface hover:bg-sand px-3.5 py-2 font-label text-label-md text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              download
            </span>
            Export CSV
          </button>
        </div>
      </div>

      {/* High-Density Orders Table */}
      <div className="bg-surface border border-outline-light rounded-lg overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="py-16 px-6 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] text-on-surface-muted" aria-hidden="true">
              receipt_long
            </span>
            <h3 className="font-title text-title-md text-on-surface">No matching orders</h3>
            <p className="font-body text-body-sm text-on-surface-muted max-w-sm">
              Try clearing your search query or switching to another status tab. Orders placed from the storefront appear here immediately.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setSearch('');
              }}
              className="mt-2 px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-teal-deep transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-light bg-alabaster text-label-sm text-on-surface-muted">
                  <th className="py-3 px-4 font-medium">Order ID</th>
                  <th className="py-3 px-4 font-medium">Patient / Recipient</th>
                  <th className="py-3 px-4 font-medium">Items</th>
                  <th className="py-3 px-4 font-medium">Payment</th>
                  <th className="py-3 px-4 font-medium">Courier</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Total</th>
                  <th className="py-3 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-light text-body-sm">
                {filteredOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status];
                  const itemCount = order.items.reduce((s, i) => s + i.quantity, 0);
                  return (
                    <tr key={order.id} className="hover:bg-alabaster transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono text-[12px] font-medium text-primary tabular-nums">
                          {order.id}
                        </div>
                        <div className="text-[11px] text-on-surface-muted tabular-nums">
                          {formatTimestamp(order.createdAt)}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-on-surface">{order.customerName}</div>
                        <div className="text-[12px] text-on-surface-muted tabular-nums">
                          {order.phone} · PIN {order.pincode}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-on-surface max-w-[220px] truncate">
                          {order.items[0]?.name}
                        </div>
                        <div className="text-[12px] text-on-surface-muted tabular-nums">
                          {itemCount} {itemCount === 1 ? 'unit' : 'units'} total
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap font-label text-label-sm text-on-surface-muted">
                        {order.paymentMethod === 'upi' ? 'UPI Paid' : 'COD'}
                      </td>
                      <td className="py-3 px-4 text-on-surface-muted max-w-[180px] truncate">
                        {order.courierName}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-sm font-label text-label-sm ${meta.bgClass} ${meta.textClass}`}
                        >
                          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                            {meta.icon}
                          </span>
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[13px] font-medium text-on-surface tabular-nums whitespace-nowrap">
                        {formatInr(order.total)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openOrderDrawer(order)}
                          className="px-3 py-1.5 rounded-md border border-outline-light bg-surface hover:bg-sand font-label text-label-sm text-primary transition-colors cursor-pointer"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Inspector Drawer */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-primary/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Inspect order ${selectedOrder.id}`}
        >
          <div
            className="absolute inset-0"
            onClick={() => setSelectedOrderId(null)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-full max-w-lg bg-surface h-full flex flex-col border-l border-outline-light shadow-xl">
            <div className="px-6 py-4 border-b border-outline-light flex items-center justify-between gap-4">
              <div>
                <h3 className="font-headline text-title-lg text-on-surface font-mono tabular-nums">
                  {selectedOrder.id}
                </h3>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Placed {formatTimestamp(selectedOrder.createdAt)} · {selectedOrder.etaLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="Close order inspector"
                className="w-9 h-9 rounded-full bg-alabaster hover:bg-sand flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-6">
              {/* Workflow Status */}
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="order-status-select"
                  className="font-label text-label-md text-on-surface"
                >
                  Fulfillment Stage
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(
                    [
                      'pending_verification',
                      'packing',
                      'out_for_delivery',
                      'delivered',
                      'cancelled',
                    ] as OrderStatus[]
                  ).map((st) => {
                    const active = selectedOrder.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStatusChange(selectedOrder, st)}
                        className={`px-3 py-2 rounded-md border font-label text-label-sm text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-primary bg-primary text-on-primary'
                            : 'border-outline-light bg-alabaster text-on-surface hover:bg-sand'
                        }`}
                      >
                        {ORDER_STATUS_META[st].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Courier Assignment */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="courier-select"
                  className="font-label text-label-md text-on-surface"
                >
                  Assigned Cold-Chain Rider
                </label>
                <select
                  id="courier-select"
                  value={selectedOrder.courierName}
                  onChange={(e) =>
                    onUpdateOrder(selectedOrder.id, { courierName: e.target.value })
                  }
                  className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
                >
                  {COURIERS.map((courier) => (
                    <option key={courier} value={courier}>
                      {courier}
                    </option>
                  ))}
                </select>
              </div>

              {/* Recipient Details */}
              <div className="border-t border-outline-light pt-4 flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface-muted">
                  Delivery Recipient
                </span>
                <span className="font-title text-title-md text-on-surface">
                  {selectedOrder.customerName}
                </span>
                <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                  {selectedOrder.phone}
                </span>
                <p className="font-body text-body-sm text-on-surface-muted">
                  {selectedOrder.address} — PIN {selectedOrder.pincode}
                </p>
              </div>

              {/* Line Items */}
              <div className="border-t border-outline-light pt-4 flex flex-col gap-2">
                <span className="font-label text-label-md text-on-surface-muted">
                  Itemized Pharmacy Invoice
                </span>
                <div className="divide-y divide-outline-light border border-outline-light rounded-md overflow-hidden">
                  {selectedOrder.items.map((item, idx) => (
                    <div
                      key={`${item.productId}-${idx}`}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-body-sm"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-on-surface truncate">{item.name}</div>
                        <div className="text-[12px] text-on-surface-muted tabular-nums">
                          {item.quantity} × {formatInr(item.unitPrice)}
                        </div>
                      </div>
                      <span className="font-mono text-[13px] font-medium text-on-surface tabular-nums">
                        {formatInr(item.quantity * item.unitPrice)}
                      </span>
                    </div>
                  ))}
                  <div className="px-3.5 py-2.5 bg-alabaster flex flex-col gap-1 text-body-sm">
                    <div className="flex justify-between text-on-surface-muted">
                      <span>Express Delivery Fee</span>
                      <span className="font-mono tabular-nums">
                        {selectedOrder.deliveryFee === 0 ? 'Free' : formatInr(selectedOrder.deliveryFee)}
                      </span>
                    </div>
                    <div className="flex justify-between font-title text-title-md text-primary pt-1 border-t border-outline-light">
                      <span>Total ({selectedOrder.paymentMethod.toUpperCase()})</span>
                      <span className="font-mono tabular-nums">{formatInr(selectedOrder.total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dispatch Notes */}
              <div className="flex flex-col gap-2">
                <label htmlFor="dispatch-notes" className="font-label text-label-md text-on-surface">
                  Pharmacist / Hub Dispatch Notes
                </label>
                <textarea
                  id="dispatch-notes"
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Record cold-chain pouch ID, batch verification note, or delivery instruction..."
                  className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
                />
                <button
                  type="button"
                  onClick={() => onUpdateOrder(selectedOrder.id, { notes: noteDraft })}
                  className="self-start px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-teal-deep transition-colors cursor-pointer"
                >
                  Save Dispatch Note
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
