import { createHmac, timingSafeEqual } from "node:crypto";
import {
  deliveryPostcodeError, DOG_BREEDS, MAX_PET_NAME_LENGTH, PERSONALISATION_FEE_PENCE, SHIPPING_CONFIG, SHOP_COPY,
  formatGbp, getOrderColorway, getDesignById, getFormatImage, getSizeById, isSizeAvailableForDesign, sanitizePetName,
  type CheckoutItemInput, type DeliveryAddress, type CreateCheckoutRequest, type CreateCheckoutResponse,
  type OrderSummaryItem, type OrderSummaryResponse, type ShopDesign, type SizeSpec,
} from "@/data/pets-shop";

export const PREVIEW_INBOX = "alicia@wanderland.london";
export const PREVIEW_ORIGIN = "https://screenery-pets-owners-preview.vercel.app";
export function isOrderPreview() {
  return process.env.VERCEL_ENV === "preview" && process.env.PETS_PREVIEW_TEST === "1";
}
function shopSource() {
  return isOrderPreview() ? "screenery_pets_home_preview" : "screenery_pets_home";
}
const SESSIONS_URL = "https://api.stripe.com/v1/checkout/sessions";
const PET_NAME_FIELD = "petnameconfirm"; // Stripe custom field keys are alphanumeric.
export const SHOP_ORIGIN = "https://www.screenery.design";
export const STRIPE_SESSION_ID = /^cs_[a-zA-Z0-9_]{1,200}$/;

export function checkoutMode(): CreateCheckoutResponse["mode"] | null {
  if (process.env.PETS_PREVIEW_TEST === "1" && !isOrderPreview()) return null;
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (process.env.VERCEL_ENV === "production") return /^(sk|rk)_live_.+/.test(key ?? "") ? "stripe" : null;
  if (key) return /^(sk|rk)_test_.+/.test(key) ? "stripe" : null;
  if (process.env.PETS_DEMO_CHECKOUT === "1") return "demo";
  if (!process.env.VERCEL && process.env.NODE_ENV !== "production") return "demo";
  return null;
}

export function gbShippingPence(): number {
  // Checkout must match the free delivery price published in the bag and terms.
  return SHIPPING_CONFIG.defaultGbShippingPence;
}

export function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/gu, " ").trim().slice(0, max).toWellFormed() : "";
}

type CheckoutItem = CheckoutItemInput & { design: ShopDesign; size: SizeSpec; unitAmountPence: number };
type CheckoutCart = Omit<CreateCheckoutRequest, "items" | "deliveryPostcode" | "delivery"> & {
  items: CheckoutItem[];
  hasPersonalisedItems: boolean;
};

export class CheckoutValidationError extends Error {}

type Destination = DeliveryAddress & { postcode: string };

export function validateDelivery(input: CreateCheckoutRequest): Destination {
  const error = deliveryPostcodeError(input.deliveryPostcode);
  if (error) throw new CheckoutValidationError(error);
  const address = input.delivery;
  if (!address || typeof address !== "object" || "country" in address && address.country !== "GB") {
    throw new CheckoutValidationError("Enter a mainland Great Britain delivery address.");
  }
  function field(value: unknown, optional = false) {
    if (optional && value === undefined) return "";
    if (typeof value !== "string" || value.length > 120 || (!optional && !cleanText(value, 120))) {
      throw new CheckoutValidationError("Check the recipient, street address and town or city.");
    }
    return cleanText(value, 120);
  }
  const code = input.deliveryPostcode.toUpperCase().replace(/\s/g, "");
  return { name: field(address.name), line1: field(address.line1), line2: field(address.line2, true),
    city: field(address.city), postcode: code.slice(0, -3) + " " + code.slice(-3) };
}

