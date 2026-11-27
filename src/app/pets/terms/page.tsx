import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY_INFO, PERSONALISATION_FEE_PENCE, PETS_SIZES, SHOP_COPY, formatGbp } from "@/data/pets-shop";

const title = "Terms of Sale — Screenery for Pets";
const description = "Terms for ordering a Screenery pet surround, including payment, delivery and cancellation rights.";

export const metadata: Metadata = {
  title, description,
  openGraph: { title, description },
  twitter: { card: "summary", title, description },
  alternates: { canonical: "/pets/terms" },
};

const support = `mailto:${COMPANY_INFO.supportEmail}`;

export default function PetsTerms() {
  return (
    <main className="min-h-screen bg-[#f5f0e7] text-[#1b1915] [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-[#705336] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4">
      <div className="mx-auto max-w-3xl px-6 pb-14 pt-10 sm:px-12 sm:pt-16">
        <nav aria-label="Screenery Pets" className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
          <Link href="/pets/home">Pet surrounds for home</Link>
          <Link href="/pets">Screenery for Pets</Link>
        </nav>
        <h1 className="font-display mt-10 text-balance text-5xl font-light leading-none tracking-tight sm:text-6xl">Terms of Sale</h1>
        <p className="mt-5 max-w-prose text-lg leading-relaxed text-[#47423a]">These terms apply when you order a pet surround from {COMPANY_INFO.legalName}, trading as {COMPANY_INFO.tradingName}.</p>

        <article className="mt-10 space-y-7 border-t border-[#d8d0c1] pt-7 leading-relaxed text-[#47423a] [&_h2]:[font-family:var(--font-display),Georgia,serif] [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:text-[#1b1915]">
          <section>
            <h2>About your surround</h2>
            <p>We make each format to order in Britain from two bonded 12 mm layers of PET felt, printed on both faces, with a 6 mm bevel on each layer. The grooved felt hinges let the panels stand without tools or wall fixings. {PETS_SIZES.alcove.name}, {PETS_SIZES.suite.name} and {PETS_SIZES.compact.name} frame a pet bed, {PETS_SIZES.pantry.name} frames a feeding corner and the {PETS_SIZES.threshold.name} divides a room. {SHOP_COPY.notIncludedNote} The images are product visualisations. Colour and grain vary slightly in the felt. For cleaning, see <Link href="/pets/delivery-returns#care">our care guide</Link>.</p>
          </section>
          <section>
            <h2>Prices and payment</h2>
            <p>Prices are in pounds sterling and include UK VAT at 20%. Optional pet-name personalisation costs {formatGbp(PERSONALISATION_FEE_PENCE)} per surround and is added to the format price. Tracked courier delivery across mainland Great Britain is free on every order, and the full total is shown before you pay. Stripe processes payment securely and shows eligible methods, which can include cards, Apple Pay and Google Pay.</p>
          </section>
          <section>
            <h2>Delivery</h2>
            <p>We deliver free by tracked courier to mainland Great Britain on every order at launch. We aim to dispatch your surround within two to three weeks. See <Link href="/pets/delivery-returns">Delivery, Care &amp; Returns</Link> for courier and unpacking details.</p>
          </section>
          <section id="cancellation">
            <h2>14-day money-back guarantee (standard orders)</h2>
            <p>For a standard, unpersonalised surround, you can cancel for any reason within 14 calendar days starting the day after delivery. Email <a href={support}>{COMPANY_INFO.supportEmail}</a> or write to the registered office below. A clear statement that you wish to cancel is sufficient.</p>
            <p className="mt-3">Send the surround back within 14 days of telling us. Please keep it unused apart from reasonable inspection, and reuse the original protective carton if available. You pay the direct return courier cost where we disclosed it before purchase. We may deduct loss in value caused by handling beyond what is needed to inspect it.</p>
            <p className="mt-3">We refund the cancelled goods and, if you cancel the whole order, the original standard delivery charge. We refund within 14 days of receiving the goods back or receiving evidence you sent them, whichever comes first.</p>
            <details className="mt-4 border-y border-[#d8d0c1] py-3">
              <summary className="cursor-pointer font-medium focus-visible:outline-2 focus-visible:outline-offset-4">Optional cancellation form</summary>
              <div className="mt-3 space-y-2">
                <p>Send to {COMPANY_INFO.legalName}, {COMPANY_INFO.registeredOffice}, or <a href={support}>{COMPANY_INFO.supportEmail}</a>.</p>
                <p>I give notice that I wish to cancel my contract for the following goods [describe the goods].</p>
                <p>Ordered on [date]. Received on [date]. My name and address [name and address]. Date [date]. Sign if sending on paper.</p>
              </div>
            </details>
          </section>
          <section>
            <h2>Cancelling a personalised order</h2>
            <p>Surrounds printed with your pet’s name, made with custom breed artwork or commissioned to your specifications are exempt from the statutory change-of-mind cancellation right under <a href="https://www.legislation.gov.uk/uksi/2013/3134/regulation/28">Regulation 28(1)(b) of the Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013</a>. If you change your mind, contact us before production starts and we’ll cancel the personalised item. Once production starts, the item can no longer be cancelled for a change of mind.</p>
          </section>
          <section>
            <h2>Faulty or damaged goods</h2>
            <p>Your rights under the <a href="https://www.legislation.gov.uk/ukpga/2015/15/part/1/chapter/2">Consumer Rights Act 2015</a> apply to every surround. If yours arrives damaged, is faulty or differs from its description, contact us. We’ll provide the remedy you’re entitled to, such as a repair, replacement or refund, and cover reasonable return courier costs.</p>
          </section>
          <section>
            <h2>Governing law</h2>
            <p>The laws of England and Wales govern these terms. You retain the mandatory consumer protections and access to courts that apply where you live.</p>
          </section>
        </article>

        <footer className="mt-12 space-y-3 border-t border-[#d8d0c1] pt-5 text-sm leading-relaxed text-[#47423a]">
          <p>{COMPANY_INFO.legalName} trading as {COMPANY_INFO.tradingName}<br />Company No. {COMPANY_INFO.companyNumber} · VAT {COMPANY_INFO.vatNumber}<br />Registered office · {COMPANY_INFO.registeredOffice}</p>
          <p><a href={support}>{COMPANY_INFO.supportEmail}</a></p>
          <nav aria-label="Shop policies" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/pets/delivery-returns">Delivery, Care &amp; Returns</Link><Link href="/pets/home/privacy">Privacy &amp; Cookies</Link>
          </nav>
        </footer>
      </div>
    </main>
  );
}
