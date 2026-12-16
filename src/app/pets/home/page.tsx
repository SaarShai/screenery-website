import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { COLLECTIONS, CHRISTMAS_CUTOFF, RETURN_COLLECTION, STANDARD_RETURNS, COMPANY_INFO, PERSONALISATION_FEE_PENCE, PETS_SIZES, SHOP_COPY, formatGbp } from "@/data/pets-shop";
import { PetsCookieSettings } from "@/components/pets-cookie-banner";
import BedFitHelper from "./_components/bed-fit-helper";
import ConstructionDiagram from "./_components/construction-diagram";
import { careBullets, careNote, personalisationTerms } from "./_components/shop-details";
import ShopClient from "./shop-client";

const title = "Dog & Cat Bed Surrounds and Pet Room Dividers | Screenery Pets";
const description = "Shop printed felt surrounds for dog and cat beds, feeding corners and room dividers. Made in Britain with optional names and free tracked mainland GB delivery.";
const heroImage = {
  url: "/pets/home/lifestyle/01-toile-alcove-home.jpg",
  width: 1536,
  height: 1024,
  alt: "Cavalier King Charles Spaniel asleep on a forest-green velvet bed inside a Toile de Jouy Alcove surround in a sunlit panelled sitting room",
};

export const metadata: Metadata = {
  title,
  description,
  keywords: null,
  alternates: { canonical: "/pets/home" },
  openGraph: { type: "website", siteName: "Screenery", locale: "en_GB", url: "/pets/home", title, description, images: [heroImage] },
  twitter: { card: "summary_large_image", title, description, images: [heroImage.url] },
};

const materialSpecs = [
  ["Material", "24 mm bonded PET felt (2 × 12 mm)"],
  ["Edges", "6 mm bevel on each layer"],
  ["Fill", "Solid felt — no stuffing"],
  ["Print", "Printed both faces"],
  ["Assembly", "Grooved felt hinges. Freestanding without tools or wall fixings."],
] as const;

const orderingNotes = [
  {
    title: "Made to order in Britain",
    detail: ["We aim to dispatch within 2–3 weeks.", SHOP_COPY.christmasCutoffNote].filter(Boolean).join(" "),
  },
  {
    title: "Free tracked GB delivery",
    detail: "Free tracked courier delivery across mainland Great Britain on every order.",
  },
  {
    title: "14-day returns",
    detail: "14-day returns on standard surrounds. For printed names, cancel before production starts.",
  },
] as const;

const questions = [
  {
    question: CHRISTMAS_CUTOFF.enabled ? "How does delivery work, and will it arrive for Christmas?" : "How does delivery work?",
    answer: [
      SHOP_COPY.shippingRegionNote,
      SHOP_COPY.leadTimeNote,
      SHOP_COPY.christmasCutoffNote,
      "Your surround arrives in one protective carton and stands without tools or wall fixings.",
    ].filter(Boolean).join(" "),
  },
  {
    question: "How do 14-day returns work?",
    answer: `${STANDARD_RETURNS} Keep the surround unused apart from reasonable inspection and send it back within 14 days of telling us unless we arrange collection. ${RETURN_COLLECTION} Your statutory rights for faulty or damaged goods under the Consumer Rights Act 2015 always apply.`,
  },
  {
    question: "Can I print my pet’s name, or choose a breed?",
    answer: `Yes. Select Add pet’s name (+${formatGbp(PERSONALISATION_FEE_PENCE)} inc. VAT) on any design and enter up to 18 characters, or choose your dog’s breed on Whole Dog — Breed Edition. ${personalisationTerms}`,
  },
  {
    question: "Which size fits our dog or cat’s bed?",
    answer: `The Alcove (${PETS_SIZES.alcove.priceDisplay}) fits dog or cat beds up to 105 × 75 cm. The Suite (${PETS_SIZES.suite.priceDisplay}) adds space inside for a 40 × 50 cm bowl tray. The Pantry (${PETS_SIZES.pantry.priceDisplay}) frames double-bowl trays up to 58 × 36 cm, and ${PETS_SIZES.threshold.name} (${PETS_SIZES.threshold.priceDisplay}) spans 225 × 95 cm freestanding.`,
    href: "#bed-fit",
    linkLabel: "Check your bed size",
  },
  {
    question: "What is it made of, and how do I care for it?",
    answer: `Each piece is made from two bonded 12 mm layers of solid PET felt (24 mm total), printed on both faces with a 6 mm bevel and no stuffing. ${careNote}`,
  },
  {
    question: "What is included in the box, and where should it sit?",
    answer: `You receive the printed felt format you order. ${SHOP_COPY.notIncludedNote} Images are product visualisations and felt grain varies slightly. Place indoors on a clean, dry floor away from open flames and heaters.`,
  },
];

