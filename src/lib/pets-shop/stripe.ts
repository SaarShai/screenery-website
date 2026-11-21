import { createHmac, timingSafeEqual } from "node:crypto";
import {
  DOG_BREEDS, SHIPPING_CONFIG, SHOP_COPY, getDesignById, getSizeById, sanitizePetName,
  type CheckoutItemInput, type CreateCheckoutRequest, type CreateCheckoutResponse,
  type OrderSummaryItem, type OrderSummaryResponse, type ShopDesign, type SizeSpec,
} from "@/data/pets-shop";

const SOURCE = "screenery_pets_home";
const SESSIONS_URL = "https://api.stripe.com/v1/checkout/sessions";
export const SHOP_ORIGIN = "https://www.screenery.design";
export const STRIPE_SESSION_ID = /^cs_[a-zA-Z0-9_]{1,200}$/;

export function checkoutMode(): CreateCheckoutResponse["mode"] | null {
  if (process.env.STRIPE_SECRET_KEY?.trim()) return "stripe";
  if (process.env.PETS_DEMO_CHECKOUT === "1") return "demo";
  if (process.env.VERCEL_ENV !== "production" && !process.env.VERCEL && process.env.NODE_ENV !== "production") return "demo";
  return null;
}

export function gbShippingPence(): number {
  const raw = process.env.PETS_GB_SHIPPING_PENCE?.trim() ?? "";
  const amount = Number(raw);
  return /^\d+$/.test(raw) && Number.isSafeInteger(amount) ? amount : SHIPPING_CONFIG.defaultGbShippingPence;
}

export function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/gu, " ").trim().slice(0, max).toWellFormed() : "";
}

type CheckoutItem = CheckoutItemInput & { design: ShopDesign; size: SizeSpec };
type CheckoutCart = Omit<CreateCheckoutRequest, "items"> & {
  items: CheckoutItem[];
  hasPersonalisedItems: boolean;
};

export class CheckoutValidationError extends Error {}

export function validateCheckout(input: unknown): CheckoutCart {
  const body = input as Partial<CreateCheckoutRequest> | null;
  if (!body || !Array.isArray(body.items) || !body.items.length || body.items.length > 20) {
    throw new CheckoutValidationError("Add between 1 and 20 surrounds to your order.");
  }

  const items = body.items.map((item): CheckoutItem => {
    const design = typeof item?.designId === "string" ? getDesignById(item.designId) : undefined;
    const size = typeof item?.sizeId === "string" ? getSizeById(item.sizeId) : undefined;
    if (!design || !size?.availableForOrder) throw new CheckoutValidationError("Choose an available design and size.");
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10) {
      throw new CheckoutValidationError("Choose a quantity between 1 and 10 per item.");
    }
    const breed = cleanText(item.breed, 120);
    if ((design.requiresBreed || breed) && !DOG_BREEDS.some((option) => option === breed)) {
      throw new CheckoutValidationError("Choose a breed from the list.");
    }
    return {
      designId: design.id, sizeId: size.id, design, size, quantity: item.quantity,
      breed, petName: sanitizePetName(item.petName).toWellFormed(), note: cleanText(item.note, 160),
    };
  });
  if (items.reduce((count, item) => count + item.quantity, 0) > 20) {
    throw new CheckoutValidationError("You can order up to 20 surrounds per checkout.");
  }
  const hasPersonalisedItems = items.some(({ petName, breed }) => Boolean(petName || breed));
  const acceptedPersonalisedTerms = body.acceptedPersonalisedTerms === true;
  if (hasPersonalisedItems && !acceptedPersonalisedTerms) {
    throw new CheckoutValidationError("Please accept the personalised item terms to continue.");
  }
  return { items, hasPersonalisedItems, acceptedPersonalisedTerms, orderNote: cleanText(body.orderNote, 490) };
}

type StripeFormValue = string | number | boolean | null | undefined | StripeFormValue[] | StripeForm;
interface StripeForm { [key: string]: StripeFormValue }

export function encodeStripeForm(fields: StripeForm): URLSearchParams {
  const form = new URLSearchParams();
  function append(key: string, value: StripeFormValue) {
    if (value === null || value === undefined) return;
    if (Array.isArray(value)) value.forEach((item, index) => append(`${key}[${index}]`, item));
    else if (typeof value === "object") {
      for (const [child, field] of Object.entries(value)) append(`${key}[${child}]`, field);
    } else form.append(key, String(value));
  }
  for (const [key, value] of Object.entries(fields)) append(key, value);
  return form;
}

