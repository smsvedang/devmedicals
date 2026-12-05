import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CATEGORIES,
  PRODUCTS,
  type PolicyContent,
  type ProductItem,
} from '../data/pharmacyData';
import { ResilientImage } from './ResilientImage';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}

function ModalShell({
  title,
  onClose,
  maxWidthClass = 'max-w-lg',
  children,
}: ModalShellProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-primary/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div
        className={`relative z-10 w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto rounded-xl bg-surface border border-outline-light shadow-xl`}
      >
        <div className="sticky top-0 z-10 bg-surface px-gutter-lg py-gutter-md border-b border-outline-light flex items-center justify-between gap-gutter-md">
          <h2 className="font-headline text-title-lg text-on-surface">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="w-9 h-9 rounded-full bg-alabaster hover:bg-sand text-on-surface flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>
        <div className="p-gutter-lg">{children}</div>
      </div>
    </div>
  );
}

/* 1. Prescription Upload Modal */
interface PrescriptionModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrescriptionModal({ open, onClose }: PrescriptionModalProps) {
  const [fileName, setFileName] = useState<string>('');
  const [phone, setPhone] = useState('');
  const [pincode, setPincode] = useState('400050');
  const [preference, setPreference] = useState<'full' | 'call'>('full');
  const [notes, setNotes] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  if (!open) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmittedRef(`RX-${Math.floor(100000 + Math.random() * 900000)}`);
  };

  const handleResetAndClose = () => {
    setSubmittedRef('');
    setFileName('');
    setNotes('');
    onClose();
  };

  return (
    <ModalShell title="Order via Prescription" onClose={handleResetAndClose}>
      {submittedRef ? (
        <div className="py-gutter-md flex flex-col items-center text-center gap-gutter-md">
          <div className="w-14 h-14 rounded-full bg-teal-soft text-success flex items-center justify-center">
            <span className="material-symbols-outlined text-[30px]" aria-hidden="true">
              verified
            </span>
          </div>
          <h3 className="font-headline text-headline-md text-on-surface">
            Prescription Submitted ({submittedRef})
          </h3>
          <p className="font-body text-body-md text-on-surface-muted">
            Our registered pharmacist desk is reviewing{' '}
            <span className="font-medium text-on-surface">
              {fileName || 'your uploaded prescription'}
            </span>
            . You will receive an itemized verification summary on {phone} within 10 minutes.
          </p>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="mt-2 inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-xl py-3 font-label text-label-lg hover:bg-teal-deep transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <p className="font-body text-body-md text-on-surface-muted">
            Upload a clear photo or PDF of your doctor&apos;s prescription. All Schedule H medicines are verified by a licensed pharmacist before dispatch.
          </p>

          <label className="rounded-lg border border-dashed border-slate-teal bg-alabaster hover:bg-teal-soft/25 transition-colors p-gutter-lg flex flex-col items-center text-center gap-2 cursor-pointer">
            <span className="w-11 h-11 rounded-full bg-teal-soft text-teal-deep flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                upload_file
              </span>
            </span>
            <span className="font-title text-title-md text-on-surface">
              {fileName ? fileName : 'Select prescription image or PDF'}
            </span>
            <span className="font-body text-body-sm text-on-surface-muted">
              Supports JPG, PNG, or PDF up to 10 MB
            </span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="rx-phone" className="font-label text-label-md text-on-surface">
                Mobile Number
              </label>
              <input
                id="rx-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98200 12345"
                className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="rx-pin" className="font-label text-label-md text-on-surface">
                Delivery PIN Code
              </label>
              <input
                id="rx-pin"
                type="text"
                required
                pattern="[0-9]{6}"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="400050"
                className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-slate-teal"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface">
              Fulfillment Preference
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setPreference('full')}
                className={`rounded-md border px-3 py-2.5 text-left font-label text-label-md transition-colors cursor-pointer ${
                  preference === 'full'
                    ? 'border-primary bg-teal-soft/50 text-on-surface'
                    : 'border-outline-light bg-surface text-on-surface-muted'
                }`}
              >
                Order everything as prescribed
              </button>
              <button
                type="button"
                onClick={() => setPreference('call')}
                className={`rounded-md border px-3 py-2.5 text-left font-label text-label-md transition-colors cursor-pointer ${
                  preference === 'call'
                    ? 'border-primary bg-teal-soft/50 text-on-surface'
                    : 'border-outline-light bg-surface text-on-surface-muted'
                }`}
              >
                Request pharmacist call first
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="rx-notes" className="font-label text-label-md text-on-surface">
              Additional Dosage Notes (Optional)
            </label>
            <input
              id="rx-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Need 15 days supply only, prefer generic equivalent"
              className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
            />
          </div>

          <button
            type="submit"
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-gutter-xl py-3 font-label text-label-lg hover:bg-teal-deep transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              prescriptions
            </span>
            Submit for Pharmacist Verification
          </button>
        </form>
      )}
    </ModalShell>
  );
}