function ShopFooter() {
  return (
    <footer className="bg-[#120f0c] text-[#f5f0e7]/65">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 text-[13px] md:grid-cols-12 md:px-12">
        <div className="md:col-span-4">
          <Image src="/images/screenery logo.svg" alt="Screenery" width={200} height={41} className="h-6 w-auto" />
          <p className="mt-4 max-w-xs leading-[1.7]">Printed felt pet surrounds, feeding corners and room dividers made to order in Britain.</p>
        </div>
        <div className="md:col-span-4">
          <nav aria-label="Shop information" className="grid grid-cols-2 gap-x-6 gap-y-2 text-[13px]">
            <Link className="inline-flex min-h-10 items-center hover:text-[#f5f0e7]" href="/pets/terms">Terms of sale</Link>
            <Link className="inline-flex min-h-10 items-center hover:text-[#f5f0e7]" href="/pets/delivery-returns">Delivery &amp; returns</Link>
            <Link className="inline-flex min-h-10 items-center hover:text-[#f5f0e7]" href="/pets/home/privacy">Privacy &amp; cookies</Link>
            <Link className="inline-flex min-h-10 items-center hover:text-[#f5f0e7]" href="/pets">For hotels</Link>
            <div className="col-span-2 text-[#f5f0e7]/65 hover:text-[#f5f0e7]"><PetsCookieSettings /></div>
          </nav>
        </div>
        <div className="space-y-2 leading-[1.7] md:col-span-4">
          <p>{SHOP_COPY.visualisationNote} {SHOP_COPY.notIncludedNote}</p>
          <p className="text-xs text-[#f5f0e7]/50">
            {COMPANY_INFO.legalName} · Company {COMPANY_INFO.companyNumber} · VAT {COMPANY_INFO.vatNumber} · {COMPANY_INFO.registeredOffice}
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 md:px-12">
        <div className="flex flex-col justify-between gap-2 border-t border-[#f5f0e7]/10 py-6 text-[12px] sm:flex-row">
          <span>© 2026 Screenery</span>
          <span>www.screenery.design</span>
        </div>
      </div>
    </footer>
  );
}

const shopUrl = "https://www.screenery.design/pets/home";
const catalogue = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  url: shopUrl, name: title, description, inLanguage: "en-GB",
  image: new URL(heroImage.url, shopUrl).href,
  mainEntity: {
    "@type": "ItemList",
    itemListElement: COLLECTIONS.filter(c => c.id !== "all").map((c, index) => ({
      "@type": "ListItem", position: index + 1, name: c.label,
      url: shopUrl + "#" + c.id + "-collection-panel",
    })),
  },
};

