"use client";

import React, { useState } from "react";
import { Check, Palette, RotateCcw, Save } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { THEME_PRESETS } from "@/data/config";
import type { DeliveryZone, ThemePresetId } from "@/locales/types";

export function StorefrontTab() {
  const { lang, settings, hasCustomSettings, updateSettings, resetSettings } =
    useApp();

  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsappNumber);
  const [phoneNumber, setPhoneNumber] = useState(settings.phoneNumber);
  const [announceBn, setAnnounceBn] = useState(settings.announcement.bn);
  const [announceEn, setAnnounceEn] = useState(settings.announcement.en);
  const [themePreset, setThemePreset] = useState<ThemePresetId>(
    settings.themePreset
  );
  const [zones, setZones] = useState<DeliveryZone[]>(settings.deliveryZones);
  const [saved, setSaved] = useState(false);

  const handleZoneChange = (
    idx: number,
    patch: Partial<DeliveryZone>
  ) => {
    setZones((prev) =>
      prev.map((z, i) => (i === idx ? { ...z, ...patch } : z))
    );
  };

  const handleThemeQuickSwitch = (preset: ThemePresetId) => {
    setThemePreset(preset);
    updateSettings({
      ...settings,
      themePreset: preset,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      whatsappNumber: whatsappNumber.replace(/\D/g, ""),
      phoneNumber: phoneNumber.trim(),
      announcement: {
        bn: announceBn.trim(),
        en: announceEn.trim(),
      },
      themePreset,
      deliveryZones: zones,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  const handleReset = () => {
    if (
      !window.confirm(
        lang === "bn"
          ? "সব স্টোরফ্রন্ট সেটিংস ডিফল্টে রিসেট করতে চান?"
          : "Reset storefront settings to default?"
      )
    ) {
      return;
    }
    resetSettings();
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Theme Accent Presets */}
      <div className="rounded-2xl border border-cocoa/10 bg-white p-5 shadow-bakery">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-cocoa">
            <Palette className="h-4 w-4 text-rosebrand" />
            {lang === "bn" ? "থিম অ্যাকসেন্ট কালার (লাইভ প্রিভিউ)" : "Theme Accent Presets (Live Preview)"}
          </h2>
          {hasCustomSettings && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-full border border-cocoa/20 px-3 py-1 text-[11px] font-bold text-cocoa hover:text-rosebrand"
            >
              <RotateCcw className="h-3 w-3" />
              {lang === "bn" ? "ডিফল্টে রিসেট" : "Reset Defaults"}
            </button>
          )}
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {THEME_PRESETS.map((preset) => {
            const active = themePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleThemeQuickSwitch(preset.id)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                  active
                    ? "border-cocoa bg-cream-warm shadow-sm"
                    : "border-cocoa/15 bg-white hover:border-cocoa/40"
                }`}
              >
                <span
                  className="h-8 w-8 shrink-0 rounded-full border border-white shadow"
                  style={{ backgroundColor: preset.swatch }}
                />
                <span className="text-xs font-bold text-cocoa">
                  {preset.label[lang]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contact & Announcement Banner */}
      <div className="rounded-2xl border border-cocoa/10 bg-white p-5 shadow-bakery">
        <h2 className="text-sm font-bold text-cocoa">
          {lang === "bn" ? "যোগাযোগ ও অ্যানাউন্সমেন্ট ব্যানার" : "Contact & Announcement Banner"}
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-cocoa-light">
              {lang === "bn" ? "WhatsApp নম্বর (কান্ট্রি কোডসহ)" : "WhatsApp Number (digits with country code)"}
            </label>
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="8801800000000"
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm outline-none focus:border-rosebrand"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-cocoa-light">
              {lang === "bn" ? "কল অর্ডার ফোন নম্বর" : "Phone Number for Calls"}
            </label>
            <input
              type="text"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+8801800000000"
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm outline-none focus:border-rosebrand"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-cocoa-light">
              {lang === "bn" ? "অ্যানাউন্সমেন্ট ব্যানার (বাংলা)" : "Announcement Banner (BN)"}
            </label>
            <input
              type="text"
              value={announceBn}
              onChange={(e) => setAnnounceBn(e.target.value)}
              placeholder="যেমন: আজকে খুরুশকুলে ৳৫০০+ অর্ডারে ফ্রি ডেলিভারি!"
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-xs outline-none focus:border-rosebrand"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-cocoa-light">
              {lang === "bn" ? "অ্যানাউন্সমেন্ট ব্যানার (English)" : "Announcement Banner (EN)"}
            </label>
            <input
              type="text"
              value={announceEn}
              onChange={(e) => setAnnounceEn(e.target.value)}
              placeholder="e.g. Free delivery in Khurushkul on orders ৳500+ today!"
              className="mt-1 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-xs outline-none focus:border-rosebrand"
            />
          </div>
        </div>
      </div>

      {/* Delivery Zones */}
      <div className="rounded-2xl border border-cocoa/10 bg-white p-5 shadow-bakery">
        <h2 className="text-sm font-bold text-cocoa">
          {lang === "bn"
            ? "ডেলিভারি ফি, ফ্রি-ডেলিভারি লিমিট ও স্লট"
            : "Delivery Fees, Free-Delivery Thresholds & Slots"}
        </h2>
        <div className="mt-3 space-y-4">
          {zones.map((zone, idx) => (
            <div
              key={zone.id}
              className="rounded-xl border border-cocoa/10 bg-cream p-4"
            >
              <p className="text-xs font-extrabold text-cocoa">{zone.label[lang]}</p>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-semibold text-cocoa-muted">
                    {lang === "bn" ? "ডেলিভারি চার্জ (৳)" : "Delivery Fee (৳)"}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={zone.fee}
                    onChange={(e) =>
                      handleZoneChange(idx, {
                        fee: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-cocoa/20 bg-white px-2.5 py-1.5 text-xs font-bold outline-none focus:border-rosebrand"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-cocoa-muted">
                    {lang === "bn"
                      ? "ফ্রি ডেলিভারি সীমা (৳)"
                      : "Free Above (৳)"}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={zone.freeAbove ?? 0}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      handleZoneChange(idx, { freeAbove: val });
                    }}
                    className="mt-1 w-full rounded-lg border border-cocoa/20 bg-white px-2.5 py-1.5 text-xs font-bold outline-none focus:border-rosebrand"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-cocoa-muted">
                    {lang === "bn"
                      ? "স্লট (কমা দিয়ে আলাদা)"
                      : "Time Slots (comma-separated)"}
                  </label>
                  <input
                    type="text"
                    value={zone.slots.join(", ")}
                    onChange={(e) =>
                      handleZoneChange(idx, {
                        slots: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-cocoa/20 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-rosebrand"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-full bg-rosebrand px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-rosebrand-hover"
      >
        {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
        <span>
          {saved
            ? lang === "bn"
              ? "সেটিংস সেভ হয়েছে!"
              : "Settings Saved!"
            : lang === "bn"
              ? "স্টোরফ্রন্ট সেটিংস সংরক্ষণ করুন"
              : "Save Storefront Settings"}
        </span>
      </button>
    </form>
  );
}
