import { useMemo, useState } from 'react';
import { CartDrawer, type CartEntry } from './components/CartDrawer';
import { ConsultationsTab } from './components/admin/ConsultationsTab';
import { CustomersTab } from './components/admin/CustomersTab';
import { InventoryTab } from './components/admin/InventoryTab';
import { OrdersTab } from './components/admin/OrdersTab';
import { OverviewTab } from './components/admin/OverviewTab';
import { PrescriptionsTab } from './components/admin/PrescriptionsTab';
import { SettingsTab } from './components/admin/SettingsTab';
import type { AdminTabId } from './components/admin/adminUtils';
import {
  ConsultationModal,
  PolicyModal,
  PrescriptionModal,
  ProductDetailModal,
  SearchModal,
  type ConsultType,
} from './components/Modals';
import { ProductCard } from './components/ProductCard';
import { ResilientImage } from './components/ResilientImage';
import {
  CATEGORIES,
  FAQS,
  IMAGES,
  POLICIES,
  REVIEWS,
  SEASONAL_SOLUTIONS,
  type CategoryId,
  type PolicyContent,
  type ProductItem,
} from './data/pharmacyData';
import { usePharmacyStore, type InventoryProduct } from './store/usePharmacyStore';

const INITIAL_CART: CartEntry[] = [
  { product: { ...FAQS[0] } as any, quantity: 1 },
];

