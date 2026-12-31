import { SITE_CONFIG } from "@/data/config";
import { formatBDT, getZoneById } from "@/lib/pricing";
import type {
  CartItem,
  DeliveryZone,
  DeliveryZoneId,
  Language,
  PaymentMethodId,
} from "@/locales/types";

export function buildWhatsAppUrl(
  message: string,
  phoneNumber?: string
): string {
  const digits = (phoneNumber || SITE_CONFIG.whatsappNumber).replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatQuickProductMessage(
  lang: Language,
  title: string,
  optionLabel: string,
  price: number
): string {
  if (lang === "bn") {
    return [
      `আসসালামু আলাইকুম ${SITE_CONFIG.brandName}!`,
      `আমি নিচের আইটেমটি অর্ডার করতে চাই:`,
      `• আইটেম: ${title} (${optionLabel})`,
      `• মূল্য: ${formatBDT(price, "bn")}`,
      `অনুগ্রহ করে ডেলিভারি সময় ও কনফার্মেশন জানান।`,
    ].join("\n");
  }
  return [
    `Hello ${SITE_CONFIG.brandName}!`,
    `I would like to order:`,
    `• Item: ${title} (${optionLabel})`,
    `• Price: ${formatBDT(price, "en")}`,
    `Please confirm availability and delivery time.`,
  ].join("\n");
}

export function formatCustomCakeMessage(
  lang: Language,
  details: {
    flavor: string;
    weightLabel: string;
    price: number;
    cakeMessage: string;
    deliveryDate: string;
    timeSlot: string;
    notes: string;
    referenceLink: string;
  }
): string {
  if (lang === "bn") {
    const lines = [
      `🎂 *কাস্টম কেক অর্ডার — ${SITE_CONFIG.brandName}*`,
      `• ফ্লেভার: ${details.flavor}`,
      `• ওজন: ${details.weightLabel}`,
      `• আনুমানিক মূল্য: ${formatBDT(details.price, "bn")}`,
      `• কেকের লেখা: ${details.cakeMessage || "নেই"}`,
      `• তারিখ: ${details.deliveryDate || "নির্ধারিত নয়"}`,
      `• সময় স্লট: ${details.timeSlot}`,
    ];
    if (details.notes.trim()) lines.push(`• নির্দেশনা: ${details.notes.trim()}`);
    if (details.referenceLink.trim()) lines.push(`• রেফারেন্স: ${details.referenceLink.trim()}`);
    lines.push(`অনুগ্রহ করে চূড়ান্ত মূল্য ও কনফার্মেশন জানান।`);
    return lines.join("\n");
  }

  const lines = [
    `🎂 *Custom Cake Order — ${SITE_CONFIG.brandName}*`,
    `• Flavor: ${details.flavor}`,
    `• Weight: ${details.weightLabel}`,
    `• Estimated Price: ${formatBDT(details.price, "en")}`,
    `• Cake Message: ${details.cakeMessage || "None"}`,
    `• Delivery Date: ${details.deliveryDate || "TBD"}`,
    `• Time Slot: ${details.timeSlot}`,
  ];
  if (details.notes.trim()) lines.push(`• Notes: ${details.notes.trim()}`);
  if (details.referenceLink.trim()) lines.push(`• Reference: ${details.referenceLink.trim()}`);
  lines.push(`Please confirm final price and availability.`);
  return lines.join("\n");
}

export function formatOrderReceipt(params: {
  orderId: string;
  lang: Language;
  items: CartItem[];
  customerName: string;
  phone: string;
  zoneId: DeliveryZoneId;
  zones?: DeliveryZone[];
  slot: string;
  address: string;
  paymentMethod: PaymentMethodId;
  subtotal: number;
  deliveryFee: number;
  total: number;
}): string {
  const {
    orderId,
    lang,
    items,
    customerName,
    phone,
    zoneId,
    zones,
    slot,
    address,
    paymentMethod,
    subtotal,
    deliveryFee,
    total,
  } = params;

  const zone = getZoneById(zoneId, zones);
  const paymentText =
    paymentMethod === "cod"
      ? lang === "bn"
        ? "ক্যাশ অন ডেলিভারি (COD)"
        : "Cash on Delivery (COD)"
      : lang === "bn"
        ? "bKash / Nagad অগ্রিম"
        : "bKash / Nagad Advance";

  const itemLines = items.map((item, idx) => {
    const base = `${idx + 1}. ${item.title[lang]} (${item.optionLabel[lang]}) × ${item.quantity} = ${formatBDT(item.unitPrice * item.quantity, lang)}`;
    if (item.isCustomCake && item.customDetails) {
      const msgLabel = lang === "bn" ? "লেখা" : "Msg";
      const dateLabel = lang === "bn" ? "তারিখ" : "Date";
      const extras = [
        item.customDetails.cakeMessage ? `${msgLabel}: "${item.customDetails.cakeMessage}"` : "",
        item.customDetails.deliveryDate ? `${dateLabel}: ${item.customDetails.deliveryDate}` : "",
        item.customDetails.timeSlot ? item.customDetails.timeSlot : "",
      ]
        .filter(Boolean)
        .join(" | ");
      return extras ? `${base}\n   ↳ ${extras}` : base;
    }
    return base;
  });

  if (lang === "bn") {
    return [
      `🧁 *নতুন অর্ডার — ${SITE_CONFIG.brandName}*`,
      `অর্ডার আইডি: ${orderId}`,
      `────────────────`,
      ...itemLines,
      `────────────────`,
      `সাবটোটাল: ${formatBDT(subtotal, "bn")}`,
      `ডেলিভারি: ${deliveryFee === 0 ? "ফ্রি (৳০)" : formatBDT(deliveryFee, "bn")}`,
      `*সর্বমোট: ${formatBDT(total, "bn")}*`,
      `────────────────`,
      `👤 নাম: ${customerName}`,
      `📞 মোবাইল: ${phone}`,
      `📍 জোন: ${zone.label.bn}`,
      `🕒 স্লট: ${slot}`,
      zoneId === "pickup"
        ? `🏠 পিকআপ: ${SITE_CONFIG.location.bn}`
        : `🏠 ঠিকানা: ${address}`,
      `💳 পেমেন্ট: ${paymentText}`,
    ].join("\n");
  }

  return [
    `🧁 *New Order — ${SITE_CONFIG.brandName}*`,
    `Order ID: ${orderId}`,
    `────────────────`,
    ...itemLines,
    `────────────────`,
    `Subtotal: ${formatBDT(subtotal, "en")}`,
    `Delivery: ${deliveryFee === 0 ? "Free (৳0)" : formatBDT(deliveryFee, "en")}`,
    `*Total: ${formatBDT(total, "en")}*`,
    `────────────────`,
    `👤 Name: ${customerName}`,
    `📞 Phone: ${phone}`,
    `📍 Zone: ${zone.label.en}`,
    `🕒 Slot: ${slot}`,
    zoneId === "pickup"
      ? `🏠 Pickup: ${SITE_CONFIG.location.en}`
      : `🏠 Address: ${address}`,
    `💳 Payment: ${paymentText}`,
  ].join("\n");
}
