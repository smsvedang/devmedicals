import { useMemo, useState } from 'react';
import { CATEGORIES } from '../../data/pharmacyData';
import type { PharmacyState } from '../../store/usePharmacyStore';
import {
  formatInr,
  formatTimestamp,
  ORDER_STATUS_META,
  type AdminTabId,
} from './adminUtils';

interface OverviewTabProps {
  state: PharmacyState;
  onNavigate: (tab: AdminTabId) => void;
}

const BASE_DAILY_SERIES = [
  { day: 'Sun', revenue: 18420, orders: 11 },
  { day: 'Mon', revenue: 24950, orders: 16 },
  { day: 'Tue', revenue: 21380, orders: 14 },
  { day: 'Wed', revenue: 29640, orders: 19 },
  { day: 'Thu', revenue: 26810, orders: 17 },
  { day: 'Fri', revenue: 31420, orders: 21 },
];

export function OverviewTab({ state, onNavigate }: OverviewTabProps) {
  const [chartMetric, setChartMetric] = useState<'revenue' | 'orders'>('revenue');

  const metrics = useMemo(() => {
    const validOrders = state.orders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const activeOrders = state.orders.filter(
      (o) =>
        o.status === 'pending_verification' ||
        o.status === 'packing' ||
        o.status === 'out_for_delivery'
    );
    const pendingRx = state.prescriptions.filter(
      (r) => r.status === 'pending_review' || r.status === 'clarification_needed'
    );
    const lowStockProducts = state.products.filter(
      (p) => p.stock <= p.reorderLevel
    );
    const upcomingConsults = state.consultations.filter(
      (c) => c.status === 'scheduled' || c.status === 'in_progress'
    );

    const todayRevenue = validOrders
      .filter((o) => o.createdAt.startsWith('2026-12-05') || !o.createdAt.startsWith('2026-12-0'))
      .reduce((sum, o) => sum + o.total, 0);
    const todayOrders = validOrders.filter(
      (o) => o.createdAt.startsWith('2026-12-05') || !o.createdAt.startsWith('2026-12-0')
    ).length;

    return {
      totalRevenue,
      validOrderCount: validOrders.length,
      activeOrdersCount: activeOrders.length,
      pendingRxCount: pendingRx.length,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
      pendingRx,
      upcomingConsults,
      todayRevenue: Math.max(todayRevenue, 6565),
      todayOrders: Math.max(todayOrders, 3),
    };
  }, [state]);

  const weeklySeries = useMemo(
    () => [
      ...BASE_DAILY_SERIES,
      {
        day: 'Today',
        revenue: metrics.todayRevenue + 14200,
        orders: metrics.todayOrders + 9,
      },
    ],
    [metrics.todayRevenue, metrics.todayOrders]
  );

  const maxChartValue = useMemo(() => {
    const values = weeklySeries.map((d) =>
      chartMetric === 'revenue' ? d.revenue : d.orders
    );
    return Math.max(...values, 1);
  }, [weeklySeries, chartMetric]);

  const categoryBreakdown = useMemo(() => {
    const productCategoryMap = new Map(state.products.map((p) => [p.id, p.category]));
    const totals = new Map<string, number>();

    state.orders
      .filter((o) => o.status !== 'cancelled')
      .forEach((order) => {
        order.items.forEach((item) => {
          const cat = productCategoryMap.get(item.productId) ?? 'immunity';
          totals.set(cat, (totals.get(cat) ?? 0) + item.quantity * item.unitPrice);
        });
      });

    const grandTotal = Array.from(totals.values()).reduce((s, v) => s + v, 0) || 1;
    return CATEGORIES.map((cat) => {
      const value = totals.get(cat.id) ?? 0;
      return {
        id: cat.id,
        name: cat.name,
        value,
        share: Math.round((value / grandTotal) * 100),
      };
    }).sort((a, b) => b.value - a.value);
  }, [state.orders, state.products]);

  const avgOrderValue =
    metrics.validOrderCount > 0
      ? Math.round(metrics.totalRevenue / metrics.validOrderCount)
      : 0;

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Stat Strip — flat single-elevation hairline grid */}
      <section
        aria-label="Key operational metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 bg-surface border border-outline-light rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-outline-light overflow-hidden"
      >
        <div className="p-5 flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface-muted">
            Recorded Order Revenue
          </span>
          <span className="font-headline text-headline-lg text-primary tabular-nums">
            {formatInr(metrics.totalRevenue)}
          </span>
          <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
            {metrics.validOrderCount} active/completed · Avg {formatInr(avgOrderValue)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="p-5 text-left flex flex-col gap-1.5 hover:bg-alabaster transition-colors cursor-pointer"
        >
          <span className="font-label text-label-md text-on-surface-muted">
            Active Express Queue
          </span>
          <span className="font-headline text-headline-lg text-primary tabular-nums">
            {metrics.activeOrdersCount}
          </span>
          <span className="font-body text-body-sm text-teal-deep">
            2-hour hub SLA · Inspect dispatch
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('prescriptions')}
          className="p-5 text-left flex flex-col gap-1.5 hover:bg-alabaster transition-colors cursor-pointer"
        >
          <span className="font-label text-label-md text-on-surface-muted">
            Prescriptions Awaiting Review
          </span>
          <span className="font-headline text-headline-lg text-warning tabular-nums">
            {metrics.pendingRxCount}
          </span>
          <span className="font-body text-body-sm text-on-surface-muted">
            {state.prescriptions.length} total uploaded · Open Rx desk
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('inventory')}
          className="p-5 text-left flex flex-col gap-1.5 hover:bg-alabaster transition-colors cursor-pointer"
        >
          <span className="font-label text-label-md text-on-surface-muted">
            Low / Out-of-Stock SKUs
          </span>
          <span className="font-headline text-headline-lg text-error tabular-nums">
            {metrics.lowStockCount}
          </span>
          <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
            Out of {state.products.length} catalog items · Restock
          </span>
        </button>
      </section>

      {/* Main Analytics Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* 7-Day Trend Chart */}
        <section className="xl:col-span-8 bg-surface border border-outline-light rounded-lg p-6 flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">
                7-Day Hub Dispatch Performance
              </h2>
              <p className="font-body text-body-sm text-on-surface-muted">
                Daily verified order volume and gross pharmacy sales across Bandra West hub
              </p>
            </div>
            <div className="inline-flex items-center p-1 rounded-md bg-sand border border-outline-light">
              <button
                type="button"
                onClick={() => setChartMetric('revenue')}
                className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  chartMetric === 'revenue'
                    ? 'bg-surface text-primary shadow-xs'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                Revenue (₹)
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('orders')}
                className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  chartMetric === 'orders'
                    ? 'bg-surface text-primary shadow-xs'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                Order Count
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-56 pt-6 border-b border-outline-light pb-3">
            {weeklySeries.map((point) => {
              const val = chartMetric === 'revenue' ? point.revenue : point.orders;
              const pct = Math.max(12, Math.round((val / maxChartValue) * 100));
              const isToday = point.day === 'Today';
              return (
                <div
                  key={point.day}
                  className="flex flex-col items-center justify-end gap-2 h-full group"
                >
                  <span className="font-mono text-[11px] text-on-surface-muted group-hover:text-primary tabular-nums transition-colors">
                    {chartMetric === 'revenue'
                      ? `₹${(point.revenue / 1000).toFixed(1)}k`
                      : point.orders}
                  </span>
                  <div className="w-full max-w-[48px] flex-1 flex items-end">
                    <div
                      style={{ height: `${pct}%` }}
                      className={`w-full rounded-t-sm transition-all duration-state-change ${
                        isToday
                          ? 'bg-teal-deep'
                          : 'bg-powder-blue group-hover:bg-slate-teal'
                      }`}
                    />
                  </div>
                  <span
                    className={`font-label text-label-md ${
                      isToday ? 'text-primary font-semibold' : 'text-on-surface-muted'
                    }`}
                  >
                    {point.day}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Category Sales Mix */}
        <section className="xl:col-span-4 bg-surface border border-outline-light rounded-lg p-6 flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">
              Category Revenue Mix
            </h2>
            <p className="font-body text-body-sm text-on-surface-muted">
              Share of active pharmacy order value
            </p>
          </div>
          <div className="flex flex-col gap-4 flex-1 justify-center">
            {categoryBreakdown.map((cat) => (
              <div key={cat.id} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-body-sm">
                  <span className="font-medium text-on-surface">{cat.name}</span>
                  <span className="font-mono text-[12px] text-on-surface-muted tabular-nums">
                    {formatInr(cat.value)} · {cat.share}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-sand overflow-hidden">
                  <div
                    style={{ width: `${Math.max(cat.share, cat.value > 0 ? 4 : 0)}%` }}
                    className="h-full bg-teal-deep rounded-full transition-all duration-state-change"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Operational Tables */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recent Express Orders */}
        <section className="xl:col-span-7 bg-surface border border-outline-light rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-outline-light flex items-center justify-between gap-4">
            <h2 className="font-headline text-title-md text-on-surface">
              Latest Express Orders
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="font-label text-label-md text-teal-deep hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Manage all orders
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-light bg-alabaster text-label-sm text-on-surface-muted">
                  <th className="py-2.5 px-4 font-medium">Order ID</th>
                  <th className="py-2.5 px-4 font-medium">Customer</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-light text-body-sm">
                {state.orders.slice(0, 5).map((order) => {
                  const meta = ORDER_STATUS_META[order.status];
                  return (
                    <tr
                      key={order.id}
                      onClick={() => onNavigate('orders')}
                      className="hover:bg-alabaster transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono text-[12px] text-primary tabular-nums whitespace-nowrap">
                        {order.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-on-surface">{order.customerName}</div>
                        <div className="text-[12px] text-on-surface-muted tabular-nums">
                          PIN {order.pincode} · {formatTimestamp(order.createdAt)}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm font-label text-label-sm ${meta.bgClass} ${meta.textClass}`}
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
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Action Required Desk */}
        <section className="xl:col-span-5 bg-surface border border-outline-light rounded-lg overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-outline-light flex items-center justify-between gap-4">
            <h2 className="font-headline text-title-md text-on-surface">
              Clinical &amp; Stock Action Queue
            </h2>
            <span className="font-mono text-[12px] text-on-surface-muted tabular-nums">
              {metrics.pendingRxCount + metrics.lowStockCount + metrics.upcomingConsults.length} items
            </span>
          </div>
          <div className="divide-y divide-outline-light flex-1">
            {metrics.pendingRx.slice(0, 2).map((rx) => (
              <div
                key={rx.id}
                className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-alabaster transition-colors"
              >
                <div className="min-w-0">
                  <div className="font-label text-label-md text-on-surface truncate">
                    Rx Verification · {rx.patientName}
                  </div>
                  <div className="font-body text-body-sm text-on-surface-muted truncate">
                    {rx.id} · {rx.fileName}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('prescriptions')}
                  className="px-3 py-1.5 rounded-md border border-outline-light bg-surface hover:bg-sand font-label text-label-sm text-primary whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Review Rx
                </button>
              </div>
            ))}

            {metrics.lowStockProducts.slice(0, 2).map((prod) => (
              <div
                key={prod.id}
                className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-alabaster transition-colors"
              >
                <div className="min-w-0">
                  <div className="font-label text-label-md text-on-surface truncate">
                    {prod.stock === 0 ? 'Out of Stock' : 'Low Stock'} · {prod.name}
                  </div>
                  <div className="font-mono text-[12px] text-error tabular-nums">
                    {prod.stock} units left (reorder at {prod.reorderLevel})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('inventory')}
                  className="px-3 py-1.5 rounded-md border border-outline-light bg-surface hover:bg-sand font-label text-label-sm text-primary whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Restock
                </button>
              </div>
            ))}

            {metrics.upcomingConsults.slice(0, 2).map((con) => (
              <div
                key={con.id}
                className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-alabaster transition-colors"
              >
                <div className="min-w-0">
                  <div className="font-label text-label-md text-on-surface truncate">
                    {con.type === 'physician' ? 'Doctor Video Consult' : 'Pharmacist Review'} · {con.patientName}
                  </div>
                  <div className="font-body text-body-sm text-on-surface-muted tabular-nums">
                    Today at {con.slot} · {con.id}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('consultations')}
                  className="px-3 py-1.5 rounded-md border border-outline-light bg-surface hover:bg-sand font-label text-label-sm text-primary whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Slot
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
