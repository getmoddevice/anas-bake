"use client";

import React from "react";
import Link from "next/link";
import { Clock, MapPin, MessageCircle, Phone, ClipboardList } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SITE_CONFIG } from "@/data/config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function Footer() {
  const { lang, t, settings } = useApp();
  const waUrl = buildWhatsAppUrl(
    lang === "bn"
      ? "আসসালামু আলাইকুম Anas Bake! যোগাযোগ করতে চাই।"
      : "Hello Anas Bake! I would like to get in touch.",
    settings.whatsappNumber
  );

  return (
    <footer className="border-t border-cocoa/10 bg-cocoa text-cream">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        {/* Brand */}
        <div className="md:col-span-1">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Anas Bake logo"
              width={40}
              height={40}
              className="h-10 w-10 rounded-full object-cover shadow-sm ring-1 ring-goldbrand-light/50"
            />
            <span className="font-display text-xl font-bold">{SITE_CONFIG.brandName}</span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-cream/80">{t.footer.about}</p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-sm font-bold text-goldbrand-light">{t.footer.quickLinks}</h3>
          <ul className="mt-3 space-y-2 text-xs text-cream/85">
            <li>
              <Link href="/#menu" className="hover:text-white hover:underline">
                {t.nav.menu}
              </Link>
            </li>
            <li>
              <Link href="/#custom-cake" className="hover:text-white hover:underline">
                {t.nav.customCake}
              </Link>
            </li>
            <li>
              <Link href="/#delivery" className="hover:text-white hover:underline">
                {t.nav.delivery}
              </Link>
            </li>
            <li>
              <Link
                href="/admin-log"
                className="inline-flex items-center gap-1 hover:text-white hover:underline"
              >
                <ClipboardList className="h-3.5 w-3.5" />
                {t.footer.adminLink}
              </Link>
            </li>
          </ul>
        </div>

        {/* Service Area & Hours */}
        <div>
          <h3 className="text-sm font-bold text-goldbrand-light">{t.footer.serviceArea}</h3>
          <ul className="mt-3 space-y-2 text-xs text-cream/85">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-goldbrand-light" />
              <span>
                <strong>{t.footer.areaLabel}</strong> {SITE_CONFIG.location[lang]}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-goldbrand-light" />
              <span>
                <strong>{t.footer.hoursLabel}</strong> {SITE_CONFIG.hours[lang]}
              </span>
            </li>
          </ul>
        </div>

        {/* Contact & Mandatory Credits */}
        <div>
          <h3 className="text-sm font-bold text-goldbrand-light">{t.footer.contactTitle}</h3>
          <div className="mt-3 space-y-2 text-xs text-cream/90">
            <p>
              <strong>{t.footer.ownerLabel}</strong> {SITE_CONFIG.ownerName}
            </p>
            <p className="flex items-center gap-2">
              <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
              <span>{t.footer.whatsappLabel}</span>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-emerald-300 underline hover:text-emerald-200"
              >
                {SITE_CONFIG.whatsappHandle}
              </a>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-goldbrand-light" />
              <a
                href={`tel:${settings.phoneNumber}`}
                className="hover:text-white hover:underline"
              >
                {settings.phoneNumber}
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Credit Bar */}
      <div className="border-t border-cream/10 bg-cocoa-dark/70 px-4 py-4 text-center text-xs text-cream/80">
        <p className="font-semibold text-cream">
          {SITE_CONFIG.brandName} — Khurushkul, Cox&apos;s Bazar &nbsp;|&nbsp;{" "}
          {t.footer.ownerLabel} {SITE_CONFIG.ownerName} &nbsp;|&nbsp; WhatsApp:{" "}
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-300 underline hover:text-emerald-200"
          >
            {SITE_CONFIG.whatsappHandle}
          </a>{" "}
          ({settings.phoneNumber})
        </p>
        <p className="mt-1 text-[11px] text-cream/65">
          © {new Date().getFullYear()} {SITE_CONFIG.brandName}. {t.footer.rights} •{" "}
          {t.footer.zeroQuotaNote}
        </p>
      </div>
    </footer>
  );
}