export default function App() {
  const {
    state,
    addOrder,
    updateOrder,
    addPrescription,
    reviewPrescription,
    addConsultation,
    updateConsultation,
    saveProduct,
    adjustProductStock,
    toggleProductStatus,
    deleteProduct,
    updateSettings,
    resetDemoData,
  } = usePharmacyStore();

  const [viewMode, setViewMode] = useState<'storefront' | 'admin'>('storefront');
  const [adminTab, setAdminTab] = useState<AdminTabId>('overview');

  const [cart, setCart] = useState<CartEntry[]>(() => [
    { product: state.products[0] ?? ({} as any), quantity: 1 },
  ]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Overlays & Modals
  const [cartOpen, setCartOpen] = useState(false);
  const [rxModalOpen, setRxModalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [consultModal, setConsultModal] = useState<{ open: boolean; type: ConsultType }>({
    open: false,
    type: 'physician',
  });
  const [activePolicy, setActivePolicy] = useState<PolicyContent | null>(null);

  const totalCartItems = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const activeProducts = useMemo(
    () => state.products.filter((p) => p.status === 'active'),
    [state.products]
  );

  const offerProducts = useMemo(
    () => activeProducts.filter((p) => p.section === 'offers'),
    [activeProducts]
  );

  const bestsellerProducts = useMemo(() => {
    const base = activeProducts.filter((p) => p.section === 'bestsellers');
    if (activeCategory === 'all') return base;
    return activeProducts.filter((p) => p.category === activeCategory);
  }, [activeProducts, activeCategory]);

  const activeCategoryName = useMemo(() => {
    if (activeCategory === 'all') return null;
    return CATEGORIES.find((c) => c.id === activeCategory)?.name ?? null;
  }, [activeCategory]);

  const handleAddToCart = (product: ProductItem) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleCategorySelect = (categoryId: CategoryId, targetId = 'bestsellers') => {
    setActiveCategory(categoryId);
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-alabaster text-on-surface font-body antialiased">
      {/* 1. Top Utility & Navigation Bar */}
      <div className="bg-primary text-on-primary">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin py-2 flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-lg">
            <a
              href={`tel:${state.settings.supportPhone}`}
              className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-on-primary hover:text-teal-soft transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                call
              </span>
              <span className="tabular-nums">{state.settings.supportPhone}</span>
            </a>
            <a
              href={`mailto:${state.settings.supportEmail}`}
              className="hidden sm:inline-flex items-center gap-gutter-xs font-body text-body-sm text-on-primary hover:text-teal-soft transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                mail
              </span>
              <span>{state.settings.supportEmail}</span>
            </a>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:inline-flex items-center gap-gutter-xs font-label text-label-md text-on-primary">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                local_shipping
              </span>
              <span>{state.settings.expressBannerText}</span>
            </span>

            {/* Admin Toggle Switch */}
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'storefront' ? 'admin' : 'storefront')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-label-sm transition-colors cursor-pointer ${
                viewMode === 'admin'
                  ? 'bg-teal-soft text-primary font-semibold'
                  : 'bg-surface/15 text-on-primary hover:bg-surface/25'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {viewMode === 'admin' ? 'storefront' : 'admin_panel_settings'}
              </span>
              <span>{viewMode === 'admin' ? 'Exit Admin' : 'Admin Panel'}</span>
            </button>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-surface border-b border-outline-light">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin h-20 flex items-center justify-between gap-gutter-lg">
          {/* Brand Logo */}
          <a
            href="#top"
            onClick={() => setViewMode('storefront')}
            className="flex items-center gap-gutter-sm shrink-0 cursor-pointer"
          >
            <span className="w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="10" y="4" width="4" height="16" rx="1.5" fill="currentColor" />
                <rect x="4" y="10" width="16" height="4" rx="1.5" fill="currentColor" />
              </svg>
            </span>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-on-surface leading-none whitespace-nowrap">
                {state.settings.storeName}
              </span>
              <span className="font-label text-label-sm text-on-surface-muted whitespace-nowrap">
                {state.settings.domain}
              </span>
            </div>
          </a>

          {/* Centered Navigation Links */}
          {viewMode === 'storefront' ? (
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-gutter-xl"
            >
              <a
                href="#top"
                className="font-label text-label-lg text-on-surface transition-colors duration-state-change hover:text-teal-deep whitespace-nowrap shrink-0"
              >
                Home
              </a>
              <a
                href="#offers"
                className="font-label text-label-lg text-on-surface-muted transition-colors duration-state-change hover:text-on-surface whitespace-nowrap shrink-0"
              >
                Medicines
              </a>
              <a
                href="#categories"
                className="font-label text-label-lg text-on-surface-muted transition-colors duration-state-change hover:text-on-surface whitespace-nowrap shrink-0"
              >
                Categories
              </a>
              <a
                href="#bestsellers"
                onClick={() => setActiveCategory('diabetes')}
                className="font-label text-label-lg text-on-surface-muted transition-colors duration-state-change hover:text-on-surface whitespace-nowrap shrink-0"
              >
                Lab Tests
              </a>
              <a
                href="#consult"
                className="font-label text-label-lg text-on-surface-muted transition-colors duration-state-change hover:text-on-surface whitespace-nowrap shrink-0"
              >
                Consult Doctor
              </a>
              <a
                href="#faq"
                className="font-label text-label-lg text-on-surface-muted transition-colors duration-state-change hover:text-on-surface whitespace-nowrap shrink-0"
              >
                About
              </a>
            </nav>
          ) : (
            <div className="hidden lg:flex items-center gap-2 font-label text-label-md text-on-surface-muted">
              <span>Admin Console</span>
              <span>·</span>
              <span className="text-primary font-semibold">Bandra West Fulfillment Hub</span>
            </div>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            {viewMode === 'storefront' && (
              <>
                <button
                  type="button"
                  id="prescription-cta"
                  onClick={() => setRxModalOpen(true)}
                  className="hidden sm:inline-flex items-center justify-center gap-gutter-sm rounded-full bg-primary text-on-primary px-gutter-lg py-2.5 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-teal-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-teal focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    prescriptions
                  </span>
                  <span>Order via Prescription</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Search medicines"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface border border-outline-light text-on-surface transition-colors duration-state-change ease-state-change hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-teal cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    search
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  aria-label={`Shopping cart, ${totalCartItems} items`}
                  className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface border border-outline-light text-on-surface transition-colors duration-state-change ease-state-change hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-teal cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    shopping_bag
                  </span>
                  <span
                    id="cart-count"
                    role="status"
                    aria-hidden="true"
                    className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-on-primary font-label text-label-md tabular-nums"
                  >
                    <span>{totalCartItems}</span>
                  </span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface border border-outline-light text-on-surface hover:bg-sand transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-outline-light bg-surface px-gutter-md py-gutter-md flex flex-col gap-2"
          >
            <button
              type="button"
              onClick={() => {
                setViewMode(viewMode === 'storefront' ? 'admin' : 'storefront');
                setMobileMenuOpen(false);
              }}
              className="py-2.5 px-3 rounded-md bg-teal-soft/50 font-label text-label-md text-primary text-left flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {viewMode === 'admin' ? 'storefront' : 'admin_panel_settings'}
              </span>
              <span>{viewMode === 'admin' ? 'Switch to Storefront' : 'Open Admin Panel'}</span>
            </button>
            {viewMode === 'storefront' && (
              <>
                <a
                  href="#top"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 font-label text-label-lg text-on-surface"
                >
                  Home
                </a>
                <a
                  href="#offers"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 font-label text-label-lg text-on-surface-muted"
                >
                  Medicines
                </a>
                <a
                  href="#categories"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 font-label text-label-lg text-on-surface-muted"
                >
                  Categories
                </a>
                <a
                  href="#consult"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 font-label text-label-lg text-on-surface-muted"
                >
                  Consult Doctor
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setRxModalOpen(true);
                  }}
                  className="mt-2 inline-flex items-center justify-center gap-gutter-sm rounded-full bg-primary text-on-primary px-gutter-lg py-2.5 font-label text-label-lg cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    prescriptions
                  </span>
                  <span>Order via Prescription</span>
                </button>
              </>
            )}
          </nav>
        )}
      </header>

      {/* Main View Area: Storefront vs Admin Panel */}
      {viewMode === 'admin' ? (
        <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 lg:px-8 py-8 flex flex-col gap-6">
          {/* Admin Header & Navigation Tabs */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-outline-light pb-5">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-headline text-headline-lg text-on-surface">
                  Dev Medical Admin Console
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-teal-soft text-teal-deep font-label text-label-sm">
                  Live Sync
                </span>
              </div>
              <p className="font-body text-body-md text-on-surface-muted">
                Managing orders, prescription verification queue, SKU inventory, and clinical sessions.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setViewMode('storefront')}
              className="inline-flex items-center gap-1.5 rounded-full border border-outline-light bg-surface hover:bg-sand px-4 py-2 font-label text-label-md text-primary transition-colors self-start lg:self-auto cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                storefront
              </span>
              View Live Storefront
            </button>
          </div>

          {/* Admin Tab Navigation */}
          <div className="flex flex-wrap items-center gap-2 border-b border-outline-light pb-3">
            {[
              { id: 'overview', label: 'Overview', icon: 'dashboard' },
              { id: 'orders', label: `Orders (${state.orders.length})`, icon: 'receipt_long' },
              { id: 'prescriptions', label: `Prescription Desk (${state.prescriptions.length})`, icon: 'prescriptions' },
              { id: 'inventory', label: `Inventory (${state.products.length})`, icon: 'inventory_2' },
              { id: 'consultations', label: `Consultations (${state.consultations.length})`, icon: 'medical_services' },
              { id: 'customers', label: 'Customers CRM', icon: 'group' },
              { id: 'settings', label: 'Settings', icon: 'settings' },
            ].map((tab) => {
              const active = adminTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAdminTab(tab.id as AdminTabId)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md font-label text-label-md transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'bg-surface border border-outline-light text-on-surface-muted hover:text-on-surface hover:bg-sand'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Admin Tab Content */}
          <div className="flex-1">
            {adminTab === 'overview' && (
              <OverviewTab state={state} onNavigate={setAdminTab} />
            )}
            {adminTab === 'orders' && (
              <OrdersTab orders={state.orders} onUpdateOrder={updateOrder} />
            )}
            {adminTab === 'prescriptions' && (
              <PrescriptionsTab
                prescriptions={state.prescriptions}
                onReviewPrescription={reviewPrescription}
              />
            )}
            {adminTab === 'inventory' && (
              <InventoryTab
                products={state.products}
                onSaveProduct={saveProduct}
                onAdjustStock={adjustProductStock}
                onToggleStatus={toggleProductStatus}
                onDeleteProduct={deleteProduct}
              />
            )}
            {adminTab === 'consultations' && (
              <ConsultationsTab
                consultations={state.consultations}
                onUpdateConsultation={updateConsultation}
              />
            )}
            {adminTab === 'customers' && <CustomersTab state={state} />}
            {adminTab === 'settings' && (
              <SettingsTab
                settings={state.settings}
                onUpdateSettings={updateSettings}
                onResetDemoData={resetDemoData}
              />
            )}
          </div>
        </div>
      ) : (
        <main id="top" className="flex-1">
          {/* 2. Hero Section */}
          <section className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin pt-gutter-lg pb-section">
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-powder-blue to-slate-teal px-gutter-lg py-gutter-xl lg:px-14 lg:py-16">
              {/* Oversized Background Watermark Typography */}
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center lg:justify-end lg:pr-12 overflow-hidden"
              >
                <svg
                  className="w-[760px] lg:w-[960px] h-auto text-surface opacity-25"
                  viewBox="0 0 960 220"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <text
                    x="50%"
                    y="175"
                    textAnchor="middle"
                    fill="currentColor"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fontWeight="700"
                    fontSize="185"
                    letterSpacing="-4"
                  >
                    Pharmacy
                  </text>
                </svg>
              </div>

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
                {/* Left Content */}
                <div className="lg:col-span-6 flex flex-col items-start gap-gutter-lg">
                  {/* Floating Glassmorphic Stat Card */}
                  <div className="backdrop-blur-md bg-surface/85 border border-surface/70 rounded-lg px-gutter-md py-3 flex items-center gap-gutter-lg shadow-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          verified
                        </span>
                      </span>
                      <div className="flex flex-col">
                        <span className="font-title text-title-md text-on-surface tabular-nums">
                          98.5% Genuine Medicines
                        </span>
                        <span className="font-label text-label-md text-on-surface-muted">
                          Licensed Batch Verification
                        </span>
                      </div>
                    </div>
                    <div className="hidden sm:block w-px h-8 bg-outline-light" />
                    <div className="hidden sm:flex flex-col">
                      <span className="font-title text-title-md text-on-surface tabular-nums">
                        Fast Delivery
                      </span>
                      <span className="font-label text-label-md text-on-surface-muted">
                        Within 2 Hours
                      </span>
                    </div>
                  </div>

                  <h1 className="font-headline text-display-xl-mobile lg:text-display-xl text-primary text-balance">
                    Serene, Trusted Pharmacy Care at Your Doorstep
                  </h1>

                  <p className="font-body text-body-lg text-primary max-w-prose text-pretty">
                    Dev Medical (coppercells.in) brings pharmacist-verified prescription medicines, clinical wellness supplements, and certified doctor consultations together in one calm, reliable destination.
                  </p>

                  <div className="flex flex-wrap items-center gap-gutter-md">
                    <a
                      href="#offers"
                      className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-xl py-3.5 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-teal-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                    >
                      <span>Shop Now</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setConsultModal({ open: true, type: 'physician' })}
                      className="inline-flex items-center justify-center rounded-full bg-surface text-on-surface px-gutter-lg py-3.5 font-label text-label-lg transition-colors duration-state-change hover:bg-alabaster whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Consult a Doctor</span>
                    </button>
                  </div>
                </div>

                {/* Right Pharmacist Portrait */}
                <div className="lg:col-span-6 flex justify-center lg:justify-end">
                  <div className="relative w-full max-w-md rounded-xl overflow-hidden bg-surface/30 border border-surface/50 shadow-sm h-[380px] lg:h-[440px]">
                    <ResilientImage
                      src={IMAGES.heroPharmacist}
                      alt="Licensed Dev Medical pharmacist in white lab coat"
                      className="w-full h-full object-cover object-top"
                      fallbackIcon="medical_services"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Popular Categories Grid */}
          <section id="categories" className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin pb-section">
            <div className="text-center mb-gutter-xl">
              <h2 className="font-headline text-headline-lg text-on-surface text-balance">
                Our Popular Categories
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-lg">
              {CATEGORIES.map((category) => {
                const isSelected = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() =>
                      handleCategorySelect(isSelected ? 'all' : category.id, 'bestsellers')
                    }
                    className="group flex flex-col items-center gap-gutter-sm text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-teal rounded-lg"
                  >
                    <div
                      className={`w-full aspect-square rounded-lg ${category.bgClass} p-gutter-md overflow-hidden flex items-center justify-center transition-transform duration-state-change ease-state-change group-hover:-translate-y-1 ${
                        isSelected ? 'ring-2 ring-primary ring-offset-2' : ''
                      }`}
                    >
                      <ResilientImage
                        src={category.image}
                        alt={category.alt}
                        className="w-full h-full object-cover rounded-md"
                      />
                    </div>
                    <span className="font-title text-title-md text-on-surface group-hover:text-teal-deep transition-colors">
                      {category.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Today's Best Offers */}
          <section id="offers" className="bg-surface border-y border-outline-light py-section">
            <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin">
              <div className="flex flex-wrap items-center justify-between gap-gutter-md mb-gutter-xl">
                <h2 className="font-headline text-headline-lg text-on-surface">
                  Today&apos;s Best Offer Just For You
                </h2>
                <a
                  href="#bestsellers"
                  onClick={() => setActiveCategory('all')}
                  className="inline-flex items-center justify-center rounded-full bg-surface text-on-surface border border-outline-light px-gutter-lg py-2.5 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-sand whitespace-nowrap shrink-0"
                >
                  <span>See more</span>
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
                {offerProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlist.includes(product.id)}
                    onToggleWishlist={handleToggleWishlist}
                    onAddToCart={handleAddToCart}
                    onSelectProduct={setSelectedProduct}
                    imageHeightClass="h-48"
                  />
                ))}
              </div>
            </div>
          </section>

          {/* 5. Seasonal Exclusive Solutions */}
          <section className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin py-section">
            <div className="text-center mb-gutter-xl">
              <h2 className="font-headline text-headline-lg text-on-surface text-balance">
                Our Seasonal Exclusive Solutions
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {SEASONAL_SOLUTIONS.map((item) => (
                <article
                  key={item.id}
                  className={`rounded-xl ${item.cardClass} p-gutter-lg flex flex-col justify-between gap-gutter-md overflow-hidden h-full`}
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className={`font-headline text-headline-md ${item.titleClass}`}>
                      {item.title}
                    </h3>
                    <p className="font-body text-body-md text-on-surface-muted">
                      {item.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCategorySelect(item.categoryFilter, 'bestsellers')}
                      className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-primary mt-gutter-xs hover:underline self-start cursor-pointer"
                    >
                      <span>Shop now</span>
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        arrow_forward
                      </span>
                    </button>
                  </div>
                  <div className="rounded-lg overflow-hidden h-48">
                    <ResilientImage
                      src={item.image}
                      alt={item.alt}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 6. Best Seller Products (2 rows x 4 columns) */}
          <section id="bestsellers" className="bg-surface border-y border-outline-light py-section">
            <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin">
              <div className="flex flex-col items-center text-center gap-3 mb-gutter-xl">
                <h2 className="font-headline text-headline-lg text-on-surface text-balance">
                  {activeCategoryName
                    ? `${activeCategoryName} Essentials`
                    : 'Our Best Seller Products'}
                </h2>
                {activeCategoryName && (
                  <button
                    type="button"
                    onClick={() => setActiveCategory('all')}
                    className="inline-flex items-center gap-1.5 rounded-full bg-sand hover:bg-teal-soft text-on-surface px-4 py-1.5 font-label text-label-md transition-colors cursor-pointer"
                  >
                    <span>Showing {activeCategoryName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-teal-deep font-semibold">Show all products</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
                {bestsellerProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlist.includes(product.id)}
                    onToggleWishlist={handleToggleWishlist}
                    onAddToCart={handleAddToCart}
                    onSelectProduct={setSelectedProduct}
                    imageHeightClass="h-44"
                  />
                ))}
              </div>
            </div>
          </section>

          {/* 7. Doctor & Pharmacist Consultation Cards */}
          <section id="consult" className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin py-section">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
              {/* Left Card: Deep Slate-Teal/Navy */}
              <article className="rounded-xl bg-teal-deep text-on-teal-deep p-gutter-lg lg:p-gutter-xl grid grid-cols-1 sm:grid-cols-12 gap-gutter-lg items-center h-full">
                <div className="sm:col-span-7 flex flex-col items-start gap-gutter-md">
                  <span className="inline-flex items-center gap-gutter-xs rounded-full bg-surface/15 text-on-teal-deep px-3 py-1 font-label text-label-md">
                    <span className="w-2 h-2 rounded-full bg-teal-soft" aria-hidden="true" />
                    General Physician
                  </span>
                  <h3 className="font-headline text-headline-md text-on-teal-deep text-balance">
                    Video Consult with Certified Doctors
                  </h3>
                  <p className="font-body text-body-md text-teal-soft">
                    Get digital prescriptions and personalised medical advice within 15 minutes from Dr. Kavita Rao &amp; team.
                  </p>
                  <button
                    type="button"
                    onClick={() => setConsultModal({ open: true, type: 'physician' })}
                    className="inline-flex items-center justify-center rounded-full bg-surface text-primary px-gutter-lg py-3 font-label text-label-lg transition-colors duration-state-change hover:bg-alabaster mt-gutter-xs whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Book Consultation</span>
                  </button>
                </div>
                <div className="sm:col-span-5">
                  <div className="rounded-lg overflow-hidden h-64 bg-primary/20">
                    <ResilientImage
                      src={IMAGES.doctorConsult1}
                      alt="Dr. Kavita Rao General Physician"
                      className="w-full h-full object-cover object-top"
                      fallbackIcon="stethoscope"
                    />
                  </div>
                </div>
              </article>

              {/* Right Card: Soft Off-White / Sand */}
              <article className="rounded-xl bg-sand text-on-surface border border-outline-light p-gutter-lg lg:p-gutter-xl grid grid-cols-1 sm:grid-cols-12 gap-gutter-lg items-center h-full">
                <div className="sm:col-span-7 flex flex-col items-start gap-gutter-md">
                  <span className="inline-flex items-center gap-gutter-xs rounded-full bg-teal-soft text-on-teal-soft px-3 py-1 font-label text-label-md">
                    <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                    Clinical Pharmacist
                  </span>
                  <h3 className="font-headline text-headline-md text-on-surface">
                    Free Pharmacist Review
                  </h3>
                  <p className="font-body text-body-md text-on-surface-muted">
                    Speak directly with our registered pharmacists about drug interactions, refills, and generic equivalents.
                  </p>
                  <button
                    type="button"
                    onClick={() => setConsultModal({ open: true, type: 'pharmacist' })}
                    className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-lg py-3 font-label text-label-lg transition-colors duration-state-change hover:bg-teal-deep mt-gutter-xs whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Book Appointment</span>
                  </button>
                </div>
                <div className="sm:col-span-5">
                  <div className="rounded-lg overflow-hidden h-64 bg-surface">
                    <ResilientImage
                      src={IMAGES.doctorConsult2}
                      alt="Senior Clinical Pharmacist at Dev Medical"
                      className="w-full h-full object-cover object-top"
                      fallbackIcon="medication_liquid"
                    />
                  </div>
                </div>
              </article>
            </div>
          </section>

          {/* 8. Verified Customer Reviews */}
          <section className="bg-surface border-y border-outline-light py-section">
            <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin">
              <div className="text-center mb-gutter-xl">
                <h2 className="font-headline text-headline-lg text-on-surface tabular-nums text-balance">
                  4.8/5 rating from 7,000+ verified customers
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
                {REVIEWS.map((review) => (
                  <article
                    key={review.id}
                    data-component-id="card-elevated"
                    data-component-type="card"
                    data-component-variant="elevated"
                    className="bg-alabaster rounded-lg border border-outline-light p-gutter-lg flex flex-col justify-between gap-gutter-md h-full"
                  >
                    <div className="flex flex-col gap-gutter-md">
                      <div
                        className="flex items-center gap-1 text-primary"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <span
                            key={idx}
                            className="material-symbols-outlined material-symbols-filled text-[18px]"
                            aria-hidden="true"
                          >
                            star
                          </span>
                        ))}
                      </div>
                      <p className="font-body text-body-md text-on-surface">
                        &ldquo;{review.quote}&rdquo;
                      </p>
                    </div>
                    <footer className="flex items-center justify-between pt-gutter-sm border-t border-outline-light">
                      <span className="font-title text-title-md text-on-surface">
                        {review.author}
                      </span>
                      <span className="font-label text-label-md text-on-surface-muted">
                        {review.role}
                      </span>
                    </footer>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* 9. Express Delivery Promo Banner */}
          <section className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin py-section">
            <div className="rounded-xl bg-gradient-to-b lg:bg-gradient-to-r from-teal-deep via-teal-deep to-slate-teal p-gutter-lg lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center overflow-hidden">
              <div className="lg:col-span-7 flex flex-col items-start gap-gutter-lg">
                <h2 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-teal-deep text-balance">
                  Enjoy fast doorstep delivery within 2 hours
                </h2>
                <p className="font-body text-body-lg text-on-teal-deep max-w-prose">
                  Temperature-controlled dispatch from our nearest licensed hub straight to your home.
                </p>
                <a
                  href="#offers"
                  className="inline-flex items-center justify-center rounded-full bg-surface text-primary px-gutter-xl py-3.5 font-label text-label-lg transition-colors duration-state-change hover:bg-alabaster whitespace-nowrap shrink-0"
                >
                  <span>Order Now</span>
                </a>
              </div>
              <div className="lg:col-span-5">
                <div className="rounded-lg overflow-hidden h-64 lg:h-72 bg-surface/15">
                  <ResilientImage
                    src={IMAGES.deliveryTeam}
                    alt="Dev Medical express courier with insulated pharmacy box"
                    className="w-full h-full object-cover"
                    fallbackIcon="local_shipping"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 10. Frequently Asked Questions */}
          <section id="faq" className="bg-surface border-t border-outline-light py-section">
            <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
              {/* Left Heading & Support */}
              <div className="lg:col-span-5 flex flex-col gap-gutter-md">
                <h2 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
                  Frequently Asked Questions
                </h2>
                <p className="font-body text-body-md text-on-surface-muted max-w-prose">
                  Need help with an active prescription or delivery window? Reach our pharmacist desk directly.
                </p>
                <div className="flex flex-col gap-gutter-xs pt-gutter-sm">
                  <span className="font-title text-title-md text-on-surface">
                    {state.settings.storeName} Support ({state.settings.domain})
                  </span>
                  <span className="font-body text-body-md text-on-surface-muted">
                    {state.settings.supportEmail} · {state.settings.supportPhone}
                  </span>
                </div>
              </div>

              {/* Right Accordion List */}
              <div className="lg:col-span-7">
                <div className="divide-y divide-outline-light border-t border-b border-outline-light">
                  {FAQS.map((faq) => (
                    <details
                      key={faq.id}
                      className="group py-gutter-md"
                      open={faq.defaultOpen}
                    >
                      <summary className="flex items-center justify-between gap-gutter-md cursor-pointer list-none font-title text-title-md text-on-surface">
                        <span>{faq.question}</span>
                        <span
                          className="material-symbols-outlined text-[20px] text-on-surface-muted transition-transform duration-state-change group-open:rotate-180 shrink-0"
                          aria-hidden="true"
                        >
                          expand_more
                        </span>
                      </summary>
                      <div className="pt-gutter-sm pr-gutter-xl">
                        <p className="font-body text-body-md text-on-surface-muted">
                          {faq.answer}
                        </p>
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* 11. Footer with Edge-to-Edge Oversized Watermark */}
      <footer className="bg-sand border-t border-outline-light overflow-hidden">
        {/* Oversized Watermark Brand Typography */}
        <div
          className="w-full overflow-hidden pt-gutter-xl pb-gutter-md px-gutter-md select-none flex justify-center"
          aria-hidden="true"
        >
          <svg
            className="w-full max-w-[1240px] h-auto text-slate-teal opacity-40"
            viewBox="0 0 1200 190"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <text
              x="50%"
              y="155"
              textAnchor="middle"
              fill="currentColor"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontWeight="700"
              fontSize="180"
              letterSpacing="-4"
            >
              {state.settings.storeName}
            </text>
          </svg>
        </div>

        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin py-gutter-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-xl border-t border-outline-light">
          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-on-surface">Quick Links</h3>
            <a href="#top" className="font-body text-body-md text-on-surface-muted hover:text-on-surface">
              Home
            </a>
            <a href="#offers" className="font-body text-body-md text-on-surface-muted hover:text-on-surface">
              Today&apos;s Offers
            </a>
            <a href="#consult" className="font-body text-body-md text-on-surface-muted hover:text-on-surface">
              Consult Doctor
            </a>
            <button
              type="button"
              onClick={() => {
                setViewMode('admin');
                setAdminTab('overview');
              }}
              className="text-left font-body text-body-md text-teal-deep hover:underline cursor-pointer"
            >
              Admin Dashboard
            </button>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-on-surface">Categories</h3>
            <button
              type="button"
              onClick={() => {
                setViewMode('storefront');
                handleCategorySelect('diabetes', 'bestsellers');
              }}
              className="text-left font-body text-body-md text-on-surface-muted hover:text-on-surface cursor-pointer"
            >
              Diabetes Care
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('storefront');
                handleCategorySelect('cardiac', 'bestsellers');
              }}
              className="text-left font-body text-body-md text-on-surface-muted hover:text-on-surface cursor-pointer"
            >
              Cardiac Care
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('storefront');
                handleCategorySelect('skincare', 'bestsellers');
              }}
              className="text-left font-body text-body-md text-on-surface-muted hover:text-on-surface cursor-pointer"
            >
              Skincare &amp; Pain Relief
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('storefront');
                handleCategorySelect('immunity', 'bestsellers');
              }}
              className="text-left font-body text-body-md text-on-surface-muted hover:text-on-surface cursor-pointer"
            >
              Immunity &amp; Baby Care
            </button>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-on-surface">Policies</h3>
            <button
              type="button"
              onClick={() => setActivePolicy(POLICIES.verification)}
              className="text-left font-body text-body-md text-on-surface-muted hover:text-on-surface cursor-pointer"
            >
              Prescription Verification
            </button>
            <button
              type="button"
              onClick={() => setActivePolicy(POLICIES.returns)}
              className="text-left font-body text-body-md text-on-surface-muted hover:text-on-surface cursor-pointer"
            >
              Return &amp; Refund Policy
            </button>
            <button
              type="button"
              onClick={() => setActivePolicy(POLICIES.privacy)}
              className="text-left font-body text-body-md text-on-surface-muted hover:text-on-surface cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setActivePolicy(POLICIES.terms)}
              className="text-left font-body text-body-md text-on-surface-muted hover:text-on-surface cursor-pointer"
            >
              Terms of Service
            </button>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-on-surface">Contact &amp; Address</h3>
            <p className="font-body text-body-md text-on-surface-muted">
              {state.settings.storeName} Pharmacy ({state.settings.domain})
            </p>
            <p className="font-body text-body-md text-on-surface-muted">
              {state.settings.hubAddress}
            </p>
            <p className="font-body text-body-md text-on-surface-muted">
              {state.settings.supportEmail} · {state.settings.supportPhone}
            </p>
          </div>
        </div>

        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin py-gutter-md border-t border-outline-light flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-body text-body-sm text-on-surface-muted">
            © 2026 {state.settings.storeName} ({state.settings.domain}). All rights reserved.
          </span>
          <span className="font-label text-label-md text-on-surface-muted">
            Licensed Retail &amp; Tele-Pharmacy
          </span>
        </div>
      </footer>

      {/* Interactive Drawers & Modals */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
      />

      <PrescriptionModal
        open={rxModalOpen}
        onClose={() => setRxModalOpen(false)}
      />

      <ConsultationModal
        key={consultModal.type}
        open={consultModal.open}
        initialType={consultModal.type}
        onClose={() => setConsultModal((prev) => ({ ...prev, open: false }))}
      />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onAddToCart={handleAddToCart}
        onSelectProduct={setSelectedProduct}
      />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <PolicyModal
        policy={activePolicy}
        onClose={() => setActivePolicy(null)}
      />
    </div>
  );
}
