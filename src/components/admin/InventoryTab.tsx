import { useMemo, useState } from 'react';
import { CATEGORIES } from '../../data/pharmacyData';
import type { InventoryProduct } from '../../store/usePharmacyStore';
import { downloadCsv, formatInr } from './adminUtils';

interface InventoryTabProps {
  products: InventoryProduct[];
  onSaveProduct: (product: InventoryProduct) => void;
  onAdjustStock: (productId: string, delta: number) => void;
  onToggleStatus: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
}

export function InventoryTab({
  products,
  onSaveProduct,
  onAdjustStock,
  onToggleStatus,
  onDeleteProduct,
}: InventoryTabProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [editingProduct, setEditingProduct] = useState<InventoryProduct | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Form draft state
  const [formDraft, setFormDraft] = useState<Partial<InventoryProduct>>({});

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.batchNumber.toLowerCase().includes(q)
      );
    });
  }, [products, selectedCategory, search]);

  const handleOpenCreate = () => {
    setIsCreating(true);
    setFormDraft({
      id: `prod-${Date.now()}`,
      name: '',
      fullName: '',
      price: 499,
      mrp: 599,
      badge: 'New Batch',
      badgeVariant: 'offer',
      section: 'bestsellers',
      category: 'immunity',
      sku: `DM-GEN-${Math.floor(100 + Math.random() * 900)}`,
      stock: 50,
      reorderLevel: 15,
      batchNumber: 'CC-2612X',
      expiryDate: '2028-12',
      status: 'active',
      manufacturer: 'CopperCells Labs',
      packSize: '1 Pack',
      description: 'Newly added pharmacy essential verified by registered pharmacists.',
      highlights: ['Lab tested batch', 'Fast dispatch eligible'],
      prescriptionRequired: false,
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60',
      alt: 'Pharmacy product',
    });
  };

  const handleOpenEdit = (prod: InventoryProduct) => {
    setIsCreating(false);
    setEditingProduct(prod);
    setFormDraft({ ...prod });
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDraft.name || !formDraft.price) return;
    const finalProduct: InventoryProduct = {
      id: formDraft.id ?? `prod-${Date.now()}`,
      name: formDraft.name,
      fullName: formDraft.fullName ?? formDraft.name,
      price: Number(formDraft.price),
      mrp: Number(formDraft.mrp ?? formDraft.price),
      badge: formDraft.badge ?? 'In Stock',
      badgeVariant: formDraft.badgeVariant ?? 'bestseller',
      section: formDraft.section ?? 'bestsellers',
      category: formDraft.category ?? 'immunity',
      sku: formDraft.sku ?? 'DM-GEN-100',
      stock: Number(formDraft.stock ?? 25),
      reorderLevel: Number(formDraft.reorderLevel ?? 10),
      batchNumber: formDraft.batchNumber ?? 'CC-2612A',
      expiryDate: formDraft.expiryDate ?? '2028-06',
      status: formDraft.status ?? 'active',
      manufacturer: formDraft.manufacturer ?? 'Dev Medical Labs',
      packSize: formDraft.packSize ?? '1 Unit',
      description: formDraft.description ?? 'Verified pharmacy formulation.',
      highlights: formDraft.highlights ?? ['Quality assured'],
      prescriptionRequired: Boolean(formDraft.prescriptionRequired),
      image: formDraft.image ?? 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60',
      alt: formDraft.alt ?? formDraft.name,
    };
    onSaveProduct(finalProduct);
    setEditingProduct(null);
    setIsCreating(false);
  };

  const handleExportCsv = () => {
    downloadCsv(
      `dev-medical-inventory-${new Date().toISOString().slice(0, 10)}.csv`,
      ['SKU', 'Product Name', 'Category', 'Price (INR)', 'Stock', 'Reorder', 'Batch', 'Expiry', 'Status'],
      filteredProducts.map((p) => [
        p.sku,
        p.name,
        p.category,
        p.price,
        p.stock,
        p.reorderLevel,
        p.batchNumber,
        p.expiryDate,
        p.status,
      ])
    );
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Filter & Action Toolbar */}
      <div className="bg-surface border border-outline-light rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2 font-label text-label-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal cursor-pointer"
          >
            <option value="all">All Categories ({products.length})</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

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
              placeholder="Search SKU, name, batch..."
              className="w-full rounded-md border border-outline-light bg-alabaster pl-9 pr-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary hover:bg-teal-deep text-on-primary px-4 py-2 font-label text-label-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            Add SKU
          </button>
        </div>
      </div>

      {/* Inventory High-Density Table */}
      <div className="bg-surface border border-outline-light rounded-lg overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="py-16 px-6 text-center flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-[32px] text-on-surface-muted" aria-hidden="true">
              inventory_2
            </span>
            <h3 className="font-title text-title-md text-on-surface">No products match filter</h3>
            <p className="font-body text-body-sm text-on-surface-muted max-w-sm">
              Try adjusting your search keywords or category filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-light bg-alabaster text-label-sm text-on-surface-muted">
                  <th className="py-3 px-4 font-medium">SKU &amp; Product</th>
                  <th className="py-3 px-4 font-medium">Category</th>
                  <th className="py-3 px-4 font-medium text-right">Price</th>
                  <th className="py-3 px-4 font-medium text-center">Stock Level</th>
                  <th className="py-3 px-4 font-medium">Batch &amp; Expiry</th>
                  <th className="py-3 px-4 font-medium">Store Status</th>
                  <th className="py-3 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-light text-body-sm">
                {filteredProducts.map((prod) => {
                  const isLow = prod.stock <= prod.reorderLevel;
                  const isOut = prod.stock === 0;
                  return (
                    <tr key={prod.id} className="hover:bg-alabaster transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-mono text-[12px] font-medium text-primary tabular-nums">
                          {prod.sku}
                        </div>
                        <div className="font-medium text-on-surface truncate max-w-[220px]">
                          {prod.name}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-on-surface-muted capitalize">
                        {prod.category}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[13px] font-medium text-on-surface tabular-nums whitespace-nowrap">
                        {formatInr(prod.price)}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm tabular-nums ${
                            isOut
                              ? 'bg-error/10 text-error'
                              : isLow
                              ? 'bg-warning/10 text-warning'
                              : 'bg-success/10 text-success'
                          }`}
                        >
                          {isOut ? 'Out of Stock' : `${prod.stock} units`}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono text-[12px] text-on-surface tabular-nums">
                          {prod.batchNumber}
                        </div>
                        <div className="text-[11px] text-on-surface-muted tabular-nums">
                          Exp: {prod.expiryDate}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onToggleStatus(prod.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-label text-label-xs transition-colors cursor-pointer ${
                            prod.status === 'active'
                              ? 'bg-teal-soft text-teal-deep'
                              : 'bg-sand text-on-surface-muted'
                          }`}
                        >
                          {prod.status === 'active' ? 'Active on Store' : 'Draft / Hidden'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onAdjustStock(prod.id, 10)}
                            title="Restock +10 units"
                            className="w-8 h-8 rounded-md border border-outline-light bg-surface hover:bg-sand text-on-surface flex items-center justify-center cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              add
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(prod)}
                            title="Edit SKU"
                            className="w-8 h-8 rounded-md border border-outline-light bg-surface hover:bg-sand text-primary flex items-center justify-center cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              edit
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProduct(prod.id)}
                            title="Delete SKU"
                            className="w-8 h-8 rounded-md border border-outline-light bg-surface hover:bg-error/10 text-on-surface-muted hover:text-error flex items-center justify-center cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              delete
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit / Create SKU Modal Drawer */}
      {(editingProduct || isCreating) && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-primary/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={isCreating ? 'Create new SKU' : 'Edit SKU'}
        >
          <div
            className="absolute inset-0"
            onClick={() => {
              setEditingProduct(null);
              setIsCreating(false);
            }}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-full max-w-lg bg-surface h-full flex flex-col border-l border-outline-light shadow-xl">
            <div className="px-6 py-4 border-b border-outline-light flex items-center justify-between gap-4">
              <h3 className="font-headline text-title-lg text-on-surface">
                {isCreating ? 'Add New Pharmacy SKU' : `Edit SKU · ${formDraft.sku}`}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setIsCreating(false);
                }}
                className="w-9 h-9 rounded-full bg-alabaster hover:bg-sand flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="sku-name" className="font-label text-label-md text-on-surface">
                  Product Name
                </label>
                <input
                  id="sku-name"
                  type="text"
                  required
                  value={formDraft.name ?? ''}
                  onChange={(e) => setFormDraft({ ...formDraft, name: e.target.value })}
                  placeholder="e.g. GlucoCheck Strips 50ct"
                  className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2.5 font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-slate-teal"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="sku-code" className="font-label text-label-md text-on-surface">
                    SKU Code
                  </label>
                  <input
                    id="sku-code"
                    type="text"
                    required
                    value={formDraft.sku ?? ''}
                    onChange={(e) => setFormDraft({ ...formDraft, sku: e.target.value })}
                    className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2 font-mono text-body-sm text-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="sku-cat" className="font-label text-label-md text-on-surface">
                    Category
                  </label>
                  <select
                    id="sku-cat"
                    value={formDraft.category ?? 'immunity'}
                    onChange={(e) => setFormDraft({ ...formDraft, category: e.target.value as any })}
                    className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2 font-body text-body-sm text-on-surface cursor-pointer"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="sku-price" className="font-label text-label-md text-on-surface">
                    Selling Price (INR)
                  </label>
                  <input
                    id="sku-price"
                    type="number"
                    min="1"
                    required
                    value={formDraft.price ?? 0}
                    onChange={(e) => setFormDraft({ ...formDraft, price: Number(e.target.value) })}
                    className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2 font-mono tabular-nums text-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="sku-mrp" className="font-label text-label-md text-on-surface">
                    MRP (INR)
                  </label>
                  <input
                    id="sku-mrp"
                    type="number"
                    min="1"
                    required
                    value={formDraft.mrp ?? 0}
                    onChange={(e) => setFormDraft({ ...formDraft, mrp: Number(e.target.value) })}
                    className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2 font-mono tabular-nums text-on-surface"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="sku-stock" className="font-label text-label-md text-on-surface">
                    Stock Quantity
                  </label>
                  <input
                    id="sku-stock"
                    type="number"
                    min="0"
                    required
                    value={formDraft.stock ?? 0}
                    onChange={(e) => setFormDraft({ ...formDraft, stock: Number(e.target.value) })}
                    className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2 font-mono tabular-nums text-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="sku-reorder" className="font-label text-label-md text-on-surface">
                    Reorder Threshold
                  </label>
                  <input
                    id="sku-reorder"
                    type="number"
                    min="1"
                    required
                    value={formDraft.reorderLevel ?? 10}
                    onChange={(e) => setFormDraft({ ...formDraft, reorderLevel: Number(e.target.value) })}
                    className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2 font-mono tabular-nums text-on-surface"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="sku-batch" className="font-label text-label-md text-on-surface">
                    Batch Number
                  </label>
                  <input
                    id="sku-batch"
                    type="text"
                    required
                    value={formDraft.batchNumber ?? ''}
                    onChange={(e) => setFormDraft({ ...formDraft, batchNumber: e.target.value })}
                    className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2 font-mono text-body-sm text-on-surface"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="sku-exp" className="font-label text-label-md text-on-surface">
                    Expiry (YYYY-MM)
                  </label>
                  <input
                    id="sku-exp"
                    type="text"
                    required
                    value={formDraft.expiryDate ?? ''}
                    onChange={(e) => setFormDraft({ ...formDraft, expiryDate: e.target.value })}
                    className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2 font-mono text-body-sm text-on-surface"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="sku-desc" className="font-label text-label-md text-on-surface">
                  Product Description
                </label>
                <textarea
                  id="sku-desc"
                  rows={2}
                  value={formDraft.description ?? ''}
                  onChange={(e) => setFormDraft({ ...formDraft, description: e.target.value })}
                  className="rounded-md border border-outline-light bg-alabaster px-3.5 py-2 font-body text-body-sm text-on-surface"
                />
              </div>

              <div className="pt-2 border-t border-outline-light flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setIsCreating(false);
                  }}
                  className="px-4 py-2.5 rounded-full border border-outline-light bg-surface hover:bg-sand font-label text-label-md text-on-surface cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-primary text-on-primary hover:bg-teal-deep font-label text-label-md cursor-pointer"
                >
                  {isCreating ? 'Create SKU' : 'Save Changes'}
                </button>
              </div>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
