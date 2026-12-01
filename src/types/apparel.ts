export type GarmentCategory = 'kostyum' | 'palto' | 'kurtka' | 'sviter' | 'shim';

export type GarmentSize = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export type FabricMaterial = 'Jun' | 'Kaşmir' | 'Charm' | 'Paxta' | "Zig'ir";

export type GarmentStyle = 'Klassik' | 'Smart-Casual' | 'Kundalik';

export type SeasonType = 'Kuz-Qish' | 'Bahor-Yoz' | 'Barcha mavsum';

export type CurrencyCode = 'UZS' | 'USD';

export type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'popular';

export type GalleryViewMode = 'grid' | 'large';

export interface FabricColor {
  id: string;
  nameUz: string;
  hex: string;
  roughness: number;
  sheen: number;
}

export interface ApparelListing {
  id: string;
  brand: string;
  titleUz: string;
  subtitleUz: string;
  category: GarmentCategory;
  priceUzs: number;
  oldPriceUzs?: number;
  sizes: GarmentSize[];
  material: FabricMaterial;
  style: GarmentStyle;
  season: SeasonType;
  colorId: string;
  city: string;
  imageUrl?: string;
  verifiedSeller: boolean;
  freeDelivery: boolean;
  isNewCondition: boolean;
  sellerName: string;
  sellerPhone: string;
  postedAt: string;
  descriptionUz: string;
  detailsUz: string[];
}

export interface FilterState {
  search: string;
  category: GarmentCategory | 'all';
  brand: string;
  city: string;
  colorId: string;
  size: GarmentSize | 'all';
  material: string;
  style: string;
  season: string;
  minPriceUzs: number;
  maxPriceUzs: number;
  onlyVerified: boolean;
  onlyFreeDelivery: boolean;
  onlyDiscount: boolean;
  onlyFavorites: boolean;
  sortBy: SortOption;
}

export interface CartItem {
  product: ApparelListing;
  size: GarmentSize;
  quantity: number;
}
