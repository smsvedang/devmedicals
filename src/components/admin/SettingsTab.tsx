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
          <h2 className="font-headline text-title-lg text-on-surface">Storefront &amp; API Gateway Configuration</h2>
          <p className="font-body text-body-sm text-on-surface-muted">
            Configure Shipmozo logistics API, Cashfree payment gateway credentials, doctor availability text, and support details.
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

        {/* Shipping Integration (Shipmozo) */}
        <div className="rounded-lg border border-outline-light bg-alabaster p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-title text-title-md text-on-surface">Shipping Gateway · Shipmozo</h3>
              <p className="font-body text-body-sm text-on-surface-muted">Automated AWB generation and cold-chain courier dispatch</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-teal-soft text-teal-deep font-label text-label-xs">
              Integrated
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="shipmozo-key" className="font-label text-label-sm text-on-surface">
              Shipmozo API Key / Merchant Secret
            </label>
            <input
              id="shipmozo-key"
              type="text"
              value={formData.shipmozoApiKey}
              onChange={(e) => setFormData({ ...formData, shipmozoApiKey: e.target.value })}
              placeholder="smz_live_..."
              className="rounded-md border border-outline-light bg-surface px-3 py-2 font-mono text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
            />
          </div>
        </div>

        {/* Payment Gateway (Cashfree) */}
        <div className="rounded-lg border border-outline-light bg-alabaster p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-title text-title-md text-on-surface">Payment Gateway · Cashfree</h3>
              <p className="font-body text-body-sm text-on-surface-muted">UPI, Cards, and NetBanking checkout integration</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-teal-soft text-teal-deep font-label text-label-xs">
              Integrated
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="cashfree-id" className="font-label text-label-sm text-on-surface">
              Cashfree App ID / Client Key
            </label>
            <input
              id="cashfree-id"
              type="text"
              value={formData.cashfreeAppId}
              onChange={(e) => setFormData({ ...formData, cashfreeAppId: e.target.value })}
              placeholder="cf_live_..."
              className="rounded-md border border-outline-light bg-surface px-3 py-2 font-mono text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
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
            Reset all orders, inventory levels, prescriptions, FAQs, and consultations back to initial seed data.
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