export function verifyStripeWebhookSignature(
  rawBody: string, header: string | null, secret: string, now = Math.floor(Date.now() / 1000),
): boolean {
  if (!header || !secret) return false;
  const parts = header.split(",").map((part) => part.trim().split("="));
  const timestamps = parts.filter(([key]) => key === "t");
  const timestamp = timestamps[0]?.[1] ?? "";
  if (timestamps.length !== 1 || timestamps[0].length !== 2 || !/^\d+$/.test(timestamp)
    || !Number.isSafeInteger(Number(timestamp)) || Math.abs(now - Number(timestamp)) > 300) return false;

  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`, "utf8").digest();
  return parts.some(([key, signature, extra]) => key === "v1" && extra === undefined
    && /^[\da-f]{64}$/i.test(signature ?? "") && timingSafeEqual(expected, Buffer.from(signature, "hex")));
}

function productName(designName: string, sizeName: string) {
  return `Screenery Pet Surround — ${designName} (${sizeName})`;
}

export function cartItems(cart: CheckoutCart): OrderSummaryItem[] {
  return cart.items.map(({ design, size, quantity, petName, breed }) => ({
    description: productName(design.name, size.name), designName: design.name, sizeName: size.name,
    quantity, amountTotalPence: size.pricePence * quantity, petName, breed,
  }));
}

type CompactItem = [designId: string, sizeId: string, quantity: number, pricePence: number, petName: string, breed: string, note: string];

function compactMetadata(items: CheckoutItem[]): Record<string, string> {
  // Keep every item recoverable within Stripe's per-value metadata limit.
  const metadata: Record<string, string> = {};
  let part = 1;
  let values: string[] = [];
  for (const { designId, sizeId, size, quantity, petName, breed, note } of items) {
    const item: CompactItem = [designId, sizeId, quantity, size.pricePence, petName, breed ?? "", note ?? ""];
    const entry = JSON.stringify(item);
    if (`[${[...values, entry].join(",")}]`.length > 490 && values.length) {
      metadata[compactKey(part++)] = `[${values.join(",")}]`;
      values = [];
    }
    values.push(entry);
  }
  metadata[compactKey(part)] = `[${values.join(",")}]`;
  return metadata;
}

function compactKey(part: number) {
  return part === 1 ? "items_compact_json" : `items_compact_json_${part}`;
}

function readCompactItems(metadata: Record<string, string>): CompactItem[] {
  const items: CompactItem[] = [];
  for (let part = 1; part <= 20 && metadata[compactKey(part)]; part++) {
    try {
      const entries: unknown = JSON.parse(metadata[compactKey(part)]);
      if (Array.isArray(entries)) items.push(...entries);
    } catch {
      return [];
    }
  }
  return items;
}

export function stripeCheckoutForm(cart: CheckoutCart, origin: string, shippingPence: number): URLSearchParams {
  return encodeStripeForm({
    mode: "payment",
    currency: "gbp",
    adaptive_pricing: { enabled: false },
    billing_address_collection: "required",
    shipping_address_collection: { allowed_countries: [...SHIPPING_CONFIG.allowedCountries] },
    phone_number_collection: { enabled: true },
    custom_text: { shipping_address: { message: "We deliver to mainland Great Britain only." } },
    shipping_options: [{ shipping_rate_data: {
      type: "fixed_amount",
      fixed_amount: { amount: shippingPence, currency: "gbp" },
      display_name: SHIPPING_CONFIG.displayLabel,
      tax_behavior: "inclusive",
      delivery_estimate: {
        minimum: { unit: "business_day", value: SHIPPING_CONFIG.deliveryEstimateMinBusinessDays },
        maximum: { unit: "business_day", value: SHIPPING_CONFIG.deliveryEstimateMaxBusinessDays },
      },
    } }],
    line_items: cart.items.map(({ design, size, quantity, petName, breed, note }) => {
      const imagePath = design.images[size.id] ?? design.images.alcove;
      const images = /^(https:\/\/|http:\/\/localhost(?::\d+)?$)/.test(origin) ? [`${origin}${imagePath}`] : undefined;
      return {
        quantity,
        price_data: {
          currency: "gbp", unit_amount: size.pricePence, tax_behavior: "inclusive",
          product_data: {
            name: productName(design.name, size.name),
            description: [
              `Pet name: ${petName || "Blank plaque (unprinted)"}.`,
              breed ? `Breed: ${breed}.` : "",
              "24 mm printed PET felt + 3 toppers (VAT included).", SHOP_COPY.notIncludedNote,
            ].filter(Boolean).join(" "),
            images,
            metadata: { design_id: design.id, size_id: size.id, pet_name: petName, breed, note },
          },
        },
      };
    }),
    metadata: {
      source: SOURCE,
      has_personalised_items: cart.hasPersonalisedItems,
      accepted_personalised_terms: cart.acceptedPersonalisedTerms,
      order_note: cart.orderNote,
      ...compactMetadata(cart.items),
    },
    success_url: `${origin}/pets/home/order-confirmed?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pets/home#personalise`,
  });
}

export class StripeRequestError extends Error {
  constructor(readonly status: number) {
    super(`Stripe Checkout returned ${status}`);
  }
}

