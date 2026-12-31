"use client";

import React, { useState } from "react";
import { Check, MessageCircle, Plus, Snowflake, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { ProductArt } from "@/components/ProductArt";
import { formatBDT } from "@/lib/pricing";
import { buildWhatsAppUrl, formatQuickProductMessage } from "@/lib/whatsapp";
import type { Product } from "@/locales/types";

export function ProductCard({ product }: { product: Product }) {
  const { lang, t, addToCart, settings } = useApp();
  const [selectedIdx, setSelectedIdx] = useState(
    product.options.length > 1 && product.category === "cakes" ? 1 : 0
  );
  const [justAdded, setJustAdded] = useState(false);

  const selectedOption = product.options[selectedIdx] || product.options[0];
  const customBadge = product.badge?.[lang]?.trim();

  const handleAdd = () => {
    addToCart({
      key: `${product.id}__${selectedOption.id}`,
      productId: product.id,
      category: product.category,
      title: product.title,
      optionLabel: selectedOption.label,
      unitPrice: selectedOption.price,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const waUrl = buildWhatsAppUrl(
    formatQuickProductMessage(
      lang,
      product.title[lang],
      selectedOption.label[lang],
      selectedOption.price
    ),
    settings.whatsappNumber
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-cocoa/10 bg-white shadow-bakery transition hover:-translate-y-0.5 hover:shadow-bakery-lg">
      <div className="relative">
        <ProductArt
          variant={product.artwork}
          bgFrom={product.bgFrom}
          bgTo={product.bgTo}
          accent={product.accentColor}
          title={product.title[lang]}
          imageUrl={product.imageUrl}
        />
        {/* Stock Badge */}
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm ${
            product.stock === "in_stock"
              ? "bg-emerald-600 text-white"
              : "bg-goldbrand text-white"
          }`}
        >
          {product.stock === "in_stock" ? t.menu.inStock : t.menu.preorder}
        </span>

        {/* Custom Design Badge */}
        {customBadge && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-rosebrand px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            <Sparkles className="h-3 w-3" />
            <span>{customBadge}</span>
          </span>
        )}

        {/* Temperature-Controlled Badge for Ice Creams */}
        {product.temperatureControlled && (
          <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-sky-700/95 px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm">
            <Snowflake className="h-3 w-3" />
            <span>{t.menu.tempBadge}</span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold leading-snug text-cocoa">
            {product.title[lang]}
          </h3>
          <span className="shrink-0 text-base font-extrabold text-rosebrand">
            {formatBDT(selectedOption.price, lang)}
          </span>
        </div>

        <p className="mt-1.5 text-xs leading-relaxed text-cocoa-muted">
          {product.description[lang]}
        </p>

        {/* Option / Weight selector */}
        <div className="mt-3">
          <p className="mb-1.5 text-[11px] font-semibold text-cocoa-light">
            {t.menu.selectOption}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {product.options.map((opt, idx) => {
              const active = idx === selectedIdx;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    active
                      ? "border-cocoa bg-cocoa text-cream"
                      : "border-cocoa/15 bg-cream-warm text-cocoa hover:border-rosebrand/40"
                  }`}
                >
                  {opt.label[lang]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 grid grid-cols-2 gap-2 pt-2">
          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
              justAdded
                ? "bg-emerald-600 text-white"
                : "bg-rosebrand text-white hover:bg-rosebrand-hover"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>{t.menu.added}</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>{t.menu.addToCart}</span>
              </>
            )}
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-600/30 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>{t.menu.orderWhatsApp}</span>
          </a>
        </div>
      </div>
    </article>
  );
}
