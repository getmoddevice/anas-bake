"use client";

import React from "react";
import Link from "next/link";
import { Phone, ClipboardList } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function Navbar() {
  const { lang, t, toggleLang, settings } = useApp();
  const announcementText = settings.announcement[lang]?.trim();

  return (
    <header className="sticky top-0 z-40 border-b border-cocoa/10 bg-cream/95 backdrop-blur-md">
      {announcementText && (
        <div className="bg-rosebrand px-4 py-1.5 text-center text-[11px] font-bold text-white sm:text-xs">
          {announcementText}
        </div>
      )}
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Anas Bake logo" width={40} height={40} className="h-10 w-10 rounded-full object-cover shadow-sm ring-1 ring-goldbrand/50" />
          <div className="leading-tight">
            <span className="block font-display text-lg font-bold tracking-tight text-cocoa">{t.brand}</span>
            <span className="hidden text-[11px] font-medium text-cocoa-muted sm:block">Khurushkul • Cox&apos;s Bazar</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-medium text-cocoa-light md:flex">
          <Link href="/#menu" className="transition hover:text-rosebrand">{t.nav.menu}</Link>
          <Link href="/admin-log" className="inline-flex items-center gap-1 rounded-full bg-cream-deep px-3 py-1 text-xs font-semibold text-cocoa transition hover:bg-goldbrand-light">
            <ClipboardList className="h-3.5 w-3.5" />
            {t.nav.adminLog}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button type="button" onClick={toggleLang} aria-label="Toggle language between Bengali and English" className="inline-flex h-9 items-center rounded-full border border-cocoa/15 bg-cream-warm p-0.5 text-xs font-bold transition hover:border-rosebrand/40">
            <span className={`rounded-full px-2.5 py-1 transition ${lang === "bn" ? "bg-cocoa text-cream shadow-sm" : "text-cocoa-muted"}`}>বাংলা</span>
            <span className={`rounded-full px-2.5 py-1 transition ${lang === "en" ? "bg-cocoa text-cream shadow-sm" : "text-cocoa-muted"}`}>EN</span>
          </button>
          <a href={`tel:${settings.phoneNumber}`} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-goldbrand/30 bg-goldbrand-light px-3 text-xs font-semibold text-goldbrand-dark transition hover:bg-goldbrand hover:text-white">
            <Phone className="h-3.5 w-3.5" />
            <span>{t.nav.callToOrder}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
