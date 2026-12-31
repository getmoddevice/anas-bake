"use client";

import React, { useMemo, useState } from "react";
import { Calendar, Check, Clock, MessageCircle, ShoppingBag, Sparkles } from "lucide-react";
import { useApp } from "@/context/AppContext";
import {
  CUSTOM_CAKE_FLAVORS,
  CUSTOM_CAKE_WEIGHTS,
  CUSTOM_TIME_SLOTS,
} from "@/data/config";
import { formatBDT } from "@/lib/pricing";
import { buildWhatsAppUrl, formatCustomCakeMessage } from "@/lib/whatsapp";

export function CustomCakeBuilder() {
  const { lang, t, addToCart, setCartOpen, settings } = useApp();
  const [flavorId, setFlavorId] = useState(CUSTOM_CAKE_FLAVORS[0].id);
  const [weightId, setWeightId] = useState(CUSTOM_CAKE_WEIGHTS[0].id);
  const [cakeMessage, setCakeMessage] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(CUSTOM_TIME_SLOTS[1]);
  const [notes, setNotes] = useState("");
  const [referenceLink, setReferenceLink] = useState("");
  const [addedNotice, setAddedNotice] = useState(false);

  const selectedFlavor = useMemo(
    () => CUSTOM_CAKE_FLAVORS.find((f) => f.id === flavorId) || CUSTOM_CAKE_FLAVORS[0],
    [flavorId]
  );

  const selectedWeight = useMemo(
    () => CUSTOM_CAKE_WEIGHTS.find((w) => w.id === weightId) || CUSTOM_CAKE_WEIGHTS[0],
    [weightId]
  );

  const estimatedPrice = useMemo(
    () => selectedFlavor.pricePerPound * selectedWeight.pounds,
    [selectedFlavor, selectedWeight]
  );

  const handleAddToCart = (e: React.FormEvent) => {
    e.preventDefault();
    const customKey = `custom-${flavorId}-${weightId}-${cakeMessage.trim()}-${deliveryDate}-${timeSlot}`;
    addToCart({
      key: customKey,
      productId: "custom-cake",
      category: "cakes",
      title: {
        bn: `কাস্টম কেক (${selectedFlavor.label.bn})`,
        en: `Custom Cake (${selectedFlavor.label.en})`,
      },
      optionLabel: selectedWeight.label,
      unitPrice: estimatedPrice,
      isCustomCake: true,
      customDetails: {
        flavor: selectedFlavor.label,
        weightLabel: selectedWeight.label,
        cakeMessage: cakeMessage.trim(),
        deliveryDate,
        timeSlot,
        notes: notes.trim(),
        referenceLink: referenceLink.trim(),
      },
    });
    setAddedNotice(true);
    window.setTimeout(() => setAddedNotice(false), 1800);
    setCartOpen(true);
  };

  const waUrl = buildWhatsAppUrl(
    formatCustomCakeMessage(lang, {
      flavor: selectedFlavor.label[lang],
      weightLabel: selectedWeight.label[lang],
      price: estimatedPrice,
      cakeMessage: cakeMessage.trim(),
      deliveryDate,
      timeSlot,
      notes: notes.trim(),
      referenceLink: referenceLink.trim(),
    }),
    settings.whatsappNumber
  );

  return (
    <>
      <section
        id="custom-cake"
        className="border-y border-cocoa/10 bg-gradient-to-br from-cream-warm via-white to-[#FFF1F2] py-14"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-goldbrand-light px-3.5 py-1 text-xs font-bold text-goldbrand-dark">
              <Sparkles className="h-3.5 w-3.5" />
              {t.customCake.eyebrow}
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold text-cocoa sm:text-4xl">
              {t.customCake.title}
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-cocoa-muted">
              {t.customCake.subtitle}
            </p>
          </div>

          <form
            onSubmit={handleAddToCart}
            className="mt-8 rounded-3xl border border-cocoa/10 bg-white p-5 shadow-bakery sm:p-8"
          >
            <div className="grid gap-6 md:grid-cols-2">
              {/* Flavor Selection */}
              <div>
                <label className="block text-sm font-bold text-cocoa">
                  {t.customCake.flavorLabel}
                </label>
                <div className="mt-2.5 grid gap-2">
                  {CUSTOM_CAKE_FLAVORS.map((flavor) => {
                    const active = flavor.id === flavorId;
                    return (
                      <button
                        key={flavor.id}
                        type="button"
                        onClick={() => setFlavorId(flavor.id)}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition sm:text-sm ${
                          active
                            ? "border-rosebrand bg-rosebrand-soft text-rosebrand"
                            : "border-cocoa/15 bg-cream text-cocoa hover:border-cocoa/35"
                        }`}
                      >
                        <span>{flavor.label[lang]}</span>
                        <span className="font-bold">
                          {formatBDT(flavor.pricePerPound, lang)}/lb
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weight, Message, Date, Slot */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-cocoa">
                    {t.customCake.weightLabel}
                  </label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {CUSTOM_CAKE_WEIGHTS.map((w) => {
                      const active = w.id === weightId;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => setWeightId(w.id)}
                          className={`rounded-xl border px-2.5 py-2.5 text-center text-xs font-bold transition ${
                            active
                              ? "border-cocoa bg-cocoa text-cream"
                              : "border-cocoa/15 bg-cream-warm text-cocoa hover:border-rosebrand/40"
                          }`}
                        >
                          {w.label[lang]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="custom-cake-message"
                    className="block text-sm font-bold text-cocoa"
                  >
                    {t.customCake.messageLabel}
                  </label>
                  <input
                    id="custom-cake-message"
                    type="text"
                    maxLength={60}
                    value={cakeMessage}
                    onChange={(e) => setCakeMessage(e.target.value)}
                    placeholder={t.customCake.messagePlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2.5 text-sm text-cocoa outline-none transition focus:border-rosebrand"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="custom-cake-date"
                      className="flex items-center gap-1.5 text-xs font-bold text-cocoa"
                    >
                      <Calendar className="h-3.5 w-3.5 text-rosebrand" />
                      {t.customCake.dateLabel}
                    </label>
                    <input
                      id="custom-cake-date"
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa outline-none transition focus:border-rosebrand"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="custom-cake-slot"
                      className="flex items-center gap-1.5 text-xs font-bold text-cocoa"
                    >
                      <Clock className="h-3.5 w-3.5 text-goldbrand-dark" />
                      {t.customCake.slotLabel}
                    </label>
                    <select
                      id="custom-cake-slot"
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa outline-none transition focus:border-rosebrand"
                    >
                      {CUSTOM_TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="custom-cake-notes"
                    className="block text-xs font-bold text-cocoa"
                  >
                    {t.customCake.notesLabel}
                  </label>
                  <textarea
                    id="custom-cake-notes"
                    rows={2}
                    maxLength={220}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.customCake.notesPlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2 text-sm text-cocoa outline-none transition focus:border-rosebrand"
                  />
                </div>

                <div>
                  <label
                    htmlFor="custom-cake-ref"
                    className="block text-xs font-bold text-cocoa"
                  >
                    {t.customCake.refLinkLabel}
                  </label>
                  <input
                    id="custom-cake-ref"
                    type="url"
                    value={referenceLink}
                    onChange={(e) => setReferenceLink(e.target.value)}
                    placeholder={t.customCake.refLinkPlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2 text-sm text-cocoa outline-none transition focus:border-rosebrand"
                  />
                </div>
              </div>
            </div>

            {/* Summary & CTAs */}
            <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-cocoa/10 bg-cream-warm p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold text-cocoa-muted">
                  {t.customCake.estimatedPrice}
                </p>
                <p className="text-2xl font-extrabold text-cocoa">
                  {formatBDT(estimatedPrice, lang)}
                  {weightId === "3lb" && (
                    <span className="ml-1 text-sm font-semibold text-cocoa-muted">+</span>
                  )}
                </p>
              </div>
              <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                <button
                  type="submit"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-rosebrand px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-rosebrand-hover sm:flex-none"
                >
                  {addedNotice ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>{t.customCake.addedToast}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      <span>{t.customCake.addToCart}</span>
                    </>
                  )}
                </button>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 sm:flex-none"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.customCake.sendWhatsApp}</span>
                </a>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Delivery Zone & Slot Cards */}
      <section id="delivery" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <span className="inline-block rounded-full bg-cream-deep px-3.5 py-1 text-xs font-bold text-cocoa">
            {t.delivery.eyebrow}
          </span>
          <h2 className="mt-3 font-display text-2xl font-bold text-cocoa sm:text-3xl">
            {t.delivery.title}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-cocoa-muted">
            {t.delivery.subtitle}
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {settings.deliveryZones.map((zone) => (
            <div
              key={zone.id}
              className="rounded-2xl border border-cocoa/10 bg-white p-5 shadow-bakery"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-cocoa">{zone.label[lang]}</h3>
                <span className="shrink-0 rounded-full bg-goldbrand-light px-2.5 py-1 text-xs font-bold text-goldbrand-dark">
                  {zone.fee === 0 ? t.delivery.freeLabel : formatBDT(zone.fee, lang)}
                </span>
              </div>
              <p className="mt-2 text-xs font-semibold text-emerald-700">
                {zone.note[lang]}
              </p>
              <div className="mt-3 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wide text-cocoa-muted">
                  {t.delivery.slotPrefix}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {zone.slots.map((slot) => (
                    <span
                      key={slot}
                      className="rounded-lg bg-cream-warm px-2.5 py-1 text-xs font-medium text-cocoa"
                    >
                      {slot}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
