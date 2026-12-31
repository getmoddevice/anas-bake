export type Language = "bn" | "en";

export type CategoryId = "all" | "cakes" | "icecreams" | "chocolates";

export type DeliveryZoneId = "khurushkul" | "coxsbazar" | "pickup";

export type PaymentMethodId = "cod" | "bkash_nagad";

export type StockStatus = "in_stock" | "preorder_12h";

export type ThemePresetId = "rose" | "chocolate-gold" | "pistachio";

export type ArtworkVariant =
  | "chocolate-truffle-cake"
  | "red-velvet-cake"
  | "vanilla-berry-cake"
  | "butterscotch-cake"
  | "jar-cake"
  | "pastry-box"
  | "mango-icecream"
  | "vanilla-tub"
  | "chocolate-tub"
  | "kulfi-special"
  | "dark-bar"
  | "assorted-box"
  | "truffle-box"
  | "hazelnut-bar"
  | "cupcake"
  | "giftbox";

export interface LocalizedText {
  bn: string;
  en: string;
}

export interface ProductOption {
  id: string;
  label: LocalizedText;
  price: number;
}

export interface Product {
  id: string;
  category: Exclude<CategoryId, "all">;
  title: LocalizedText;
  description: LocalizedText;
  stock: StockStatus;
  badge?: LocalizedText;
  featured?: boolean;
  temperatureControlled?: boolean;
  artwork: ArtworkVariant;
  imageUrl?: string;
  accentColor: string;
  bgFrom: string;
  bgTo: string;
  options: ProductOption[];
}

export interface CustomFlavor {
  id: string;
  label: LocalizedText;
  pricePerPound: number;
}

export interface DeliveryZone {
  id: DeliveryZoneId;
  label: LocalizedText;
  shortLabel: LocalizedText;
  fee: number;
  freeAbove: number | null;
  slots: string[];
  note: LocalizedText;
}

export interface StorefrontSettings {
  whatsappNumber: string;
  phoneNumber: string;
  announcement: LocalizedText;
  themePreset: ThemePresetId;
  deliveryZones: DeliveryZone[];
}

export interface CartItem {
  key: string;
  productId: string;
  category: Exclude<CategoryId, "all">;
  title: LocalizedText;
  optionLabel: LocalizedText;
  unitPrice: number;
  quantity: number;
  isCustomCake?: boolean;
  customDetails?: {
    flavor: LocalizedText;
    weightLabel: LocalizedText;
    cakeMessage: string;
    deliveryDate: string;
    timeSlot: string;
    notes: string;
    referenceLink: string;
  };
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  source: "online" | "offline";
  customerName: string;
  phone: string;
  zone: DeliveryZoneId;
  slot: string;
  address: string;
  paymentMethod: PaymentMethodId;
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: "pending" | "preparing" | "delivered";
  itemsSummary: string;
  counts: {
    cakes: number;
    icecreams: number;
    chocolates: number;
  };
  notes?: string;
}
