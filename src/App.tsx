import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  LayoutGrid,
  Menu,
  Moon,
  Plus,
  Search,
  SlidersHorizontal,
  Square,
  Sun,
  X,
} from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { FilterSidebar } from './components/FilterSidebar';
import { PostListingModal } from './components/PostListingModal';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { Showroom3D } from './components/Showroom3D';
import {
  CATEGORY_LABELS,
  FABRIC_COLORS,
  INITIAL_APPAREL,
  INITIAL_FILTERS,
} from './data/apparel';
import {
  ApparelListing,
  CartItem,
  CurrencyCode,
  FabricColor,
  FilterState,
  GalleryViewMode,
  GarmentCategory,
  GarmentSize,
  SortOption,
} from './types/apparel';

const STORAGE_KEYS = {
  PRODUCTS: 'sartor_apparel_v1',
  FAVORITES: 'sartor_favorites_v1',
  CART: 'sartor_cart_v1',
  THEME: 'sartor_theme_v1',
};

export function App() {
  const [products, setProducts] = useState<ApparelListing[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_APPAREL;
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      return saved ? JSON.parse(saved) : ['kiyim-101'];
    } catch {
      return [];
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CART);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.THEME) === 'dark';
    } catch {
      return false;
    }
  });

  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [currency, setCurrency] = useState<CurrencyCode>('UZS');
  const [galleryView, setGalleryView] = useState<GalleryViewMode>('grid');

  // 3D Studio state
  const [heroCategory, setHeroCategory] = useState<GarmentCategory>('kostyum');
  const [heroColor, setHeroColor] = useState<FabricColor>(FABRIC_COLORS[0]); // To'q ko'k
  const [showroomFullscreen, setShowroomFullscreen] = useState(false);

  // Modals & Drawers
  const [detailTarget, setDetailTarget] = useState<{
    product: ApparelListing;
    tab: 'photo' | '3d';
  } | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [postOpen, setPostOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const updateFilters = (patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const resetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addToCart = (product: ApparelListing, size: GarmentSize) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id && i.size === size);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
        return updated;
      }
      return [...prev, { product, size, quantity: 1 }];
    });
  };

  const updateCartQty = (productId: string, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (productId: string, size: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.size === size))
    );
  };

  const handlePublish = (newProduct: ApparelListing) => {
    setProducts((prev) => [newProduct, ...prev]);
    setPostOpen(false);
    setFilters(INITIAL_FILTERS);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count++;
    if (filters.category !== 'all') count++;
    if (filters.brand !== 'Barcha brendlar') count++;
    if (filters.city !== 'Barcha hududlar') count++;
    if (filters.colorId !== 'all') count++;
    if (filters.size !== 'all') count++;
    if (filters.material !== 'Barchasi') count++;
    if (filters.style !== 'Barchasi') count++;
    if (filters.season !== 'Barchasi') count++;
    if (filters.maxPriceUzs < INITIAL_FILTERS.maxPriceUzs) count++;
    if (filters.onlyVerified) count++;
    if (filters.onlyFreeDelivery) count++;
    if (filters.onlyDiscount) count++;
    if (filters.onlyFavorites) count++;
    return count;
  }, [filters]);

  const filteredProducts = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (q) {
        const hay = `${p.titleUz} ${p.brand} ${p.material} ${p.city} ${p.style}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.category !== 'all' && p.category !== filters.category) return false;
      if (filters.brand !== 'Barcha brendlar' && p.brand !== filters.brand) return false;
      if (filters.city !== 'Barcha hududlar' && p.city !== filters.city) return false;
      if (filters.colorId !== 'all' && p.colorId !== filters.colorId) return false;
      if (filters.size !== 'all' && !p.sizes.includes(filters.size)) return false;
      if (filters.material !== 'Barchasi' && p.material !== filters.material) return false;
      if (filters.style !== 'Barchasi' && p.style !== filters.style) return false;
      if (filters.season !== 'Barchasi' && p.season !== filters.season) return false;
      if (p.priceUzs > filters.maxPriceUzs) return false;
      if (filters.onlyVerified && !p.verifiedSeller) return false;
      if (filters.onlyFreeDelivery && !p.freeDelivery) return false;
      if (filters.onlyDiscount && !p.oldPriceUzs) return false;
      if (filters.onlyFavorites && !favorites.includes(p.id)) return false;
      return true;
    });

    const sorted = [...list];
    if (filters.sortBy === 'price_asc') sorted.sort((a, b) => a.priceUzs - b.priceUzs);
    else if (filters.sortBy === 'price_desc') sorted.sort((a, b) => b.priceUzs - a.priceUzs);
    else if (filters.sortBy === 'popular')
      sorted.sort((a, b) => (b.verifiedSeller ? 1 : 0) - (a.verifiedSeller ? 1 : 0));
    return sorted;
  }, [products, filters, favorites]);

  const jumpToColorCatalog = (color: FabricColor) => {
    setHeroColor(color);
    updateFilters({ colorId: color.id });
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5F2] dark:bg-[#0E1014] text-[#111315] dark:text-[#F3F4F6] transition-colors">
      {/* Top Bar Contract: Single row, 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#F6F5F2]/95 dark:bg-[#0E1014]/95 border-b border-stone-200 dark:border-zinc-800">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-[#111315] dark:text-white whitespace-nowrap shrink-0"
          >
            Sartor
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-zinc-300">
            <a
              href="#catalog"
              onClick={() => updateFilters({ onlyFavorites: false })}
              className="hover:text-[#111315] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Katalog
            </a>
            <a
              href="#studio"
              className="hover:text-[#111315] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              3D Studiya
            </a>
            <button
              type="button"
              onClick={() => {
                updateFilters({ onlyFavorites: !filters.onlyFavorites });
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`hover:text-[#111315] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                filters.onlyFavorites ? 'text-[#1E3A8A] dark:text-[#60A5FA] font-semibold' : ''
              }`}
            >
              Saqlanganlar{favorites.length > 0 ? ` (${favorites.length})` : ''}
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="hover:text-[#111315] dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Savat{cartCount > 0 ? ` (${cartCount})` : ''}
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPostOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>E'lon joylash</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menyuni ochish"
              className="md:hidden p-2 rounded-lg border border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-300"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#161920] px-4 py-3 flex flex-col gap-2 text-sm font-medium">
            <a
              href="#catalog"
              onClick={() => {
                updateFilters({ onlyFavorites: false });
                setMobileMenuOpen(false);
              }}
              className="py-2 text-stone-800 dark:text-zinc-200"
            >
              Katalog
            </a>
            <a
              href="#studio"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 text-stone-800 dark:text-zinc-200"
            >
              3D Studiya
            </a>
            <button
              type="button"
              onClick={() => {
                updateFilters({ onlyFavorites: !filters.onlyFavorites });
                setMobileMenuOpen(false);
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="py-2 text-left text-stone-800 dark:text-zinc-200"
            >
              Saqlanganlar ({favorites.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setCartOpen(true);
                setMobileMenuOpen(false);
              }}
              className="py-2 text-left text-stone-800 dark:text-zinc-200"
            >
              Savat ({cartCount})
            </button>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Section 1: Minimalist Hero + Interactive 3D Garment Studio */}
        <section id="studio" className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-8 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Editorial Column */}
            <div className="lg:col-span-5 flex flex-col justify-between py-2 space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-wide text-[#1E3A8A] dark:text-[#60A5FA]">
                  Erkaklar kiyim do'koni va e'lonlar platformasi
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.12] text-[#111315] dark:text-white text-balance">
                  Didli erkaklar kiyimini rang va 3D bichimda tanlang
                </h1>
                <p className="text-[15px] sm:text-base leading-relaxed text-stone-600 dark:text-zinc-400 max-w-lg">
                  Minimalist kolleksiya, yuqori aniqlikdagi studiya rasmlari, ranglar uyg'unligi
                  va har bir kiyimni 3D manekenda har tomondan ko'rish imkoniyati.
                </p>

                {/* Hero Quick Search */}
                <div className="pt-2">
                  <div className="relative flex items-center">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 pointer-events-none" />
                    <input
                      type="text"
                      value={filters.search}
                      onChange={(e) => updateFilters({ search: e.target.value })}
                      placeholder="Kostyum, palto, kaşmir, Toshkent..."
                      className="w-full pl-10 pr-28 py-3 rounded-xl bg-white dark:bg-[#161920] border border-stone-200 dark:border-zinc-800 text-sm text-[#111315] dark:text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                    />
                    <a
                      href="#catalog"
                      className="absolute right-1.5 px-3.5 py-1.5 rounded-lg bg-[#111315] dark:bg-white text-white dark:text-[#111315] text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                    >
                      Qidirish
                    </a>
                  </div>
                </div>
              </div>

              {/* Fabric Color Attention Panel ("Ranglarga e'tibor") */}
              <div className="p-4 rounded-xl bg-white dark:bg-[#161920] border border-stone-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#111315] dark:text-white">
                    Mato ranglari:{' '}
                    <span className="text-[#1E3A8A] dark:text-[#60A5FA]">{heroColor.nameUz}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpToColorCatalog(heroColor)}
                    className="inline-flex items-center gap-1 font-medium text-stone-600 dark:text-zinc-400 hover:text-[#1E3A8A] dark:hover:text-[#60A5FA] transition-colors whitespace-nowrap"
                  >
                    <span>Shu rangdagi kiyimlar</span>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {FABRIC_COLORS.map((c) => {
                    const active = heroColor.id === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setHeroColor(c)}
                        className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
                          active
                            ? 'border-[#1E3A8A] bg-[#1E3A8A]/8 text-[#1E3A8A] dark:border-[#3B82F6] dark:bg-[#3B82F6]/15 dark:text-[#93C5FD] font-medium'
                            : 'border-stone-200 dark:border-zinc-800 text-stone-600 dark:text-zinc-400 hover:border-stone-300 dark:hover:border-zinc-700'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15 dark:border-white/20"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.nameUz.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 3D Interactive Studio Column */}
            <div className="lg:col-span-7 flex flex-col">
              <Showroom3D
                category={heroCategory}
                color={heroColor}
                onChangeCategory={setHeroCategory}
                onChangeColor={setHeroColor}
                isDark={isDark}
                onToggleFullscreen={() => setShowroomFullscreen(true)}
              />
            </div>
          </div>
        </section>

        {/* Section 2: Catalog & Advanced Image Filters */}
        <section
          id="catalog"
          className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10 border-t border-stone-200 dark:border-zinc-800"
        >
          {/* Category Segmented Tabs + Image/Display Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#ECEAE3] dark:bg-[#161920] border border-stone-200 dark:border-zinc-800 overflow-x-auto">
              {(['all', 'kostyum', 'palto', 'kurtka', 'sviter', 'shim'] as const).map((cat) => {
                const active = filters.category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => updateFilters({ category: cat })}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white dark:bg-[#232734] text-[#111315] dark:text-white shadow-sm'
                        : 'text-stone-600 dark:text-zinc-400 hover:text-[#111315] dark:hover:text-white'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-zinc-400 mr-1">
                {filteredProducts.length} ta kiyim
              </span>

              {/* Image Gallery View Mode Switcher */}
              <div className="inline-flex rounded-lg bg-[#ECEAE3] dark:bg-[#161920] p-0.5 border border-stone-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setGalleryView('grid')}
                  title="Ixcham rasm panjarasi"
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    galleryView === 'grid'
                      ? 'bg-white dark:bg-[#232734] text-[#111315] dark:text-white shadow-sm'
                      : 'text-stone-600 dark:text-zinc-400'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">To'plam</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryView('large')}
                  title="Katta rasmlar galereyasi"
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    galleryView === 'large'
                      ? 'bg-white dark:bg-[#232734] text-[#111315] dark:text-white shadow-sm'
                      : 'text-stone-600 dark:text-zinc-400'
                  }`}
                >
                  <Square className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Katta rasm</span>
                </button>
              </div>

              {/* Currency Switcher */}
              <div className="inline-flex rounded-lg bg-[#ECEAE3] dark:bg-[#161920] p-0.5 border border-stone-200 dark:border-zinc-800">
                {(['UZS', 'USD'] as CurrencyCode[]).map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => setCurrency(curr)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-mono font-medium transition-colors whitespace-nowrap ${
                      currency === curr
                        ? 'bg-white dark:bg-[#232734] text-[#111315] dark:text-white shadow-sm'
                        : 'text-stone-600 dark:text-zinc-400'
                    }`}
                  >
                    {curr === 'UZS' ? "so'm" : '$ USD'}
                  </button>
                ))}
              </div>

              {/* Light / Dark Theme Toggle */}
              <button
                type="button"
                onClick={() => setIsDark((d) => !d)}
                aria-label={isDark ? 'Kunduzgi rejim' : 'Tungi rejim'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#161920] text-xs font-medium text-stone-700 dark:text-zinc-300 hover:border-stone-300 transition-colors whitespace-nowrap"
              >
                {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{isDark ? 'Kunduzgi' : 'Tungi'}</span>
              </button>

              {/* Sort Dropdown */}
              <select
                aria-label="Saralash"
                value={filters.sortBy}
                onChange={(e) => updateFilters({ sortBy: e.target.value as SortOption })}
                className="rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#161920] px-3 py-1.5 text-xs font-medium text-[#111315] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
              >
                <option value="newest">Eng yangilari</option>
                <option value="popular">Tasdiqlanganlar oldinda</option>
                <option value="price_asc">Narx: arzondan</option>
                <option value="price_desc">Narx: qimmatdan</option>
              </select>

              {/* Mobile Filters Trigger */}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E3A8A] text-white text-xs font-medium whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filtrlar{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </button>
            </div>
          </div>

          {/* 2-Column Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="hidden lg:block lg:col-span-3 sticky top-24">
              <FilterSidebar
                filters={filters}
                onChange={updateFilters}
                onReset={resetFilters}
                allProducts={products}
                activeFilterCount={activeFilterCount}
              />
            </div>

            <div className="lg:col-span-9">
              {filters.onlyFavorites && (
                <div className="mb-5 flex items-center justify-between px-4 py-3 rounded-xl bg-white dark:bg-[#161920] border border-stone-200 dark:border-zinc-800 text-xs">
                  <span className="font-medium text-[#111315] dark:text-white">
                    Faqat saqlangan kiyimlar ko'rsatilmoqda ({filteredProducts.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => updateFilters({ onlyFavorites: false })}
                    className="text-[#1E3A8A] dark:text-[#60A5FA] font-medium hover:underline"
                  >
                    Barchasiga qaytish
                  </button>
                </div>
              )}

              {filteredProducts.length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-[#161920] border border-stone-200 dark:border-zinc-800 p-12 text-center space-y-3">
                  <h3 className="font-display text-lg font-semibold text-[#111315] dark:text-white">
                    Mos kiyimlar topilmadi
                  </h3>
                  <p className="text-sm text-stone-500 dark:text-zinc-400 max-w-md mx-auto">
                    Tanlangan rang, o'lcham yoki mato filtrlari bo'yicha e'lonlar mavjud emas.
                    Filtrlarni kengaytirib qayta urinib ko'ring.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center px-4 py-2 rounded-lg bg-[#1E3A8A] text-white text-xs font-semibold hover:bg-[#172E6E] transition-colors"
                  >
                    Filtrlarni tozalash
                  </button>
                </div>
              ) : (
                <div
                  className={`grid gap-6 ${
                    galleryView === 'large'
                      ? 'grid-cols-1 md:grid-cols-2'
                      : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3'
                  }`}
                >
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      currency={currency}
                      viewMode={galleryView}
                      isFavorite={favorites.includes(product.id)}
                      onToggleFavorite={toggleFavorite}
                      onAddToCart={addToCart}
                      onOpenDetail={(p, tab = 'photo') => setDetailTarget({ product: p, tab })}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Minimalist Footer */}
      <footer className="border-t border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#12141A]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-500 dark:text-zinc-400">
          <div className="space-y-1">
            <div className="font-display text-sm font-bold text-[#111315] dark:text-white">
              Sartor
            </div>
            <p>O'zbekiston erkaklar kiyim do'koni va zamonaviy e'lonlar platformasi · © 2026</p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#catalog" className="hover:text-[#111315] dark:hover:text-white">
              Katalog
            </a>
            <a href="#studio" className="hover:text-[#111315] dark:hover:text-white">
              3D Studiya
            </a>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="hover:text-[#111315] dark:hover:text-white"
            >
              Savat ({cartCount})
            </button>
            <button
              type="button"
              onClick={() => setPostOpen(true)}
              className="hover:text-[#111315] dark:hover:text-white"
            >
              E'lon joylash
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/50"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-full max-w-sm h-full bg-[#F6F5F2] dark:bg-[#0E1014] p-5 overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="font-display text-base font-bold text-[#111315] dark:text-white">
                Ilg'or filtrlar
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:text-zinc-400"
                aria-label="Yopish"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterSidebar
              filters={filters}
              onChange={updateFilters}
              onReset={resetFilters}
              allProducts={products}
              activeFilterCount={activeFilterCount}
            />
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full py-3 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold"
            >
              Natijalarni ko'rish ({filteredProducts.length})
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen 3D Studio Overlay */}
      {showroomFullscreen && (
        <div className="fixed inset-0 z-50 bg-[#ECEAE3] dark:bg-[#101319] p-3 sm:p-5 flex flex-col">
          <Showroom3D
            category={heroCategory}
            color={heroColor}
            onChangeCategory={setHeroCategory}
            onChangeColor={setHeroColor}
            isDark={isDark}
            isFullscreen
            onToggleFullscreen={() => setShowroomFullscreen(false)}
          />
        </div>
      )}

      {/* Product Detail & Zoom/3D Modal */}
      {detailTarget && (
        <ProductDetailModal
          product={detailTarget.product}
          initialTab={detailTarget.tab}
          currency={currency}
          isDark={isDark}
          isFavorite={favorites.includes(detailTarget.product.id)}
          onToggleFavorite={toggleFavorite}
          onAddToCart={addToCart}
          onClose={() => setDetailTarget(null)}
        />
      )}

      {/* Shopping Bag Drawer */}
      {cartOpen && (
        <CartDrawer
          items={cart}
          currency={currency}
          onUpdateQty={updateCartQty}
          onRemoveItem={removeCartItem}
          onClearCart={() => setCart([])}
          onClose={() => setCartOpen(false)}
        />
      )}

      {/* Post New Clothing Listing Modal */}
      {postOpen && (
        <PostListingModal onPublish={handlePublish} onClose={() => setPostOpen(false)} />
      )}
    </div>
  );
}

export default App;
