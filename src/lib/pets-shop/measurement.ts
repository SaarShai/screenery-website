import { measurementAllowed } from "./consent";
import {
  getDesignById, PETS_SIZES, PERSONALISATION_FEE_PENCE,
  type CheckoutItemInput, type OrderSummaryResponse,
} from "@/data/pets-shop";

// Local event boundary only. Never install third-party scripts on the Stripe return URL.
type Line = { item_name: string; item_variant: string; quantity: number; price: number };
type Action = "add_to_cart" | "begin_checkout" | "purchase";
function cartMetrics(items: CheckoutItemInput[]): Line[] {
  return items.map(item => {
    const size = PETS_SIZES[item.sizeId];
    return {
      item_name: getDesignById(item.designId)?.name ?? "Pet surround",
      item_variant: size.name, quantity: item.quantity,
      price: (size.pricePence + (item.personalised ? PERSONALISATION_FEE_PENCE : 0)) / 100,
    };
  });
}

function emit(event: Action, items: Line[], transaction_id?: string) {
  const value = items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0) / 100;
  window.dispatchEvent(new CustomEvent("screenery:commerce", {
    detail: { event, ecommerce: { currency: "GBP", value, items, ...(transaction_id && { transaction_id }) } },
  }));
}

export function measureCart(event: Exclude<Action, "purchase">, items: CheckoutItemInput[]) {
  try {
    if (!measurementAllowed()) return;
    emit(event, cartMetrics(items));
  } catch {
    // Storage restrictions or analytics failures must never interrupt checkout.
  }
}

export async function measurePaidOrder(order: OrderSummaryResponse) {
  try {
    if (order.mode !== "stripe" || !order.sessionId.startsWith("cs_live_") ||
        order.status !== "complete" || order.paymentStatus !== "paid" ||
        order.currency.toLowerCase() !== "gbp" || !order.items.length ||
        !measurementAllowed()) return;
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(order.sessionId));
    const id = Array.from(new Uint8Array(bytes).slice(0, 16), n => n.toString(16).padStart(2, "0")).join("");
    const key = "screenery-measured:" + id;
    if (!measurementAllowed() || window.sessionStorage.getItem(key)) return;
    const items = order.items.map(item => ({
      item_name: item.designName ?? "Pet surround", item_variant: item.sizeName ?? "Standard",
      quantity: item.quantity, price: item.unitAmountPence / 100,
    }));
    window.sessionStorage.setItem(key, "1");
    emit("purchase", items, id);
  } catch {
    // Fail closed when storage or secure hashing is unavailable.
  }
}
