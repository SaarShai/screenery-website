import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { COMPANY_INFO, LAUNCH_OFFER, PERSONALISATION_FEE_PENCE, PETS_SIZES, SHOP_COPY, formatGbp } from "@/data/pets-shop";
import { PetsCookieSettings } from "@/components/pets-cookie-banner";
import BedFitHelper from "./_components/bed-fit-helper";
import BespokeModal from "./_components/bespoke-modal";
import {
  careNote,
  heading,
  personalisationTerms,
  PriceNotes,
  primaryButton,
  secondaryButton,
  shell,
  shippingSurcharge,
  smallLabel,
} from "./_components/shop-details";
import ShopClient from "./shop-client";

const title = "Screenery Pets | Printed felt surrounds and room dividers";
const description = "Printed felt bed surrounds, feeding corners and room dividers made to order in Britain, with free tracked mainland GB delivery and optional pet-name personalisation.";
const heroImage = {
  url: "/pets/home/room-toile.jpg",
  width: 1672,
  height: 941,
  alt: "A blue Toile de Jouy felt surround framing a dog bed in a warm, panelled room",
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/pets/home" },
  openGraph: { type: "website", siteName: "Screenery", url: "/pets/home", title, description, images: [heroImage] },
  twitter: { card: "summary_large_image", title, description, images: [heroImage.url] },
};

const construction = [
  {
    image: "/pets/hotel/detail-edge-toile.jpg",
    title: "Two layers of printed felt",
    alt: "Close-up of the bevelled edge of a Toile de Jouy felt panel",
    description: "Two bonded 12 mm layers of PET felt make a 24 mm solid panel. Both faces are printed, and each layer has a 6 mm bevel.",
  },
  {
    image: "/pets/hotel/detail-corner-toile.jpg",
    title: "Grooved felt hinges",
    alt: "Grooved hinge where two printed felt panels meet",
    description: "Grooved felt hinges let the panels stand freely without tools, brackets or wall fixings.",
  },
  {
    image: "/pets/hotel/detail-toppers-toile.jpg",
    title: "Three slot-in toppers",
    alt: "Printed felt toppers fitted along the top of a panel",
    description: "The Alcove, Suite and Compact bed surrounds come with three toppers that slot in perpendicular to the panel. Pet-name printing is optional.",
  },
];

const guarantees = [
  {
    title: "Free tracked GB delivery",
    detail: "Free tracked courier delivery on every order to mainland Great Britain.",
  },
  {
    title: "14-day money-back guarantee",
    detail: "Return standard surrounds within 14 days of delivery. Personalised names, custom breeds and bespoke surrounds are exempt once production starts.",
  },
  {
    title: "Made to order in Britain",
    detail: `${SHOP_COPY.leadTimeNote} ${SHOP_COPY.christmasCutoffNote}`,
  },
];

const questions = [
  [
    "How does delivery work, and will it arrive for Christmas?",
    `${SHOP_COPY.shippingRegionNote} ${SHOP_COPY.leadTimeNote} ${SHOP_COPY.christmasCutoffNote} Your surround arrives in one protective carton and stands without tools or wall fixings.`,
  ],
  [
    "How does the 14-day money-back guarantee work?",
    "For standard, unpersonalised surrounds, you can cancel for any reason within 14 calendar days starting the day after delivery. Keep the surround unused apart from reasonable inspection and send it back within 14 days of telling us (direct return courier cost applies; see Delivery & Returns). Your statutory rights for faulty or damaged goods under the Consumer Rights Act 2015 always apply.",
  ],
  [
    "Can I print my pet’s name, or choose a custom breed?",
    `Yes. Tick pet-name personalisation (+${formatGbp(PERSONALISATION_FEE_PENCE)} inc. VAT) and enter up to 18 characters, or choose your dog’s breed on Whole Dog — Breed Edition. ${personalisationTerms}`,
  ],
  [
    "Which size fits our dog or cat’s bed?",
    `Compact (${PETS_SIZES.compact.priceDisplay}) fits beds up to 65 × 50 cm for cats and small dogs. Alcove (${PETS_SIZES.alcove.priceDisplay}) fits beds up to 105 × 75 cm. Suite (${PETS_SIZES.suite.priceDisplay}) adds space inside for a 40 × 50 cm bowl tray. Pantry (${PETS_SIZES.pantry.priceDisplay}) frames double-bowl trays up to 58 × 36 cm, and Divider (${PETS_SIZES.threshold.priceDisplay}) spans 225 × 95 cm freestanding.`,
  ],
  [
    "What is it made of, and how do I care for it?",
    `Each piece is made from two bonded 12 mm layers of solid PET felt (24 mm total), printed on both faces with a 6 mm bevel and no stuffing. ${careNote}`,
  ],
  [
    "What is included in the box, and where should it sit?",
    `You receive the printed felt format you order (Alcove, Suite and Compact include three slot-in felt toppers). ${SHOP_COPY.notIncludedNote} Images are product visualisations and felt grain varies slightly. Place indoors on a clean, dry floor away from open flames and heaters.`,
  ],
];

