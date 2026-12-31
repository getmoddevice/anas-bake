"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { bn, type Dictionary } from "@/locales/bn";
import { en } from "@/locales/en";
import { PRODUCTS } from "@/data/products";
import { DEFAULT_STOREFRONT_SETTINGS } from "@/data/config";
import type {
  CartItem,
  Language,
  OrderRecord,
  Product,
  StorefrontSettings,
} from "@/locales/types";

const STORAGE_KEYS = {
  lang: "anas_bake_lang_v1",
  cart: "anas_bake_cart_v1",
  orders: "anas_bake_orders_v1",
  products: "anas_bake_custom_products",
  settings: "anas_bake_storefront_settings_v1",
};

interface AppContextValue {
  lang: Language;
  t: Dictionary;
  toggleLang: () => void;
  setLang: (lang: Language) => void;
  products: Product[];
  hasCustomProducts: boolean;
  upsertProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  replaceProducts: (next: Product[]) => void;
  resetProducts: () => void;
  settings: StorefrontSettings;
  hasCustomSettings: boolean;
  updateSettings: (next: StorefrontSettings) => void;
  resetSettings: () => void;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  orders: OrderRecord[];
  addOrderRecord: (order: OrderRecord) => void;
  updateOrderStatus: (id: string, status: OrderRecord["status"]) => void;
  deleteOrderRecord: (id: string) => void;
  clearOrderRecords: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("bn");
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [hasCustomProducts, setHasCustomProducts] = useState(false);
  const [settings, setSettings] = useState<StorefrontSettings>(
    DEFAULT_STOREFRONT_SETTINGS
  );
  const [hasCustomSettings, setHasCustomSettings] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [isCartOpen, setCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted client-side state without blocking initial SSG render
  useEffect(() => {
    try {
      const savedLang = window.localStorage.getItem(STORAGE_KEYS.lang);
      if (savedLang === "bn" || savedLang === "en") {
        setLangState(savedLang);
      }

      const savedProducts = window.localStorage.getItem(STORAGE_KEYS.products);
      if (savedProducts) {
        const parsed = JSON.parse(savedProducts);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProducts(parsed);
          setHasCustomProducts(true);
        }
      }

      const savedSettings = window.localStorage.getItem(STORAGE_KEYS.settings);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed && typeof parsed === "object") {
          setSettings({
            ...DEFAULT_STOREFRONT_SETTINGS,
            ...parsed,
            announcement: {
              ...DEFAULT_STOREFRONT_SETTINGS.announcement,
              ...(parsed.announcement || {}),
            },
            deliveryZones:
              Array.isArray(parsed.deliveryZones) &&
              parsed.deliveryZones.length > 0
                ? parsed.deliveryZones
                : DEFAULT_STOREFRONT_SETTINGS.deliveryZones,
          });
          setHasCustomSettings(true);
        }
      }

      const savedCart = window.localStorage.getItem(STORAGE_KEYS.cart);
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCart(parsed);
      }

      const savedOrders = window.localStorage.getItem(STORAGE_KEYS.orders);
      if (savedOrders) {
        const parsed = JSON.parse(savedOrders);
        if (Array.isArray(parsed)) setOrders(parsed);
      }
    } catch {
      // Ignore storage access errors in private browsing modes
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {
      // Ignore quota errors
    }
    document.documentElement.lang = lang;
  }, [lang, hydrated]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", settings.themePreset);
  }, [settings.themePreset]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore quota errors
    }
  }, [orders, hydrated]);

  const persistProducts = useCallback((next: Product[]) => {
    setProducts(next);
    setHasCustomProducts(true);
    try {
      window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }, []);

  const upsertProduct = useCallback(
    (product: Product) => {
      setProducts((prev) => {
        const idx = prev.findIndex((p) => p.id === product.id);
        const next =
          idx >= 0
            ? prev.map((p) => (p.id === product.id ? product : p))
            : [product, ...prev];
        try {
          window.localStorage.setItem(
            STORAGE_KEYS.products,
            JSON.stringify(next)
          );
        } catch {
          // Ignore quota errors
        }
        return next;
      });
      setHasCustomProducts(true);
    },
    []
  );

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== id);
      try {
        window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
    setHasCustomProducts(true);
  }, []);

  const replaceProducts = useCallback(
    (next: Product[]) => {
      persistProducts(next);
    },
    [persistProducts]
  );

  const resetProducts = useCallback(() => {
    setProducts(PRODUCTS);
    setHasCustomProducts(false);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.products);
    } catch {
      // Ignore quota errors
    }
  }, []);

  const updateSettings = useCallback((next: StorefrontSettings) => {
    setSettings(next);
    setHasCustomSettings(true);
    try {
      window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_STOREFRONT_SETTINGS);
    setHasCustomSettings(false);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.settings);
    } catch {
      // Ignore quota errors
    }
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === "bn" ? "en" : "bn"));
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItem, "quantity">, qty = 1) => {
      setCart((prev) => {
        const existingIndex = prev.findIndex((i) => i.key === item.key);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + qty,
          };
          return updated;
        }
        return [...prev, { ...item, quantity: qty }];
      });
    },
    []
  );

  const updateQuantity = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const addOrderRecord = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const updateOrderStatus = useCallback(
    (id: string, status: OrderRecord["status"]) => {
      setOrders((prev) =>
        prev.map((order) => (order.id === id ? { ...order, status } : order))
      );
    },
    []
  );

  const deleteOrderRecord = useCallback((id: string) => {
    setOrders((prev) => prev.filter((order) => order.id !== id));
  }, []);

  const clearOrderRecords = useCallback(() => {
    setOrders([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const t = useMemo(() => (lang === "bn" ? bn : en), [lang]);

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      t,
      toggleLang,
      setLang,
      products,
      hasCustomProducts,
      upsertProduct,
      deleteProduct,
      replaceProducts,
      resetProducts,
      settings,
      hasCustomSettings,
      updateSettings,
      resetSettings,
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      setCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      orders,
      addOrderRecord,
      updateOrderStatus,
      deleteOrderRecord,
      clearOrderRecords,
    }),
    [
      lang,
      t,
      toggleLang,
      setLang,
      products,
      hasCustomProducts,
      upsertProduct,
      deleteProduct,
      replaceProducts,
      resetProducts,
      settings,
      hasCustomSettings,
      updateSettings,
      resetSettings,
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      orders,
      addOrderRecord,
      updateOrderStatus,
      deleteOrderRecord,
      clearOrderRecords,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProvider");
  }
  return ctx;
}
