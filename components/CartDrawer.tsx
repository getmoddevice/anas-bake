"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { SITE_CONFIG } from "@/data/config";
import { calculateDeliveryFee, formatBDT, getZoneById } from "@/lib/pricing";
import { buildWhatsAppUrl, formatOrderReceipt } from "@/lib/whatsapp";
import type { DeliveryZoneId, PaymentMethodId } from "@/locales/types";

export function CartDrawer() {
  const {
    lang,
    t,
    cart,
    cartSubtotal,
    isCartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    addOrderRecord,
    settings,
  } = useApp();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [zoneId, setZoneId] = useState<DeliveryZoneId>("khurushkul");
  const [slot, setSlot] = useState(
    settings.deliveryZones[0]?.slots[0] || "10:00 AM - 1:00 PM"
  );
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("cod");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [cooldownSec, setCooldownSec] = useState(0);
  const submittingRef = useRef(false);

  const selectedZone = useMemo(
    () => getZoneById(zoneId, settings.deliveryZones),
    [zoneId, settings.deliveryZones]
  );

  useEffect(() => {
    if (!selectedZone.slots.includes(slot)) {
      setSlot(selectedZone.slots[0]);
    }
  }, [selectedZone, slot]);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSec]);

  const deliveryFee = useMemo(
    () => calculateDeliveryFee(zoneId, cartSubtotal, settings.deliveryZones),
    [zoneId, cartSubtotal, settings.deliveryZones]
  );

  const total = cartSubtotal + deliveryFee;
  const freeUnlocked =
    cartSubtotal > 0 &&
    zoneId !== "pickup" &&
    selectedZone.freeAbove !== null &&
    cartSubtotal >= selectedZone.freeAbove;

  if (!isCartOpen) return null;

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || cooldownSec > 0 || cart.length === 0) return;

    const cleanName = customerName.trim();
    const cleanPhone = phone.replace(/[^\d+]/g, "").trim();
    const cleanAddress = address.trim();

    if (
      cleanName.length < 2 ||
      cleanPhone.length < 10 ||
      (zoneId !== "pickup" && cleanAddress.length < 4)
    ) {
      setErrorMsg(t.cart.validationError);
      return;
    }

    setErrorMsg("");
    submittingRef.current = true;

    const orderId = `AB-${Date.now().toString().slice(-6)}`;
    const receipt = formatOrderReceipt({
      orderId,
      lang,
      items: cart,
      customerName: cleanName,
      phone: cleanPhone,
      zoneId,
      zones: settings.deliveryZones,
      slot,
      address: cleanAddress,
      paymentMethod,
      subtotal: cartSubtotal,
      deliveryFee,
      total,
    });

    const counts = cart.reduce(
      (acc, item) => {
        if (item.category === "cakes") acc.cakes += item.quantity;
        if (item.category === "icecreams") acc.icecreams += item.quantity;
        if (item.category === "chocolates") acc.chocolates += item.quantity;
        return acc;
      },
      { cakes: 0, icecreams: 0, chocolates: 0 }
    );

    const itemsSummary = cart
      .map((item) => `${item.quantity}x ${item.title.en} (${item.optionLabel.en})`)
      .join(", ");

    // Save locally in browser so /admin-log can track it with 0 server quota
    addOrderRecord({
      id: orderId,
      createdAt: new Date().toISOString(),
      source: "online",
      customerName: cleanName,
      phone: cleanPhone,
      zone: zoneId,
      slot,
      address: zoneId === "pickup" ? "Kitchen Pickup" : cleanAddress,
      paymentMethod,
      subtotal: cartSubtotal,
      deliveryFee,
      total,
      status: "pending",
      itemsSummary,
      counts,
    });

    // Optional quota-safe silent Google Apps Script webhook POST (only on explicit submit)
    if (SITE_CONFIG.webhookUrl) {
      try {
        void fetch(SITE_CONFIG.webhookUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            orderId,
            timestamp: new Date().toISOString(),
            customerName: cleanName,
            phone: cleanPhone,
            zone: zoneId,
            slot,
            address: zoneId === "pickup" ? "Kitchen Pickup" : cleanAddress,
            paymentMethod,
            subtotal: cartSubtotal,
            deliveryFee,
            total,
            itemsSummary,
          }),
        });
      } catch {
        // Never block WhatsApp checkout if optional webhook fails
      }
    }

    // Open pre-filled WhatsApp order receipt
    const waUrl = buildWhatsAppUrl(receipt, settings.whatsappNumber);
    window.open(waUrl, "_blank", "noopener,noreferrer");

    // 10-second duplicate-submission cooldown lock
    setCooldownSec(Math.ceil(SITE_CONFIG.submitCooldownMs / 1000));
    setSuccessMsg(t.cart.successMsg);
    submittingRef.current = false;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-cocoa-dark/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
    >
      <div
        className="flex-1"
        onClick={() => setCartOpen(false)}
        aria-hidden="true"
      />
      <aside className="flex h-full w-full max-w-md flex-col bg-cream shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-cocoa/10 bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-rosebrand" />
            <h2 className="font-display text-lg font-bold text-cocoa">
              {t.cart.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="rounded-full p-2 text-cocoa-muted transition hover:bg-cream-deep hover:text-cocoa"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cream-deep text-cocoa-muted">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="mt-4 text-base font-bold text-cocoa">
                {t.cart.emptyTitle}
              </p>
              <p className="mt-1 max-w-xs text-xs text-cocoa-muted">
                {t.cart.emptyDesc}
              </p>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.key}
                    className="rounded-2xl border border-cocoa/10 bg-white p-3.5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-cocoa">
                          {item.isCustomCake && (
                            <span className="mr-1.5 rounded bg-goldbrand-light px-1.5 py-0.5 text-[10px] font-bold text-goldbrand-dark">
                              {t.cart.customTag}
                            </span>
                          )}
                          {item.title[lang]}
                        </p>
                        <p className="text-xs text-cocoa-muted">
                          {item.optionLabel[lang]} • {formatBDT(item.unitPrice, lang)}
                        </p>
                        {item.customDetails?.cakeMessage && (
                          <p className="mt-1 text-[11px] font-medium text-rosebrand">
                            {t.cart.cakeMsgTag}: &ldquo;{item.customDetails.cakeMessage}&rdquo;
                          </p>
                        )}
                        {item.customDetails?.deliveryDate && (
                          <p className="text-[11px] text-cocoa-muted">
                            {t.cart.dateTag}: {item.customDetails.deliveryDate} ({item.customDetails.timeSlot})
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label="Remove item"
                        className="rounded-lg p-1 text-cocoa-muted transition hover:bg-rosebrand-soft hover:text-rosebrand"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-cocoa/15 bg-cream-warm">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, -1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-cocoa hover:text-rosebrand"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold text-cocoa">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-cocoa hover:text-rosebrand"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-extrabold text-cocoa">
                        {formatBDT(item.unitPrice * item.quantity, lang)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-semibold text-cocoa-muted underline hover:text-rosebrand"
                >
                  {t.cart.clearCart}
                </button>
              </div>

              {/* Price Summary */}
              <div className="mt-4 rounded-2xl border border-cocoa/10 bg-cream-warm p-4 text-sm">
                <div className="flex justify-between text-cocoa-light">
                  <span>{t.cart.subtotal}</span>
                  <span className="font-semibold">{formatBDT(cartSubtotal, lang)}</span>
                </div>
                <div className="mt-1.5 flex justify-between text-cocoa-light">
                  <span>{t.cart.deliveryFee}</span>
                  <span className="font-semibold text-emerald-700">
                    {deliveryFee === 0 ? t.delivery.freeLabel : formatBDT(deliveryFee, lang)}
                  </span>
                </div>
                {freeUnlocked && (
                  <p className="mt-1 text-right text-[11px] font-bold text-emerald-700">
                    {t.cart.freeDeliveryUnlocked}
                  </p>
                )}
                <div className="mt-2.5 flex justify-between border-t border-cocoa/10 pt-2.5 text-base font-extrabold text-cocoa">
                  <span>{t.cart.total}</span>
                  <span className="text-rosebrand">{formatBDT(total, lang)}</span>
                </div>
              </div>

              {/* Checkout Form */}
              <form id="anas-checkout-form" onSubmit={handleConfirmOrder} className="mt-5 space-y-3">
                <h3 className="text-sm font-bold text-cocoa">{t.cart.checkoutHeading}</h3>

                <div>
                  <label htmlFor="checkout-name" className="block text-xs font-bold text-cocoa">
                    {t.cart.nameLabel}
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.cart.namePlaceholder}
                    className="mt-1 w-full rounded-xl border border-cocoa/20 bg-white px-3.5 py-2.5 text-sm text-cocoa outline-none focus:border-rosebrand"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="block text-xs font-bold text-cocoa">
                    {t.cart.phoneLabel}
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.cart.phonePlaceholder}
                    className="mt-1 w-full rounded-xl border border-cocoa/20 bg-white px-3.5 py-2.5 text-sm text-cocoa outline-none focus:border-rosebrand"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-zone" className="block text-xs font-bold text-cocoa">
                    {t.cart.zoneLabel}
                  </label>
                  <select
                    id="checkout-zone"
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value as DeliveryZoneId)}
                    className="mt-1 w-full rounded-xl border border-cocoa/20 bg-white px-3 py-2.5 text-sm text-cocoa outline-none focus:border-rosebrand"
                  >
                    {settings.deliveryZones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.label[lang]} ({z.fee === 0 ? t.delivery.freeLabel : formatBDT(z.fee, lang)})
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-[11px] text-emerald-700">{selectedZone.note[lang]}</p>
                </div>

                <div>
                  <label htmlFor="checkout-slot" className="block text-xs font-bold text-cocoa">
                    {t.cart.slotLabel}
                  </label>
                  <select
                    id="checkout-slot"
                    value={slot}
                    onChange={(e) => setSlot(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-cocoa/20 bg-white px-3 py-2.5 text-sm text-cocoa outline-none focus:border-rosebrand"
                  >
                    {selectedZone.slots.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                {zoneId === "pickup" ? (
                  <p className="rounded-xl bg-goldbrand-light/60 px-3 py-2 text-xs font-semibold text-goldbrand-dark">
                    {t.cart.pickupNote}
                  </p>
                ) : (
                  <div>
                    <label htmlFor="checkout-address" className="block text-xs font-bold text-cocoa">
                      {t.cart.addressLabel}
                    </label>
                    <textarea
                      id="checkout-address"
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={t.cart.addressPlaceholder}
                      className="mt-1 w-full rounded-xl border border-cocoa/20 bg-white px-3.5 py-2 text-sm text-cocoa outline-none focus:border-rosebrand"
                    />
                  </div>
                )}

                <div>
                  <p className="text-xs font-bold text-cocoa">{t.cart.paymentLabel}</p>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cod")}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        paymentMethod === "cod"
                          ? "border-cocoa bg-cocoa text-cream"
                          : "border-cocoa/15 bg-white text-cocoa"
                      }`}
                    >
                      {t.cart.cod}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("bkash_nagad")}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        paymentMethod === "bkash_nagad"
                          ? "border-rosebrand bg-rosebrand text-white"
                          : "border-cocoa/15 bg-white text-cocoa"
                      }`}
                    >
                      {t.cart.bkashNagad}
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <p className="rounded-xl bg-rosebrand-soft px-3 py-2 text-xs font-semibold text-rosebrand">
                    {errorMsg}
                  </p>
                )}

                {successMsg && (
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{successMsg}</span>
                  </div>
                )}
              </form>
            </>
          )}
        </div>

        {/* Sticky Confirm Footer */}
        {cart.length > 0 && (
          <div className="border-t border-cocoa/10 bg-white px-5 py-3.5">
            <button
              type="submit"
              form="anas-checkout-form"
              disabled={cooldownSec > 0}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white shadow-sm transition ${
                cooldownSec > 0
                  ? "cursor-not-allowed bg-cocoa-muted"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              <MessageCircle className="h-4 w-4" />
              <span>
                {cooldownSec > 0
                  ? t.cart.cooldownBtn.replace("{s}", String(cooldownSec))
                  : `${t.cart.confirmBtn} • ${formatBDT(total, lang)}`}
              </span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
