import { useMemo, useState } from 'react';
import type {
  PrescriptionRecord,
  PrescriptionStatus,
} from '../../store/usePharmacyStore';
import {
  formatInr,
  formatTimestamp,
  RX_STATUS_META,
} from './adminUtils';

interface PrescriptionsTabProps {
  prescriptions: PrescriptionRecord[];
  onReviewPrescription: (
    rxId: string,
    status: PrescriptionStatus,
    pharmacistNote: string,
    convertToOrder?: boolean
  ) => void;
}

const RX_FILTERS: { id: 'all' | PrescriptionStatus; label: string }[] = [
  { id: 'all', label: 'All Uploads' },
  { id: 'pending_review', label: 'Pending Review' },
  { id: 'clarification_needed', label: 'Clarification Needed' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
];

export function PrescriptionsTab({
  prescriptions,
  onReviewPrescription,
}: PrescriptionsTabProps) {
  const [filter, setFilter] = useState<'all' | PrescriptionStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedRxId, setSelectedRxId] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prescriptions.filter((rx) => {
      if (filter !== 'all' && rx.status !== filter) return false;
      if (!q) return true;
      return (
        rx.id.toLowerCase().includes(q) ||
        rx.patientName.toLowerCase().includes(q) ||
        rx.fileName.toLowerCase().includes(q) ||
        rx.phone.toLowerCase().includes(q)
      );
    });
  }, [prescriptions, filter, search]);

  const activeRx = useMemo(
    () => prescriptions.find((r) => r.id === selectedRxId) ?? null,
    [prescriptions, selectedRxId]
  );

  const openReview = (rx: PrescriptionRecord) => {
    setSelectedRxId(rx.id);
    setNote(rx.pharmacistNote ?? '');
  };

  const handleDecision = (status: PrescriptionStatus, convertToOrder = false) => {
    if (!activeRx) return;
    onReviewPrescription(
      activeRx.id,
      status,
      note.trim() ||
        (status === 'approved'
          ? 'Verified doctor registration & dosage clarity. Cleared for express dispensing.'
          : status === 'clarification_needed'
          ? 'Requested clearer scan or dosage confirmation from patient.'
          : 'Prescription expired or unreadable; advised video consult.'),
      convertToOrder
    );
    setSelectedRxId(null);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Toolbar */}
      <div className="bg-surface border border-outline-light rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-sand rounded-md">
          {RX_FILTERS.map((tab) => {
            const count =
              tab.id === 'all'
                ? prescriptions.length
                : prescriptions.filter((r) => r.status === tab.id).length;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-surface text-primary shadow-xs'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                {tab.label} <span className="tabular-nums opacity-75">({count})</span>
              </button>
            );
          })}
        </div>

        <div className="relative sm:w-64">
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
            placeholder="Search RX ID, patient, file..."
            className="w-full rounded-md border border-outline-light bg-alabaster pl-9 pr-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
          />
        </div>
      </div>

      {/* Rx Verification Table */}
      <div className="bg-surface border border-outline-light rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] text-on-surface-muted" aria-hidden="true">
              prescriptions
            </span>
            <h3 className="font-title text-title-md text-on-surface">No prescriptions in this queue</h3>
            <p className="font-body text-body-sm text-on-surface-muted max-w-sm">
              New prescriptions uploaded by patients on the Dev Medical storefront appear here immediately for verification.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-light bg-alabaster text-label-sm text-on-surface-muted">
                  <th className="py-3 px-4 font-medium">Rx ID</th>
                  <th className="py-3 px-4 font-medium">Patient &amp; Contact</th>
                  <th className="py-3 px-4 font-medium">Attachment &amp; Preference</th>
                  <th className="py-3 px-4 font-medium">Patient Notes</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Est. Value</th>
                  <th className="py-3 px-4 font-medium text-right">Desk Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-light text-body-sm">
                {filtered.map((rx) => {
                  const meta = RX_STATUS_META[rx.status];
                  return (
                    <tr key={rx.id} className="hover:bg-alabaster transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono text-[12px] font-medium text-primary tabular-nums">
                          {rx.id}
                        </div>
                        <div className="text-[11px] text-on-surface-muted tabular-nums">
                          {formatTimestamp(rx.submittedAt)}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-on-surface">{rx.patientName}</div>
                        <div className="text-[12px] text-on-surface-muted tabular-nums">
                          {rx.phone} · PIN {rx.pincode}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 text-on-surface">
                          <span className="material-symbols-outlined text-[16px] text-teal-deep" aria-hidden="true">
                            description
                          </span>
                          <span className="max-w-[180px] truncate">{rx.fileName}</span>
                        </div>
                        <div className="text-[12px] text-on-surface-muted">
                          {rx.preference === 'call' ? 'Requested pharmacist call' : 'Full prescription dispense'}
                        </div>
                      </td>
                      <td className="py-3 px-4 max-w-[220px]">
                        <p className="text-on-surface-muted line-clamp-2">
                          {rx.notes || 'No extra dosage notes provided.'}
                        </p>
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
                        {rx.linkedOrderId && (
                          <div className="mt-1 font-mono text-[11px] text-teal-deep tabular-nums">
                            Linked: {rx.linkedOrderId}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[13px] tabular-nums whitespace-nowrap">
                        {formatInr(rx.estimatedTotal)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openReview(rx)}
                          className="px-3 py-1.5 rounded-md bg-primary text-on-primary hover:bg-teal-deep font-label text-label-sm transition-colors cursor-pointer"
                        >
                          {rx.status === 'pending_review' ? 'Verify Now' : 'View Audit'}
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

      {/* Pharmacist Verification Drawer */}
      {activeRx && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-primary/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Verify prescription ${activeRx.id}`}
        >
          <div
            className="absolute inset-0"
            onClick={() => setSelectedRxId(null)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-full max-w-lg bg-surface h-full flex flex-col border-l border-outline-light shadow-xl">
            <div className="px-6 py-4 border-b border-outline-light flex items-center justify-between gap-4">
              <div>
                <h3 className="font-headline text-title-lg text-on-surface font-mono tabular-nums">
                  Pharmacist Verification · {activeRx.id}
                </h3>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Submitted {formatTimestamp(activeRx.submittedAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRxId(null)}
                aria-label="Close verification drawer"
                className="w-9 h-9 rounded-full bg-alabaster hover:bg-sand flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
              {/* Document Preview Frame */}
              <div className="rounded-lg border border-outline-light bg-alabaster p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-10 h-10 rounded-md bg-teal-soft text-teal-deep flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                        clinical_notes
                      </span>
                    </span>
                    <div className="min-w-0">
                      <div className="font-title text-title-md text-on-surface truncate">
                        {activeRx.fileName}
                      </div>
                      <div className="font-body text-body-sm text-on-surface-muted">
                        Encrypted clinical upload · Schedule H audit ready
                      </div>
                    </div>
                  </div>
                </div>
                <div className="border-t border-outline-light pt-3 grid grid-cols-2 gap-3 text-body-sm">
                  <div>
                    <span className="text-on-surface-muted block text-[12px]">Patient</span>
                    <span className="font-medium text-on-surface">{activeRx.patientName}</span>
                  </div>
                  <div>
                    <span className="text-on-surface-muted block text-[12px]">Contact &amp; PIN</span>
                    <span className="font-mono text-[12px] text-on-surface tabular-nums">
                      {activeRx.phone} · {activeRx.pincode}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-on-surface-muted block text-[12px]">Patient Instructions</span>
                    <span className="text-on-surface">
                      {activeRx.notes || 'Standard full prescription fulfillment.'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Pharmacist Review Notes */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="rx-audit-note" className="font-label text-label-md text-on-surface">
                  Registered Pharmacist Audit Note
                </label>
                <textarea
                  id="rx-audit-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Record prescriber registration verification, drug interaction check, or clarification reason..."
                  className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
                />
              </div>

              {activeRx.reviewedBy && (
                <div className="text-body-sm text-on-surface-muted">
                  Last reviewed by <span className="font-medium text-on-surface">{activeRx.reviewedBy}</span>
                  {activeRx.linkedOrderId && (
                    <> · Dispatch Order <span className="font-mono text-primary">{activeRx.linkedOrderId}</span></>
                  )}
                </div>
              )}

              {/* Decision Controls */}
              <div className="flex flex-col gap-2.5 pt-2 border-t border-outline-light">
                <button
                  type="button"
                  onClick={() => handleDecision('approved', true)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary px-4 py-2.5 font-label text-label-lg hover:bg-teal-deep transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    verified
                  </span>
                  {activeRx.linkedOrderId
                    ? 'Approve & Save Audit'
                    : 'Approve & Create Express Order'}
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleDecision('clarification_needed', false)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-outline-light bg-sand hover:bg-teal-soft/60 text-on-surface px-3 py-2 font-label text-label-md transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      contact_phone
                    </span>
                    Request Clarification
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision('rejected', false)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-error/30 bg-error/5 hover:bg-error/10 text-error px-3 py-2 font-label text-label-md transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      block
                    </span>
                    Reject Rx
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
