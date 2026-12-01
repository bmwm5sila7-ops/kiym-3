import React from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { BRANDS_UZ, FABRIC_COLORS, REGIONS_UZ, SIZES_LIST } from '../data/apparel';
import { ApparelListing, FilterState } from '../types/apparel';

interface FilterSidebarProps {
  filters: FilterState;
  onChange: (next: Partial<FilterState>) => void;
  onReset: () => void;
  allProducts: ApparelListing[];
  activeFilterCount: number;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  onChange,
  onReset,
  allProducts,
  activeFilterCount,
}) => {
  const getColorCount = (colorId: string) =>
    allProducts.filter((p) => p.colorId === colorId).length;

  return (
    <aside className="w-full space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-zinc-800">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#111315] dark:text-white">
          <SlidersHorizontal className="w-4 h-4 text-[#1E3A8A] dark:text-[#60A5FA]" />
          <span>Ilg'or filtrlar</span>
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] dark:text-[#60A5FA] hover:underline whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Tozalash ({activeFilterCount})</span>
          </button>
        )}
      </div>

      {/* Fabric Color Swatch Filter ("Ranglarga e'tibor") */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-stone-700 dark:text-zinc-300">
            Kiyim rangi
          </label>
          {filters.colorId !== 'all' && (
            <button
              type="button"
              onClick={() => onChange({ colorId: 'all' })}
              className="text-[11px] text-stone-500 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-white"
            >
              Barchasi
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onChange({ colorId: 'all' })}
            className={`col-span-2 flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
              filters.colorId === 'all'
                ? 'bg-[#111315] text-white border-[#111315] dark:bg-white dark:text-[#111315] dark:border-white'
                : 'bg-white dark:bg-[#161920] text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-stone-300 dark:hover:border-zinc-700'
            }`}
          >
            <span>Barcha ranglar</span>
            <span className="font-mono tabular-nums opacity-75">{allProducts.length}</span>
          </button>

          {FABRIC_COLORS.map((c) => {
            const active = filters.colorId === c.id;
            const count = getColorCount(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onChange({ colorId: active ? 'all' : c.id })}
                className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs border transition-colors ${
                  active
                    ? 'border-[#1E3A8A] bg-[#1E3A8A]/8 text-[#1E3A8A] dark:border-[#3B82F6] dark:bg-[#3B82F6]/15 dark:text-[#93C5FD] font-semibold'
                    : 'bg-white dark:bg-[#161920] border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-300 hover:border-stone-300 dark:hover:border-zinc-700'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15 dark:border-white/20"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span className="truncate">{c.nameUz.split(' ')[0]}</span>
                </span>
                <span className="font-mono tabular-nums text-[11px] opacity-65 shrink-0">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Size Filter */}
      <div className="space-y-2.5 pt-2 border-t border-stone-200/80 dark:border-zinc-800">
        <span className="block text-xs font-semibold text-stone-700 dark:text-zinc-300">
          O'lcham (Size)
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onChange({ size: 'all' })}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              filters.size === 'all'
                ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                : 'bg-white dark:bg-[#161920] text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800'
            }`}
          >
            Barchasi
          </button>
          {SIZES_LIST.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => onChange({ size: filters.size === sz ? 'all' : sz })}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors ${
                filters.size === sz
                  ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                  : 'bg-white dark:bg-[#161920] text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-stone-300'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Material & Style */}
      <div className="space-y-4 pt-2 border-t border-stone-200/80 dark:border-zinc-800">
        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-stone-700 dark:text-zinc-300">
            Mato turi
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {['Barchasi', 'Jun', 'Kaşmir', 'Charm', 'Paxta', "Zig'ir"].map((mat) => (
              <button
                key={mat}
                type="button"
                onClick={() => onChange({ material: mat })}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border text-left transition-colors truncate ${
                  filters.material === mat
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                    : 'bg-white dark:bg-[#161920] text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800 hover:border-stone-300'
                }`}
              >
                {mat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-stone-700 dark:text-zinc-300">
            Uslub
          </span>
          <div className="flex flex-wrap gap-1.5">
            {['Barchasi', 'Klassik', 'Smart-Casual', 'Kundalik'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => onChange({ style: st })}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                  filters.style === st
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                    : 'bg-white dark:bg-[#161920] text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-stone-700 dark:text-zinc-300">
            Mavsum
          </span>
          <div className="flex flex-wrap gap-1.5">
            {['Barchasi', 'Kuz-Qish', 'Bahor-Yoz', 'Barcha mavsum'].map((se) => (
              <button
                key={se}
                type="button"
                onClick={() => onChange({ season: se })}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                  filters.season === se
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                    : 'bg-white dark:bg-[#161920] text-stone-700 dark:text-zinc-300 border-stone-200 dark:border-zinc-800'
                }`}
              >
                {se}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Brand & City */}
      <div className="space-y-3 pt-2 border-t border-stone-200/80 dark:border-zinc-800">
        <div className="space-y-1.5">
          <label
            htmlFor="filter-brand"
            className="block text-xs font-semibold text-stone-700 dark:text-zinc-300"
          >
            Brend / Atelye
          </label>
          <select
            id="filter-brand"
            value={filters.brand}
            onChange={(e) => onChange({ brand: e.target.value })}
            className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#161920] px-3 py-2 text-sm text-[#111315] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
          >
            {BRANDS_UZ.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="filter-city"
            className="block text-xs font-semibold text-stone-700 dark:text-zinc-300"
          >
            Hudud
          </label>
          <select
            id="filter-city"
            value={filters.city}
            onChange={(e) => onChange({ city: e.target.value })}
            className="w-full rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#161920] px-3 py-2 text-sm text-[#111315] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
          >
            {REGIONS_UZ.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Max Price Slider */}
      <div className="space-y-2 pt-2 border-t border-stone-200/80 dark:border-zinc-800">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-stone-700 dark:text-zinc-300">Maksimal narx</span>
          <span className="font-mono tabular-nums text-stone-500 dark:text-zinc-400">
            {(filters.maxPriceUzs / 1000000).toFixed(1)} mln so'm
          </span>
        </div>
        <input
          type="range"
          min={400000}
          max={5000000}
          step={100000}
          value={filters.maxPriceUzs}
          onChange={(e) => onChange({ maxPriceUzs: Number(e.target.value) })}
          className="w-full h-1.5 cursor-pointer"
        />
      </div>

      {/* Extra Checkboxes */}
      <div className="space-y-2.5 pt-2 border-t border-stone-200/80 dark:border-zinc-800">
        <label className="flex items-center gap-2.5 text-sm text-stone-700 dark:text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.onlyDiscount}
            onChange={(e) => onChange({ onlyDiscount: e.target.checked })}
            className="w-4 h-4 rounded border-stone-300 text-[#1E3A8A]"
          />
          <span>Faqat chegirmadagi kiyimlar</span>
        </label>

        <label className="flex items-center gap-2.5 text-sm text-stone-700 dark:text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.onlyFreeDelivery}
            onChange={(e) => onChange({ onlyFreeDelivery: e.target.checked })}
            className="w-4 h-4 rounded border-stone-300 text-[#1E3A8A]"
          />
          <span>Bepul yetkazib berish</span>
        </label>

        <label className="flex items-center gap-2.5 text-sm text-stone-700 dark:text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={filters.onlyVerified}
            onChange={(e) => onChange({ onlyVerified: e.target.checked })}
            className="w-4 h-4 rounded border-stone-300 text-[#1E3A8A]"
          />
          <span>Tasdiqlangan atelye va do'kon</span>
        </label>
      </div>
    </aside>
  );
};
