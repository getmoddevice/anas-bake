import { DELIVERY_ZONES } from "@/data/config";
import type { DeliveryZone, DeliveryZoneId, Language } from "@/locales/types";

export function formatBDT(amount: number, lang: Language): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toLocaleString(lang === "bn" ? "bn-BD" : "en-US");
  return `৳${formatted}`;
}

export function calculateDeliveryFee(
  zoneId: DeliveryZoneId,
  subtotal: number,
  zones: DeliveryZone[] = DELIVERY_ZONES
): number {
  if (subtotal <= 0) return 0;
  const zone = zones.find((z) => z.id === zoneId);
  if (!zone) return 0;
  if (zone.fee === 0) return 0;
  if (zone.freeAbove !== null && subtotal >= zone.freeAbove) {
    return 0;
  }
  return zone.fee;
}

export function getZoneById(
  zoneId: DeliveryZoneId,
  zones: DeliveryZone[] = DELIVERY_ZONES
): DeliveryZone {
  return zones.find((z) => z.id === zoneId) || zones[0] || DELIVERY_ZONES[0];
}
