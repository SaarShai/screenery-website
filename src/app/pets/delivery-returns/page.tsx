import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY_INFO, DELIVERY_EXCLUSIONS, RETURN_COLLECTION, STANDARD_RETURNS, REFUND_TIMING, PERSONALISATION_FEE_PENCE, SHOP_COPY, formatGbp } from "@/data/pets-shop";
import { gbShippingPence } from "@/lib/pets-shop/stripe";

const title = "Delivery, Care & Returns — Screenery for Pets";
const description = "How your made-to-order Screenery pet surround is delivered, how to care for it and how to arrange a return.";

export const metadata: Metadata = {
  title, description,
  openGraph: { title, description },
  twitter: { card: "summary", title, description },
  alternates: { canonical: "/pets/delivery-returns" },
};

export const dynamic = "force-dynamic";
const support = `mailto:${COMPANY_INFO.supportEmail}`;

export default function PetsDeliveryReturns() {
  const shippingPence = gbShippingPence();
  return (
    <main className="min-h-screen bg-[#f5f0e7] text-[#1b1915] [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-[#705336] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4">
      <div className="mx-auto max-w-3xl px-6 pb-14 pt-10 sm:px-12 sm:pt-16">
        <nav aria-label="Screenery Pets" className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
          <Link href="/pets/home">Pet surrounds for home</Link>
          <Link href="/pets">Screenery for Pets</Link>
        </nav>
        <h1 className="font-display mt-10 text-balance text-5xl font-light leading-none tracking-tight sm:text-6xl">Delivery, Care &amp; Returns</h1>
        <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <a href="#delivery">Delivery</a><a href="#returns">Returns</a><a href="#care">Care</a>
        </nav>

        <article className="mt-9 space-y-7 border-t border-[#d8d0c1] pt-7 leading-relaxed text-[#47423a] [&_h2]:[font-family:var(--font-display),Georgia,serif] [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:text-[#1b1915] [&_h3]:mt-4 [&_h3]:font-semibold">
          <section id="delivery">
            <h2>Delivery and unpacking</h2>
            <p>We make your surround to order in Britain and aim to dispatch it within <strong>two to three weeks</strong>. {shippingPence === 0
              ? <>Tracked courier delivery across mainland Great Britain is <strong>free on every order</strong>.</>
              : <>Tracked courier delivery to mainland Great Britain costs <strong>{formatGbp(shippingPence)}</strong> per order. You’ll see the delivery charge before payment.</>}</p>
            <p className="mt-3">{DELIVERY_EXCLUSIONS}</p>
            <p className="mt-3">Your surround arrives as one hinged piece in a protective carton and stands without tools or wall fixings. {SHOP_COPY.notIncludedNote} Keep the carton if you can, in case you need to send the surround back.</p>
          </section>
          <section id="returns">
            <h2>Cancellations and returns</h2>
            <h3>Standard surrounds</h3>
            <p>{STANDARD_RETURNS}</p>
            <ol className="mt-2 list-decimal space-y-2 pl-5 marker:font-medium">
              <li>Email <a href={support}>{COMPANY_INFO.supportEmail}</a> to cancel. Please include your order reference and tell us which items you want to return. You can use our <Link href="/pets/terms#cancellation">optional cancellation form</Link>.</li>
              <li>Repack the surround securely, using the original protective carton if available. You can inspect it as you would in a shop. Please keep it unused beyond that inspection.</li>
              <li>Unless we arrange collection, return it within 14 days of telling us. {RETURN_COLLECTION} Email us to book collection or request the return address. Keep your proof of sending.</li>
            </ol>
            <p className="mt-3">We refund the returned items and the original standard delivery charge if you cancel the whole order. {REFUND_TIMING}</p>
            <h3>Personalised surrounds</h3>
            <p className="mt-2">Pet-name printing is optional and costs {formatGbp(PERSONALISATION_FEE_PENCE)} per surround including VAT. Surrounds with a printed name or a separately commissioned design are exempt from statutory change-of-mind cancellation under Regulation 28(1)(b) of the Consumer Contracts Regulations 2013. Email us with your order reference to cancel before production starts. Your rights for faulty or damaged goods under the Consumer Rights Act 2015 still apply.</p>
            <h3>Transit damage or a fault</h3>
            <p className="mt-2">If your surround arrives damaged, please email us within 48 hours if possible, with photos of the carton and the damage and your order reference. You retain your statutory rights after 48 hours. We’ll arrange the appropriate repair, replacement or refund and cover reasonable return costs.</p>
          </section>
          <section id="care">
            <h2>Caring for printed PET felt</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>Use indoors on a clean, dry floor.</li>
              <li>Lift loose dust or pet hair with a soft brush or a vacuum with a soft attachment.</li>
              <li>Blot spills and spot-clean with a soft, lightly damp cloth. Let the felt air-dry. Avoid soaking, abrasive brushes and harsh cleaners.</li>
              <li>Keep the surround out of washing machines and away from dry cleaning.</li>
            </ul>
          </section>
        </article>

        <footer className="mt-12 space-y-3 border-t border-[#d8d0c1] pt-5 text-sm leading-relaxed text-[#47423a]">
          <p>{COMPANY_INFO.legalName} trading as {COMPANY_INFO.tradingName}<br />Company No. {COMPANY_INFO.companyNumber} · VAT {COMPANY_INFO.vatNumber}<br />Registered office · {COMPANY_INFO.registeredOffice}</p>
          <p><a href={support}>{COMPANY_INFO.supportEmail}</a></p>
          <nav aria-label="Shop policies" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/pets/terms">Terms of Sale</Link><Link href="/pets/home/privacy">Privacy &amp; Cookies</Link>
          </nav>
        </footer>
      </div>
    </main>
  );
}