/* 2. Doctor & Pharmacist Consultation Modal */
export type ConsultType = 'physician' | 'pharmacist';

interface ConsultationModalProps {
  open: boolean;
  initialType: ConsultType;
  onClose: () => void;
}

const TIME_SLOTS = ['10:30 AM', '11:15 AM', '12:00 PM', '04:30 PM', '06:00 PM', '07:15 PM'];

export function ConsultationModal({
  open,
  initialType,
  onClose,
}: ConsultationModalProps) {
  const [consultType, setConsultType] = useState<ConsultType>(initialType);
  const [selectedSlot, setSelectedSlot] = useState<string>(TIME_SLOTS[0]);
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [concern, setConcern] = useState('');
  const [bookingId, setBookingId] = useState('');

  if (!open) return null;

  const activeType = consultType;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setBookingId(`CON-${Math.floor(10000 + Math.random() * 90000)}`);
  };

  const handleResetAndClose = () => {
    setBookingId('');
    setConcern('');
    onClose();
  };

  return (
    <ModalShell
      title={
        activeType === 'physician'
          ? 'Video Consult — General Physician'
          : 'Book Free Pharmacist Review'
      }
      onClose={handleResetAndClose}
    >
      {bookingId ? (
        <div className="py-gutter-md flex flex-col items-center text-center gap-gutter-md">
          <div className="w-14 h-14 rounded-full bg-teal-soft text-success flex items-center justify-center">
            <span className="material-symbols-outlined text-[30px]" aria-hidden="true">
              event_available
            </span>
          </div>
          <h3 className="font-headline text-headline-md text-on-surface">
            Appointment Confirmed ({bookingId})
          </h3>
          <p className="font-body text-body-md text-on-surface-muted">
            {activeType === 'physician'
              ? `Your 15-minute video consultation with Dr. Kavita Rao & team is scheduled for today at ${selectedSlot}.`
              : `Our senior clinical pharmacist will call ${phone} today at ${selectedSlot} for your medication review.`}
          </p>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="mt-2 inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-xl py-3 font-label text-label-lg hover:bg-teal-deep transition-colors cursor-pointer"
          >
            Back to Dev Medical
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-2 gap-gutter-sm p-1 bg-sand rounded-lg">
            <button
              type="button"
              onClick={() => setConsultType('physician')}
              className={`px-3 py-2 rounded-md font-label text-label-md transition-colors cursor-pointer ${
                activeType === 'physician'
                  ? 'bg-surface text-primary shadow-sm'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              General Physician (₹299)
            </button>
            <button
              type="button"
              onClick={() => setConsultType('pharmacist')}
              className={`px-3 py-2 rounded-md font-label text-label-md transition-colors cursor-pointer ${
                activeType === 'pharmacist'
                  ? 'bg-surface text-primary shadow-sm'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              Pharmacist Review (Free)
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Select Today&apos;s Available Slot
            </span>
            <div className="grid grid-cols-3 gap-2">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`py-2 px-2.5 rounded-md border font-label text-label-md tabular-nums transition-colors cursor-pointer ${
                    selectedSlot === slot
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-outline-light bg-alabaster text-on-surface hover:bg-sand'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="consult-name" className="font-label text-label-md text-on-surface">
                Patient Full Name
              </label>
              <input
                id="consult-name"
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Rohan Kulkarni"
                className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="consult-phone" className="font-label text-label-md text-on-surface">
                Mobile Number
              </label>
              <input
                id="consult-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98200 12345"
                className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="consult-concern" className="font-label text-label-md text-on-surface">
              {activeType === 'physician'
                ? 'Brief Symptoms or Consultation Reason'
                : 'Medications or Interaction Question'}
            </label>
            <textarea
              id="consult-concern"
              rows={2}
              required
              value={concern}
              onChange={(e) => setConcern(e.target.value)}
              placeholder={
                activeType === 'physician'
                  ? 'e.g. Seasonal fever and throat discomfort for 2 days'
                  : 'e.g. Checking Vitamin D3 timing alongside BP medication'
              }
              className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
            />
          </div>

          <button
            type="submit"
            className="mt-1 inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-xl py-3 font-label text-label-lg hover:bg-teal-deep transition-colors cursor-pointer"
          >
            {activeType === 'physician'
              ? `Confirm Video Consult · ₹299 (${selectedSlot})`
              : `Confirm Free Review (${selectedSlot})`}
          </button>
        </form>
      )}
    </ModalShell>
  );
}

/* 3. Search Medicines & Kits Modal */
interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onAddToCart: (product: ProductItem) => void;
  onSelectProduct: (product: ProductItem) => void;
}

export function SearchModal({
  open,
  onClose,
  onAddToCart,
  onSelectProduct,
}: SearchModalProps) {
  const [query, setQuery] = useState('');

  if (!open) return null;

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.fullName.toLowerCase().includes(trimmed) ||
          p.description.toLowerCase().includes(trimmed) ||
          p.category.toLowerCase().includes(trimmed)
      )
    : PRODUCTS.slice(0, 6);

  return (
    <ModalShell title="Search Medicines & Healthcare" onClose={onClose} maxWidthClass="max-w-2xl">
      <div className="flex flex-col gap-gutter-md">
        <div className="relative">
          <span
            className="material-symbols-outlined text-[20px] text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search glucometer, Vitamin D3, probiotic, BP monitor..."
            className="w-full rounded-full border border-outline-light bg-alabaster pl-11 pr-4 py-3 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setQuery(cat.name.split(' ')[0])}
              className="px-3 py-1.5 rounded-full bg-sand hover:bg-teal-soft text-on-surface font-label text-label-md transition-colors cursor-pointer"
            >
              {cat.name}
            </button>
          ))}
        </div>

        {matches.length === 0 ? (
          <div className="py-8 text-center text-on-surface-muted font-body text-body-md">
            No products matched &ldquo;{query}&rdquo;. Try searching for &ldquo;Omega-3&rdquo;, &ldquo;Thermometer&rdquo;, or &ldquo;Diabetes&rdquo;.
          </div>
        ) : (
          <ul className="divide-y divide-outline-light">
            {matches.map((item) => (
              <li key={item.id} className="py-3 flex items-center justify-between gap-gutter-md">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectProduct(item);
                  }}
                  className="flex items-center gap-gutter-md text-left flex-1 min-w-0 cursor-pointer group"
                >
                  <div className="w-14 h-14 rounded-md bg-alabaster border border-outline-light p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                    <ResilientImage
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-title text-title-md text-on-surface group-hover:text-teal-deep truncate">
                      {item.name}
                    </h4>
                    <p className="font-body text-body-sm text-on-surface-muted truncate">
                      {item.packSize} · ₹{item.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onAddToCart(item)}
                  className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-md py-2 font-label text-label-md hover:bg-teal-deep transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Add to Cart
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ModalShell>
  );
}

/* 4. Product Quick-View Modal */
interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToCart: (product: ProductItem) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  if (!product) return null;

  const savings = product.mrp - product.price;

  return (
    <ModalShell title="Product Details" onClose={onClose} maxWidthClass="max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-start">
        <div className="md:col-span-5 rounded-lg bg-alabaster border border-outline-light p-gutter-md h-64 flex items-center justify-center overflow-hidden">
          <ResilientImage
            src={product.image}
            alt={product.alt}
            className="w-full h-full object-contain"
          />
        </div>
        <div className="md:col-span-7 flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-teal-deep">
            {product.manufacturer} · {product.badge}
          </span>
          <h3 className="font-headline text-headline-md text-on-surface">
            {product.fullName}
          </h3>
          <p className="font-body text-body-sm text-on-surface-muted">{product.packSize}</p>

          <div className="flex items-baseline gap-3 pt-1">
            <span className="font-headline text-headline-md text-primary tabular-nums">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {savings > 0 && (
              <>
                <span className="font-body text-body-md text-on-surface-muted line-through tabular-nums">
                  ₹{product.mrp.toLocaleString('en-IN')}
                </span>
                <span className="font-label text-label-md text-success tabular-nums">
                  Save ₹{savings}
                </span>
              </>
            )}
          </div>

          <p className="font-body text-body-md text-on-surface pt-1">{product.description}</p>

          <ul className="flex flex-col gap-1.5 pt-2">
            {product.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2 font-body text-body-sm text-on-surface-muted">
                <span className="material-symbols-outlined text-[16px] text-success mt-0.5" aria-hidden="true">
                  check_circle
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="pt-gutter-md flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                onAddToCart(product);
                onClose();
              }}
              className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-xl py-3 font-label text-label-lg hover:bg-teal-deep transition-colors cursor-pointer"
            >
              Add to Bag · ₹{product.price.toLocaleString('en-IN')}
            </button>
            <span className="font-label text-label-md text-on-surface-muted">
              2-hour express dispatch eligible
            </span>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

/* 5. Policy Info Modal */
interface PolicyModalProps {
  policy: PolicyContent | null;
  onClose: () => void;
}

export function PolicyModal({ policy, onClose }: PolicyModalProps) {
  if (!policy) return null;

  return (
    <ModalShell title={policy.title} onClose={onClose}>
      <div className="flex flex-col gap-gutter-md">
        <span className="font-label text-label-md text-on-surface-muted">{policy.updated}</span>
        {policy.sections.map((section) => (
          <div key={section.heading} className="flex flex-col gap-1">
            <h3 className="font-title text-title-md text-on-surface">{section.heading}</h3>
            <p className="font-body text-body-md text-on-surface-muted">{section.body}</p>
          </div>
        ))}
        <div className="pt-2 border-t border-outline-light flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-lg py-2.5 font-label text-label-lg hover:bg-teal-deep transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
