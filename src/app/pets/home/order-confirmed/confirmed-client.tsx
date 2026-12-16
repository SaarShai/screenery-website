"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { COMPANY_INFO, DOG_BREEDS, SHOP_COPY, deliveryPostcodeError, formatGbp, type OrderSummaryResponse } from "@/data/pets-shop";
import { measurePaidOrder } from "@/lib/pets-shop/measurement";
import { clearBag } from "../_components/cart-drawer";
import { careNote, primaryButton, smallLabel } from "../_components/shop-details";

function clearPaidBag(sessionId: string) {
  const key = `screenery-pets-confirmed:${sessionId}`;
  try {
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "paid");
  } catch {
    // A paid order also clears the bag when session storage is unavailable.
  }
  clearBag();
}

export default function ConfirmedClient({ sessionId }: { sessionId: string }) {
  const [summary, setSummary] = useState<OrderSummaryResponse | null>(null);
  const [error, setError] = useState(false);
  const paid = summary?.paymentStatus === "paid";

  useEffect(() => {
    if (!sessionId) return;
    const controller = new AbortController();

    async function loadOrder() {
      try {
        const response = await fetch(`/api/pets-checkout?session_id=${encodeURIComponent(sessionId)}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Order lookup failed");
        const order: OrderSummaryResponse = await response.json();
        if (!Array.isArray(order?.items) || order.sessionId !== sessionId) throw new Error("Invalid order summary");
        if (controller.signal.aborted) return;
        if (order.paymentStatus === "paid") clearPaidBag(sessionId);
        setSummary(order);
        void measurePaidOrder(order);
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }

    void loadOrder();
    return () => controller.abort();
  }, [sessionId]);

  const location = [summary?.shippingCity, summary?.shippingPostcode].filter(Boolean).join(" ");
  const customer = summary?.customerName?.trim().split(/\s+/)[0];
  const shipping = [summary?.shippingName, location].filter(Boolean);

  return (
    <article className="border border-[#d8d0c1] bg-[#faf7f1] p-5 sm:p-10">
      {paid && <Check className="mb-4 text-[#2f4170]" size={28} strokeWidth={1.5} aria-hidden="true" />}
      <h1 className="font-display text-4xl leading-none font-light tracking-[-0.03em] sm:text-6xl">
        {paid ? <>Thank you{customer ? `, ${customer}` : ""}.</> : "Your Screenery order"}
      </h1>
      <div role="status" className="mt-4 text-sm leading-relaxed text-[#514638]">
        {!sessionId && "This page opens from your checkout confirmation link. You can return to the shop or contact us for help with an order."}
        {sessionId && !summary && !error && "We’re checking your checkout details…"}
        {error && "We couldn’t retrieve your order. Reopen the link from checkout or contact us with your order reference."}
        {summary && !paid && (summary.status === "expired"
          ? "This checkout session has expired. You can return to the shop to start again."
          : "Payment is awaiting confirmation. Check this page again shortly or contact us with your order reference.")}
        {paid && (summary.mode === "demo"
          ? "This preview shows how your order details will appear after checkout."
          : deliveryPostcodeError(summary.shippingPostcode)
          ? "We’ve received your payment. We’ll contact you to check the delivery address before production."
          : "We’ve received your order and will make your surround to your chosen specification.")}
      </div>

      {summary?.mode === "demo" && (
        <p className="mt-5 border border-[#b3a693] bg-[#ece5d8] px-4 py-3 text-sm font-medium text-[#514638]">Preview / Test Checkout — no card was charged.</p>
      )}

      {sessionId && (summary || error) && (
        <div className="mt-6 border-y border-[#d8d0c1] py-4">
          <p className={`${smallLabel} text-[#2f4170]`}>Order reference</p>
          <p className="mt-1 text-sm break-all">{sessionId.slice(-12).toUpperCase()}</p>
        </div>
      )}

      {summary && (
        <>
          <ul className="divide-y divide-[#d8d0c1]">
            {summary.items.map((item, index) => (
              <li key={index} className="flex flex-wrap items-start justify-between gap-x-5 gap-y-2 py-4">
                <div>
                  <p className="font-display text-2xl leading-tight">{item.designName ?? item.description}</p>
                  <p className="mt-1 text-sm text-[#514638]">{[item.sizeName, item.colorwayLabel, `Qty ${item.quantity}`].filter(Boolean).join(" · ")}</p>
                  <p className="text-sm text-[#514638]">{item.personalised ? `Personalised · Pet’s name to print: ${item.petName}` : "Standard"}</p>
                  {item.breed && <p className="text-sm text-[#514638]">Breed: {item.breed === DOG_BREEDS.at(-1) ? "Other breed" : item.breed}</p>}
                </div>
                <div className="text-right text-sm tabular-nums">
                  <p className="font-medium">{formatGbp(item.amountTotalPence)}</p>
                  {item.quantity > 1 && <p className="text-xs text-[#514638]">{formatGbp(item.unitAmountPence)} each</p>}
                </div>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 border-y border-[#d8d0c1] py-4 text-sm tabular-nums">
            <div className="flex justify-between gap-4"><dt>Items subtotal (inc. VAT)</dt><dd>{formatGbp(summary.amountSubtotalPence)}</dd></div>
            <div className="flex justify-between gap-4"><dt>Tracked courier</dt><dd>{summary.amountShippingPence === 0 ? "Free" : formatGbp(summary.amountShippingPence)}</dd></div>
            <div className="flex items-baseline justify-between gap-4"><dt className="font-medium">{paid ? "Total paid (inc. VAT)" : "Order total (inc. VAT)"}</dt><dd className="font-display text-3xl">{formatGbp(summary.amountTotalPence)}</dd></div>
          </dl>
          {shipping.length > 0 && (
            <div className="mt-5">
              <p className={`${smallLabel} text-[#2f4170]`}>Delivery to</p>
              <p className="mt-1 text-sm">{shipping.join(" · ")}</p>
            </div>
          )}
        </>
      )}

      {paid && (
        <div className="mt-5 space-y-2 bg-[#ece5d8] px-4 py-3 text-sm leading-relaxed text-[#514638]">
          <p className="font-medium">{SHOP_COPY.leadTimeNote}</p>
          <p>{careNote}</p>
        </div>
      )}
      <p className="mt-6 text-sm leading-relaxed text-[#514638]">For help with your order, email <a className="font-medium text-[#2f4170] underline underline-offset-4" href={`mailto:${COMPANY_INFO.supportEmail}`}>{COMPANY_INFO.supportEmail}</a>.</p>
      <Link href="/pets/home" className={`${primaryButton} mt-4`}>Back to Screenery Pets <ArrowRight size={16} aria-hidden="true" /></Link>
    </article>
  );
}
