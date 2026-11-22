import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { COMPANY_INFO, PERSONALISATION_FEE_PENCE, PETS_SIZES, SHOP_COPY, formatGbp } from "@/data/pets-shop";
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
  shippingPrice,
  shippingSurcharge,
  smallLabel,
} from "./_components/shop-details";
import ShopClient from "./shop-client";

const title = "Screenery Pets | Printed felt surrounds and room dividers";
const description = "Printed felt bed surrounds, feeding corners and room dividers made to order in Britain, with optional pet-name personalisation.";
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
    description: "Two bonded 12 mm layers of PET felt make a 24 mm panel. Both faces are printed, and each layer has a 6 mm bevel.",
  },
  {
    image: "/pets/hotel/detail-corner-toile.jpg",
    title: "Grooved felt hinges",
    alt: "Grooved hinge where two printed felt panels meet",
    description: "Grooved felt hinges let the panels stand without tools, brackets or wall fixings.",
  },
  {
    image: "/pets/hotel/detail-toppers-toile.jpg",
    title: "Three slot-in toppers",
    alt: "Printed felt toppers fitted along the top of a panel",
    description: "The bed surrounds come with three toppers that slot in perpendicular to the panel. Pet-name printing is optional.",
  },
];

const questions = [
  ["When will my surround arrive?", `${SHOP_COPY.leadTimeNote} ${SHOP_COPY.shippingRegionNote} Delivery costs ${shippingPrice} per order.`],
  ["What comes with the surround?", `You receive the printed felt format you order. The Alcove, Suite and Compact also come with three slot-in toppers. ${SHOP_COPY.notIncludedNote} The images are product visualisations.`],
  ["Is it for cats as well as dogs?", "Yes. The Compact is sized for cats and smaller dogs. The Alcove and Suite accommodate larger beds. Measure the bed you have and use the fit guide above."],
  ["Can I print my pet’s name?", "Yes. Tick the personalised option on any design (+£65, inc. VAT) and enter your pet's name at checkout. Leave it unticked for a standard unpersonalised surround."],
  ["How do I clean the felt?", careNote],
  ["Can I cancel or return my order?", personalisationTerms],
];

function Hero() {
  return (
    <section className={`${shell} grid gap-7 pt-8 pb-10 sm:pt-10 sm:pb-12 lg:grid-cols-[.85fr_1.15fr] lg:items-center lg:gap-10 lg:pt-12 lg:pb-14 xl:gap-14`}>
      <div className="min-w-0">
        <h1 className="max-w-[19ch] font-display text-[clamp(2.25rem,9vw,2.75rem)] leading-[.99] font-light tracking-[-0.035em] text-balance lg:max-w-[13ch] lg:text-[clamp(2.65rem,5.2vw,5.2rem)]">
          A room of their own, <em className="text-[#2f4170]">around the bed they already have.</em>
        </h1>
        <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#514638] sm:text-base">Printed felt bed surrounds, feeding corners and room dividers, made to order in Britain.</p>
        <div className="mt-5 border-t border-[#d8d0c1] pt-4 sm:mt-6">
          <p className="font-display text-3xl leading-none">From {PETS_SIZES.pantry.priceDisplay}</p>
          <p className="mt-2 text-sm leading-relaxed text-[#514638]">Pantry {PETS_SIZES.pantry.priceDisplay} · Compact {PETS_SIZES.compact.priceDisplay} · Alcove &amp; Suite {PETS_SIZES.alcove.priceDisplay} · Le Paravent {PETS_SIZES.threshold.priceDisplay} · Optional pet-name personalisation +{formatGbp(PERSONALISATION_FEE_PENCE)}</p>
          <div className="mt-2"><PriceNotes /></div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap">
          <a href="#collection" className={`${primaryButton} max-sm:px-2 max-sm:text-[13px]`}>Shop the collection <ArrowRight size={16} aria-hidden="true" className="hidden sm:block" /></a>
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
          <h2 className={heading}>How it’s <em className="text-[#2f4170]">made.</em></h2>
          <p className="max-w-lg leading-relaxed text-[#5f5448]">Printed on both sides, so the pattern can be seen from the room and from the bed.</p>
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
        <div className="mt-8 flex flex-wrap items-baseline gap-x-5 gap-y-2 border-y border-[#d8d0c1] py-4">
          <h3 className="font-display text-2xl font-light">Care</h3>
          <p className="text-sm leading-relaxed text-[#5f5448]">{careNote}</p>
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
