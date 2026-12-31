"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  Lock,
  Plus,
  Trash2,
  Unlock,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { DELIVERY_ZONES, SITE_CONFIG } from "@/data/config";
import { formatBDT } from "@/lib/pricing";
import type {
  DeliveryZoneId,
  OrderRecord,
  PaymentMethodId,
} from "@/locales/types";

export function AdminLogClient() {
  const {
    lang,
    t,
    orders,
    addOrderRecord,
    updateOrderStatus,
    deleteOrderRecord,
    clearOrderRecords,
  } = useApp();

  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  // Offline order form state
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [zone, setZone] = useState<DeliveryZoneId>("khurushkul");
  const [itemsSummary, setItemsSummary] = useState("");
  const [amount, setAmount] = useState("");
  const [cakesQty, setCakesQty] = useState("1");
  const [iceQty, setIceQty] = useState("0");
  const [chocQty, setChocQty] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("cod");

  const todayKey = new Date().toISOString().slice(0, 10);

  const todayStats = useMemo(() => {
    const todays = orders.filter((o) => o.createdAt.slice(0, 10) === todayKey);
    return todays.reduce(
      (acc, o) => {
        acc.orders += 1;
        acc.cakes += o.counts.cakes;
        acc.icecreams += o.counts.icecreams;
        acc.chocolates += o.counts.chocolates;
        acc.revenue += o.total;
        return acc;
      },
      { orders: 0, cakes: 0, icecreams: 0, chocolates: 0, revenue: 0 }
    );
  }, [orders, todayKey]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === SITE_CONFIG.adminPin) {
      setUnlocked(true);
      setPinError("");
      setPinInput("");
    } else {
      setPinError(t.admin.wrongPin);
    }
  };

  const handleAddOffline = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount) || 0;
    if (!customerName.trim() || !itemsSummary.trim() || numericAmount <= 0) return;

    const record: OrderRecord = {
      id: `OFF-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      source: "offline",
      customerName: customerName.trim(),
      phone: phone.trim() || "N/A",
      zone,
      slot: DELIVERY_ZONES.find((z) => z.id === zone)?.slots[0] || "4:00 PM - 8:00 PM",
      address: zone === "pickup" ? "Kitchen Pickup" : "Phone / Walk-in",
      paymentMethod,
      subtotal: numericAmount,
      deliveryFee: 0,
      total: numericAmount,
      status: "pending",
      itemsSummary: itemsSummary.trim(),
      counts: {
        cakes: Math.max(0, Number(cakesQty) || 0),
        icecreams: Math.max(0, Number(iceQty) || 0),
        chocolates: Math.max(0, Number(chocQty) || 0),
      },
    };

    addOrderRecord(record);
    setCustomerName("");
    setPhone("");
    setItemsSummary("");
    setAmount("");
    setCakesQty("1");
    setIceQty("0");
    setChocQty("0");
  };

  const handleExportCsv = () => {
    const header = [
      "Order ID",
      "Date",
      "Source",
      "Customer",
      "Phone",
      "Zone",
      "Slot",
      "Payment",
      "Status",
      "Cakes",
      "IceCreams",
      "Chocolates",
      "Total (BDT)",
      "Items",
    ];
    const escapeCell = (val: string | number) =>
      `"${String(val).replace(/"/g, '""')}"`;

    const rows = orders.map((o) =>
      [
        o.id,
        o.createdAt,
        o.source,
        o.customerName,
        o.phone,
        o.zone,
        o.slot,
        o.paymentMethod,
        o.status,
        o.counts.cakes,
        o.counts.icecreams,
        o.counts.chocolates,
        o.total,
        o.itemsSummary,
      ]
        .map(escapeCell)
        .join(",")
    );

    const csvContent = [header.map(escapeCell).join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `anas-bake-orders-${todayKey}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-3xl border border-cocoa/10 bg-white p-7 text-center shadow-bakery-lg">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cocoa text-goldbrand-light">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-xl font-bold text-cocoa">
            {t.admin.title}
          </h1>
          <p className="mt-1 text-xs text-cocoa-muted">{t.admin.subtitle}</p>
          <p className="mt-4 text-xs font-semibold text-cocoa-light">
            {t.admin.pinPrompt}
          </p>

          <form onSubmit={handleUnlock} className="mt-3 space-y-3">
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder={t.admin.pinPlaceholder}
              className="w-full rounded-xl border border-cocoa/20 bg-cream px-4 py-2.5 text-center text-base font-bold tracking-widest text-cocoa outline-none focus:border-rosebrand"
            />
            {pinError && (
              <p className="text-xs font-semibold text-rosebrand">{pinError}</p>
            )}
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-cocoa px-5 py-2.5 text-sm font-bold text-cream transition hover:bg-cocoa-dark"
            >
              <Unlock className="h-4 w-4" />
              <span>{t.admin.unlockBtn}</span>
            </button>
          </form>

          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-cocoa-muted hover:text-rosebrand"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.admin.backHome}</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-cocoa-muted hover:text-rosebrand"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.admin.backHome}
          </Link>
          <h1 className="mt-1 font-display text-2xl font-bold text-cocoa">
            {t.admin.title}
          </h1>
          <p className="text-xs text-cocoa-muted">{t.admin.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.admin.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={() => setUnlocked(false)}
            className="inline-flex items-center gap-1.5 rounded-full border border-cocoa/20 bg-white px-4 py-2 text-xs font-bold text-cocoa hover:bg-cream-deep"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{t.admin.lockBtn}</span>
          </button>
        </div>
      </div>

      {/* Daily Prep Totals */}
      <div className="mt-6">
        <h2 className="text-sm font-bold text-cocoa">{t.admin.todayPrep} ({todayKey})</h2>
        <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { label: t.admin.totalOrders, value: String(todayStats.orders), color: "text-cocoa" },
            { label: t.admin.cakesCount, value: String(todayStats.cakes), color: "text-rosebrand" },
            { label: t.admin.icecreamsCount, value: String(todayStats.icecreams), color: "text-sky-700" },
            { label: t.admin.chocolatesCount, value: String(todayStats.chocolates), color: "text-goldbrand-dark" },
            { label: t.admin.totalRevenue, value: formatBDT(todayStats.revenue, lang), color: "text-emerald-700" },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-cocoa/10 bg-white p-4 shadow-sm"
            >
              <p className="text-xs font-medium text-cocoa-muted">{card.label}</p>
              <p className={`mt-1 text-2xl font-extrabold ${card.color}`}>{card.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Add Offline Order Form */}
      <form
        onSubmit={handleAddOffline}
        className="mt-7 rounded-2xl border border-cocoa/10 bg-white p-5 shadow-bakery"
      >
        <h2 className="text-sm font-bold text-cocoa">{t.admin.addOfflineTitle}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder={t.admin.customerName}
            className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa outline-none focus:border-rosebrand"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t.admin.phone}
            className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa outline-none focus:border-rosebrand"
          />
          <select
            value={zone}
            onChange={(e) => setZone(e.target.value as DeliveryZoneId)}
            className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa outline-none focus:border-rosebrand"
          >
            {DELIVERY_ZONES.map((z) => (
              <option key={z.id} value={z.id}>
                {z.shortLabel[lang]}
              </option>
            ))}
          </select>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodId)}
            className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa outline-none focus:border-rosebrand"
          >
            <option value="cod">{t.cart.cod}</option>
            <option value="bkash_nagad">{t.cart.bkashNagad}</option>
          </select>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 md:grid-cols-6">
          <input
            type="text"
            required
            value={itemsSummary}
            onChange={(e) => setItemsSummary(e.target.value)}
            placeholder={t.admin.itemsPlaceholder}
            className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa outline-none focus:border-rosebrand md:col-span-2"
          />
          <input
            type="number"
            min="1"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={t.admin.amount}
            className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa outline-none focus:border-rosebrand"
          />
          <input
            type="number"
            min="0"
            value={cakesQty}
            onChange={(e) => setCakesQty(e.target.value)}
            placeholder={t.admin.cakeQty}
            aria-label={t.admin.cakeQty}
            className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa outline-none focus:border-rosebrand"
          />
          <input
            type="number"
            min="0"
            value={iceQty}
            onChange={(e) => setIceQty(e.target.value)}
            placeholder={t.admin.iceQty}
            aria-label={t.admin.iceQty}
            className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa outline-none focus:border-rosebrand"
          />
          <input
            type="number"
            min="0"
            value={chocQty}
            onChange={(e) => setChocQty(e.target.value)}
            placeholder={t.admin.chocQty}
            aria-label={t.admin.chocQty}
            className="rounded-xl border border-cocoa/20 bg-cream px-3 py-2 text-sm text-cocoa outline-none focus:border-rosebrand"
          />
        </div>

        <button
          type="submit"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-rosebrand px-5 py-2.5 text-xs font-bold text-white transition hover:bg-rosebrand-hover"
        >
          <Plus className="h-4 w-4" />
          <span>{t.admin.addBtn}</span>
        </button>
      </form>

      {/* Orders List */}
      <div className="mt-7">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-cocoa">
            {t.admin.ordersList} ({orders.length})
          </h2>
          {orders.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm(t.admin.clearConfirm)) {
                  clearOrderRecords();
                }
              }}
              className="text-xs font-semibold text-rosebrand hover:underline"
            >
              {t.admin.clearAll}
            </button>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-cocoa/20 bg-white p-10 text-center text-xs text-cocoa-muted">
            {t.admin.emptyList}
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-cocoa/10 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-cocoa">{order.id}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        order.source === "online"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-goldbrand-light text-goldbrand-dark"
                      }`}
                    >
                      {order.source === "online" ? t.admin.sourceOnline : t.admin.sourceOffline}
                    </span>
                    <span className="text-[11px] text-cocoa-muted">
                      {new Date(order.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-cocoa">
                    {order.customerName} • {order.phone}
                  </p>
                  <p className="text-xs text-cocoa-light">{order.itemsSummary}</p>
                  <p className="text-[11px] text-cocoa-muted">
                    {order.zone} • {order.slot} • {formatBDT(order.total, lang)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={order.status}
                    onChange={(e) =>
                      updateOrderStatus(order.id, e.target.value as OrderRecord["status"])
                    }
                    className="rounded-lg border border-cocoa/20 bg-cream-warm px-2.5 py-1.5 text-xs font-bold text-cocoa"
                  >
                    <option value="pending">{t.admin.statusPending}</option>
                    <option value="preparing">{t.admin.statusPreparing}</option>
                    <option value="delivered">{t.admin.statusDelivered}</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => deleteOrderRecord(order.id)}
                    aria-label={t.admin.deleteBtn}
                    className="rounded-lg p-2 text-cocoa-muted transition hover:bg-rosebrand-soft hover:text-rosebrand"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