export function validateCheckout(input: unknown): CheckoutCart {
  const body = input as Partial<CreateCheckoutRequest> | null;
  if (!body || !Array.isArray(body.items) || !body.items.length || body.items.length > 20) {
    throw new CheckoutValidationError("Add between 1 and 20 surrounds to your order.");
  }

  const items = body.items.map((item): CheckoutItem => {
    const design = typeof item?.designId === "string" ? getDesignById(item.designId) : undefined;
    const size = typeof item?.sizeId === "string" ? getSizeById(item.sizeId) : undefined;
    if (!design || !size?.availableForOrder || !isSizeAvailableForDesign(design, size.id)) {
      throw new CheckoutValidationError("Choose an available design and size.");
    }
    const colorway = getOrderColorway(design, item.colorway);
    if (item.colorway !== undefined && !colorway) throw new CheckoutValidationError("Choose an available colourway for this design.");
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10) {
      throw new CheckoutValidationError("Choose a quantity between 1 and 10 per item.");
    }
    const breed = cleanText(item.breed, 120);
    if (design.requiresBreed ? !DOG_BREEDS.some((option) => option === breed) : Boolean(breed)) {
      throw new CheckoutValidationError("Choose a breed from the list.");
    }
    const personalised = item.personalised === true;
    const petName = sanitizePetName(item.petName).toWellFormed();
    if (petName && !personalised) throw new CheckoutValidationError("Select pet-name personalisation to add a printed name.");
    if (personalised && !petName) throw new CheckoutValidationError("Enter a pet’s name for each item with pet-name personalisation.");
    const unitAmountPence = size.pricePence + (personalised ? PERSONALISATION_FEE_PENCE : 0);
    return {
      designId: design.id, colorway: colorway?.id, sizeId: size.id, design, size, quantity: item.quantity,
      personalised, petName, unitAmountPence, breed, note: cleanText(item.note, 160),
    };
  });
  if (items.reduce((count, item) => count + item.quantity, 0) > 20) {
    throw new CheckoutValidationError("You can order up to 20 surrounds per checkout.");
  }
  const hasPersonalisedItems = items.some(({ personalised }) => personalised);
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

function productName(designName: string, sizeName: string, colorwayLabel?: string) {
  return `Screenery Pet Surround — ${designName}${colorwayLabel ? ` · ${colorwayLabel}` : ""} (${sizeName})`;
}

export function cartItems(cart: CheckoutCart): OrderSummaryItem[] {
  return cart.items.map(({ design, size, quantity, personalised, unitAmountPence, petName, breed, colorway }) => {
    const colorwayLabel = getOrderColorway(design, colorway)?.label;
    return {
      description: productName(design.name, size.name, colorwayLabel), designName: design.name, sizeName: size.name,
      quantity, unitAmountPence, amountTotalPence: unitAmountPence * quantity, personalised, petName, breed, colorway, colorwayLabel,
    };
  });
}

type CompactItem = [designId: string, sizeId: string, quantity: number, unitAmountPence: number, petName: string, breed: string, note: string, personalised?: boolean, colorway?: string];

