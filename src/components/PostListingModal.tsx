import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  BRANDS_UZ,
  CATEGORY_LABELS,
  FABRIC_COLORS,
  REGIONS_UZ,
  SIZES_LIST,
} from '../data/apparel';
import {
  ApparelListing,
  FabricMaterial,
  GarmentCategory,
  GarmentSize,
  GarmentStyle,
  SeasonType,
} from '../types/apparel';

interface PostListingModalProps {
  onPublish: (product: ApparelListing) => void;
  onClose: () => void;
}

export const PostListingModal: React.FC<PostListingModalProps> = ({ onPublish, onClose }) => {
  const [brand, setBrand] = useState('Sartor Atelier');
  const [titleUz, setTitleUz] = useState('');
  const [category, setCategory] = useState<GarmentCategory>('kostyum');
  const [priceUzs, setPriceUzs] = useState(1450000);
  const [material, setMaterial] = useState<FabricMaterial>('Jun');
  const [style, setStyle] = useState<GarmentStyle>('Klassik');
  const [season, setSeason] = useState<SeasonType>('Kuz-Qish');
  const [colorId, setColorId] = useState(FABRIC_COLORS[0].id);
  const [selectedSizes, setSelectedSizes] = useState<GarmentSize[]>(['M', 'L', 'XL']);
  const [city, setCity] = useState('Toshkent');
  const [sellerName, setSellerName] = useState('');
  const [sellerPhone, setSellerPhone] = useState('+998 90 ');
  const [freeDelivery, setFreeDelivery] = useState(true);
  const [descriptionUz, setDescriptionUz] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const toggleSize = (sz: GarmentSize) => {
    setSelectedSizes((prev) =>
      prev.includes(sz) ? (prev.length > 1 ? prev.filter((s) => s !== sz) : prev) : [...prev, sz]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleUz.trim()) {
      setError('Iltimos, kiyim nomini kiriting.');
      return;
    }
    if (!sellerName.trim()) {
      setError("Iltimos, do'kon yoki sotuvchi nomini kiriting.");
      return;
    }

    const col = FABRIC_COLORS.find((c) => c.id === colorId) ?? FABRIC_COLORS[0];

    const newListing: ApparelListing = {
      id: `kiyim-${Date.now()}`,
      brand,
      titleUz: titleUz.trim(),
      subtitleUz: `${col.nameUz} · ${style}`,
      category,
      priceUzs: Math.max(50000, priceUzs),
      sizes: selectedSizes,
      material,
      style,
      season,
      colorId,
      city,
      verifiedSeller: false,
      freeDelivery,
      isNewCondition: true,
      sellerName: sellerName.trim(),
      sellerPhone: sellerPhone.trim() || '+998 90 100 00 00',
      postedAt: 'Hozirgina',
      descriptionUz:
        descriptionUz.trim() ||
        `${col.nameUz} rangdagi ${material.toLowerCase()} matodan tikilgan sifatli erkaklar kiyimi.`,
      detailsUz: [`100% ${material}`, `${style} uslub`, `${season} mavsumi uchun`],
    };

    onPublish(newListing);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Yangi kiyim e'lonini joylash"
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-[#161920] rounded-2xl border border-stone-200 dark:border-zinc-800 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 dark:border-zinc-800">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111315] dark:text-white">
              Yangi kiyim e'lonini joylash
            </h2>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              E'loningiz darhol katalog va 3D studiyada ko'rinadi
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Kiyim nomi *
              </label>
              <input
                type="text"
                value={titleUz}
                onChange={(e) => setTitleUz(e.target.value)}
                placeholder="Masalan: Kaşmir klassik palto"
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141B] px-3 py-2 text-sm text-[#111315] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Brend / Atelye
              </label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141B] px-3 py-2 text-sm text-[#111315] dark:text-white"
              >
                {BRANDS_UZ.filter((b) => b !== 'Barcha brendlar').map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Kategoriya
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GarmentCategory)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141B] px-3 py-2 text-sm text-[#111315] dark:text-white"
              >
                {(['kostyum', 'palto', 'kurtka', 'sviter', 'shim'] as GarmentCategory[]).map(
                  (cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Narxi (so'm)
              </label>
              <input
                type="number"
                min={50000}
                step={50000}
                value={priceUzs}
                onChange={(e) => setPriceUzs(Number(e.target.value))}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141B] px-3 py-2 text-sm font-mono tabular-nums text-[#111315] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Mato
              </label>
              <select
                value={material}
                onChange={(e) => setMaterial(e.target.value as FabricMaterial)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141B] px-3 py-2 text-sm text-[#111315] dark:text-white"
              >
                {(['Jun', 'Kaşmir', 'Charm', 'Paxta', "Zig'ir"] as FabricMaterial[]).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Hudud
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141B] px-3 py-2 text-sm text-[#111315] dark:text-white"
              >
                {REGIONS_UZ.filter((r) => r !== 'Barcha hududlar').map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Color Swatch Picker */}
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-2">
              Kiyim rangi
            </label>
            <div className="flex flex-wrap gap-2">
              {FABRIC_COLORS.map((c) => {
                const active = colorId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColorId(c.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                      active
                        ? 'border-[#1E3A8A] bg-[#1E3A8A]/10 text-[#1E3A8A] dark:text-[#93C5FD] font-semibold'
                        : 'border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-300'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/20"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.nameUz}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sizes & Style/Season */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1.5">
                Mavjud o'lchamlar
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SIZES_LIST.map((sz) => {
                  const active = selectedSizes.includes(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => toggleSize(sz)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border ${
                        active
                          ? 'bg-[#111315] text-white border-[#111315] dark:bg-white dark:text-[#111315]'
                          : 'border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-zinc-400'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Uslub
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value as GarmentStyle)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141B] px-3 py-2 text-sm text-[#111315] dark:text-white"
              >
                {(['Klassik', 'Smart-Casual', 'Kundalik'] as GarmentStyle[]).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Mavsum
              </label>
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value as SeasonType)}
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141B] px-3 py-2 text-sm text-[#111315] dark:text-white"
              >
                {(['Kuz-Qish', 'Bahor-Yoz', 'Barcha mavsum'] as SeasonType[]).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Sotuvchi / Do'kon nomi *
              </label>
              <input
                type="text"
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                placeholder="Sartor Boutique"
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141B] px-3 py-2 text-sm text-[#111315] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
                Telefon raqam
              </label>
              <input
                type="text"
                value={sellerPhone}
                onChange={(e) => setSellerPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
                className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141B] px-3 py-2 text-sm font-mono text-[#111315] dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-zinc-300 mb-1">
              Tavsif
            </label>
            <textarea
              rows={2}
              value={descriptionUz}
              onChange={(e) => setDescriptionUz(e.target.value)}
              placeholder="Mato sifati, bichimi va qo'shimcha ma'lumotlar..."
              className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141B] px-3 py-2 text-sm text-[#111315] dark:text-white"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-stone-200 dark:border-zinc-800">
            <label className="flex items-center gap-2 text-xs text-stone-700 dark:text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={freeDelivery}
                onChange={(e) => setFreeDelivery(e.target.checked)}
                className="w-4 h-4 rounded border-stone-300 text-[#1E3A8A]"
              />
              <span>Bepul yetkazib berish mavjud</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-medium text-stone-600 dark:text-zinc-400 hover:bg-stone-100 dark:hover:bg-zinc-800"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-xs font-semibold transition-colors"
              >
                E'lonni joylash
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
