import { useMemo, useState } from 'react';
import type { ConsultationRecord, ConsultationStatus } from '../../store/usePharmacyStore';
import { CONSULT_STATUS_META, formatTimestamp } from './adminUtils';

interface ConsultationsTabProps {
  consultations: ConsultationRecord[];
  onUpdateConsultation: (
    id: string,
    patch: Partial<Pick<ConsultationRecord, 'status' | 'slot' | 'clinicalNotes' | 'digitalRxIssued'>>
  ) => void;
}

const CONSULT_TABS: { id: 'all' | ConsultationStatus; label: string }[] = [
  { id: 'all', label: 'All Consults' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'in_progress', label: 'In Session' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

export function ConsultationsTab({
  consultations,
  onUpdateConsultation,
}: ConsultationsTabProps) {
  const [filter, setFilter] = useState<'all' | ConsultationStatus>('all');
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [clinicalNoteDraft, setClinicalNoteDraft] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return consultations.filter((c) => {
      if (filter !== 'all' && c.status !== filter) return false;
      if (!q) return true;
      return (
        c.id.toLowerCase().includes(q) ||
        c.patientName.toLowerCase().includes(q) ||
        c.doctorName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
      );
    });
  }, [consultations, filter, search]);

  const activeConsult = useMemo(
    () => consultations.find((c) => c.id === activeId) ?? null,
    [consultations, activeId]
  );

  const openInspector = (c: ConsultationRecord) => {
    setActiveId(c.id);
    setClinicalNoteDraft(c.clinicalNotes ?? '');
  };

  const handleSaveNotes = () => {
    if (!activeConsult) return;
    onUpdateConsultation(activeConsult.id, {
      clinicalNotes: clinicalNoteDraft,
      status: 'completed',
      digitalRxIssued: true,
    });
    setActiveId(null);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Toolbar */}
      <div className="bg-surface border border-outline-light rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-sand rounded-md">
          {CONSULT_TABS.map((tab) => {
            const count =
              tab.id === 'all'
                ? consultations.length
                : consultations.filter((c) => c.status === tab.id).length;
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
            placeholder="Search ID, patient, doctor..."
            className="w-full rounded-md border border-outline-light bg-alabaster pl-9 pr-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
          />
        </div>
      </div>

      {/* Consultations Table */}
      <div className="bg-surface border border-outline-light rounded-lg overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] text-on-surface-muted" aria-hidden="true">
              medical_services
            </span>
            <h3 className="font-title text-title-md text-on-surface">No consultations found</h3>
            <p className="font-body text-body-sm text-on-surface-muted max-w-sm">
              Video consultations booked by patients on the storefront appear here with assigned doctors and time slots.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-light bg-alabaster text-label-sm text-on-surface-muted">
                  <th className="py-3 px-4 font-medium">ID &amp; Slot</th>
                  <th className="py-3 px-4 font-medium">Patient Details</th>
                  <th className="py-3 px-4 font-medium">Doctor / Clinician</th>
                  <th className="py-3 px-4 font-medium">Concern</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-light text-body-sm">
                {filtered.map((con) => {
                  const meta = CONSULT_STATUS_META[con.status];
                  return (
                    <tr key={con.id} className="hover:bg-alabaster transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono text-[12px] font-medium text-primary tabular-nums">
                          {con.id}
                        </div>
                        <div className="font-label text-label-sm text-teal-deep tabular-nums">
                          {con.slot}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-on-surface">{con.patientName}</div>
                        <div className="text-[12px] text-on-surface-muted tabular-nums">
                          {con.phone}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-on-surface">
                        {con.doctorName}
                      </td>
                      <td className="py-3 px-4 max-w-[240px]">
                        <p className="text-on-surface-muted line-clamp-2">{con.concern}</p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm font-label text-label-sm ${meta.bgClass} ${meta.textClass}`}
                        >
                          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                            {meta.icon}
                          </span>
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openInspector(con)}
                          className="px-3 py-1.5 rounded-md bg-primary text-on-primary hover:bg-teal-deep font-label text-label-sm transition-colors cursor-pointer"
                        >
                          {con.status === 'completed' ? 'Clinical Notes' : 'Open Session'}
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

      {/* Consultation Inspector Drawer */}
      {activeConsult && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-primary/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`Consultation session ${activeConsult.id}`}
        >
          <div
            className="absolute inset-0"
            onClick={() => setActiveId(null)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-full max-w-lg bg-surface h-full flex flex-col border-l border-outline-light shadow-xl">
            <div className="px-6 py-4 border-b border-outline-light flex items-center justify-between gap-4">
              <div>
                <h3 className="font-headline text-title-lg text-on-surface font-mono tabular-nums">
                  Consultation · {activeConsult.id}
                </h3>
                <p className="font-body text-body-sm text-on-surface-muted">
                  {activeConsult.doctorName} · {activeConsult.slot}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveId(null)}
                className="w-9 h-9 rounded-full bg-alabaster hover:bg-sand flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
              <div className="rounded-lg border border-outline-light bg-alabaster p-4 flex flex-col gap-2 text-body-sm">
                <div>
                  <span className="text-on-surface-muted block text-[12px]">Patient</span>
                  <span className="font-medium text-on-surface">{activeConsult.patientName} ({activeConsult.phone})</span>
                </div>
                <div>
                  <span className="text-on-surface-muted block text-[12px]">Reported Concern</span>
                  <span className="text-on-surface">{activeConsult.concern}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="consult-status-select" className="font-label text-label-md text-on-surface">
                  Session Stage
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['scheduled', 'in_progress', 'completed', 'cancelled'] as ConsultationStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdateConsultation(activeConsult.id, { status: st })}
                      className={`px-3 py-2 rounded-md border font-label text-label-sm text-left transition-colors cursor-pointer ${
                        activeConsult.status === st
                          ? 'border-primary bg-primary text-on-primary'
                          : 'border-outline-light bg-alabaster text-on-surface hover:bg-sand'
                      }`}
                    >
                      {CONSULT_STATUS_META[st].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="clinical-notes" className="font-label text-label-md text-on-surface">
                  Doctor / Pharmacist Clinical Notes &amp; Digital Rx
                </label>
                <textarea
                  id="clinical-notes"
                  rows={4}
                  value={clinicalNoteDraft}
                  onChange={(e) => setClinicalNoteDraft(e.target.value)}
                  placeholder="Record diagnosis, dosage recommendations, or digital prescription notes..."
                  className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
                />
              </div>

              <button
                type="button"
                onClick={handleSaveNotes}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-primary text-on-primary px-4 py-3 font-label text-label-lg hover:bg-teal-deep transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  task_alt
                </span>
                Save Clinical Notes &amp; Issue Digital Rx
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
