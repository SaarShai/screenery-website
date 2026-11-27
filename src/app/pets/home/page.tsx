import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { COMPANY_INFO, PERSONALISATION_FEE_PENCE, PETS_SIZES, SHOP_COPY, formatGbp } from "@/data/pets-shop";
import { PetsCookieSettings } from "@/components/pets-cookie-banner";
import BedFitHelper from "./_components/bed-fit-helper";
import { careNote, heading, personalisationTerms } from "./_components/shop-details";
import ShopClient from "./shop-client";

const title = "Screenery Pets | Printed felt surrounds and room dividers";
const description = "Printed felt bed surrounds, feeding corners and room dividers made to order in Britain, with free tracked mainland GB delivery and optional pet-name personalisation.";
const heroImage = {
  url: "/pets/home/catalog/final/09-nutcracker-theatre-room-alcove.jpg",
  width: 1600,
  height: 1067,
  alt: "Dog resting in a Nutcracker Theatre festive Alcove surround beside a velvet bed and Christmas tree",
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
    title: "24 mm bonded PET felt",
    alt: "Close-up of the bevelled edge of a Toile de Jouy felt panel",
    description: "Two bonded 12 mm layers of solid PET felt, printed both sides with a 6 mm bevel on each layer. No stuffing.",
  },
  {
    image: "/pets/hotel/detail-corner-toile.jpg",
    title: "Grooved felt hinges",
    alt: "Grooved hinge where two printed felt panels meet",
    description: "Stands freely around your pet’s bed or corner without tools, brackets or wall fixings.",
  },
  {
    image: "/pets/hotel/detail-toppers-toile.jpg",
    title: "Slot-in felt toppers",
    alt: "Printed felt toppers fitted along the top of a panel",
    description: "Alcove, Suite and Compact bed surrounds include three felt toppers. Pet-name printing is optional (+£65).",
  },
];

const guarantees = [
  {
    title: "Free tracked GB delivery",
    detail: "Free tracked courier on every mainland Great Britain order.",
  },
  {
    title: "14-day money-back guarantee",
    detail: "Return standard surrounds within 14 days of delivery. Personalised names and custom breeds exempt once production starts.",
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

function GuaranteesStrip() {
  return (
    <section aria-label="Customer guarantees" className="border-b border-[#d8d0c1] bg-[#faf7f1] py-6">
      <dl className="mx-auto grid max-w-7xl gap-5 px-4 md:grid-cols-3 md:gap-8 md:px-12">
        {guarantees.map((item) => (
          <div key={item.title} className="border-t border-[#d8d0c1] pt-3 md:border-t-0 md:pt-0">
            <dt className="font-display text-xl font-light text-[#1b1915]">{item.title}</dt>
            <dd className="mt-1 text-xs leading-relaxed text-[#514638] sm:text-sm">{item.detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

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
    </footer>
  );
}

export default function PetsHomePage() {
  return (
    <ShopClient guarantees={<GuaranteesStrip />} footer={<ShopFooter />}>
      <section id="object" className="scroll-mt-16 bg-[#ece5d8] py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-12">
          <div className="grid gap-4 lg:grid-cols-2 lg:items-end">
            <h2 className={heading}>Material &amp; <em className="italic text-[#2f4170]">care.</em></h2>
            <p className="max-w-lg text-[15px] leading-[1.7] text-[#47423a]">Solid 24 mm bonded PET felt, printed on both faces so the artwork sits cleanly in the room and around the bed.</p>
          </div>
          <div className="mt-8 grid gap-7 sm:grid-cols-3 sm:gap-5 lg:gap-6">
            {construction.map(({ image, title, alt, description }) => (
              <figure key={image}>
                <div className="relative aspect-[4/3] overflow-hidden bg-[#f5f0e7]">
                  <Image src={image} alt={alt} fill sizes="(min-width: 640px) 32vw, 100vw" className="object-cover" />
                </div>
                <figcaption className="pt-3">
                  <h3 className="font-display text-2xl leading-tight font-light">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#47423a]">{description}</p>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-10 border-t border-[#c6b9a7] pt-6">
            <h3 className="font-display text-2xl font-light">Everyday care</h3>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#47423a]">{careNote}</p>
            <p className="mt-2 text-xs text-[#5f5448]">
              Keep away from open flames and heaters.{" "}
              <Link href="/pets/delivery-returns#care" className="font-medium text-[#2f4170] underline underline-offset-4">Full care &amp; unpacking guide</Link>.
            </p>
          </div>
        </div>
      </section>

      <BedFitHelper />

      <section id="questions" className="scroll-mt-16 bg-[#ece5d8] py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 md:px-12 lg:grid-cols-[.72fr_1.28fr] lg:gap-20">
          <div>
            <h2 className={heading}>Questions</h2>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#47423a]">Free tracked mainland GB delivery, 14-day returns on standard surrounds, and personalisation details.</p>
            <a href={`mailto:${COMPANY_INFO.supportEmail}`} className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-[#2f4170] underline underline-offset-4">{COMPANY_INFO.supportEmail}</a>
          </div>
          <div className="divide-y divide-[#c6b9a7] border-y border-[#1b1915]/60">
            {questions.map(([question, answer]) => (
              <details key={question} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-5 py-4 font-display text-xl font-light [&::-webkit-details-marker]:hidden">
                  {question}
                  <Plus size={20} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-[#2f4170] transition-transform group-open:rotate-45 motion-reduce:transition-none" />
                </summary>
                <p className="max-w-[68ch] pb-5 text-sm leading-relaxed text-[#47423a]">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </ShopClient>
  );
}
