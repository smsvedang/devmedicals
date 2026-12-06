import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { ProductItem } from '../data/pharmacyData';
import { ResilientImage } from './ResilientImage';

export interface CartEntry {
  product: ProductItem;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartEntry[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  cashfreeAppId: string;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  cashfreeAppId,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('400050');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'upi' | 'cashfree'>('cashfree');
  const [orderId, setOrderId] = useState('');

  if (!open) return null;

  const subtotal = items.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  const deliveryFee = subtotal >= 999 || subtotal === 0 ? 0 : 49;
  const total = subtotal + deliveryFee;
  const totalUnits = items.reduce((sum, entry) => sum + entry.quantity, 0);

  const handlePlaceOrder = (e: FormEvent) => {
    e.preventDefault();
    const generatedId = `DM-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderId(generatedId);
    setStep('confirmed');
    onClearCart();
  };

  const handleCloseDrawer = () => {
    if (step === 'confirmed') {
      setStep('bag');
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-primary/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div className="absolute inset-0" onClick={handleCloseDrawer} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-md bg-surface h-full flex flex-col border-l border-outline-light shadow-xl">
        {/* Drawer Header */}
        <div className="px-gutter-lg py-gutter-md border-b border-outline-light flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[22px] text-primary" aria-hidden="true">
              shopping_bag
            </span>
            <h2 className="font-headline text-title-lg text-on-surface">
              {step === 'bag' && `Your Pharmacy Bag (${totalUnits})`}
              {step === 'checkout' && 'Shipmozo Express & Cashfree Checkout'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Close bag"
            className="w-10 h-10 rounded-full bg-alabaster hover:bg-sand text-on-surface flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-gutter-lg py-gutter-md">
          {step === 'confirmed' ? (
            <div className="py-gutter-xl flex flex-col items-center text-center gap-gutter-md">
              <div className="w-14 h-14 rounded-full bg-teal-soft text-success flex items-center justify-center">
                <span className="material-symbols-outlined text-[30px]" aria-hidden="true">
                  check_circle
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-on-surface">
                Order #{orderId} Confirmed
              </h3>
              <p className="font-body text-body-md text-on-surface-muted max-w-xs">
                Shipmozo Express AWB generated. Cashfree gateway payment processed successfully for PIN {pincode}.
              </p>
              <div className="w-full rounded-lg bg-alabaster border border-outline-light p-gutter-md text-left flex flex-col gap-2">
                <div className="flex justify-between text-body-sm">
                  <span className="text-on-surface-muted">Recipient</span>
                  <span className="font-medium text-on-surface">{customerName || 'Valued Patient'}</span>
                </div>
                <div className="flex justify-between text-body-sm">
                  <span className="text-on-surface-muted">Payment Gateway</span>
                  <span className="font-medium text-success">Cashfree Verified ({cashfreeAppId.slice(0, 10)}...)</span>
                </div>
                <div className="flex justify-between text-body-sm">
                  <span className="text-on-surface-muted">Shipping Courier</span>
                  <span className="font-medium text-primary">Shipmozo Cold-Chain Express</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseDrawer}
                className="mt-gutter-sm inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-xl py-3 font-label text-label-lg hover:bg-teal-deep transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-gutter-xl flex flex-col items-center text-center gap-gutter-md">
              <div className="w-14 h-14 rounded-full bg-alabaster text-on-surface-muted flex items-center justify-center">
                <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                  local_pharmacy
                </span>
              </div>
              <h3 className="font-title text-title-lg text-on-surface">Your bag is empty</h3>
              <p className="font-body text-body-md text-on-surface-muted max-w-xs">
                Browse Today&apos;s Best Offers or Best Sellers to add verified health essentials to your 2-hour delivery bag.
              </p>
              <button
                type="button"
                onClick={handleCloseDrawer}
                className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-lg py-2.5 font-label text-label-lg hover:bg-teal-deep transition-colors cursor-pointer"
              >
                Explore Products
              </button>
            </div>
          ) : step === 'bag' ? (
            <div className="flex flex-col gap-gutter-md">
              <div className="rounded-lg bg-teal-soft/60 px-gutter-md py-2.5 flex items-center gap-2 text-body-sm text-on-teal-soft">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  local_shipping
                </span>
                <span>
                  {subtotal >= 999
                    ? 'Free Shipmozo 2-hour express delivery unlocked.'
                    : `Add ₹${(999 - subtotal).toLocaleString('en-IN')} more for Free Shipmozo express delivery.`}
                </span>
              </div>

              <ul className="divide-y divide-outline-light">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="py-gutter-md flex items-center gap-gutter-md">
                    <div className="w-16 h-16 rounded-md bg-alabaster border border-outline-light p-2 shrink-0 flex items-center justify-center overflow-hidden">
                      <ResilientImage
                        src={product.image}
                        alt={product.alt}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-title text-title-md text-on-surface truncate">
                        {product.name}
                      </h4>
                      <p className="font-body text-body-sm text-on-surface-muted truncate">
                        {product.packSize}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="font-title text-title-md text-on-surface tabular-nums">
                          ₹{(product.price * quantity).toLocaleString('en-IN')}
                        </span>
                        <div className="inline-flex items-center rounded-full border border-outline-light bg-alabaster">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, -1)}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="w-8 h-8 flex items-center justify-center text-on-surface hover:text-teal-deep cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              remove
                            </span>
                          </button>
                          <span className="px-2 font-label text-label-md tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, 1)}
                            aria-label={`Increase quantity of ${product.name}`}
                            className="w-8 h-8 flex items-center justify-center text-on-surface hover:text-teal-deep cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              add
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="text-on-surface-muted hover:text-error p-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="flex flex-col gap-gutter-md">
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="inline-flex items-center gap-1 text-label-lg text-teal-deep hover:underline self-start cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
                Back to bag
              </button>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="checkout-name" className="font-label text-label-md text-on-surface">
                  Patient / Recipient Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Ananya Deshmukh"
                  className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
                />
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="checkout-phone" className="font-label text-label-md text-on-surface">
                    Mobile Number
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    pattern="[0-9+\s-]{8,15}"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98200 12345"
                    className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="checkout-pin" className="font-label text-label-md text-on-surface">
                    Delivery PIN Code
                  </label>
                  <input
                    id="checkout-pin"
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

              <div className="flex flex-col gap-1.5">
                <label htmlFor="checkout-address" className="font-label text-label-md text-on-surface">
                  Street Address &amp; Landmark
                </label>
                <textarea
                  id="checkout-address"
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat / Wing, Building Name, Road"
                  className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
                />
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-on-surface">Payment Gateway (Cashfree / UPI / COD)</span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cashfree')}
                    className={`rounded-md border px-3 py-2.5 text-center font-label text-label-sm transition-colors cursor-pointer ${
                      paymentMethod === 'cashfree'
                        ? 'border-primary bg-teal-soft/50 text-on-surface font-semibold'
                        : 'border-outline-light bg-surface text-on-surface-muted'
                    }`}
                  >
                    Cashfree Gateway
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`rounded-md border px-3 py-2.5 text-center font-label text-label-sm transition-colors cursor-pointer ${
                      paymentMethod === 'upi'
                        ? 'border-primary bg-teal-soft/50 text-on-surface font-semibold'
                        : 'border-outline-light bg-surface text-on-surface-muted'
                    }`}
                  >
                    UPI Direct
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`rounded-md border px-3 py-2.5 text-center font-label text-label-sm transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-primary bg-teal-soft/50 text-on-surface font-semibold'
                        : 'border-outline-light bg-surface text-on-surface-muted'
                    }`}
                  >
                    Pay on Delivery
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="px-gutter-lg py-gutter-md border-t border-outline-light bg-alabaster flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between text-body-md">
              <span className="text-on-surface-muted">Subtotal</span>
              <span className="font-medium text-on-surface tabular-nums">
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center justify-between text-body-md">
              <span className="text-on-surface-muted">Shipmozo Express Delivery</span>
              <span className={`font-medium tabular-nums ${deliveryFee === 0 ? 'text-success' : 'text-on-surface'}`}>
                {deliveryFee === 0 ? 'Free' : `₹${deliveryFee}`}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-outline-light">
              <span className="font-title text-title-md text-on-surface">Total Payable</span>
              <span className="font-headline text-title-lg text-primary tabular-nums">
                ₹{total.toLocaleString('en-IN')}
              </span>
            </div>
            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full mt-1 inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-xl py-3 font-label text-label-lg hover:bg-teal-deep transition-colors cursor-pointer"
              >
                Proceed to Secure Checkout
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full mt-1 inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-xl py-3 font-label text-label-lg hover:bg-teal-deep transition-colors cursor-pointer"
              >
                Pay &amp; Dispatch via Shipmozo · ₹{total.toLocaleString('en-IN')}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
