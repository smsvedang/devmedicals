import { useState, type FormEvent } from 'react';
import type { StoreSettings } from '../../store/usePharmacyStore';

interface SettingsTabProps {
  settings: StoreSettings;
  onUpdateSettings: (patch: Partial<StoreSettings>) => void;
  onResetDemoData: () => void;
}

export function SettingsTab({
  settings,
  onUpdateSettings,
  onResetDemoData,
}: SettingsTabProps) {
  const [formData, setFormData] = useState<StoreSettings>(settings);
  const [savedBanner, setSavedBanner] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onUpdateSettings(formData);
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <div className="max-w-3xl flex flex-col gap-6">
      {savedBanner && (
        <div className="rounded-lg bg-success/10 border border-success/30 px-4 py-3 flex items-center gap-2 text-success font-label text-label-md">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            check_circle
          </span>
          Store settings updated successfully and synced to live storefront.
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-surface border border-outline-light rounded-lg p-6 flex flex-col gap-6">
        <div>
          <h2 className="font-headline text-title-lg text-on-surface">Storefront &amp; Hub Configuration</h2>
          <p className="font-body text-body-sm text-on-surface-muted">
            Configure branding, support contacts, express delivery thresholds, and active pharmacist credentials for coppercells.in.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="store-name" className="font-label text-label-md text-on-surface">
              Store Name
            </label>
            <input
              id="store-name"
              type="text"
              required
              value={formData.storeName}
              onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
              className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="store-domain" className="font-label text-label-md text-on-surface">
              Domain / Handle
            </label>
            <input
              id="store-domain"
              type="text"
              required
              value={formData.domain}
              onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
              className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="support-phone" className="font-label text-label-md text-on-surface">
              Support Phone
            </label>
            <input
              id="support-phone"
              type="text"
              required
              value={formData.supportPhone}
              onChange={(e) => setFormData({ ...formData, supportPhone: e.target.value })}
              className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="support-email" className="font-label text-label-md text-on-surface">
              Support Email
            </label>
            <input
              id="support-email"
              type="email"
              required
              value={formData.supportEmail}
              onChange={(e) => setFormData({ ...formData, supportEmail: e.target.value })}
              className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="hub-address" className="font-label text-label-md text-on-surface">
            Licensed Pharmacy Hub Address
          </label>
          <input
            id="hub-address"
            type="text"
            required
            value={formData.hubAddress}
            onChange={(e) => setFormData({ ...formData, hubAddress: e.target.value })}
            className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="free-thresh" className="font-label text-label-md text-on-surface">
              Free Delivery Threshold (INR)
            </label>
            <input
              id="free-thresh"
              type="number"
              min="0"
              required
              value={formData.freeDeliveryThreshold}
              onChange={(e) => setFormData({ ...formData, freeDeliveryThreshold: Number(e.target.value) })}
              className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-mono tabular-nums text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="express-fee" className="font-label text-label-md text-on-surface">
              Standard Express Delivery Fee (INR)
            </label>
            <input
              id="express-fee"
              type="number"
              min="0"
              required
              value={formData.expressDeliveryFee}
              onChange={(e) => setFormData({ ...formData, expressDeliveryFee: Number(e.target.value) })}
              className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-mono tabular-nums text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="pharmacist-duty" className="font-label text-label-md text-on-surface">
            Registered Pharmacist on Duty (Audit Signature)
          </label>
          <input
            id="pharmacist-duty"
            type="text"
            required
            value={formData.pharmacistOnDuty}
            onChange={(e) => setFormData({ ...formData, pharmacistOnDuty: e.target.value })}
            className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
          />
        </div>

        <div className="pt-4 border-t border-outline-light flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-full bg-primary text-on-primary hover:bg-teal-deep font-label text-label-lg transition-colors cursor-pointer"
          >
            Save Store Configuration
          </button>
        </div>
      </form>

      {/* Reset Demo Data Section */}
      <section className="bg-surface border border-outline-light rounded-lg p-6 flex flex-col gap-4">
        <div>
          <h2 className="font-headline text-title-lg text-on-surface">Demo Data &amp; State Reset</h2>
          <p className="font-body text-body-sm text-on-surface-muted">
            Reset all orders, inventory levels, prescriptions, and consultations back to initial seed data.
          </p>
        </div>

        {showResetConfirm ? (
          <div className="rounded-lg bg-error/10 border border-error/30 p-4 flex flex-col gap-3">
            <p className="font-body text-body-md text-on-surface font-medium">
              Are you sure you want to reset all admin and storefront data? This will clear custom orders and reset inventory.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setShowResetConfirm(false);
                }}
                className="px-4 py-2 rounded-md bg-error text-on-success font-label text-label-md hover:opacity-90 cursor-pointer"
              >
                Yes, Reset Everything
              </button>
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 rounded-md border border-outline-light bg-surface hover:bg-sand font-label text-label-md text-on-surface cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="self-start px-4 py-2.5 rounded-md border border-outline-light bg-surface hover:bg-alabaster font-label text-label-md text-error transition-colors cursor-pointer"
          >
            Reset Store &amp; Demo Data
          </button>
        )}
      </section>
    </div>
  );
}
