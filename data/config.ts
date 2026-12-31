import type {
  CustomFlavor,
  DeliveryZone,
  StorefrontSettings,
  ThemePresetId,
} from "@/locales/types";

export const SITE_CONFIG = {
  brandName: "Anas Bake",
  ownerName: "Ahmed Shehjad",
  whatsappHandle: process.env.NEXT_PUBLIC_WHATSAPP_HANDLE || "@techjubair",
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "8801834568058").replace(/\D/g, ""),
  phoneNumber: process.env.NEXT_PUBLIC_PHONE_NUMBER || "+8801834568058",
  webhookUrl: process.env.NEXT_PUBLIC_SHEET_WEBHOOK_URL || "",
  adminPin: process.env.NEXT_PUBLIC_ADMIN_PIN || "techjubair@2026",
  submitCooldownMs: 10000,
  hours: {
    bn: "প্রতিদিন সকাল ৯:৩০টা – রাত ৯:৩০টা",
    en: "Daily 9:30 AM – 9:30 PM",
  },
  location: {
    bn: "খুরুশকুল আশ্রয়ণ প্রকল্প, সুগন্ধা ভবন, B-16, কক্সবাজার",
    en: "Khurushkul Ashrayan Project, Sugandha Bhaban, B-16, Cox's Bazar",
  },
};

export const THEME_PRESETS: {
  id: ThemePresetId;
  label: { bn: string; en: string };
  swatch: string;
  soft: string;
}[] = [
  {
    id: "rose",
    label: { bn: "স্ট্রবেরি রোজ (ডিফল্ট)", en: "Strawberry Rose (Default)" },
    swatch: "#E11D48",
    soft: "#FFF1F2",
  },
  {
    id: "chocolate-gold",
    label: { bn: "ওয়ার্ম চকলেট গোল্ড", en: "Warm Chocolate Gold" },
    swatch: "#B45309",
    soft: "#FEF3C7",
  },
  {
    id: "pistachio",
    label: { bn: "পেস্তা মিন্ট", en: "Pistachio Mint" },
    swatch: "#059669",
    soft: "#ECFDF5",
  },
];

export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: "khurushkul",
    label: {
      bn: "খুরুশকুল (হোম ডেলিভারি)",
      en: "Khurushkul (Home Delivery)",
    },
    shortLabel: {
      bn: "খুরুশকুল",
      en: "Khurushkul",
    },
    fee: 20,
    freeAbove: 500,
    slots: ["10:00 AM - 1:00 PM", "4:00 PM - 8:00 PM"],
    note: {
      bn: "৳৫০০+ অর্ডারে ফ্রি ডেলিভারি",
      en: "Free delivery on orders ৳500+",
    },
  },
  {
    id: "coxsbazar",
    label: {
      bn: "কক্সবাজার সদর / কলাতলী / ঝাউতলা",
      en: "Cox's Bazar Sadar / Kolatoli / Jhautala",
    },
    shortLabel: {
      bn: "কক্সবাজার সদর",
      en: "Cox's Bazar Sadar",
    },
    fee: 50,
    freeAbove: 600,
    slots: ["4:00 PM - 8:00 PM"],
    note: {
      bn: "৳৬০০+ অর্ডারে ফ্রি ডেলিভারি",
      en: "Free delivery on orders ৳600+",
    },
  },
  {
    id: "pickup",
    label: {
      bn: "কিচেন থেকে পিকআপ (খুরুশকুল আশ্রয়ণ প্রকল্প, সুগন্ধা ভবন, B-16, কক্সবাজার)",
      en: "Self Pickup from Kitchen (Khurushkul Ashrayan Project, Sugandha Bhaban, B-16, Cox's Bazar)",
    },
    shortLabel: {
      bn: "পিকআপ",
      en: "Self Pickup",
    },
    fee: 0,
    freeAbove: 0,
    slots: ["10:00 AM - 1:00 PM", "4:00 PM - 8:00 PM"],
    note: {
      bn: "কোনো ডেলিভারি চার্জ নেই (৳০)",
      en: "No delivery charge (৳0)",
    },
  },
];

export const DEFAULT_STOREFRONT_SETTINGS: StorefrontSettings = {
  whatsappNumber: SITE_CONFIG.whatsappNumber,
  phoneNumber: SITE_CONFIG.phoneNumber,
  announcement: {
    bn: "",
    en: "",
  },
  themePreset: "rose",
  deliveryZones: DELIVERY_ZONES,
};

export const CUSTOM_CAKE_FLAVORS: CustomFlavor[] = [
  {
    id: "chocolate-truffle",
    label: { bn: "চকলেট ট্রাফেল", en: "Chocolate Truffle" },
    pricePerPound: 780,
  },
  {
    id: "vanilla",
    label: { bn: "ক্লাসিক ভ্যানিলা", en: "Classic Vanilla" },
    pricePerPound: 650,
  },
  {
    id: "red-velvet",
    label: { bn: "রেড ভেলভেট", en: "Red Velvet" },
    pricePerPound: 850,
  },
  {
    id: "butterscotch",
    label: { bn: "বাটারস্কচ ক্রাঞ্চ", en: "Butterscotch Crunch" },
    pricePerPound: 760,
  },
  {
    id: "mango-seasonal",
    label: { bn: "ম্যাঙ্গো / সিজনাল ফ্রুট", en: "Mango / Seasonal Fruit" },
    pricePerPound: 800,
  },
];

export const CUSTOM_CAKE_WEIGHTS = [
  { id: "1lb", pounds: 1, label: { bn: "১ পাউন্ড", en: "1 Pound" } },
  { id: "2lb", pounds: 2, label: { bn: "২ পাউন্ড", en: "2 Pounds" } },
  { id: "3lb", pounds: 3, label: { bn: "৩ পাউন্ড+", en: "3 Pounds+" } },
];

export const CUSTOM_TIME_SLOTS = [
  "10:00 AM - 1:00 PM",
  "4:00 PM - 8:00 PM",
];
