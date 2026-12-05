import { useMemo, useState } from 'react';
import type { PharmacyState } from '../../store/usePharmacyStore';
import { downloadCsv, formatInr } from './adminUtils';

interface CustomersTabProps {
  state: PharmacyState;
}

export function CustomersTab({ state }: CustomersTabProps) {
  const [search, setSearch] = useState('');

  const customers = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        phone: string;
        pincode: string;
        orderCount: number;
        totalSpent: number;
        lastOrderDate: string;
      }
    >();

    state.orders.forEach((o) => {
      const key = o.phone.replace(/\s+/g, '') || o.customerName;
      const existing = map.get(key) || {
        name: o.customerName,
        phone: o.phone,
        pincode: o.pincode,
        orderCount: 0,
        totalSpent: 0,
        lastOrderDate: o.createdAt,
      };
      existing.orderCount += 1;
      if (o.status !== 'cancelled') {
        existing.totalSpent += o.total;
      }
      if (new Date(o.createdAt) > new Date(existing.lastOrderDate)) {
        existing.lastOrderDate = o.createdAt;
      }
      map.set(key, existing);
    });

    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [state.orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.pincode.includes(q)
    );
  }, [customers, search]);

  const handleExportCsv = () => {
    downloadCsv(
      `dev-medical-customers-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Customer Name', 'Phone', 'PIN Code', 'Total Orders', 'Total Spent (INR)', 'Last Order'],
      filtered.map((c) => [c.name, c.phone, c.pincode, c.orderCount, c.totalSpent, c.lastOrderDate])
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-surface border border-outline-light rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 sm:w-80">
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
            placeholder="Search patient name, phone, PIN..."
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
          Export Customers CSV
        </button>
      </div>

      <div className="bg-surface border border-outline-light rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] text-on-surface-muted" aria-hidden="true">
              group
            </span>
            <h3 className="font-title text-title-md text-on-surface">No customers found</h3>
            <p className="font-body text-body-sm text-on-surface-muted">
              Patients who place express orders or upload prescriptions appear in this CRM directory automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-light bg-alabaster text-label-sm text-on-surface-muted">
                  <th className="py-3 px-4 font-medium">Patient / Customer</th>
                  <th className="py-3 px-4 font-medium">Mobile &amp; Location</th>
                  <th className="py-3 px-4 font-medium text-center">Orders Placed</th>
                  <th className="py-3 px-4 font-medium text-right">Lifetime Value</th>
                  <th className="py-3 px-4 font-medium text-right">Segment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-light text-body-sm">
                {filtered.map((c) => {
                  const isVip = c.totalSpent >= 2500 || c.orderCount >= 3;
                  return (
                    <tr key={c.phone} className="hover:bg-alabaster transition-colors">
                      <td className="py-3 px-4 font-title text-title-md text-on-surface">
                        {c.name}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-body text-body-sm text-on-surface tabular-nums">
                          {c.phone}
                        </div>
                        <div className="text-[12px] text-on-surface-muted tabular-nums">
                          PIN {c.pincode}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-on-surface tabular-nums">
                        {c.orderCount}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[13px] font-medium text-primary tabular-nums">
                        {formatInr(c.totalSpent)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-xs ${
                            isVip
                              ? 'bg-teal-soft text-teal-deep font-semibold'
                              : 'bg-sand text-on-surface-muted'
                          }`}
                        >
                          {isVip ? 'VIP Patient' : 'Regular Customer'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
