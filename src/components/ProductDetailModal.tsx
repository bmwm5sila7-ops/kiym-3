import React, { useEffect, useState } from 'react';
import {
  Box,
  Check,
  Heart,
  Image as ImageIcon,
  MapPin,
  Phone,
  ShoppingBag,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  FABRIC_COLORS,
  formatApparelPrice,
  getFabricColorById,
} from '../data/apparel';
import { ApparelListing, CurrencyCode, GarmentSize } from '../types/apparel';
import { GarmentVectorIllustration } from './GarmentVectorIllustration';
import { Showroom3D } from './Showroom3D';

interface ProductDetailModalProps {
  product: ApparelListing;
  initialTab?: 'photo' | '3d';
  currency: CurrencyCode;
  isDark: boolean;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onAddToCart: (product: ApparelListing, size: GarmentSize) => void;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  initialTab = 'photo',
  currency,
  isDark,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onClose,
}) => {
  const [viewMode, setViewMode] = useState<'photo' | '3d'>(initialTab);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [selectedSize, setSelectedSize] = useState<GarmentSize>(
    product.sizes.includes('L') ? 'L' : product.sizes[0]
  );
  const [previewColor, setPreviewColor] = useState(() => getFabricColorById(product.colorId));
  const [phoneVisible, setPhoneVisible] = useState(false);
  const [added, setAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const handleAdd = () => {
    onAddToCart(product, selectedSize);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.titleUz}
    >
      <div
        className="relative w-full max-w-5xl bg-white dark:bg-[#161920] rounded-2xl border border-stone-200 dark:border-zinc-800 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-stone-200 dark:border-zinc-800">
          <div className="min-w-0">
            <div className="text-xs text-stone-500 dark:text-zinc-400 flex items-center gap-2">
              <span>{product.brand}</span>
              <span aria-hidden="true">·</span>
              <span>{CATEGORY_LABELS[product.category]}</span>
              <span aria-hidden="true">·</span>
              <span>{product.postedAt}</span>
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#111315] dark:text-white truncate">
              {product.titleUz}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex rounded-lg bg-stone-100 dark:bg-zinc-900 p-1 border border-stone-200 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  viewMode === 'photo'
                    ? 'bg-white dark:bg-zinc-800 text-[#111315] dark:text-white shadow-sm'
                    : 'text-stone-600 dark:text-zinc-400'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Rasm</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  viewMode === '3d'
                    ? 'bg-[#1E3A8A] text-white shadow-sm'
                    : 'text-stone-600 dark:text-zinc-400'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>3D Ko'rish</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-zinc-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 max-h-[82vh] overflow-y-auto">
          {/* Left: High-Res Interactive Image Zoom or 3D Model */}
          <div className="lg:col-span-7 p-5 space-y-4 border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-zinc-800">
            {viewMode === '3d' ? (
              <Showroom3D
                category={product.category}
                color={previewColor}
                onChangeColor={setPreviewColor}
                compact
                isDark={isDark}
                title={product.titleUz}
                subtitle={`Asl rangi: ${getFabricColorById(product.colorId).nameUz}`}
              />
            ) : (
              <div
                onClick={() => setZoomed((z) => !z)}
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setZoomed(false)}
                className={`relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#ECEAE3] dark:bg-[#11141B] border border-stone-200 dark:border-zinc-800 ${
                  zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              >
                {product.imageUrl && !imgFailed ? (
                  <img
                    src={product.imageUrl}
                    alt={product.titleUz}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    style={{
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    }}
                    className={`w-full h-full object-cover transition-transform duration-200 ${
                      zoomed ? 'scale-175' : 'scale-100'
                    }`}
                  />
                ) : (
                  <GarmentVectorIllustration
                    category={product.category}
                    colorHex={getFabricColorById(product.colorId).hex}
                    brand={product.brand}
                    titleUz={product.titleUz}
                  />
                )}

                {product.imageUrl && !imgFailed && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoomed((z) => !z);
                    }}
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 dark:bg-[#161920]/95 border border-stone-200 dark:border-zinc-700 text-xs font-medium text-[#111315] dark:text-white shadow-sm"
                  >
                    {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                    <span>{zoomed ? 'Kichraytirish' : 'Mato detalini yaqinlashtirish'}</span>
                  </button>
                )}
              </div>
            )}

            <div className="space-y-2.5">
              <h3 className="font-display text-sm font-semibold text-[#111315] dark:text-white">
                Tavsif va mato xususiyatlari
              </h3>
              <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-300">
                {product.descriptionUz}
              </p>
              <div className="pt-1 flex flex-wrap gap-x-5 gap-y-2 text-xs text-stone-700 dark:text-zinc-300">
                {product.detailsUz.map((d) => (
                  <span key={d} className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#60A5FA]" />
                    <span>{d}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Contiguous Purchase & Sizing Module */}
          <div className="lg:col-span-5 p-5 space-y-5 flex flex-col">
            <div>
              <div className="flex items-baseline gap-2.5">
                <div className="font-mono tabular-nums text-2xl font-bold text-[#111315] dark:text-white">
                  {formatApparelPrice(product.priceUzs, currency)}
                </div>
                {product.oldPriceUzs && (
                  <div className="font-mono tabular-nums text-sm text-stone-400 line-through">
                    {formatApparelPrice(product.oldPriceUzs, currency)}
                  </div>
                )}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {product.city}
                </span>
                <span aria-hidden="true">·</span>
                <span>{product.material}</span>
                <span aria-hidden="true">·</span>
                <span>{product.season}</span>
              </div>
            </div>

            {/* Size Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-700 dark:text-zinc-300">
                  O'lchamni tanlang
                </span>
                <span className="font-mono text-stone-500 dark:text-zinc-400">
                  Tanlandi: {selectedSize}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-[46px] px-3 py-2 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                      selectedSize === sz
                        ? 'bg-[#111315] text-white border-[#111315] dark:bg-white dark:text-[#111315] dark:border-white'
                        : 'bg-white dark:bg-[#11141B] text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-stone-400'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Selection in 3D / Display */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
                Rangi: <span className="font-normal">{previewColor.nameUz}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {FABRIC_COLORS.map((fc) => (
                  <button
                    key={fc.id}
                    type="button"
                    onClick={() => {
                      setPreviewColor(fc);
                      setViewMode('3d');
                    }}
                    title={`${fc.nameUz} (3D da ko'rish)`}
                    className={`w-7 h-7 rounded-full border transition-transform ${
                      previewColor.id === fc.id
                        ? 'ring-2 ring-[#1E3A8A] ring-offset-2 ring-offset-white dark:ring-offset-[#161920] scale-110'
                        : 'border-stone-300 dark:border-zinc-700 hover:scale-105'
                    }`}
                    style={{ backgroundColor: fc.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Purchase Actions */}
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleAdd}
                className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm transition-colors ${
                  added
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#1E3A8A] hover:bg-[#172E6E] text-white'
                }`}
              >
                {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                <span>{added ? "Savatga qo'shildi" : "Savatga qo'shish"}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPhoneVisible((v) => !v)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-stone-200 dark:border-zinc-800 text-xs font-medium text-stone-700 dark:text-zinc-200 hover:bg-stone-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span className="font-mono tabular-nums truncate">
                    {phoneVisible ? product.sellerPhone : "Sotuvchi raqami"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(product.id)}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-medium transition-colors ${
                    isFavorite
                      ? 'bg-[#B91C1C]/10 border-[#B91C1C] text-[#B91C1C]'
                      : 'border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-200 hover:bg-stone-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
                  <span>{isFavorite ? 'Saqlangan' : 'Saqlash'}</span>
                </button>
              </div>
            </div>

            {/* Delivery & Seller Block */}
            <div className="mt-auto p-3.5 rounded-xl bg-[#F6F5F2] dark:bg-[#11141B] border border-stone-200/80 dark:border-zinc-800 space-y-2 text-xs text-stone-600 dark:text-zinc-400">
              <div className="flex items-center gap-2 text-[#111315] dark:text-white font-medium">
                <Truck className="w-4 h-4 text-[#1E3A8A] dark:text-[#60A5FA]" />
                <span>
                  {product.freeDelivery
                    ? "O'zbekiston bo'ylab bepul yetkazib berish"
                    : "Toshkent ichida 1 kunlik kuryer yetkazishi"}
                </span>
              </div>
              <div>
                Sotuvchi: <span className="font-medium text-[#111315] dark:text-white">{product.sellerName}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