export default function PetsHomePage() {
  return (
    <ShopClient footer={<ShopFooter />}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogue).replace(/</g, "\\u003c") }} />
      <section id="object" className="scroll-mt-16 bg-[#ece5d8] py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-12">
          <div className="max-w-2xl">
            <p className="text-[11px] tracking-[0.28em] text-[#2f4170] uppercase">Material &amp; care</p>
            <h2 className="mt-4 font-display text-[34px] leading-[1.05] font-light tracking-[-0.01em] md:text-[52px]">
              Solid felt. One hinged piece.
            </h2>
          </div>

          <ConstructionDiagram />

          <div className="mt-14 grid gap-10 border-t border-[#c6b9a7] pt-12 md:mt-20 md:grid-cols-12 md:gap-12 md:pt-16">
            <div className="md:col-span-5">
              <h3 className="font-display text-[28px] leading-[1.08] font-light md:text-[36px]">Everyday care</h3>
              <ul className="mt-6 space-y-4 text-[15px] leading-[1.7] text-[#47423a]">
                {careBullets.map((item) => (
                  <li key={item} className="flex gap-4">
                    <span aria-hidden="true" className="font-display text-[#2f4170]">—</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[13px] text-[#5f5448]">
                <Link href="/pets/delivery-returns#care" className="font-medium text-[#2f4170] underline underline-offset-4 hover:text-[#1b1915]">
                  Full care &amp; unpacking guide
                </Link>
              </p>
            </div>

            <div className="md:col-span-6 md:col-start-7">
              <h3 className="text-[11px] tracking-[0.28em] text-[#716a5e] uppercase">Materials</h3>
              <dl className="mt-4 divide-y divide-[#c6b9a7] border-y border-[#c6b9a7] text-[14px]">
                {materialSpecs.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-5 gap-4 py-4">
                    <dt className="col-span-2 text-[#716a5e]">{label}</dt>
                    <dd className="col-span-3 text-[#1b1915]">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <BedFitHelper />

      <section aria-labelledby="ordering-heading" className="mx-auto max-w-7xl px-4 py-16 md:px-12 md:py-20">
        <h2 id="ordering-heading" className="text-[11px] tracking-[0.28em] text-[#2f4170] uppercase">Ordering &amp; delivery</h2>
        <div className="mt-8 grid gap-x-8 gap-y-8 md:grid-cols-3">
          {orderingNotes.map((item) => (
            <div key={item.title} className="border-t border-[#1b1915] pt-4">
              <h3 className="font-display text-[26px] leading-tight font-light text-[#1b1915]">{item.title}</h3>
              <p className="mt-2.5 text-[14px] leading-[1.7] text-[#47423a]">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="questions" className="scroll-mt-16 bg-[#ece5d8]">
        <div className="mx-auto max-w-4xl px-4 py-20 md:px-12 md:py-28">
          <div className="text-center">
            <h2 className="font-display text-[30px] leading-[1.08] font-light md:text-[44px]">Questions</h2>
            <p className="mt-3 text-[14px] text-[#47423a]">
              Questions about formats, designs or delivery? Email{" "}
              <a href={`mailto:${COMPANY_INFO.supportEmail}`} className="font-medium text-[#2f4170] underline underline-offset-4 hover:text-[#1b1915]">
                {COMPANY_INFO.supportEmail}
              </a>.
            </p>
          </div>
          <div className="mt-12 border-t border-[#1b1915]/80">
            {questions.map((item, index) => (
              <details key={item.question} open={index === 0} className="group border-b border-[#c6b9a7]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
                  <span className="font-display text-[19px] font-light md:text-[22px]">{item.question}</span>
                  <span aria-hidden="true" className="shrink-0 text-[22px] text-[#2f4170] transition-transform group-open:rotate-45 motion-reduce:transition-none">+</span>
                </summary>
                <p className="max-w-2xl pb-6 text-[15px] leading-[1.8] text-[#47423a]">{item.answer}</p>
                {item.href && item.linkLabel && (
                  <a href={item.href} className="-mt-3 mb-4 inline-flex min-h-11 items-center text-[14px] text-[#2f4170] underline underline-offset-4 hover:text-[#1b1915]">
                    {item.linkLabel}
                  </a>
                )}
              </details>
            ))}
          </div>
        </div>
      </section>
    </ShopClient>
  );
}
