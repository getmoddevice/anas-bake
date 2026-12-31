"use client";

import React, { useMemo, useState } from "react";
import { Cake, Candy, IceCreamCone, LayoutGrid } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { PRODUCTS } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import type { CategoryId } from "@/locales/types";

export function MenuSection() {
  const { t } = useApp();
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");

  const tabs: { id: CategoryId; label: string; icon: React.ReactNode }[] = [
    { id: "all", label: t.menu.tabs.all, icon: <LayoutGrid className="h-4 w-4" /> },
    { id: "cakes", label: t.menu.tabs.cakes, icon: <Cake className="h-4 w-4" /> },
    {
      id: "icecreams",
      label: t.menu.tabs.icecreams,
      icon: <IceCreamCone className="h-4 w-4" />,
    },
    {
      id: "chocolates",
      label: t.menu.tabs.chocolates,
      icon: <Candy className="h-4 w-4" />,
    },
  ];

  const filteredProducts = useMemo(() => {
    if (activeCategory === "all") return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  return (
    <section id="menu" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="text-center">
        <span className="inline-block rounded-full bg-rosebrand-soft px-3.5 py-1 text-xs font-bold text-rosebrand">
          {t.menu.eyebrow}
        </span>
        <h2 className="mt-3 font-display text-2xl font-bold text-cocoa sm:text-4xl">
          {t.menu.title}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-cocoa-muted">
          {t.menu.subtitle}
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        {tabs.map((tab) => {
          const isActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCategory(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition sm:text-sm ${
                isActive
                  ? "border-cocoa bg-cocoa text-cream shadow-sm"
                  : "border-cocoa/15 bg-white text-cocoa-light hover:border-rosebrand/40 hover:text-rosebrand"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
