"use client";

import React, { useMemo, useState } from "react";
import { useApp } from "@/context/AppContext";

type MarketCategory = "all" | "cakes" | "icecreams";

type MarketItem = {
  id: string;
  category: Exclude<MarketCategory, "all">;
  name: { bn: string; en: string };
  size: string;
  price: number;
  seller: string;
  sourceUrl: string;
  imageUrl: string;
  imagePage: string;
  imageCredit: string;
};

const CAKE_ZONE = "https://www.foodpanda.com.bd/restaurant/ynzh/cake-zone-ynzh";
const CAKE_GARDEN = "https://www.foodpanda.com.bd/restaurant/yj9k/cake-garden";
const SHWAPNO = "https://www.foodpanda.com.bd/shop/cmlp/shwapno-golpahar-chattogram-cmlp/category/0a8d0ed7-5a36-4676-9b52-4e1cc216b18c";

const CAKE_IMAGE = "https://commons.wikimedia.org/wiki/Special:FilePath/Cake0.jpg?width=900";
const BIRTHDAY_IMAGE = "https://commons.wikimedia.org/wiki/Special:FilePath/Pexels-markus-spiske-369267.jpg?width=900";
const BROWNIE_IMAGE = "https://commons.wikimedia.org/wiki/Special:FilePath/Brownie_cake_with_ice_cream.jpg?width=900";
const ICE_CREAM_IMAGE = "https://commons.wikimedia.org/wiki/Special:FilePath/Tasty_ice_cream.jpg?width=900";
const ICE_CREAM_ALT_IMAGE = "https://commons.wikimedia.org/wiki/Special:FilePath/Icecream_photography.jpg?width=900";

