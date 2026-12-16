import { fulfillOrder } from "@/lib/pets-shop/orders";
import { checkoutMode, getStripeOrder, STRIPE_SESSION_ID, StripeRequestError, verifyStripeWebhookSignature } from "@/lib/pets-shop/stripe";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret || checkoutMode() !== "stripe") {
    return Response.json({ error: "Stripe webhook is unavailable." }, { status: 503 });
  }
  const rawBody = await request.text();
  if (!verifyStripeWebhookSignature(rawBody, request.headers.get("stripe-signature"), secret)) {
    return Response.json({ error: "Invalid Stripe signature." }, { status: 400 });
  }

  let event: { id?: string; type?: string; data?: { object?: { id?: string; payment_status?: string } } };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid Stripe event." }, { status: 400 });
  }

  const session = event?.data?.object;
  if ((event?.type === "checkout.session.completed" || event?.type === "checkout.session.async_payment_succeeded")
    && session?.payment_status === "paid" && typeof session.id === "string" && STRIPE_SESSION_ID.test(session.id)) {
    try {
      const found = await getStripeOrder(session.id);
      if (found?.order.paymentStatus === "paid") {
        if (!found.order.items.length) throw new Error("Paid order has no line items");
        await fulfillOrder(found.order, event.id, found.details);
      }
    } catch (error) {
      console.error("Pets order fulfilment failed", error instanceof StripeRequestError ? error.status : error instanceof Error ? error.message : undefined);
      return Response.json({ error: "Order fulfilment will be retried." }, { status: 500 });
    }
  }

  return Response.json({ received: true });
}
