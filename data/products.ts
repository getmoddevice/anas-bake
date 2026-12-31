import type { Product } from "@/locales/types";

export const PRODUCTS: Product[] = [
  // CAKES
  {
    id: "cake-choco-truffle",
    category: "cakes",
    title: {
      bn: "রিচ চকলেট ট্রাফেল কেক",
      en: "Rich Chocolate Truffle Cake",
    },
    description: {
      bn: "ময়েস্ট ডার্ক কোকো স্পঞ্জ ও প্রিমিয়াম গানাশ লেয়ারে তৈরি জন্মদিন ও উৎসবের সেরা কেক।",
      en: "Moist dark cocoa sponge layered with silky homemade chocolate ganache for birthdays and celebrations.",
    },
    stock: "in_stock",
    featured: true,
    artwork: "chocolate-truffle-cake",
    accentColor: "#5D4037",
    bgFrom: "#FBECE1",
    bgTo: "#F2D5BE",
    options: [
      { id: "0.5lb", label: { bn: "০.৫ পাউন্ড", en: "0.5 lb" }, price: 390 },
      { id: "1lb", label: { bn: "১ পাউন্ড", en: "1 lb" }, price: 750 },
      { id: "2lb", label: { bn: "২ পাউন্ড", en: "2 lb" }, price: 1450 },
      { id: "3lb", label: { bn: "৩ পাউন্ড+", en: "3 lb+" }, price: 2150 },
    ],
  },
  {
    id: "cake-red-velvet",
    category: "cakes",
    title: {
      bn: "রয়্যাল রেড ভেলভেট ক্রিম কেক",
      en: "Royal Red Velvet Cream Cake",
    },
    description: {
      bn: "নরম লাল ভেলভেট বেস ও হালকা টক-মিষ্টি ক্রিম চিজ ফ্রস্টিংয়ে সাজানো।",
      en: "Velvety crimson sponge frosted with balanced tangy-sweet homemade cream cheese frosting.",
    },
    stock: "preorder_12h",
    featured: true,
    artwork: "red-velvet-cake",
    accentColor: "#E11D48",
    bgFrom: "#FFF1F2",
    bgTo: "#FECDD3",
    options: [
      { id: "0.5lb", label: { bn: "০.৫ পাউন্ড", en: "0.5 lb" }, price: 440 },
      { id: "1lb", label: { bn: "১ পাউন্ড", en: "1 lb" }, price: 850 },
      { id: "2lb", label: { bn: "২ পাউন্ড", en: "2 lb" }, price: 1650 },
      { id: "3lb", label: { bn: "৩ পাউন্ড+", en: "3 lb+" }, price: 2450 },
    ],
  },
  {
    id: "cake-vanilla-berry",
    category: "cakes",
    title: {
      bn: "ক্লাসিক ভ্যানিলা স্ট্রবেরি থিম কেক",
      en: "Classic Vanilla Strawberry Theme Cake",
    },
    description: {
      bn: "খাঁটি ভ্যানিলা ফ্লেভার ও ফ্রেশ হুইপড ক্রিমের সঙ্গে স্ট্রবেরি কম্পোট।",
      en: "Fragrant vanilla sponge finished with cloud-light whipped cream and strawberry compote.",
    },
    stock: "in_stock",
    artwork: "vanilla-berry-cake",
    accentColor: "#BE123C",
    bgFrom: "#FFF8F1",
    bgTo: "#FFE4E6",
    options: [
      { id: "0.5lb", label: { bn: "০.৫ পাউন্ড", en: "0.5 lb" }, price: 340 },
      { id: "1lb", label: { bn: "১ পাউন্ড", en: "1 lb" }, price: 650 },
      { id: "2lb", label: { bn: "২ পাউন্ড", en: "2 lb" }, price: 1250 },
      { id: "3lb", label: { bn: "৩ পাউন্ড+", en: "3 lb+" }, price: 1850 },
    ],
  },
  {
    id: "cake-butterscotch",
    category: "cakes",
    title: {
      bn: "বাটারস্কচ ক্যারামেল ক্রাঞ্চ কেক",
      en: "Butterscotch Caramel Crunch Cake",
    },
    description: {
      bn: "হোমমেড ক্যারামেল সস ও ক্রাঞ্চি প্র্যালাইন বাদামের দারুণ কম্বিনেশন।",
      en: "Layered with homemade butterscotch caramel sauce and crisp toasted praline crunch.",
    },
    stock: "preorder_12h",
    artwork: "butterscotch-cake",
    accentColor: "#D97706",
    bgFrom: "#FFFBEB",
    bgTo: "#FDE68A",
    options: [
      { id: "0.5lb", label: { bn: "০.৫ পাউন্ড", en: "0.5 lb" }, price: 400 },
      { id: "1lb", label: { bn: "১ পাউন্ড", en: "1 lb" }, price: 760 },
      { id: "2lb", label: { bn: "২ পাউন্ড", en: "2 lb" }, price: 1480 },
      { id: "3lb", label: { bn: "৩ পাউন্ড+", en: "3 lb+" }, price: 2180 },
    ],
  },
  {
    id: "cake-jar",
    category: "cakes",
    title: {
      bn: "সিগনেচার চকো ও ভ্যানিলা জার কেক",
      en: "Signature Choco & Vanilla Jar Cake",
    },
    description: {
      bn: "সহজে বহনযোগ্য গ্লাস জারে তিনটি লেয়ারের কেক ও রিচ ক্রিম ডেজার্ট।",
      en: "Triple-layered cake and silky cream packed in a sealed grab-and-go dessert jar.",
    },
    stock: "in_stock",
    artwork: "jar-cake",
    accentColor: "#92400E",
    bgFrom: "#FEF7EE",
    bgTo: "#F3DCC4",
    options: [
      { id: "1jar", label: { bn: "১টি জার (২২০ml)", en: "1 Jar (220ml)" }, price: 180 },
      { id: "2jar", label: { bn: "কম্বো (২টি জার)", en: "Combo (2 Jars)" }, price: 340 },
    ],
  },
  {
    id: "cake-pastry-box",
    category: "cakes",
    title: {
      bn: "অ্যাসোর্টেড হোমমেড পেস্ট্রি বক্স",
      en: "Assorted Homemade Pastry Box",
    },
    description: {
      bn: "চকলেট ফাজ, রেড ভেলভেট ও ভ্যানিলা পেস্ট্রির তাজা মিক্স বক্স।",
      en: "Freshly sliced assortment of chocolate fudge, red velvet, and classic vanilla pastries.",
    },
    stock: "in_stock",
    artwork: "pastry-box",
    accentColor: "#E11D48",
    bgFrom: "#FFF7ED",
    bgTo: "#FFE4E6",
    options: [
      { id: "2pcs", label: { bn: "২ পিস বক্স", en: "2 Pcs Box" }, price: 220 },
      { id: "4pcs", label: { bn: "৪ পিস বক্স", en: "4 Pcs Box" }, price: 410 },
      { id: "6pcs", label: { bn: "৬ পিস বক্স", en: "6 Pcs Box" }, price: 600 },
    ],
  },

  // ICE CREAMS
  {
    id: "ice-mango-scoop",
    category: "icecreams",
    title: {
      bn: "হোমমেড ফ্রেশ ম্যাঙ্গো আইসক্রিম",
      en: "Homemade Fresh Mango Ice Cream",
    },
    description: {
      bn: "পাকা আমের পিউরি ও ফুল-ক্রিম দুধে তৈরি ক্রিমি ও ন্যাচারাল ফ্লেভার।",
      en: "Crafted with ripe mango puree and rich full-cream milk with zero artificial color.",
    },
    stock: "in_stock",
    featured: true,
    temperatureControlled: true,
    artwork: "mango-icecream",
    accentColor: "#D97706",
    bgFrom: "#FFFBEB",
    bgTo: "#FDE68A",
    options: [
      { id: "scoop", label: { bn: "সিঙ্গেল স্কুপ", en: "Single Scoop" }, price: 90 },
      { id: "250ml", label: { bn: "২৫০ml টাব", en: "250ml Tub" }, price: 260 },
      { id: "500ml", label: { bn: "৫০০ml টাব", en: "500ml Tub" }, price: 480 },
    ],
  },
  {
    id: "ice-vanilla-bean",
    category: "icecreams",
    title: {
      bn: "ক্রিমি ভ্যানিলা বিন টাব",
      en: "Creamy Vanilla Bean Tub",
    },
    description: {
      bn: "ঘন দুধের ক্রিম ও সুগন্ধি ভ্যানিলা এসেন্সে তৈরি ঠান্ডা রিফ্রেশিং ডেজার্ট।",
      en: "Velvety churned full-cream ice cream scented with aromatic vanilla bean.",
    },
    stock: "in_stock",
    temperatureControlled: true,
    artwork: "vanilla-tub",
    accentColor: "#B45309",
    bgFrom: "#FFFDF5",
    bgTo: "#F5E9D3",
    options: [
      { id: "scoop", label: { bn: "সিঙ্গেল স্কুপ", en: "Single Scoop" }, price: 80 },
      { id: "250ml", label: { bn: "২৫০ml টাব", en: "250ml Tub" }, price: 230 },
      { id: "500ml", label: { bn: "৫০০ml টাব", en: "500ml Tub" }, price: 430 },
    ],
  },
  {
    id: "ice-dark-choco",
    category: "icecreams",
    title: {
      bn: "বেলজিয়ান চকলেট ফাজ টাব",
      en: "Belgian Chocolate Fudge Tub",
    },
    description: {
      bn: "ডার্ক চকলেট ও সফট ফাজ সোয়ার্লে ভরা চকলেটপ্রেমীদের প্রিয় আইসক্রিম।",
      en: "Deep dark cocoa ice cream rippled with soft homemade fudge swirls.",
    },
    stock: "in_stock",
    temperatureControlled: true,
    artwork: "chocolate-tub",
    accentColor: "#3E2723",
    bgFrom: "#F5EBE6",
    bgTo: "#E4CFC3",
    options: [
      { id: "250ml", label: { bn: "২৫০ml টাব", en: "250ml Tub" }, price: 280 },
      { id: "500ml", label: { bn: "৫০০ml টাব", en: "500ml Tub" }, price: 520 },
    ],
  },
  {
    id: "ice-shahi-kulfi",
    category: "icecreams",
    title: {
      bn: "শাহী মালাই পেস্তা কুলফি",
      en: "Shahi Malai Pista Kulfi",
    },
    description: {
      bn: "খাঁটি ক্ষীর, এলাচ, জাফরান ও পেস্তা বাদামে তৈরি ঐতিহ্যবাহী হোমমেড কুলফি।",
      en: "Slow-reduced milk kulfi infused with cardamom, saffron, and roasted pistachios.",
    },
    stock: "in_stock",
    temperatureControlled: true,
    artwork: "kulfi-special",
    accentColor: "#B45309",
    bgFrom: "#FEF9EE",
    bgTo: "#FDE7BE",
    options: [
      { id: "2pcs", label: { bn: "২ পিস প্যাক", en: "2 Pcs Pack" }, price: 150 },
      { id: "4pcs", label: { bn: "৪ পিস ফ্যামিলি প্যাক", en: "4 Pcs Family Pack" }, price: 280 },
    ],
  },

  // CHOCOLATES
  {
    id: "choc-dark-bar",
    category: "chocolates",
    title: {
      bn: "আর্টিসানাল ডার্ক চকলেট বার",
      en: "Artisanal Dark Chocolate Bar",
    },
    description: {
      bn: "রোস্টেড আমন্ড ও ক্রিস্পি কোকো নিবসে তৈরি হ্যান্ডক্রাফটেড ৬০% ডার্ক বার।",
      en: "Hand-tempered 60% dark chocolate bar topped with roasted almonds and cocoa nibs.",
    },
    stock: "in_stock",
    featured: true,
    artwork: "dark-bar",
    accentColor: "#3E2723",
    bgFrom: "#F8EEE8",
    bgTo: "#E7D1C3",
    options: [
      { id: "100g", label: { bn: "১০০ গ্রাম বার", en: "100g Bar" }, price: 260 },
      { id: "200g", label: { bn: "২০০ গ্রাম ডাবল প্যাক", en: "200g Twin Pack" }, price: 490 },
    ],
  },
  {
    id: "choc-assorted-box",
    category: "chocolates",
    title: {
      bn: "অ্যাসোর্টেড গিফট চকলেট বক্স",
      en: "Assorted Gift Chocolate Box",
    },
    description: {
      bn: "মিল্ক, ডার্ক, হোয়াইট ও নাট-ফিল্ড চকলেটের প্রিমিয়াম গিফট বক্স।",
      en: "Elegant gift box filled with milk, dark, white, and roasted nut-filled pralines.",
    },
    stock: "in_stock",
    featured: true,
    artwork: "assorted-box",
    accentColor: "#E11D48",
    bgFrom: "#FFF1F2",
    bgTo: "#FDE6D2",
    options: [
      { id: "6pcs", label: { bn: "৬ পিস বক্স", en: "6 Pcs Box" }, price: 320 },
      { id: "12pcs", label: { bn: "১২ পিস গিফট বক্স", en: "12 Pcs Gift Box" }, price: 590 },
      { id: "20pcs", label: { bn: "২০ পিস লাক্সারি বক্স", en: "20 Pcs Luxury Box" }, price: 950 },
    ],
  },
  {
    id: "choc-truffles",
    category: "chocolates",
    title: {
      bn: "হ্যান্ডমেড চকলেট ট্রাফেলস",
      en: "Handmade Chocolate Truffles",
    },
    description: {
      bn: "মুখে গলে যাওয়া নরম গানাশ সেন্টার ও ডাস্ট কোকো কোটিং।",
      en: "Melt-in-mouth silky ganache centers rolled in fine unsweetened cocoa powder.",
    },
    stock: "preorder_12h",
    artwork: "truffle-box",
    accentColor: "#5D4037",
    bgFrom: "#FBF3EC",
    bgTo: "#EAD4C0",
    options: [
      { id: "6pcs", label: { bn: "৬ পিস ট্রাফেল", en: "6 Pcs Truffles" }, price: 350 },
      { id: "12pcs", label: { bn: "১২ পিস ট্রাফেল", en: "12 Pcs Truffles" }, price: 650 },
    ],
  },
  {
    id: "choc-hazelnut-bar",
    category: "chocolates",
    title: {
      bn: "হ্যাজেলনাট ক্রাঞ্চ মিল্ক বার",
      en: "Hazelnut Crunch Milk Bar",
    },
    description: {
      bn: "ক্রিমি মিল্ক চকলেট ও ক্রাঞ্চি হ্যাজেলনাটের মিষ্টি মেলবন্ধন।",
      en: "Smooth milk chocolate bar studded with caramelized hazelnut pieces.",
    },
    stock: "in_stock",
    artwork: "hazelnut-bar",
    accentColor: "#D97706",
    bgFrom: "#FFF7ED",
    bgTo: "#F5D0A9",
    options: [
      { id: "100g", label: { bn: "১০০ গ্রাম বার", en: "100g Bar" }, price: 290 },
      { id: "200g", label: { bn: "২০০ গ্রাম ডাবল প্যাক", en: "200g Twin Pack" }, price: 550 },
    ],
  },
];
