import { randomUUID } from "node:crypto";
import { deliveryPostcodeError, type CreateCheckoutResponse, type OrderSummaryResponse } from "@/data/pets-shop";
import { fulfillOrder, getDemoOrder, publicOrder } from "@/lib/pets-shop/orders";
import {
  cartItems, CheckoutValidationError, checkoutMode, createStripeCheckout, gbShippingPence,
  getStripeOrder, isOrderPreview, PREVIEW_ORIGIN, SHOP_ORIGIN, STRIPE_SESSION_ID, StripeRequestError, validateCheckout,
} from "@/lib/pets-shop/stripe";

export const runtime = "nodejs";

const openingMessage = "Online ordering is opening shortly.";
const demoSessionId = /^demo_[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
const recent = new Map<string, { count: number; until: number }>();

function rateLimited(request: Request) {
  const ip = request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown";
  const key = `${request.method}:${ip.split(",")[0].trim()}`;
  const now = Date.now();
  const previous = recent.get(key);
  const window = request.method === "POST" ? 10 * 60_000 : 60_000;
  const limit = request.method === "POST" ? 10 : 60;
  const current = previous && previous.until > now ? previous : { count: 0, until: now + window };
  if (current.count >= limit) return Math.ceil((current.until - now) / 1000);
  current.count++;
  recent.set(key, current);
  if (recent.size > 5000) for (const [entry, state] of recent) if (state.until <= now) recent.delete(entry);
  return 0;
}

function json(body: OrderSummaryResponse | CreateCheckoutResponse | { error: string }, status = 200, retryAfter?: number) {
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (retryAfter) headers["Retry-After"] = String(retryAfter);
  return Response.json(body, { status, headers });
}

function checkoutOrigin(request: Request) {
  if (process.env.VERCEL_ENV === "production") return SHOP_ORIGIN;
  if (isOrderPreview() && request.headers.get("origin") === PREVIEW_ORIGIN) return PREVIEW_ORIGIN;
  const hostname = process.env.VERCEL_URL;
  if (process.env.VERCEL && hostname && /^[\w.-]+$/.test(hostname)) return `https://${hostname}`;
  const url = new URL(request.url);
  const loopback = ["localhost", "127.0.0.1", "[::1]"];
  if (!loopback.includes(url.hostname)) return SHOP_ORIGIN;
  // Next normalises loopback hosts. Return to the same browser storage as the shopping bag.
  const origin = request.headers.get("origin");
  if (origin && loopback.some((host) => origin === `${url.protocol}//${host}${url.port ? ":" + url.port : ""}`)) {
    return origin;
  }
  return url.origin;
}

export async function POST(request: Request) {
  const mode = checkoutMode();
  if (!mode) return json({ error: openingMessage }, 503);
  if ((process.env.VERCEL_ENV === "production" || isOrderPreview()) && (
    !process.env.STRIPE_WEBHOOK_SECRET?.trim() || !process.env.PETS_ORDERS_SHEET_URL?.trim()
    || !process.env.RESEND_API_KEY?.trim() || process.env.RESEND_API_KEY.trim().startsWith("re_dummy")
    || !process.env.PETS_ORDERS_NOTIFY_EMAIL?.trim()
  )) return json({ error: "Checkout is temporarily unavailable. Please try again shortly." }, 503);
  const retryAfter = rateLimited(request);
  if (retryAfter) return json({ error: "Too many checkout requests. Please try again shortly." }, 429, retryAfter);

  let cart: ReturnType<typeof validateCheckout>;
  try {
    const body = await request.text();
    if (body.length > 32_000) return json({ error: "The order is too large." }, 413);
    const input = JSON.parse(body);
    cart = validateCheckout(input);
    const postcodeError = deliveryPostcodeError(input.deliveryPostcode);
    if (postcodeError) return json({ error: postcodeError }, 400);
  } catch (error) {
    return json({ error: error instanceof CheckoutValidationError ? error.message : "The order could not be read." }, 400);
  }

  const origin = checkoutOrigin(request);
  const amountShippingPence = gbShippingPence();
  try {
    if (mode === "stripe") return json(await createStripeCheckout(cart, origin, amountShippingPence));

    const sessionId = `demo_${randomUUID()}`;
    const items = cartItems(cart);
    const amountSubtotalPence = items.reduce((subtotal, item) => subtotal + item.amountTotalPence, 0);
    await fulfillOrder({
      sessionId, mode, status: "complete", paymentStatus: "paid", currency: "gbp",
      customerEmail: null, customerName: null, shippingName: null, shippingCity: null, shippingPostcode: null,
      amountSubtotalPence, amountShippingPence, amountTotalPence: amountSubtotalPence + amountShippingPence,
      hasPersonalisedItems: cart.hasPersonalisedItems, items, createdIso: new Date().toISOString(),
    });
    return json({ url: `${origin}/pets/home/order-confirmed?session_id=${sessionId}`, sessionId, mode });
  } catch (error) {
    console.error("Pets checkout creation failed", error instanceof StripeRequestError ? error.status : undefined);
    return json({ error: "Checkout is temporarily unavailable. Please try again shortly." }, 502);
  }
}

export async function GET(request: Request) {
  const retryAfter = rateLimited(request);
  if (retryAfter) return json({ error: "Too many order lookups. Please try again shortly." }, 429, retryAfter);
  const sessionId = new URL(request.url).searchParams.get("session_id") ?? "";
  if (!STRIPE_SESSION_ID.test(sessionId) && !demoSessionId.test(sessionId)) {
    return json({ error: "A valid checkout reference is required." }, 400);
  }

  try {
    const mode = checkoutMode();
    if (demoSessionId.test(sessionId) && mode === "demo") {
      const order = await getDemoOrder(sessionId);
      if (order?.mode === "demo") return json(publicOrder(order));
    }
    if (STRIPE_SESSION_ID.test(sessionId) && mode === "stripe") {
      const found = await getStripeOrder(sessionId);
      if (found) return json(publicOrder(found.order));
    }
    return json({ error: "Order not found." }, 404);
  } catch (error) {
    if (error instanceof StripeRequestError && error.status === 404) return json({ error: "Order not found." }, 404);
    return json({ error: "We could not look up this order. Please try again shortly." }, 502);
  }
}