const ITEMS: MarketItem[] = [
  { id: "cz-vanilla", category: "cakes", name: { bn: "ভ্যানিলা কেক", en: "Vanilla Cake" }, size: "1 lb", price: 720, seller: "Cake Zone · Chattogram", sourceUrl: CAKE_ZONE, imageUrl: CAKE_IMAGE, imagePage: "https://commons.wikimedia.org/wiki/File:Cake0.jpg", imageCredit: "Toshtemirova Mushtariy · CC0" },
  { id: "cz-chocolate", category: "cakes", name: { bn: "চকলেট কেক", en: "Chocolate Cake" }, size: "1 lb", price: 780, seller: "Cake Zone · Chattogram", sourceUrl: CAKE_ZONE, imageUrl: BIRTHDAY_IMAGE, imagePage: "https://commons.wikimedia.org/wiki/File:Pexels-markus-spiske-369267.jpg", imageCredit: "Markus Spiske · CC0" },
  { id: "cz-blackforest", category: "cakes", name: { bn: "ব্ল্যাক ফরেস্ট কেক", en: "Black Forest Cake" }, size: "1 lb", price: 900, seller: "Cake Zone · Chattogram", sourceUrl: CAKE_ZONE, imageUrl: BROWNIE_IMAGE, imagePage: "https://commons.wikimedia.org/wiki/File:Brownie_cake_with_ice_cream.jpg", imageCredit: "Gayathrijagan · CC0" },
  { id: "cz-redvelvet", category: "cakes", name: { bn: "রেড ভেলভেট কেক", en: "Red Velvet Cake" }, size: "1 lb", price: 900, seller: "Cake Zone · Chattogram", sourceUrl: CAKE_ZONE, imageUrl: CAKE_IMAGE, imagePage: "https://commons.wikimedia.org/wiki/File:Cake0.jpg", imageCredit: "Toshtemirova Mushtariy · CC0" },
  { id: "cg-whiteforest", category: "cakes", name: { bn: "হোয়াইট ফরেস্ট কেক", en: "White Forest Cake" }, size: "1 lb", price: 600, seller: "Cake Garden · Chattogram", sourceUrl: CAKE_GARDEN, imageUrl: BIRTHDAY_IMAGE, imagePage: "https://commons.wikimedia.org/wiki/File:Pexels-markus-spiske-369267.jpg", imageCredit: "Markus Spiske · CC0" },
  { id: "cg-chocolate", category: "cakes", name: { bn: "চকলেট কেক", en: "Chocolate Cake" }, size: "1 lb / menu listing", price: 600, seller: "Cake Garden · Chattogram", sourceUrl: CAKE_GARDEN, imageUrl: BROWNIE_IMAGE, imagePage: "https://commons.wikimedia.org/wiki/File:Brownie_cake_with_ice_cream.jpg", imageCredit: "Gayathrijagan · CC0" },
  { id: "cg-redvelvet", category: "cakes", name: { bn: "রেড ভেলভেট কেক", en: "Red Velvet Cake" }, size: "1 lb", price: 620, seller: "Cake Garden · Chattogram", sourceUrl: CAKE_GARDEN, imageUrl: CAKE_IMAGE, imagePage: "https://commons.wikimedia.org/wiki/File:Cake0.jpg", imageCredit: "Toshtemirova Mushtariy · CC0" },
  { id: "cg-butterscotch", category: "cakes", name: { bn: "বাটারস্কচ কেক", en: "Butterscotch Cake" }, size: "menu listing", price: 620, seller: "Cake Garden · Chattogram", sourceUrl: CAKE_GARDEN, imageUrl: BIRTHDAY_IMAGE, imagePage: "https://commons.wikimedia.org/wiki/File:Pexels-markus-spiske-369267.jpg", imageCredit: "Markus Spiske · CC0" },
  { id: "igloo-vanilla", category: "icecreams", name: { bn: "ইগলু ভ্যানিলা আইসক্রিম", en: "Igloo Vanilla Ice Cream" }, size: "1,000 ml", price: 300, seller: "Shwapno · Golpahar, Chattogram", sourceUrl: SHWAPNO, imageUrl: ICE_CREAM_IMAGE, imagePage: "https://commons.wikimedia.org/wiki/File:Tasty_ice_cream.jpg", imageCredit: "Obusaranya sekar · CC0" },
  { id: "igloo-chocolate", category: "icecreams", name: { bn: "ইগলু চকলেট আইসক্রিম", en: "Igloo Chocolate Ice Cream" }, size: "1,000 ml", price: 300, seller: "Shwapno · Golpahar, Chattogram", sourceUrl: SHWAPNO, imageUrl: ICE_CREAM_ALT_IMAGE, imagePage: "https://commons.wikimedia.org/wiki/File:Icecream_photography.jpg", imageCredit: "Obusaranya sekar · CC0" },
  { id: "polar-butterscotch", category: "icecreams", name: { bn: "পোলার বাটারস্কচ", en: "Polar Butterscotch" }, size: "1 L", price: 400, seller: "Shwapno · Golpahar, Chattogram", sourceUrl: SHWAPNO, imageUrl: ICE_CREAM_IMAGE, imagePage: "https://commons.wikimedia.org/wiki/File:Tasty_ice_cream.jpg", imageCredit: "Obusaranya sekar · CC0" },
  { id: "polar-kheer", category: "icecreams", name: { bn: "পোলার ক্ষীর আইসক্রিম", en: "Polar Kheer Ice Cream" }, size: "1 L", price: 400, seller: "Shwapno · Golpahar, Chattogram", sourceUrl: SHWAPNO, imageUrl: ICE_CREAM_ALT_IMAGE, imagePage: "https://commons.wikimedia.org/wiki/File:Icecream_photography.jpg", imageCredit: "Obusaranya sekar · CC0" },
  { id: "polar-chococrumb", category: "icecreams", name: { bn: "পোলার চকো ক্রাম্ব", en: "Polar Choco Crumb" }, size: "1 L", price: 350, seller: "Shwapno · Golpahar, Chattogram", sourceUrl: SHWAPNO, imageUrl: ICE_CREAM_IMAGE, imagePage: "https://commons.wikimedia.org/wiki/File:Tasty_ice_cream.jpg", imageCredit: "Obusaranya sekar · CC0" },
  { id: "polar-mango", category: "icecreams", name: { bn: "পোলার ম্যাঙ্গো", en: "Polar Mango" }, size: "1 L", price: 300, seller: "Shwapno · Golpahar, Chattogram", sourceUrl: SHWAPNO, imageUrl: ICE_CREAM_ALT_IMAGE, imagePage: "https://commons.wikimedia.org/wiki/File:Icecream_photography.jpg", imageCredit: "Obusaranya sekar · CC0" },
];

