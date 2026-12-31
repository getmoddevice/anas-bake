"use client";

import React from "react";
import { MessageCircle, Phone } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SITE_CONFIG } from "@/data/config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function FloatingContact() {
  const { lang, t } = useApp();
  const waMsg =
    lang === "bn"
      ? "আসসালামু আলাইকুম Anas Bake! আমি অর্ডার সম্পর্কে জানতে চাই।"
      : "Hello Anas Bake! I would like to ask about placing an order.";

  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2">
      <a
        href={`tel:${SITE_CONFIG.phoneNumber}`}
        className="inline-flex items-center gap-1.5 rounded-full border border-goldbrand/30 bg-white px-4 py-2.5 text-xs font-bold text-cocoa shadow-bakery-lg transition hover:bg-goldbrand-light"
      >
        <Phone className="h-4 w-4 text-goldbrand-dark" />
        <span>{t.floating.call}</span>
      </a>
      <a
        href={buildWhatsAppUrl(waMsg)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-bakery-lg transition hover:bg-emerald-700"
      >
        <MessageCircle className="h-4 w-4" />
        <span>{t.floating.whatsapp}</span>
      </a>
    </div>
  );
}