async function stripeRequest<T>(path: string, body?: URLSearchParams): Promise<T> {
  const secret = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secret) throw new StripeRequestError(503);
  const response = await fetch(`${SESSIONS_URL}${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${secret}`, "Stripe-Version": "2025-09-30.clover" },
    body, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new StripeRequestError(response.status);
  return response.json();
}

export async function createStripeCheckout(cart: CheckoutCart, origin: string, shippingPence: number): Promise<CreateCheckoutResponse> {
  const session = await stripeRequest<{ id: string; url: string | null }>("", stripeCheckoutForm(cart, origin, shippingPence));
  if (!session.url) throw new Error("Stripe Checkout did not return a URL");
  return { url: session.url, sessionId: session.id, mode: "stripe" };
}

type Address = Partial<Record<"line1" | "line2" | "city" | "state" | "postal_code" | "country", string | null>>;
type Shipping = { name?: string | null; address?: Address | null };
type StripeLine = {
  description: string;
  quantity: number;
  amount_total: number;
  price?: { product?: string | { metadata?: Record<string, string> } };
};
type StripeLines = { data: StripeLine[]; has_more: boolean };
type StripeSession = {
  id: string;
  status: string;
  payment_status: string;
  currency: string;
  created: number;
  amount_subtotal: number;
  amount_total: number;
  total_details?: { amount_shipping?: number | null };
  shipping_cost?: { amount_total?: number | null } | null;
  metadata?: Record<string, string> | null;
  customer_details?: { email?: string | null; name?: string | null; phone?: string | null } | null;
  customer_email?: string | null;
  collected_information?: { shipping_details?: Shipping | null } | null;
  shipping_details?: Shipping | null;
  line_items?: StripeLines;
};

export type FulfilmentDetails = {
  shippingAddress?: Address | null;
  phone?: string | null;
  orderNote?: string;
  itemNotes?: string[];
};

function describeLine(line: StripeLine | undefined, compact: CompactItem | undefined): OrderSummaryItem {
  const product = line?.price?.product;
  const meta = typeof product === "object" ? product?.metadata : undefined;
  const [designId, sizeId, quantity, price, petName, breed] = compact ?? [];
  const designName = getDesignById(meta?.design_id || designId || "")?.name;
  const sizeName = getSizeById(meta?.size_id || sizeId || "")?.name;
  return {
    description: line?.description || productName(designName || designId || "Pet surround", sizeName || sizeId || ""),
    quantity: line?.quantity ?? quantity ?? 0,
    amountTotalPence: line?.amount_total ?? (price ?? 0) * (quantity ?? 0),
    petName: meta?.design_id ? meta.pet_name ?? "" : petName,
    breed: meta?.design_id ? meta.breed ?? "" : breed,
    sizeName, designName,
  };
}

export async function getStripeOrder(sessionId: string) {
  const path = `/${encodeURIComponent(sessionId)}`;
  const session = await stripeRequest<StripeSession>(`${path}?expand[]=line_items.data.price.product`);
  const metadata = session.metadata;
  if (metadata?.source !== SOURCE) return null;

  const compact = readCompactItems(metadata);
  const lines = session.line_items?.has_more
    ? (await stripeRequest<StripeLines>(`${path}/line_items?limit=20&expand[]=data.price.product`)).data
    : session.line_items?.data ?? [];
  const items = lines.length ? lines.map((line, index) => describeLine(line, compact[index]))
    : compact.map((item) => describeLine(undefined, item));
  const shipping = session.collected_information?.shipping_details ?? session.shipping_details;
  const address = shipping?.address;
  const order: OrderSummaryResponse = {
    sessionId: session.id, mode: "stripe", status: session.status, paymentStatus: session.payment_status,
    customerEmail: session.customer_details?.email ?? session.customer_email ?? null,
    customerName: session.customer_details?.name ?? null,
    shippingName: shipping?.name ?? null, shippingCity: address?.city ?? null, shippingPostcode: address?.postal_code ?? null,
    amountSubtotalPence: session.amount_subtotal, amountTotalPence: session.amount_total,
    amountShippingPence: session.shipping_cost?.amount_total ?? session.total_details?.amount_shipping ?? 0,
    currency: session.currency, hasPersonalisedItems: metadata.has_personalised_items === "true",
    items, createdIso: new Date(session.created * 1000).toISOString(),
  };
  const details: FulfilmentDetails = {
    shippingAddress: address, phone: session.customer_details?.phone, orderNote: metadata.order_note,
    itemNotes: items.map((_, index) => {
      const product = lines[index]?.price?.product;
      const meta = typeof product === "object" ? product?.metadata : undefined;
      return meta?.design_id ? meta.note ?? "" : compact[index]?.[6] ?? "";
    }),
  };
  return { order, details };
}
