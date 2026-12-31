"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Edit3,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { ProductArt } from "@/components/ProductArt";
import { formatBDT } from "@/lib/pricing";
import type {
  ArtworkVariant,
  CategoryId,
  Product,
  ProductOption,
  StockStatus,
} from "@/locales/types";

const ARTWORK_PRESETS: {
  id: ArtworkVariant;
  label: { bn: string; en: string };
  accent: string;
  bgFrom: string;
  bgTo: string;
}[] = [
  {
    id: "chocolate-truffle-cake",
    label: { bn: "কেক (Cake)", en: "Cake" },
    accent: "#5D4037",
    bgFrom: "#FBECE1",
    bgTo: "#F2D5BE",
  },
  {
    id: "mango-icecream",
    label: { bn: "আইসক্রিম (Ice Cream)", en: "Ice Cream" },
    accent: "#D97706",
    bgFrom: "#FFFBEB",
    bgTo: "#FDE68A",
  },
  {
    id: "dark-bar",
    label: { bn: "চকলেট (Chocolate)", en: "Chocolate" },
    accent: "#3E2723",
    bgFrom: "#F8EEE8",
    bgTo: "#E7D1C3",
  },
  {
    id: "cupcake",
    label: { bn: "কাপকেক (Cupcake)", en: "Cupcake" },
    accent: "#E11D48",
    bgFrom: "#FFF1F2",
    bgTo: "#FFE4E6",
  },
  {
    id: "giftbox",
    label: { bn: "গিফট বক্স (Gift Box)", en: "Gift Box" },
    accent: "#B45309",
    bgFrom: "#FFF7ED",
    bgTo: "#FDE68A",
  },
];

interface DraftVariant {
  id: string;
  labelBn: string;
  labelEn: string;
  price: string;
}

const emptyVariant = (idx: number): DraftVariant => ({
  id: `opt-${idx + 1}`,
  labelBn: idx === 0 ? "১ পাউন্ড" : "২ পাউন্ড",
  labelEn: idx === 0 ? "1 lb" : "2 lb",
  price: idx === 0 ? "750" : "1450",
});