function Hero() {
  return (
    <>
      <section className={`${shell} grid gap-7 pt-8 pb-10 sm:pt-10 sm:pb-12 lg:grid-cols-[.85fr_1.15fr] lg:items-center lg:gap-10 lg:pt-12 lg:pb-14 xl:gap-14`}>
        <div className="min-w-0">
          <h1 className="max-w-[19ch] font-display text-[clamp(2.25rem,9vw,2.75rem)] leading-[.99] font-light tracking-[-0.035em] text-balance lg:max-w-[13ch] lg:text-[clamp(2.65rem,5.2vw,5.2rem)]">
            A room of their own, <em className="text-[#2f4170]">around the bed they already have.</em>
          </h1>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#514638] sm:text-base">Printed felt bed surrounds, feeding corners and room dividers, made to order in Britain.</p>
          {LAUNCH_OFFER.enabled && (
            <p className="mt-4 border border-[#c6b9a7] bg-[#ece5d8] px-3 py-2 text-xs leading-relaxed text-[#2f4170] sm:text-sm">
              <strong className="font-medium">{LAUNCH_OFFER.badge}:</strong> {LAUNCH_OFFER.detail}
            </p>
          )}
          <div className="mt-5 border-t border-[#d8d0c1] pt-4 sm:mt-6">
            <p className="font-display text-3xl leading-none">From {PETS_SIZES.pantry.priceDisplay}</p>
            <p className="mt-2 text-sm leading-relaxed text-[#514638]">Pantry {PETS_SIZES.pantry.priceDisplay} · Compact {PETS_SIZES.compact.priceDisplay} · Alcove &amp; Suite {PETS_SIZES.alcove.priceDisplay} · {PETS_SIZES.threshold.name} {PETS_SIZES.threshold.priceDisplay} · Optional pet-name personalisation <span className="whitespace-nowrap">+{formatGbp(PERSONALISATION_FEE_PENCE)}</span></p>
            <div className="mt-2"><PriceNotes /></div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap">
            <a href="#collection" className={`${primaryButton} max-sm:px-2 max-sm:text-[13px]`}>Shop festive &amp; all designs <ArrowRight size={16} aria-hidden="true" className="hidden sm:block" /></a>
            <a href="#personalise" className={`${secondaryButton} max-sm:px-2 max-sm:text-[13px]`}>Personalise yours</a>
          </div>
        </div>
        <figure className="min-w-0">
          <div className="relative aspect-[4/3] overflow-hidden bg-[#ece5d8] sm:aspect-[16/10] lg:aspect-[4/3]">
            <Image
              src={heroImage.url}
              alt={heroImage.alt}
              fill
              sizes="(min-width: 1360px) 700px, (min-width: 1024px) 56vw, 100vw"
              preload
              className="object-cover object-[43%_50%]"
            />
          </div>
          <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[#d8d0c1] py-2.5 text-xs text-[#5f5448]">
            <span className={smallLabel}>Toile de Jouy</span>
            <span>Product visualisation. {SHOP_COPY.notIncludedNote}</span>
          </figcaption>
        </figure>
      </section>
      <section aria-label="Customer guarantees" className="border-t border-[#d8d0c1] bg-[#faf7f1] py-6">
        <dl className={`${shell} grid gap-5 md:grid-cols-3 md:gap-8`}>
          {guarantees.map((item) => (
            <div key={item.title} className="border-t border-[#d8d0c1] pt-3 md:border-t-0 md:pt-0">
              <dt className="font-display text-xl font-light text-[#1a1714]">{item.title}</dt>
              <dd className="mt-1 text-xs leading-relaxed text-[#514638] sm:text-sm">{item.detail}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}

function ShopFooter() {
  return (
    <footer className="border-t border-[#d8d0c1] bg-[#ece5d8] py-9">
      <div className={shell}>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <Link href="/pets/home" className="inline-flex min-h-11 items-center">
            <Image src="/images/screenery-logo-dark.svg" alt="Screenery Pets" width={200} height={41} className="h-6 w-auto" />
          </Link>
          <nav aria-label="Shop information" className="flex flex-wrap items-center gap-x-5 text-sm font-medium text-[#473d31]">
            <Link className="inline-flex min-h-11 items-center hover:underline" href="/pets">For hotels</Link>
            <Link className="inline-flex min-h-11 items-center hover:underline" href="/pets/terms">Terms of sale</Link>
            <Link className="inline-flex min-h-11 items-center hover:underline" href="/pets/delivery-returns">Delivery &amp; returns</Link>
            <Link className="inline-flex min-h-11 items-center hover:underline" href="/pets/home/privacy">Privacy &amp; cookies</Link>
            <PetsCookieSettings />
          </nav>
        </div>
        <p className="mt-3 border-t border-[#d8d0c1] pt-4 text-xs leading-relaxed text-[#5f5448]">
          {COMPANY_INFO.legalName} · Company {COMPANY_INFO.companyNumber} · Registered office: {COMPANY_INFO.registeredOffice} · VAT {COMPANY_INFO.vatNumber}
        </p>
      </div>
    </footer>
  );
}

export default function PetsHomePage() {
  return (
    <ShopClient hero={<Hero />} footer={<ShopFooter />}>
      <section id="object" className={`${shell} scroll-mt-12 py-16 md:scroll-mt-0 md:py-24`}>
        <div className="grid gap-4 lg:grid-cols-2 lg:items-end">
          <h2 className={heading}>Material &amp; <em className="text-[#2f4170]">care.</em></h2>
          <p className="max-w-lg leading-relaxed text-[#5f5448]">Two bonded 12 mm layers of solid PET felt (24 mm total), printed on both sides so the pattern faces both room and bed.</p>
        </div>
        <div className="mt-8 grid gap-7 sm:grid-cols-3 sm:gap-4 lg:gap-6">
          {construction.map(({ image, title, alt, description }) => (
            <figure key={image}>
              <div className="relative aspect-[4/3] overflow-hidden bg-[#ece5d8]">
                <Image src={image} alt={alt} fill sizes="(min-width: 640px) 32vw, 100vw" className="object-cover" />
              </div>
              <figcaption className="pt-3">
                <h3 className="font-display text-2xl leading-tight font-light">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5f5448]">{description}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-10 grid gap-6 border-y border-[#d8d0c1] py-6 md:grid-cols-2 md:gap-10">
          <div>
            <h3 className="font-display text-2xl font-light">Solid felt specification</h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#514638]">
              <li>24 mm total wall (two bonded 12 mm PET felt layers), no stuffing or loose fill.</li>
              <li>6 mm 45° bevel on each layer along the top and sides.</li>
              <li>Grooved felt hinges stand freely on clean, dry indoor floors without fixings.</li>
            </ul>
          </div>
          <div>
            <h3 className="font-display text-2xl font-light">Everyday care</h3>
            <p className="mt-3 text-sm leading-relaxed text-[#514638]">{careNote}</p>
            <p className="mt-2 text-xs text-[#5f5448]">Keep away from open flames and heaters. <Link href="/pets/delivery-returns#care" className="font-medium text-[#2f4170] underline underline-offset-4">Full care &amp; unpacking guide</Link>.</p>
          </div>
        </div>
      </section>

      <BedFitHelper />

      <section id="bespoke" className="scroll-mt-12 bg-[#ece5d8] py-16 md:scroll-mt-0 md:py-24">
        <div className={`${shell} grid items-center gap-7 lg:grid-cols-[1.15fr_.85fr] lg:gap-16`}>
          <figure>
            <div className="relative aspect-[16/10] overflow-hidden bg-[#d8d0c1]">
              <Image src="/pets/hotel/room-bespoke-alcove.jpg" alt="Example of a bespoke pet-bed surround illustrated with a country house" fill sizes="(min-width: 1024px) 53vw, 100vw" className="object-cover" />
            </div>
            <figcaption className="mt-2 text-xs text-[#5f5448]">Bespoke Alcove · Product visualisation</figcaption>
          </figure>
          <div>
            <h2 className={heading}>Bespoke for <em className="text-[#2f4170]">your home.</em></h2>
            <p className="mt-4 max-w-md leading-relaxed text-[#514638]">Commission a surround drawn for your room, from a favourite view to the colours and details of your home.</p>
            <div className="my-5 border-y border-[#c6b9a7] py-3">
              <p className="font-display text-3xl">{SHOP_COPY.bespokePriceDisplay}</p>
              <p className="mt-1 text-xs text-[#5f5448]">{SHOP_COPY.vatIncludedNote} {shippingSurcharge}.</p>
            </div>
            <BespokeModal />
          </div>
        </div>
      </section>

      <section id="questions" className={`${shell} grid scroll-mt-12 gap-6 py-16 md:scroll-mt-0 md:py-24 lg:grid-cols-[.72fr_1.28fr] lg:gap-20`}>
        <div>
          <h2 className={heading}>Common <em className="text-[#2f4170]">questions.</em></h2>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#514638]">Free tracked delivery across mainland Great Britain, 14-day returns on standard surrounds, and personalisation details.</p>
          <a href={`mailto:${COMPANY_INFO.supportEmail}`} className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-[#2f4170] underline underline-offset-4">{COMPANY_INFO.supportEmail}</a>
        </div>
        <div className="divide-y divide-[#d8d0c1] border-y border-[#d8d0c1]">
          {questions.map(([question, answer]) => (
            <details key={question} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-5 py-3 font-display text-xl font-light [&::-webkit-details-marker]:hidden">
                {question}
                <Plus size={20} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-[#2f4170] transition-transform group-open:rotate-45 motion-reduce:transition-none" />
              </summary>
              <p className="max-w-[68ch] pb-4 text-sm leading-relaxed text-[#5f5448]">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </ShopClient>
  );
}