function compactMetadata(items: CheckoutItem[]): Record<string, string> {
  // Keep every item recoverable within Stripe's per-value metadata limit.
  const metadata: Record<string, string> = {};
  let part = 1;
  let values: string[] = [];
  for (const { designId, sizeId, unitAmountPence, quantity, petName, breed, note, personalised, colorway } of items) {
    const item: CompactItem = [designId, sizeId, quantity, unitAmountPence, petName, breed ?? "", note ?? "", personalised];
    if (colorway) item.push(colorway);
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

export function stripeCheckoutForm(cart: CheckoutCart, origin: string, delivery: Destination): URLSearchParams {
  const namedItems = cart.items.filter(({ personalised }) => personalised);
  const multipleNames = namedItems.length > 1;
  return encodeStripeForm({
    mode: "payment",
    ...(isOrderPreview() && { customer_email: PREVIEW_INBOX }),
    currency: "gbp",
    adaptive_pricing: { enabled: false },
    billing_address_collection: "required",
    // Only billing is editable on Stripe. Fulfil from the screened PaymentIntent address.
    payment_intent_data: { shipping: {
      name: delivery.name,
      address: { line1: delivery.line1, line2: delivery.line2 || undefined, city: delivery.city, postal_code: delivery.postcode, country: "GB" },
    } },
    phone_number_collection: { enabled: true },
    custom_text: { submit: { message: [
      `Free tracked delivery to ${delivery.postcode}. We aim to dispatch within 2–3 weeks. Return to your bag to change delivery details.`,
      namedItems.length ? multipleNames
        ? `To update one name, enter its item number and the new spelling, e.g. 2: Luna. Names may be up to ${MAX_PET_NAME_LENGTH} characters. Return to your bag to edit several names.`
        : `You can update the spelling above. Names may be up to ${MAX_PET_NAME_LENGTH} characters.` : "",
    ].filter(Boolean).join(" ") } },
    ...(namedItems.length && { custom_fields: [{
      key: PET_NAME_FIELD,
      label: { type: "custom", custom: "Pet's name to print (confirm or update)" },
      type: "text",
      optional: true,
      text: { maximum_length: 40, default_value: multipleNames ? undefined : namedItems[0].petName },
    }] }),
    line_items: cart.items.map(({ design, size, quantity, personalised, unitAmountPence, petName, breed, note, colorway }, index) => {
      const colorwayLabel = getOrderColorway(design, colorway)?.label;
      const imagePath = getFormatImage(design, size.id, false, breed, colorway);
      const images = /^(https:\/\/|http:\/\/localhost(?::\d+)?$)/.test(origin) ? [`${origin}${imagePath}`] : undefined;
      return {
        quantity,
        price_data: {
          currency: "gbp", unit_amount: unitAmountPence, tax_behavior: "inclusive",
          product_data: {
            name: `${multipleNames && personalised ? `Item ${index + 1} · ` : ""}${productName(design.name, size.name)}${personalised ? ` · ${petName}` : ""}`,
            description: [
              colorwayLabel ? `${design.colorwayLabel ?? "Colourway"}: ${colorwayLabel}.` : "",
              personalised ? `Pet name: ${petName} (includes ${formatGbp(PERSONALISATION_FEE_PENCE)} personalisation).` : "",
              breed ? `Breed: ${breed}.` : "",
              "24 mm printed PET felt (UK VAT included).", SHOP_COPY.notIncludedNote,
            ].filter(Boolean).join(" "),
            images,
            metadata: { design_id: design.id, size_id: size.id, personalised, pet_name: petName, breed, note, colorway, item_number: index + 1 },
          },
        },
      };
    }),
    metadata: {
      source: shopSource(),
      has_personalised_items: cart.hasPersonalisedItems,
      accepted_personalised_terms: cart.acceptedPersonalisedTerms,
      order_note: cart.orderNote,
      ...compactMetadata(cart.items),
    },
    success_url: `${origin}/pets/home/order-confirmed?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pets/home#collection`,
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

export async function createStripeCheckout(cart: CheckoutCart, origin: string, delivery: Destination): Promise<CreateCheckoutResponse> {
  const session = await stripeRequest<{ id: string; url: string | null }>("", stripeCheckoutForm(cart, origin, delivery));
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
  livemode?: boolean;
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
  custom_fields?: { key: string; text?: { value?: string | null } }[];
  customer_details?: { email?: string | null; name?: string | null; phone?: string | null } | null;
  customer_email?: string | null;
  payment_intent?: string | { shipping?: Shipping | null } | null;
  collected_information?: { shipping_details?: Shipping | null } | null;
  shipping_details?: Shipping | null;
  line_items?: StripeLines;
};

export type FulfilmentDetails = {
  shippingAddress?: Address | null;
  phone?: string | null;
  orderNote?: string;
  itemNotes?: string[];
  petNameReview?: string;
};

function productMetadata(line: StripeLine | undefined) {
  const product = line?.price?.product;
  return typeof product === "object" ? product?.metadata : undefined;
}

const retiredDesignNames = new Map([
  ["tinned-fish", "Tinned Fish"],
  ["raked-sand", "Zen Garden · Raked Sand"],
  ["christmas-jumper", "Christmas Jumper"],
  ["nutcracker-theatre", "Nutcracker Theatre"],
  ["gingerbread", "Gingerbread House"],
  ["winter-proscenium", "Winter Proscenium"],
]);

const retiredPatchworkColorways = new Map([
  ["english-country-calico", "English Country Calico"],
  ["fireside-heritage-plaid", "Fireside Heritage Plaid"],
]);

function describeLine(line: StripeLine | undefined, compact: CompactItem | undefined): OrderSummaryItem {
  const meta = productMetadata(line);
  const [savedDesignId, sizeId, quantity, price, savedName, breed, , savedPersonalised, savedColorway] = compact ?? [];
  const designId = meta?.design_id || savedDesignId || "";
  const design = getDesignById(designId);
  const designName = design?.name ?? retiredDesignNames.get(designId);
  const colorwayId = meta?.colorway || savedColorway;
  const colorway = design && getOrderColorway(design, colorwayId);
  const retiredLabel = design?.id === "patchwork" && colorwayId ? retiredPatchworkColorways.get(colorwayId) : undefined;
  const colorwayLabel = colorway?.label ?? retiredLabel;
  const sizeName = getSizeById(meta?.size_id || sizeId || "")?.name;
  const count = line?.quantity ?? quantity ?? 0;
  const amountTotalPence = line?.amount_total ?? (price ?? 0) * count;
  const petName = meta?.design_id ? meta.pet_name ?? "" : savedName;
  return {
    description: designName && sizeName ? productName(designName, sizeName, colorwayLabel) : line?.description || "Screenery Pet Surround",
    quantity: count,
    unitAmountPence: count ? Math.round(amountTotalPence / count) : 0,
    amountTotalPence,
    personalised: meta?.personalised !== undefined ? meta.personalised === "true" : savedPersonalised ?? Boolean(petName),
    petName,
    breed: meta?.design_id ? meta.breed ?? "" : breed,
    sizeName, designName, colorway: colorway?.id ?? (retiredLabel ? colorwayId : undefined), colorwayLabel,
  };
}

export async function getStripeOrder(sessionId: string) {
  const path = `/${encodeURIComponent(sessionId)}`;
  const session = await stripeRequest<StripeSession>(`${path}?expand[]=line_items.data.price.product&expand[]=payment_intent`);
  const metadata = session.metadata;
  if (metadata?.source !== shopSource()) return null;
  if (isOrderPreview() && (session.livemode !== false || !session.id.startsWith("cs_test_"))) return null;

  const compact = readCompactItems(metadata);
  const lines = session.line_items?.has_more
    ? (await stripeRequest<StripeLines>(`${path}/line_items?limit=20&expand[]=data.price.product`)).data
    : session.line_items?.data ?? [];
  const items = lines.length ? lines.map((line, index) => describeLine(line, compact[index]))
    : compact.map((item) => describeLine(undefined, item));
  const namedItems = items.flatMap((item, index) => item.personalised
    ? [{ item, number: Number(productMetadata(lines[index])?.item_number ?? index + 1) }] : []);
  const confirmed = cleanText(session.custom_fields?.find(({ key }) => key === PET_NAME_FIELD)?.text?.value, 40);
  let petNameReview: string | undefined;
  if (confirmed && namedItems.length) {
    const numbered = namedItems.length > 1 ? /^(\d{1,2}):\s*(.+)$/u.exec(confirmed) : null;
    const target = namedItems.length === 1 ? namedItems[0] : namedItems.find(({ number }) => number === Number(numbered?.[1]));
    const spelling = namedItems.length === 1 ? confirmed : numbered?.[2] ?? "";
    const petName = sanitizePetName(spelling).toWellFormed();
    if (target && petName && spelling.length <= MAX_PET_NAME_LENGTH) target.item.petName = petName;
    else petNameReview = confirmed;
  }
  const intent = typeof session.payment_intent === "object" ? session.payment_intent : null;
  const shipping = intent?.shipping ?? session.collected_information?.shipping_details ?? session.shipping_details;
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
    petNameReview,
    itemNotes: items.map((_, index) => {
      const meta = productMetadata(lines[index]);
      return meta?.design_id ? meta.note ?? "" : compact[index]?.[6] ?? "";
    }),
  };
  return { order, details };
}
