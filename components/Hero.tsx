"use client";

import React from "react";
import {
  Flame,
  MessageCircle,
  Snowflake,
  Sparkles,
  Truck,
  ArrowDown,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function Hero() {
  const { lang, t, settings } = useApp();

  const genericWaMsg =
    lang === "bn"
      ? "আসসালামু আলাইকুম Anas Bake! আমি একটি অর্ডার করতে চাই।"
      : "Hello Anas Bake! I would like to place an order.";

  return (
    <section className="relative overflow-hidden border-b border-cocoa/10 bg-gradient-to-br from-cream via-cream-warm to-[#FCE7EA]">
      {/* Subtle decorative rings */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-goldbrand/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-rosebrand/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-12 md:py-16">
        {/* Left copy */}
        <div className="md:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-goldbrand/30 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-cocoa shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-goldbrand" />
            <span>{t.hero.badge}</span>
          </div>

          <h1 className="mt-5 font-display text-3xl font-bold leading-tight text-cocoa sm:text-5xl">
            {t.hero.titleStart}{" "}
            <span className="text-rosebrand">{t.hero.titleHighlight}</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-cocoa-light sm:text-base">
            {t.hero.subtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#menu"
              className="inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-sm font-bold text-cream shadow-bakery transition hover:bg-cocoa-dark"
            >
              <span>{t.hero.ctaMenu}</span>
              <ArrowDown className="h-4 w-4" />
            </a>
            <a
              href="#custom-cake"
              className="inline-flex items-center gap-2 rounded-full border border-rosebrand/30 bg-white px-5 py-3 text-sm font-bold text-rosebrand transition hover:bg-rosebrand-soft"
            >
              <span>{t.hero.ctaCustom}</span>
            </a>
            <a
              href={buildWhatsAppUrl(genericWaMsg, settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{t.hero.ctaWhatsApp}</span>
            </a>
          </div>

          {/* Trust highlights */}
          <div className="mt-8 grid grid-cols-3 gap-3 sm:max-w-lg">
            <div className="rounded-2xl border border-cocoa/10 bg-white/80 p-3 shadow-sm">
              <Flame className="h-4 w-4 text-rosebrand" />
              <p className="mt-1.5 text-xs font-bold text-cocoa">{t.hero.trustFresh}</p>
              <p className="text-[11px] text-cocoa-muted">{t.hero.trustFreshDesc}</p>
            </div>
            <div className="rounded-2xl border border-cocoa/10 bg-white/80 p-3 shadow-sm">
              <Snowflake className="h-4 w-4 text-sky-600" />
              <p className="mt-1.5 text-xs font-bold text-cocoa">{t.hero.trustCold}</p>
              <p className="text-[11px] text-cocoa-muted">{t.hero.trustColdDesc}</p>
            </div>
            <div className="rounded-2xl border border-cocoa/10 bg-white/80 p-3 shadow-sm">
              <Truck className="h-4 w-4 text-goldbrand-dark" />
              <p className="mt-1.5 text-xs font-bold text-cocoa">{t.hero.trustFast}</p>
              <p className="text-[11px] text-cocoa-muted">{t.hero.trustFastDesc}</p>
            </div>
          </div>
        </div>

        {/* Right visual showcase card (pure inline SVG, zero image bandwidth) */}
        <div className="md:col-span-5">
          <div className="relative mx-auto max-w-sm rounded-3xl border border-cocoa/10 bg-white/90 p-5 shadow-bakery-lg">
            <div className="rounded-2xl bg-gradient-to-br from-[#FFF1F2] via-[#FFFBEB] to-[#F5EBE6] p-6">
              <svg
                viewBox="0 0 280 210"
                className="mx-auto h-48 w-full"
                role="img"
                aria-label="Anas Bake Artisanal Cake, Ice Cream and Chocolate"
              >
                {/* Background halo */}
                <circle cx="140" cy="110" r="82" fill="#FFFDF9" opacity="0.85" />
                {/* Cake stand */}
                <ellipse cx="140" cy="176" rx="84" ry="12" fill="#3E2723" opacity="0.14" />
                <rect x="122" y="160" width="36" height="16" rx="4" fill="#D7CCC8" />
                <ellipse cx="140" cy="160" rx="76" ry="11" fill="#FFFDF9" stroke="#D7CCC8" strokeWidth="2" />
                {/* Tier 1 */}
                <path d="M80 116 L200 116 L200 152 Q140 165 80 152 Z" fill="#4E342E" />
                <ellipse cx="140" cy="116" rx="60" ry="13" fill="#FFF1F2" />
                <path d="M80 116 Q95 134 110 119 Q125 137 140 120 Q155 136 170 119 Q185 133 200 116" fill="#E11D48" />
                {/* Tier 2 */}
                <path d="M104 78 L176 78 L176 112 Q140 120 104 112 Z" fill="#FDE68A" />
                <ellipse cx="140" cy="78" rx="36" ry="9" fill="#FFFDF9" />
                <path d="M104 78 Q116 92 128 81 Q140 96 152 81 Q164 92 176 78" fill="#D97706" />
                {/* Top berries */}
                <circle cx="126" cy="71" r="6" fill="#E11D48" />
                <circle cx="140" cy="67" r="7" fill="#BE123C" />
                <circle cx="154" cy="71" r="6" fill="#E11D48" />
                {/* Candle */}
                <rect x="137" y="42" width="6" height="22" rx="3" fill="#3E2723" />
                <path d="M140 24 Q147 33 140 41 Q133 33 140 24 Z" fill="#F59E0B" />
                {/* Side ice cream scoop */}
                <circle cx="52" cy="140" r="14" fill="#FBBF24" />
                <path d="M40 144 L64 144 L52 170 Z" fill="#D97706" />
                {/* Side chocolate truffle */}
                <circle cx="226" cy="146" r="13" fill="#3E2723" />
                <circle cx="222" cy="142" r="3" fill="#FFFDF9" opacity="0.28" />
                <circle cx="238" cy="160" r="9" fill="#795548" />
              </svg>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-bold text-cocoa">Khurushkul &amp; Cox&apos;s Bazar</p>
                <p className="text-cocoa-muted">{t.tagline}</p>
              </div>
              <span className="shrink-0 rounded-full bg-goldbrand-light px-3 py-1 font-bold text-goldbrand-dark">
                ৳80+
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
