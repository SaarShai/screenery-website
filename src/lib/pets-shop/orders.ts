import { appendFile, mkdir, readFile } from "node:fs/promises";
import { Resend } from "resend";
import { COMPANY_INFO, RETURN_COLLECTION, STANDARD_RETURNS, REFUND_TIMING, VAT_INVOICE, SHOP_COPY, deliveryPostcodeError, formatGbp, type OrderSummaryResponse } from "@/data/pets-shop";
import { isOrderPreview, PREVIEW_INBOX, SHOP_ORIGIN, type FulfilmentDetails } from "./stripe";

const ORDER_FILE = ".data/pets-orders.jsonl";
const fulfilled = new Set<string>();
const inFlight = new Map<string, Promise<void>>();
const demoOrders = new Map<string, OrderSummaryResponse>();

async function readStoredOrder(sessionId: string): Promise<OrderSummaryResponse | undefined> {
  let data: string;
  try {
    data = await readFile(ORDER_FILE, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
  for (const line of data.trimEnd().split("\n")) {
    if (!line) continue;
    const row: OrderSummaryResponse = JSON.parse(line);
    if (row.sessionId === sessionId) return row;
  }
}

export async function getDemoOrder(sessionId: string) {
  return demoOrders.get(sessionId) ?? (!process.env.VERCEL ? await readStoredOrder(sessionId) : undefined);
}

export function publicOrder(order: OrderSummaryResponse): OrderSummaryResponse {
  const firstName = (name: string | null) => name?.trim().split(/\s+/)[0] || null;
  const email = order.customerEmail?.match(/^([^@])[^@]*@([^@]+)$/);
  return {
    sessionId: order.sessionId, mode: order.mode, status: order.status, paymentStatus: order.paymentStatus,
    customerName: firstName(order.customerName),
    customerEmail: email ? `${email[1]}***@${email[2]}` : null,
    shippingName: firstName(order.shippingName),
    shippingCity: order.shippingCity, shippingPostcode: order.shippingPostcode,
    amountSubtotalPence: order.amountSubtotalPence, amountShippingPence: order.amountShippingPence,
    amountTotalPence: order.amountTotalPence, currency: order.currency, createdIso: order.createdIso,
    hasPersonalisedItems: order.hasPersonalisedItems,
    items: order.items.map((item) => ({
      ...item,
      personalised: item.personalised ?? Boolean(item.petName),
      unitAmountPence: item.unitAmountPence ?? Math.round(item.amountTotalPence / item.quantity),
    })),
  };
}

const esc = (value: string | number) => String(value).replace(/[&<>"']/g, (character) => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]!
));

function deliveryHold(order: OrderSummaryResponse) {
  return order.mode === "stripe" && Boolean(deliveryPostcodeError(order.shippingPostcode));
}

function emailHtml(order: OrderSummaryResponse, details: FulfilmentDetails, reference: string, internal: boolean) {
  const address = details.shippingAddress;
  const destination = [order.shippingName, address?.line1, address?.line2, order.shippingCity,
    address?.state, order.shippingPostcode, address?.country].filter(Boolean).map((part) => esc(part!)).join("<br>");
  const itemRows = order.items.map((item, index) => {
    const specifications = [
      item.personalised ? `Personalised · Pet’s name to print: ${item.petName}` : "Standard",
      item.breed ? `Breed: ${item.breed}` : "",
      item.quantity > 1 ? `${formatGbp(item.unitAmountPence)} each` : "",
      details.itemNotes?.[index] ? `Item note: ${details.itemNotes[index]}` : "",
    ].filter(Boolean).map(esc).join("<br>");
    return `<tr><td style="padding:12px 0;border-bottom:1px solid #d8d0c1"><strong>${esc(item.description)}</strong> × ${esc(item.quantity)}<br>${specifications}</td><td style="text-align:right;white-space:nowrap;padding-left:12px;border-bottom:1px solid #d8d0c1">${esc(formatGbp(item.amountTotalPence))}</td></tr>`;
  }).join("");

  return `<div style="background:#f5f0e7;color:#1b1915;padding:28px 18px;font-family:Arial,sans-serif;line-height:1.55">
    <div style="max-width:560px;margin:auto">
      <p style="font-size:13px;letter-spacing:.12em">SCREENERY FOR PETS</p>
      <h1 style="font:normal 32px Georgia,serif">${internal ? "New paid order" : "Thank you for your order"}</h1>
      <p>Order reference <strong>${esc(reference)}</strong></p>
      ${internal ? `<p>Stripe session ${esc(order.sessionId)}. Verify the delivery address is on mainland Great Britain before dispatch.</p>` : ""}
      ${deliveryHold(order) ? (internal
        ? "<p><strong>HOLD before production. Check the delivery postcode with the customer.</strong></p>"
        : "<p>We need to check your delivery address. We’ll contact you before production.</p>") : ""}
      <table style="width:100%;border-collapse:collapse">${itemRows}</table>
      <p>Delivery ${order.amountShippingPence === 0 ? "Free (tracked mainland GB courier)" : esc(formatGbp(order.amountShippingPence))}<br><strong>Total paid (including VAT) ${esc(formatGbp(order.amountTotalPence))}</strong></p>
      ${destination ? `<p><strong>Delivery address</strong><br>${destination}</p>` : ""}
      ${internal && order.customerEmail ? `<p>Customer email ${esc(order.customerEmail)}</p>` : ""}
      ${internal && details.phone ? `<p>Courier phone ${esc(details.phone)}</p>` : ""}
      ${details.orderNote ? `<p><strong>Order note</strong><br>${esc(details.orderNote)}</p>` : ""}
      ${details.petNameReview ? internal
        ? `<p><strong>Confirm this Stripe name update with the customer before printing:</strong> ${esc(details.petNameReview)}</p>`
        : "<p>We’ll contact you to confirm the pet-name update entered at checkout before printing.</p>" : ""}
      <p>${esc(SHOP_COPY.leadTimeNote)} ${esc(SHOP_COPY.notIncludedNote)}</p>
      ${order.items.some((item) => item.personalised) ? "<p>Change-of-mind cancellation ends for personalised surrounds when production begins. Your rights for faulty or damaged goods still apply.</p>" : ""}
      ${order.items.some((item) => !item.personalised) ? `<p>${esc(STANDARD_RETURNS)} Email us to cancel and request a return address or collection. Unless we arrange collection, send the item back within 14 days of telling us. ${esc(RETURN_COLLECTION)}</p><p>${esc(REFUND_TIMING)} We may deduct any loss in value from handling beyond reasonable inspection.</p>
        ${internal ? "" : `<p><strong>Optional cancellation form</strong><br>To ${esc(COMPANY_INFO.legalName)}, ${esc(COMPANY_INFO.registeredOffice)}, ${esc(COMPANY_INFO.supportEmail)}<br>I wish to cancel my order for [items]. Ordered on [date]. Received on [date]. Name and address [details]. Date [date]. Sign if posting.</p>`}` : ""}
      ${internal ? "" : `<p>We cover reasonable return costs for faulty or damaged goods.</p><p>${esc(VAT_INVOICE)}</p>`}
      <p><a href="${SHOP_ORIGIN}/pets/terms">Terms of sale</a> · <a href="${SHOP_ORIGIN}/pets/delivery-returns">Delivery, care and returns</a></p>
      <p style="border-top:1px solid #d8d0c1;padding-top:16px;font-size:13px">${esc(COMPANY_INFO.legalName)} trading as ${esc(COMPANY_INFO.tradingName)}<br>
      ${esc(COMPANY_INFO.registeredOffice)}<br>Company No. ${esc(COMPANY_INFO.companyNumber)} · VAT ${esc(COMPANY_INFO.vatNumber)}<br>
      <a href="mailto:${esc(COMPANY_INFO.supportEmail)}">${esc(COMPANY_INFO.supportEmail)}</a></p>
    </div>
  </div>`;
}

async function sendOrderEmails(order: OrderSummaryResponse, details: FulfilmentDetails) {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key || key.startsWith("re_dummy")) return;
  const resend = new Resend(key);
  const from = process.env.RESEND_FROM_EMAIL || `${COMPANY_INFO.tradingName} <${COMPANY_INFO.supportEmail}>`;
  const notifyRaw = process.env.PETS_ORDERS_NOTIFY_EMAIL || COMPANY_INFO.supportEmail;
  const notifyList = notifyRaw.split(",").map((address) => address.trim()).filter(Boolean);
  const notify = notifyList.length > 1 ? notifyList : notifyList[0] || COMPANY_INFO.supportEmail;
  const reference = order.sessionId.slice(-12).toUpperCase();
  const preview = isOrderPreview();
  const prefix = preview ? "[TEST – DO NOT FULFIL] " : "";
  const render = (internal: boolean) => (preview ? "<p><strong>TEST ONLY — No money taken. Do not print or dispatch.</strong></p>" : "")
    + emailHtml(order, details, reference, internal);
  const messages = [{ from, to: preview ? PREVIEW_INBOX : notify, subject: `${prefix}New Screenery Pets order ${reference}`, html: render(true) }];
  if (order.customerEmail) {
    messages.push({ from, to: preview ? PREVIEW_INBOX : order.customerEmail, subject: `${prefix}Your Screenery Pets order ${reference}`, html: render(false) });
  }
  const { error } = await resend.batch.send(messages, { idempotencyKey: `pets-order/${order.sessionId}` });
  if (error) throw new Error("Resend could not send the order emails");
}

async function logToSheet(order: OrderSummaryResponse, details: FulfilmentDetails) {
  const url = process.env.PETS_ORDERS_SHEET_URL;
  if (!url) return;
  const sheetText = (text: string | null | undefined) => text && /^\s*[=+@-]/.test(text) ? `'${text}` : text ?? null;
  const address = details.shippingAddress;
  const shippingAddress = [address?.line1, address?.line2, address?.state, address?.country]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ") || null;
  const itemNotes = (details.itemNotes ?? [])
    .map((note, index) => note.trim() ? `Item ${index + 1}: ${note.trim()}` : "")
    .filter(Boolean);
  const orderNotes = [
    deliveryHold(order) ? "HOLD before production. Verify mainland delivery with customer." : "",
    details.orderNote?.trim() ? `Order: ${details.orderNote.trim()}` : "",
    ...itemNotes,
  ].filter(Boolean).join(" | ") || null;
  const row = {
    timestamp: order.createdIso, sessionId: order.sessionId, mode: order.mode,
    orderRef: order.sessionId.slice(-12).toUpperCase(),
    customerName: sheetText(order.customerName), customerEmail: sheetText(order.customerEmail),
    shippingName: sheetText(order.shippingName),
    shippingAddress: sheetText(shippingAddress),
    shippingCity: sheetText(order.shippingCity), shippingPostcode: sheetText(order.shippingPostcode),
    phone: sheetText(details.phone ?? null),
    amountSubtotalGbp: order.amountSubtotalPence / 100, amountShippingGbp: order.amountShippingPence / 100,
    amountTotalGbp: order.amountTotalPence / 100, hasPersonalisedItems: order.hasPersonalisedItems,
    ...(details.petNameReview && { petNameReview: sheetText(details.petNameReview) }),
    ...(orderNotes && { orderNotes: sheetText(orderNotes) }),
    itemsSummary: order.items.map((item) => `${item.quantity} × ${item.description}`).join("; "),
    items: order.items.map((item) => ({ ...item, petName: sheetText(item.petName ?? null), breed: sheetText(item.breed ?? null) })),
  };
  const response = await fetch(url, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(row),
    signal: AbortSignal.timeout(10_000),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.ok !== true || result?.success === false) throw new Error("Order sheet did not accept the order");
}

export async function fulfillOrder(order: OrderSummaryResponse, rawEventId?: string, details: FulfilmentDetails = {}): Promise<void> {
  const { sessionId } = order;
  if (isOrderPreview() && order.mode === "stripe" && !sessionId.startsWith("cs_test_")) {
    throw new Error("Preview accepts test orders only");
  }
  if (fulfilled.has(sessionId)) return;
  const pending = inFlight.get(sessionId);
  if (pending) return pending;

  const task = (async () => {
    const local = !process.env.VERCEL;
    if (local && await readStoredOrder(sessionId)) {
      fulfilled.add(sessionId);
      return;
    }
    if (order.mode === "stripe" && order.paymentStatus !== "paid") return;
    if (order.mode === "stripe") {
      // Try both channels, so one outage never hides the order from the other. A failure still returns 500 for a Stripe retry.
      const results = await Promise.allSettled([sendOrderEmails(order, details), logToSheet(order, details)]);
      const failed = ["email", "sheet"].filter((_, index) => results[index].status === "rejected");
      if (failed.length) throw new Error(`Order ${failed.join(" and ")} delivery failed`);
    }
    if (local) {
      await mkdir(".data", { recursive: true, mode: 0o700 });
      await appendFile(ORDER_FILE, `${JSON.stringify({ ...order, rawEventId, petNameReview: details.petNameReview })}\n`, { mode: 0o600 });
    }
    if (order.mode === "demo") demoOrders.set(sessionId, order);
    fulfilled.add(sessionId);
  })();
  inFlight.set(sessionId, task);
  try {
    await task;
  } finally {
    inFlight.delete(sessionId);
  }
}
