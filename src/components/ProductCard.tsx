import { useState } from 'react';
import type { ProductItem } from '../data/pharmacyData';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: ProductItem;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: ProductItem) => void;
  onSelectProduct: (product: ProductItem) => void;
  imageHeightClass?: string;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  imageHeightClass = 'h-48',
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => {
      setJustAdded(false);
    }, 900);
  };

  const badgeBg =
    product.badgeVariant === 'offer'
      ? 'bg-teal-soft text-on-teal-soft'
      : 'bg-sand text-on-surface';

  return (
    <article
      data-component-id="card-action"
      data-component-type="card"
      data-component-variant="action"
      className="bg-surface rounded-lg border border-outline-light p-gutter-md flex flex-col justify-between gap-gutter-md transition-colors duration-state-change hover:border-slate-teal h-full"
    >
      <header className="flex items-center justify-between gap-gutter-sm">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 font-label text-label-md whitespace-nowrap shrink-0 ${badgeBg}`}
        >
          {product.badge}
        </span>
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={isWishlisted}
          className={`wishlist-btn inline-flex items-center justify-center w-9 h-9 rounded-full bg-alabaster transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-teal ${
            isWishlisted ? 'text-primary' : 'text-on-surface-muted hover:text-primary'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[18px] ${isWishlisted ? 'material-symbols-filled' : ''}`}
            aria-hidden="true"
          >
            favorite
          </span>
        </button>
      </header>

      <button
        type="button"
        onClick={() => onSelectProduct(product)}
        aria-label={`View details for ${product.name}`}
        className={`bg-alabaster rounded-md p-gutter-md flex items-center justify-center ${imageHeightClass} w-full overflow-hidden cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-teal`}
      >
        <ResilientImage
          src={product.image}
          alt={product.alt}
          className="w-full h-full object-contain transition-transform duration-state-change group-hover:scale-[1.03]"
        />
      </button>

      <footer className="flex flex-col gap-gutter-sm">
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="text-left font-title text-title-md text-on-surface hover:text-teal-deep transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-teal rounded-sm"
        >
          {product.name}
        </button>
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-baseline gap-2">
            <span className="font-title text-title-lg text-on-surface tabular-nums">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.mrp > product.price && (
              <span className="font-body text-body-sm text-on-surface-muted line-through tabular-nums">
                ₹{product.mrp.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className={`add-cart-btn inline-flex items-center justify-center rounded-full px-gutter-md py-2 font-label text-label-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-teal ${
              justAdded
                ? 'bg-success text-on-success'
                : 'bg-primary text-on-primary hover:bg-teal-deep'
            }`}
          >
            <span>{justAdded ? 'Added' : 'Add to Cart'}</span>
          </button>
        </div>
      </footer>
    </article>
  );
}