export function MarketCatalog() {
  const { lang } = useApp();
  const [category, setCategory] = useState<MarketCategory>("all");
  const visibleItems = useMemo(
    () => category === "all" ? ITEMS : ITEMS.filter((item) => item.category === category),
    [category]
  );

  const copy = lang === "bn"
    ? {
        eyebrow: "বাজারদর রেফারেন্স",
        title: "কেক ও আইসক্রিম ক্যাটালগ",
        subtitle: "চট্টগ্রামের বিভিন্ন বিক্রেতা ও দোকানের প্রকাশিত তালিকা থেকে সংগৃহীত পণ্য ও দাম।",
        note: "এগুলো অন্য বিক্রেতার বাজারদরের উদাহরণ—Anas Bake-এর বিক্রয়মূল্য বা অর্ডারযোগ্য পণ্য নয়। দাম, স্টক ও ডেলিভারি চার্জ পরিবর্তিত হতে পারে।",
        all: "সব",
        cakes: "কেক",
        icecreams: "আইসক্রিম",
        price: "প্রকাশিত দাম",
        seller: "দাম প্রকাশ করেছে",
        size: "সাইজ",
        source: "মূল তালিকা দেখুন",
        representative: "প্রতিনিধিত্বমূলক ছবি",
        imageCredit: "ছবি:",
        license: "CC0 লাইসেন্স",
        checked: "সূত্র দেখা হয়েছে: ৩১ ডিসেম্বর ২০২৬",
        noItems: "এই বিভাগে এখন কোনো আইটেম নেই।",
      }
    : {
        eyebrow: "MARKET PRICE REFERENCE",
        title: "Cakes & Ice Cream Catalogue",
        subtitle: "Items and prices collected from published listings by sellers and retailers in Chattogram.",
        note: "These are examples of other sellers’ market listings—not Anas Bake selling prices or items available to order here. Prices, stock and delivery fees may change.",
        all: "All",
        cakes: "Cakes",
        icecreams: "Ice Creams",
        price: "Published price",
        seller: "Listed by",
        size: "Size",
        source: "View original listing",
        representative: "Representative image",
        imageCredit: "Image:",
        license: "CC0 license",
        checked: "Sources checked: 31 December 2026",
        noItems: "No items in this category yet.",
      };

  return (
    <section id="menu" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex rounded-full bg-rosebrand-soft px-3.5 py-1.5 text-xs font-bold text-rosebrand">
          {copy.eyebrow}
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-cocoa sm:text-5xl">
          {copy.title}
        </h1>
        <p className="mt-3 text-sm leading-7 text-cocoa-muted sm:text-base">{copy.subtitle}</p>
        <p className="mt-4 rounded-2xl border border-goldbrand/25 bg-goldbrand-light/50 px-4 py-3 text-left text-xs leading-6 text-cocoa sm:text-sm">
          {copy.note}
        </p>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-2" role="group" aria-label={copy.eyebrow}>
        {([
          ["all", copy.all],
          ["cakes", copy.cakes],
          ["icecreams", copy.icecreams],
        ] as [MarketCategory, string][]).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setCategory(id)}
            aria-pressed={category === id}
            className={`rounded-full border px-5 py-2.5 text-sm font-bold transition ${category === id ? "border-cocoa bg-cocoa text-cream" : "border-cocoa/15 bg-white text-cocoa hover:border-rosebrand/40"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((item) => (
          <article key={item.id} className="overflow-hidden rounded-2xl border border-cocoa/10 bg-white shadow-bakery">
            <div className="relative aspect-[4/3] overflow-hidden bg-cream-warm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={`${item.name[lang]} — ${copy.representative}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold text-cocoa shadow-sm">
                {copy.representative}
              </span>
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold leading-snug text-cocoa">{item.name[lang]}</h2>
                  <p className="mt-1 text-xs text-cocoa-muted">{copy.size}: {item.size}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[10px] font-semibold text-cocoa-muted">{copy.price}</p>
                  <p className="text-xl font-extrabold text-rosebrand">৳{item.price.toLocaleString("en-BD")}</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-cocoa-muted">{copy.seller}: <span className="font-semibold text-cocoa">{item.seller}</span></p>
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex text-xs font-bold text-rosebrand underline underline-offset-4 hover:text-rosebrand-hover"
              >
                {copy.source} ↗
              </a>
              <div className="mt-3 border-t border-cocoa/10 pt-2 text-[10px] leading-5 text-cocoa-muted">
                {copy.imageCredit} <a href={item.imagePage} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{item.imageCredit}</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{copy.license}</a>
              </div>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-7 text-center text-[11px] text-cocoa-muted">{copy.checked}</p>
    </section>
  );
}
