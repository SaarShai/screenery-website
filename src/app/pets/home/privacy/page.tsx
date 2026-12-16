import type { Metadata } from "next";
import Link from "next/link";
import { COMPANY_INFO } from "@/data/pets-shop";

const title = "Privacy & Cookie Notice — Screenery for Pets";
const description = "How Screenery handles online orders, enquiries, optional updates and cookie choices.";

export const metadata: Metadata = {
  title, description,
  openGraph: { title, description },
  twitter: { card: "summary", title, description },
  alternates: { canonical: "/pets/home/privacy" },
};

const support = `mailto:${COMPANY_INFO.supportEmail}`;

export default function PetsPrivacy() {
  return (
    <main className="min-h-screen bg-[#f5f0e7] text-[#1b1915] [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-[#705336] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4">
      <div className="mx-auto max-w-3xl px-6 pb-14 pt-10 sm:px-12 sm:pt-16">
        <nav aria-label="Screenery Pets" className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
          <Link href="/pets/home">Pet surrounds for home</Link>
          <Link href="/pets">Screenery for Pets</Link>
        </nav>
        <h1 className="font-display mt-10 text-balance text-5xl font-light leading-none tracking-tight sm:text-6xl">Privacy &amp; Cookie Notice</h1>
        <p className="mt-5 max-w-prose text-lg leading-relaxed text-[#47423a]">{COMPANY_INFO.legalName}, trading as {COMPANY_INFO.tradingName}, is responsible for personal information collected for the Screenery for Pets shop and interest list.</p>

        <article className="mt-10 space-y-7 border-t border-[#d8d0c1] pt-7 leading-relaxed text-[#47423a] [&_h2]:[font-family:var(--font-display),Georgia,serif] [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:text-[#1b1915]">
          <section>
            <h2>Online orders</h2>
            <p>We use your name, email, delivery address, phone number, order details and any personalisation or notes you provide to fulfil your contract, confirm your order, arrange delivery and handle returns. Stripe processes payment and collects payment details. We never see or store your full card number.</p>
            <p className="mt-3">We use Resend to deliver transactional emails such as order confirmations and share the delivery address, recipient name and phone number with our courier for mainland British delivery. We may use Google Sheets to keep a record of orders and enquiries. These services receive the data they need for those tasks.</p>
          </section>
          <section>
            <h2>Enquiries and optional updates</h2>
            <p>If you contact us about a bespoke surround or join the interest list, we use your email, answers, notes and any campaign information in the link you used to respond and understand demand. We handle enquiries to take the steps you request before ordering and use campaign information in our legitimate interest in understanding how visitors find the shop. We send launch or list updates only if you opt in. You can withdraw consent by contacting us at <a href={support}>{COMPANY_INFO.supportEmail}</a>.</p>
          </section>
          <section>
            <h2>Cookies and browser storage</h2>
            <p>Essential storage can keep your checkout working, help protect it from fraud or remember your cookie choice. Stripe’s hosted checkout can use its own essential payment and security cookies. Optional measurement is off until you agree.</p>
            <p className="mt-3">Analytics only lets Google Analytics measure visits, campaign sources, items added to your bag, checkout starts and purchases. Google receives browser and device information, cookie identifiers, product names, quantities, prices and a coded transaction identifier. We do not send your contact details, pet names or delivery notes to Analytics.</p>
            <p className="mt-3">Allow all cookies also lets Google use advertising click identifiers and conversion data to measure Google Ads. We keep ad personalisation off. Google may process data outside the UK. Read <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from partner sites</a>.</p>
            <p className="mt-3">Google Analytics cookies can last up to two years from your latest visit. Your browser may shorten this period. We use temporary tab storage to avoid counting a purchase twice. To withdraw consent, open Cookie settings in the shop footer and choose Essential only. You can also clear site data in your browser.</p>
          </section>
          <section>
            <h2>How long we keep information</h2>
            <p>We retain paid-order records needed for tax and accounting for six years from the end of the financial year they relate to, or longer where the law requires. We keep waitlist records for up to 12 months, or delete them sooner if you ask us to remove you.</p>
          </section>
          <section>
            <h2>Your UK GDPR rights</h2>
            <p>You can ask to access, correct, erase, restrict or receive a portable copy of your information, and you can object to processing where those rights apply. To make a request or raise a concern, email <a href={support}>{COMPANY_INFO.supportEmail}</a>. You can also complain to the UK Information Commissioner at <a href="https://ico.org.uk/make-a-complaint/">ico.org.uk</a>.</p>
          </section>
        </article>

        <footer className="mt-12 space-y-3 border-t border-[#d8d0c1] pt-5 text-sm leading-relaxed text-[#47423a]">
          <p>{COMPANY_INFO.legalName} trading as {COMPANY_INFO.tradingName}<br />Company No. {COMPANY_INFO.companyNumber} · VAT {COMPANY_INFO.vatNumber}<br />Registered office · {COMPANY_INFO.registeredOffice}</p>
          <p><a href={support}>{COMPANY_INFO.supportEmail}</a></p>
          <nav aria-label="Shop policies" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/pets/terms">Terms of Sale</Link><Link href="/pets/delivery-returns">Delivery, Care &amp; Returns</Link>
          </nav>
        </footer>
      </div>
    </main>
  );
}