export function ProductManagerTab() {
  const {
    lang,
    products,
    hasCustomProducts,
    upsertProduct,
    deleteProduct,
    resetProducts,
  } = useApp();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleBn, setTitleBn] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [descBn, setDescBn] = useState("");
  const [descEn, setDescEn] = useState("");
  const [category, setCategory] = useState<Exclude<CategoryId, "all">>("cakes");
  const [stock, setStock] = useState<StockStatus>("in_stock");
  const [badgeBn, setBadgeBn] = useState("");
  const [badgeEn, setBadgeEn] = useState("");
  const [artwork, setArtwork] = useState<ArtworkVariant>("chocolate-truffle-cake");
  const [imageUrl, setImageUrl] = useState("");
  const [tempControlled, setTempControlled] = useState(false);
  const [variants, setVariants] = useState<DraftVariant[]>([emptyVariant(0)]);
  const [savedToast, setSavedToast] = useState(false);

  const selectedPreset = useMemo(
    () => ARTWORK_PRESETS.find((p) => p.id === artwork) || ARTWORK_PRESETS[0],
    [artwork]
  );

  const resetForm = () => {
    setEditingId(null);
    setTitleBn("");
    setTitleEn("");
    setDescBn("");
    setDescEn("");
    setCategory("cakes");
    setStock("in_stock");
    setBadgeBn("");
    setBadgeEn("");
    setArtwork("chocolate-truffle-cake");
    setImageUrl("");
    setTempControlled(false);
    setVariants([emptyVariant(0)]);
  };

  const handleEdit = (p: Product) => {
    setEditingId(p.id);
    setTitleBn(p.title.bn);
    setTitleEn(p.title.en);
    setDescBn(p.description.bn);
    setDescEn(p.description.en);
    setCategory(p.category);
    setStock(p.stock);
    setBadgeBn(p.badge?.bn || "");
    setBadgeEn(p.badge?.en || "");
    setArtwork(p.artwork);
    setImageUrl(p.imageUrl || "");
    setTempControlled(Boolean(p.temperatureControlled));
    setVariants(
      p.options.map((o) => ({
        id: o.id,
        labelBn: o.label.bn,
        labelEn: o.label.en,
        price: String(o.price),
      }))
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleVariantChange = (
    idx: number,
    field: keyof DraftVariant,
    value: string
  ) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v))
    );
  };

  const handleAddVariant = () => {
    setVariants((prev) => [...prev, emptyVariant(prev.length)]);
  };

  const handleRemoveVariant = (idx: number) => {
    if (variants.length <= 1) return;
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleBn.trim() && !titleEn.trim()) return;

    const cleanOptions: ProductOption[] = variants
      .map((v, i) => ({
        id: v.id.trim() || `opt-${i + 1}`,
        label: {
          bn: v.labelBn.trim() || v.labelEn.trim() || "স্ট্যান্ডার্ড",
          en: v.labelEn.trim() || v.labelBn.trim() || "Standard",
        },
        price: Math.max(1, Number(v.price) || 0),
      }))
      .filter((o) => o.price > 0);

    if (cleanOptions.length === 0) return;

    const id =
      editingId ||
      `${category}-${Date.now().toString(36)}`;

    const badge =
      badgeBn.trim() || badgeEn.trim()
        ? {
            bn: badgeBn.trim() || badgeEn.trim(),
            en: badgeEn.trim() || badgeBn.trim(),
          }
        : undefined;

    const product: Product = {
      id,
      category,
      title: {
        bn: titleBn.trim() || titleEn.trim(),
        en: titleEn.trim() || titleBn.trim(),
      },
      description: {
        bn: descBn.trim() || descEn.trim() || "তাজা হোমমেড বেকারি আইটেম।",
        en: descEn.trim() || descBn.trim() || "Fresh homemade bakery item.",
      },
      stock,
      badge,
      temperatureControlled: category === "icecreams" ? true : tempControlled,
      artwork,
      imageUrl: imageUrl.trim() || undefined,
      accentColor: selectedPreset.accent,
      bgFrom: selectedPreset.bgFrom,
      bgTo: selectedPreset.bgTo,
      options: cleanOptions,
    };

    upsertProduct(product);
    resetForm();
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1800);
  };

  const previewPrice = Number(variants[0]?.price) || 0;

  return (
    <div className="space-y-6">
      {/* Header status */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-cocoa/10 bg-cream-warm px-4 py-3 text-xs">
        <span className="font-semibold text-cocoa">
          {lang === "bn"
            ? `মোট প্রোডাক্ট: ${products.length}টি ${hasCustomProducts ? "(লোকাল কাস্টম এডিট সক্রিয়)" : "(ডিফল্ট ক্যাটালগ)"}`
            : `Total products: ${products.length} ${hasCustomProducts ? "(Local custom edits active)" : "(Default catalog)"}`}
        </span>
        {hasCustomProducts && (
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  lang === "bn"
                    ? "সব কাস্টম এডিট বাদ দিয়ে ডিফল্ট প্রোডাক্টে ফিরতে চান?"
                    : "Reset all products back to defaults?"
                )
              ) {
                resetProducts();
                resetForm();
              }
            }}
            className="inline-flex items-center gap-1 rounded-full border border-cocoa/20 bg-white px-3 py-1 font-bold text-cocoa hover:text-rosebrand"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{lang === "bn" ? "ডিফল্টে রিসেট" : "Reset Defaults"}</span>
          </button>
        )}
      </div>

      {/* Add / Edit Form + Live Card Preview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-cocoa/10 bg-white p-5 shadow-bakery lg:col-span-8"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-cocoa">
              {editingId
                ? lang === "bn"
                  ? "পণ্য এডিট করুন"
                  : "Edit Product"
                : lang === "bn"
                  ? "নতুন পণ্য বা কেক ডিজাইন যোগ করুন"
                  : "Add New Product or Cake Design"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs font-semibold text-cocoa-muted hover:text-rosebrand"
              >
                <X className="h-3.5 w-3.5" />
                {lang === "bn" ? "বাতিল" : "Cancel"}
              </button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={titleBn}
              onChange={(e) => setTitleBn(e.target.value)}
              placeholder={lang === "bn" ? "পণ্যের নাম (বাংলা) *" : "Product Name (BN) *"}
              className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm outline-none focus:border-rosebrand"
            />
            <input
              type="text"
              required
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder={lang === "bn" ? "পণ্যের নাম (English) *" : "Product Name (EN) *"}
              className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm outline-none focus:border-rosebrand"
            />
            <textarea
              rows={2}
              value={descBn}
              onChange={(e) => setDescBn(e.target.value)}
              placeholder={lang === "bn" ? "সংক্ষিপ্ত বিবরণ (বাংলা)" : "Description (BN)"}
              className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-xs outline-none focus:border-rosebrand"
            />
            <textarea
              rows={2}
              value={descEn}
              onChange={(e) => setDescEn(e.target.value)}
              placeholder={lang === "bn" ? "সংক্ষিপ্ত বিবরণ (English)" : "Description (EN)"}
              className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-xs outline-none focus:border-rosebrand"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Exclude<CategoryId, "all">)}
              className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-xs font-semibold outline-none focus:border-rosebrand"
            >
              <option value="cakes">{lang === "bn" ? "কেক (Cakes)" : "Cakes"}</option>
              <option value="icecreams">{lang === "bn" ? "আইসক্রিম (Ice Creams)" : "Ice Creams"}</option>
              <option value="chocolates">{lang === "bn" ? "চকলেট (Chocolates)" : "Chocolates"}</option>
            </select>
            <select
              value={stock}
              onChange={(e) => setStock(e.target.value as StockStatus)}
              className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-xs font-semibold outline-none focus:border-rosebrand"
            >
              <option value="in_stock">{lang === "bn" ? "স্টকে আছে (In Stock)" : "In Stock"}</option>
              <option value="preorder_12h">{lang === "bn" ? "প্রি-অর্ডার ১২ ঘণ্টা" : "Pre-order 12h"}</option>
            </select>
            <select
              value={artwork}
              onChange={(e) => setArtwork(e.target.value as ArtworkVariant)}
              className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-xs font-semibold outline-none focus:border-rosebrand"
            >
              {ARTWORK_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label[lang]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={badgeBn}
              onChange={(e) => setBadgeBn(e.target.value)}
              placeholder={lang === "bn" ? "ডিজাইন ব্যাজ বাংলা (যেমন: নতুন ডিজাইন)" : "Custom Badge (BN) e.g. নতুন ডিজাইন"}
              className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-xs outline-none focus:border-rosebrand"
            />
            <input
              type="text"
              value={badgeEn}
              onChange={(e) => setBadgeEn(e.target.value)}
              placeholder={lang === "bn" ? "ডিজাইন ব্যাজ EN (যেমন: New Design)" : "Custom Badge (EN) e.g. New Design"}
              className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-xs outline-none focus:border-rosebrand"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-cocoa">
              {lang === "bn"
                ? "কাস্টম ছবির URL (ঐচ্ছিক — Imgur / Cloudinary / GitHub Raw)"
                : "Custom Image URL (Optional — Imgur / Cloudinary / GitHub Raw)"}
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-xs outline-none focus:border-rosebrand"
            />
          </div>

          {/* Variants */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cocoa">
                {lang === "bn" ? "ওজন / প্যাক ও দাম (৳)" : "Weight / Pack Variants & Price (৳)"}
              </span>
              <button
                type="button"
                onClick={handleAddVariant}
                className="inline-flex items-center gap-1 rounded-full bg-cream-deep px-2.5 py-1 text-[11px] font-bold text-cocoa hover:bg-goldbrand-light"
              >
                <Plus className="h-3 w-3" />
                {lang === "bn" ? "ভ্যারিয়েন্ট যোগ" : "Add Variant"}
              </button>
            </div>
            {variants.map((v, idx) => (
              <div key={idx} className="grid grid-cols-12 items-center gap-2">
                <input
                  type="text"
                  value={v.labelBn}
                  onChange={(e) => handleVariantChange(idx, "labelBn", e.target.value)}
                  placeholder="বাংলা (১ পাউন্ড)"
                  className="col-span-4 rounded-lg border border-cocoa/20 bg-cream px-2.5 py-1.5 text-xs outline-none focus:border-rosebrand"
                />
                <input
                  type="text"
                  value={v.labelEn}
                  onChange={(e) => handleVariantChange(idx, "labelEn", e.target.value)}
                  placeholder="EN (1 lb)"
                  className="col-span-4 rounded-lg border border-cocoa/20 bg-cream px-2.5 py-1.5 text-xs outline-none focus:border-rosebrand"
                />
                <input
                  type="number"
                  min="1"
                  required
                  value={v.price}
                  onChange={(e) => handleVariantChange(idx, "price", e.target.value)}
                  placeholder="৳"
                  className="col-span-3 rounded-lg border border-cocoa/20 bg-cream px-2.5 py-1.5 text-xs font-bold outline-none focus:border-rosebrand"
                />
                <button
                  type="button"
                  disabled={variants.length <= 1}
                  onClick={() => handleRemoveVariant(idx)}
                  aria-label="Remove variant"
                  className="col-span-1 flex justify-center text-cocoa-muted hover:text-rosebrand disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-rosebrand px-5 py-2.5 text-xs font-bold text-white transition hover:bg-rosebrand-hover"
            >
              {savedToast ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>
                {savedToast
                  ? lang === "bn"
                    ? "সেভ হয়েছে!"
                    : "Saved!"
                  : editingId
                    ? lang === "bn"
                      ? "আপডেট সংরক্ষণ"
                      : "Save Changes"
                    : lang === "bn"
                      ? "পণ্য যোগ করুন"
                      : "Add Product"}
              </span>
            </button>
            <span className="text-[11px] text-cocoa-muted">
              {lang === "bn"
                ? "সেভ করলেই মূল সাইটে সাথে সাথে লাইভ প্রিভিউ দেখাবে।"
                : "Saves to localStorage for instant storefront preview."}
            </span>
          </div>
        </form>

        {/* Live Card Preview */}
        <div className="lg:col-span-4">
          <p className="mb-2 text-xs font-bold text-cocoa">
            {lang === "bn" ? "লাইভ কার্ড প্রিভিউ" : "Live Card Preview"}
          </p>
          <div className="overflow-hidden rounded-2xl border border-cocoa/10 bg-white shadow-bakery">
            <div className="relative">
              <ProductArt
                variant={artwork}
                bgFrom={selectedPreset.bgFrom}
                bgTo={selectedPreset.bgTo}
                accent={selectedPreset.accent}
                title={titleEn || titleBn || "Preview"}
                imageUrl={imageUrl}
              />
              <span
                className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold text-white ${
                  stock === "in_stock" ? "bg-emerald-600" : "bg-goldbrand"
                }`}
              >
                {stock === "in_stock"
                  ? lang === "bn"
                    ? "স্টকে আছে"
                    : "In Stock"
                  : lang === "bn"
                    ? "প্রি-অর্ডার ১২ ঘণ্টা"
                    : "Pre-order 12h"}
              </span>
              {(badgeBn.trim() || badgeEn.trim()) && (
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-rosebrand px-2.5 py-1 text-[10px] font-bold text-white">
                  <Sparkles className="h-3 w-3" />
                  <span>{lang === "bn" ? badgeBn || badgeEn : badgeEn || badgeBn}</span>
                </span>
              )}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-cocoa">
                  {(lang === "bn" ? titleBn : titleEn) ||
                    (lang === "bn" ? "নতুন পণ্যের নাম" : "New Product Name")}
                </h3>
                <span className="text-sm font-extrabold text-rosebrand">
                  {formatBDT(previewPrice, lang)}
                </span>
              </div>
              <p className="mt-1 text-xs text-cocoa-muted">
                {(lang === "bn" ? descBn : descEn) ||
                  (lang === "bn"
                    ? "পণ্যের বিবরণ এখানে দেখাবে..."
                    : "Product description preview...")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Existing Products List */}
      <div className="rounded-2xl border border-cocoa/10 bg-white p-5 shadow-bakery">
        <h3 className="text-sm font-bold text-cocoa">
          {lang === "bn" ? "বর্তমান সব পণ্য" : "All Catalog Products"} ({products.length})
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div
              key={p.id}
              className="flex flex-col justify-between rounded-xl border border-cocoa/10 bg-cream p-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-cocoa">{p.title[lang]}</p>
                  <span className="shrink-0 text-xs font-extrabold text-rosebrand">
                    {formatBDT(p.options[0]?.price || 0, lang)}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-cocoa-muted">
                  {p.category} • {p.options.length}{" "}
                  {lang === "bn" ? "ভ্যারিয়েন্ট" : "variant(s)"}
                </p>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(p)}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-cocoa/15 bg-white px-2.5 py-1.5 text-[11px] font-bold text-cocoa hover:border-rosebrand hover:text-rosebrand"
                >
                  <Edit3 className="h-3 w-3" />
                  <span>{lang === "bn" ? "এডিট" : "Edit"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteProduct(p.id)}
                  aria-label="Delete product"
                  className="inline-flex items-center justify-center rounded-lg border border-rosebrand/20 bg-rosebrand-soft px-2.5 py-1.5 text-[11px] font-bold text-rosebrand hover:bg-rosebrand hover:text-white"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
