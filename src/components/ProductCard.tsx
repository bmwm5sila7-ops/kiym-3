import React, { useState } from 'react';
import { Box, Check, Heart, ShoppingBag, ZoomIn } from 'lucide-react';
import { CATEGORY_LABELS, formatApparelPrice, getFabricColorById } from '../data/apparel';
import { ApparelListing, CurrencyCode, GalleryViewMode, GarmentSize } from '../types/apparel';
import { GarmentVectorIllustration } from './GarmentVectorIllustration';

interface ProductCardProps {
  product: ApparelListing;
  currency: CurrencyCode;
  viewMode: GalleryViewMode;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onAddToCart: (product: ApparelListing, size: GarmentSize) => void;
  onOpenDetail: (product: ApparelListing, initialTab?: 'photo' | '3d') => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  currency,
  viewMode,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onOpenDetail,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);
  const fabricColor = getFabricColorById(product.colorId);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const defaultSize = product.sizes.includes('L') ? 'L' : product.sizes[0];
    onAddToCart(product, defaultSize);
    setAddedFlash(true);
    window.setTimeout(() => setAddedFlash(false), 1200);
  };

  return (
    <article className="group flex flex-col bg-white dark:bg-[#161920] rounded-xl border border-stone-200 dark:border-zinc-800 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-12px_rgba(17,19,21,0.14)] dark:hover:shadow-[0_12px_28px_-12px_rgba(0,0,0,0.45)]">
      {/* Image-First Studio Photography Container */}
      <div
        onClick={() => onOpenDetail(product, 'photo')}
        className={`relative w-full bg-[#ECEAE3] dark:bg-[#11141B] overflow-hidden cursor-pointer ${
          viewMode === 'large' ? 'aspect-[4/3]' : 'aspect-[4/3]'
        }`}
      >
        {product.imageUrl && !imgFailed ? (
          <img
            src={product.imageUrl}
            alt={product.titleUz}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <GarmentVectorIllustration
            category={product.category}
            colorHex={fabricColor.hex}
            brand={product.brand}
            titleUz={product.titleUz}
          />
        )}

        {/* Top-Right Image Actions (Zoom, 3D, Favorite) */}
        <div
          className="absolute top-2.5 right-2.5 flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onOpenDetail(product, 'photo')}
            title="Rasmni kattalashtirish"
            aria-label="Rasmni kattalashtirish"
            className="p-1.5 rounded-lg bg-white/95 dark:bg-[#161920]/95 text-stone-700 dark:text-zinc-300 border border-stone-200 dark:border-zinc-700 hover:text-[#1E3A8A] transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onOpenDetail(product, '3d')}
            title="3D shaklda ko'rish"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white/95 dark:bg-[#161920]/95 text-[#111315] dark:text-white border border-stone-200 dark:border-zinc-700 hover:border-[#1E3A8A] hover:text-[#1E3A8A] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap"
          >
            <Box className="w-3.5 h-3.5" />
            <span>3D</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(product.id)}
            title={isFavorite ? "Saqlanganlardan o'chirish" : 'Saqlash'}
            aria-label="Saqlash"
            className={`p-1.5 rounded-lg border transition-colors ${
              isFavorite
                ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                : 'bg-white/95 dark:bg-[#161920]/95 text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-700 hover:text-[#B91C1C]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Content Area (Zero-Pill Metadata) */}
      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-400">
          <span className="truncate">
            {product.brand} · {CATEGORY_LABELS[product.category]}
          </span>
          {product.verifiedSeller && (
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium whitespace-nowrap shrink-0">
              <Check className="w-3.5 h-3.5" />
              <span>Asl</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(product, 'photo')}
          className="mt-1.5 text-left font-display text-base font-semibold text-[#111315] dark:text-white group-hover:text-[#1E3A8A] dark:group-hover:text-[#60A5FA] transition-colors truncate"
        >
          {product.titleUz}
        </button>

        {/* Clean Unboxed Specs */}
        <div className="mt-1 text-xs text-stone-600 dark:text-zinc-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span>{product.material}</span>
          <span aria-hidden="true">·</span>
          <span>{product.style}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{product.sizes.join('/')}</span>
          <span aria-hidden="true">·</span>
          <span>{product.city}</span>
        </div>

        {/* Color Swatch + Price + Quick Bag CTA */}
        <div className="mt-auto pt-3.5 border-t border-stone-100 dark:border-zinc-800/80 mt-4 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-full border border-black/15 dark:border-white/20 shrink-0"
                style={{ backgroundColor: fabricColor.hex }}
              />
              <span className="text-[11px] text-stone-500 dark:text-zinc-400">
                {fabricColor.nameUz}
              </span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="font-mono tabular-nums text-sm sm:text-base font-semibold text-[#111315] dark:text-white">
                {formatApparelPrice(product.priceUzs, currency)}
              </span>
              {product.oldPriceUzs && (
                <span className="font-mono tabular-nums text-[11px] text-stone-400 line-through">
                  {formatApparelPrice(product.oldPriceUzs, currency)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              addedFlash
                ? 'bg-emerald-700 text-white'
                : 'bg-[#111315] dark:bg-white text-white dark:text-[#111315] hover:bg-[#1E3A8A] dark:hover:bg-[#E5E7EB]'
            }`}
          >
            {addedFlash ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
            <span>{addedFlash ? "Qo'shildi" : 'Savatga'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
