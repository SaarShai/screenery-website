import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BedFitChecker from "./bed-fit-checker";
import ConstructionDiagram from "./construction-diagram";
import { Collections } from "./collection-carousel";
import type { Model } from "./pets-catalog";
import { BespokeLink, EnquiryForm } from "./pets-client";
import PetsHero from "./pets-hero";
import logos from "@/data/hotel-logos.json";
import data from "@/data/pets-hotel.json";

const title = "Screenery for Pets — Printed felt pet surrounds and dividers for hotels";
const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
const designCount = data.collections.reduce((count, collection) => count + collection.designs.length, 0);
const countWord = WORDS[designCount] ?? String(designCount);
const houseStyles = `${countWord} house ${designCount === 1 ? "style" : "styles"}`;
const modelIds = Object.keys(data.models) as Model[];
const formatCount = WORDS[modelIds.length] ?? String(modelIds.length);
const formats = Object.values(data.models);
const formatPrices = [data.models.pantry, ...formats.filter(({ id }) => id !== "pantry")]
  .map(({ shortLabel, price }) => `${shortLabel} from ${price}`);
const bespokePrice = "Bespoke artwork available (MOQ 3+ units, £495 setup fee)";
const pricing = `${formatPrices.join(" · ")} per set, ex VAT · ${bespokePrice}`;
const description = `${formatCount} printed PET felt formats for hotel guest rooms. ${formatPrices.join(", ")} per set, ex VAT. ${bespokePrice}.`;

const images = data.heroSlides.slice(0, 1).map(({ src, width, height, alt }) => ({
  url: src, width, height, alt,
}));
const [featureRoom, alcoveRoom, suiteRoom] = data.roomGallery;

// Own share tags, so a link does not show the site's play-screen preview.
export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: "Screenery", url: "/pets", title, description, images },
  twitter: { card: "summary_large_image", title, description, images },
  alternates: { canonical: "/pets" },
};

export default function PetsPage() {
  return (
    <div className="bg-[#f5f0e7] text-[#1b1915] font-sans font-light">
<header className="sticky top-0 z-40 h-14 bg-[#f5f0e7]/90 backdrop-blur border-b border-[#d8d0c1]/70">
  <div className="mx-auto max-w-6xl px-4 md:px-10 h-14 flex items-center justify-between gap-4">
    <Link href="/" className="shrink-0 py-2" aria-label="Screenery home">
      <Image src="/images/screenery-logo-dark.svg" alt="" width={200} height={41} className="h-5 md:h-6 w-auto" />
    </Link>
    <nav className="hidden lg:flex items-center gap-5 xl:gap-8 whitespace-nowrap text-[11px] tracking-[0.18em] uppercase text-[#47423a]">
      <a href="#collection" className="hover:text-[#1b1915]">Designs</a>
      <a href="#bespoke" className="hover:text-[#1b1915]">Bespoke</a>
      <a href="#pet-safe" className="hover:text-[#1b1915]">Pet safe</a>
      <a href="#models" className="hover:text-[#1b1915]">Formats</a>
      <a href="#practical" className="hover:text-[#1b1915]">Care</a>
      <a href="#questions" className="hover:text-[#1b1915]">Questions</a>
    </nav>
    <a href="#enquire" className="inline-flex items-center min-h-[38px] text-[11px] tracking-[0.18em] uppercase border border-[#1b1915] px-3.5 md:px-4 py-2 hover:bg-[#1b1915] hover:text-[#f5f0e7] transition-colors whitespace-nowrap">Get a quote</a>
  </div>
</header>

<main>
<PetsHero />

<section aria-labelledby="pets-clients-heading" className="mx-auto max-w-6xl px-4 md:px-10 pt-8 md:pt-10 pb-2 md:pb-3">
  <h2 id="pets-clients-heading" className="text-center text-[11px] tracking-[0.28em] uppercase text-[#716a5e]">Trusted by</h2>
  <ul role="list" className="mt-7 grid grid-cols-3 md:grid-cols-9 items-center justify-items-center gap-x-7 gap-y-6 md:gap-x-9 md:gap-y-7">
    {logos.map(({ src, alt }) => (
      <li key={src} className="w-[72px] md:w-[80px]">
        <Image src={src} alt={alt} width={520} height={180} sizes="(min-width: 768px) 80px, 72px" loading="eager"
          className={`h-auto w-full ${alt === "Mandarin Oriental" ? "scale-125 opacity-80" : "opacity-75"}`} />
      </li>
    ))}
  </ul>
</section>


<section id="collection" className="mx-auto max-w-6xl px-4 md:px-10 pt-8 md:pt-10 pb-10 md:pb-12">
  <h2 className="font-display font-light text-[30px] md:text-[48px] leading-[1.02] tracking-[-0.01em]">Curated Collection, or Bespoke Designs</h2>
  <p className="mt-3.5 text-[14px] leading-[1.65] text-[#47423a] max-w-xl">Four freestanding formats: Alcove, Suite, Pantry and Divider.</p>

  <Collections />

</section>


<section id="bespoke" className="bg-[#ece5d8]">
  <div className="mx-auto max-w-6xl px-4 md:px-10 pt-10 md:pt-12 pb-8 md:pb-10">
    <div className="grid md:grid-cols-12 gap-8 md:gap-10 items-end">
      <div className="md:col-span-7">
        <p className="text-[11px] tracking-[0.28em] uppercase text-[#2f4170]">Bespoke</p>
        <h2 className="font-display font-light text-[34px] md:text-[56px] leading-[1.02] mt-4 tracking-[-0.01em]">Your property, <em className="italic text-[#2f4170]">illustrated.</em></h2>
      </div>
      <p className="md:col-span-4 md:col-start-9 text-[15px] md:text-[16px] leading-[1.7] text-[#47423a]">Commission original artwork in any format (MOQ 3+ units per design, £495 ex VAT setup fee).</p>
    </div>
    <div className="grid md:grid-cols-2 gap-6 mt-8 md:mt-10">
      <figure>
        <div className="overflow-hidden aspect-[3/2] bg-[#f5f0e7]">
          <Image src="/pets/hotel/room-travelposter-lobby.jpg" alt="Bespoke lakeside grand hotel façade Alcove in a hotel lobby" width={1600} height={1067} quality={90}
            sizes="(min-width: 768px) 50vw, 100vw" className="w-full h-full object-contain" />
        </div>
        <figcaption className="mt-2.5 text-[11px] tracking-[0.12em] uppercase text-[#716a5e]">Lakeside Grand Hotel · The Alcove</figcaption>
      </figure>
      <figure>
        <div className="overflow-hidden aspect-[3/2] bg-[#f5f0e7]">
          <Image src="/pets/hotel/bespoke-palace-suite.jpg" alt="Bespoke Parisian limestone palace hotel façade on The Suite" width={1600} height={1067} quality={90}
            sizes="(min-width: 768px) 50vw, 100vw" className="w-full h-full object-contain" />
        </div>
        <figcaption className="mt-2.5 text-[11px] tracking-[0.12em] uppercase text-[#716a5e]">Palace Hotel Façade · The Suite</figcaption>
      </figure>
    </div>
    <div className="grid md:grid-cols-12 gap-8 md:gap-10 mt-8 md:mt-10">
      <div className="md:col-span-5">
        <h3 className="text-[11px] tracking-[0.28em] uppercase text-[#716a5e]">Artwork details</h3>
        <ul className="mt-3 border-t border-[#d8d0c1] text-[14px] text-[#47423a]">
          {["Façade", "Gardens", "Setting or view", "Signature colours"].map((t) => (
            <li key={t} className="py-2.5 border-b border-[#d8d0c1]">{t}</li>
          ))}
        </ul>
      </div>
      <div className="md:col-span-6 md:col-start-7">
        <h3 className="text-[11px] tracking-[0.28em] uppercase text-[#716a5e]">Commissioning steps</h3>
        <ol className="grid grid-cols-2 gap-x-6 gap-y-6 mt-3">
          {["Share references.", "Agree the brief.", "Approve artwork.", "Made to order."].map((t, i) => (
            <li key={t} className="border-t border-[#1b1915] pt-3"><p className="font-display text-[26px] leading-none text-[#8b7355]">{i + 1}</p><p className="mt-2.5 text-[14px] leading-[1.55]">{t}</p></li>
          ))}
        </ol>
        <BespokeLink />
      </div>
    </div>
  </div>
</section>


<section id="welcome" className="bg-[#ece5d8]">
  <div className="mx-auto max-w-6xl px-4 md:px-10 pt-6 md:pt-8">
    <p className="text-[11px] tracking-[0.28em] uppercase text-[#2f4170]">In the room</p>
    <h2 className="font-display font-light text-[30px] md:text-[46px] leading-[1.05] mt-4 tracking-[-0.01em]">Built around your existing beds.</h2>
  </div>
  <figure className="mx-auto max-w-6xl md:px-10 pt-8 md:pt-10">
    <Image {...featureRoom.image} alt={featureRoom.image.alt} sizes="(min-width: 1280px) 1072px, 100vw" className="w-full h-auto" />
    <figcaption className="px-4 md:px-0 mt-2.5 text-[11px] tracking-[0.12em] uppercase text-[#716a5e] flex justify-between gap-4"><span id="cap-p2">{featureRoom.caption}</span></figcaption>
  </figure>
  <div className="mx-auto max-w-6xl px-4 md:px-10 pt-8 md:pt-10 pb-10 md:pb-12 grid md:grid-cols-12 gap-6 md:gap-10 items-start">
    <figure className="md:col-span-5">
      <div className="overflow-hidden"><Image {...alcoveRoom.image} alt={alcoveRoom.image.alt} sizes="(min-width: 768px) 50vw, 100vw" className="w-full aspect-square object-cover object-[40%_50%]" /></div>
      <figcaption className="mt-2.5 text-[11px] tracking-[0.12em] uppercase text-[#716a5e] flex justify-between gap-4"><span id="cap-p3">{alcoveRoom.caption}</span></figcaption>
    </figure>
    <div className="md:col-span-6 md:col-start-7 md:pt-10">
      <figure>
        <div className="overflow-hidden"><Image {...suiteRoom.image} alt={suiteRoom.image.alt} sizes="(min-width: 768px) 50vw, 100vw" className="w-full aspect-[4/3] object-cover object-[55%_50%]" /></div>
        <figcaption className="mt-2.5 text-[11px] tracking-[0.12em] uppercase text-[#716a5e] flex justify-between gap-4"><span id="cap-p4">{suiteRoom.caption}</span></figcaption>
      </figure>
    </div>
  </div>
</section>


<section id="object" className="mx-auto max-w-6xl px-4 md:px-10 py-10 md:py-12">
  <div className="grid md:grid-cols-12 gap-6 md:gap-10 items-end">
    <div className="md:col-span-7">
      <p className="text-[11px] tracking-[0.28em] uppercase text-[#2f4170]">Construction</p>
      <h2 className="font-display font-light text-[30px] md:text-[46px] leading-[1.05] mt-4 tracking-[-0.01em]">Solid felt. One hinged piece.</h2>
    </div>
  </div>

  <ConstructionDiagram />
</section>


<section id="pet-safe" className="bg-[#ece5d8]">
  <div className="mx-auto max-w-6xl px-4 md:px-10 py-10 md:py-12 grid md:grid-cols-12 gap-8 md:gap-10">
    <div className="md:col-span-5">
      <p className="text-[11px] tracking-[0.28em] uppercase text-[#2f4170]">Pet safe</p>
      <h2 className="font-display font-light text-[30px] md:text-[42px] leading-[1.05] mt-4">Materials</h2>
    </div>
    <dl className="md:col-span-6 md:col-start-7 divide-y divide-[#d8d0c1] border-y border-[#d8d0c1] text-[13.5px]">
      <div className="grid grid-cols-5 gap-4 py-3"><dt className="col-span-2 text-[#716a5e]">Material</dt><dd className="col-span-3">100% recyclable 24 mm bonded PET felt (2 × 12 mm)</dd></div>
      <div className="grid grid-cols-5 gap-4 py-3"><dt className="col-span-2 text-[#716a5e]">Edges</dt><dd className="col-span-3">6 mm bevel on each layer</dd></div>
      <div className="grid grid-cols-5 gap-4 py-3"><dt className="col-span-2 text-[#716a5e]">Fill</dt><dd className="col-span-3">Solid felt — no stuffing</dd></div>
      <div className="grid grid-cols-5 gap-4 py-3"><dt className="col-span-2 text-[#716a5e]">Print</dt><dd className="col-span-3">Printed both faces</dd></div>
    </dl>
  </div>
</section>


<section id="models" className="bg-[#faf7f1] border-y border-[#d8d0c1]">
  <div className="mx-auto max-w-6xl px-4 md:px-10 py-10 md:py-12">
    <h2 className="font-display font-light text-[30px] md:text-[46px] leading-[1.05]">{formatCount} formats</h2>

    <div className="grid md:grid-cols-2 gap-8 md:gap-10 mt-8 md:mt-10">
      {formats.map((format) => (
        <article key={format.id}>
          <figure>
            <Image {...format.image} alt={format.image.alt} sizes="(min-width: 768px) 50vw, 100vw" className="w-full aspect-[3/2] object-cover bg-[#ece5d8]" />
          </figure>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mt-4 border-b border-[#d8d0c1] pb-3">
            <h3 className="font-display font-light text-[28px] md:text-[34px]">{format.name}</h3>
            <p className="font-display font-light text-[18px] whitespace-nowrap">from {format.price} <span className="font-sans text-[11px] text-[#716a5e]">ex VAT</span></p>
          </div>
          <p className="text-[14px] leading-[1.65] text-[#47423a] mt-3.5">{format.tagline}</p>
          <dl className="grid grid-cols-[minmax(4rem,1fr)_3fr] gap-y-2 gap-x-5 mt-4 text-[12.5px]">
            <dt className="text-[#716a5e] uppercase tracking-[0.14em] text-[10.5px]">Width</dt><dd>{format.width}</dd>
            {format.depth && <><dt className="text-[#716a5e] uppercase tracking-[0.14em] text-[10.5px]">Depth</dt><dd>{format.depth}</dd></>}
            <dt className="text-[#716a5e] uppercase tracking-[0.14em] text-[10.5px]">Height</dt><dd>{format.height}</dd>
            <dt className="text-[#716a5e] uppercase tracking-[0.14em] text-[10.5px]">{format.id === "threshold" ? "Placement" : "Fits"}</dt><dd>{format.fits}</dd>
          </dl>
          {format.detail && <p className="text-[13.5px] leading-[1.6] text-[#47423a] mt-3">{format.detail}</p>}
        </article>
      ))}
    </div>
    <BedFitChecker />
  </div>
</section>




<section id="practical">
  <div className="mx-auto max-w-6xl px-4 md:px-10 py-10 md:py-12 grid md:grid-cols-12 gap-10">
    <div className="md:col-span-4">
      <h2 className="font-display font-light text-[27px] md:text-[38px] leading-[1.08]">Housekeeping</h2>
      <ul className="mt-6 space-y-3.5 text-[14px] leading-[1.65] text-[#47423a]">
        {["Vacuum or wipe with a damp cloth.", "Safe with spray disinfectant.", "Isopropyl alcohol lifts marks cleanly.", "Do not machine wash or dry clean.", "Lifts away to clean beneath."].map((t) => (
          <li key={t} className="flex gap-3.5"><span className="font-display text-[#2f4170]">—</span>{t}</li>
        ))}
      </ul>
    </div>

    <div className="md:col-span-7 md:col-start-6">
      <h3 className="text-[11px] tracking-[0.28em] uppercase text-[#716a5e]">Specification</h3>
      <dl className="mt-3 divide-y divide-[#d8d0c1] border-y border-[#d8d0c1] text-[13.5px]">
        <div className="grid grid-cols-5 gap-4 py-3"><dt className="col-span-2 text-[#716a5e]">Designs</dt><dd className="col-span-3">{houseStyles}, or bespoke</dd></div>
        <div className="grid grid-cols-5 gap-4 py-3"><dt className="col-span-2 text-[#716a5e]">Material</dt><dd className="col-span-3">100% recyclable printed PET felt</dd></div>
        <div className="grid grid-cols-5 gap-4 py-3"><dt className="col-span-2 text-[#716a5e]">Wall</dt><dd className="col-span-3">24 mm, printed both faces</dd></div>
        <div className="grid grid-cols-5 gap-4 py-3"><dt className="col-span-2 text-[#716a5e]">Edge</dt><dd className="col-span-3">6 mm bevel on each layer</dd></div>
        {modelIds.map((id) => (
          <div key={id} className="grid grid-cols-5 gap-4 py-3">
            <dt className="col-span-2 text-[#716a5e]">{data.models[id].shortLabel}</dt>
            <dd className="col-span-3">{data.size[id]}</dd>
          </div>
        ))}
        <div className="grid grid-cols-5 gap-4 py-3"><dt className="col-span-2 text-[#716a5e]">Assembly</dt><dd className="col-span-3">Grooved felt hinges. Stands without tools or wall fixings.</dd></div>
        <div className="grid grid-cols-5 gap-4 py-3"><dt className="col-span-2 text-[#716a5e]">Delivery</dt><dd className="col-span-3">Made to order · Confirmed with quote</dd></div>
        <div className="grid grid-cols-5 gap-4 py-3"><dt className="col-span-2 text-[#716a5e]">Price</dt><dd className="col-span-3">{pricing}. Delivery quoted.</dd></div>
      </dl>
    </div>
  </div>
</section>


<section id="questions" className="bg-[#ece5d8]">
  <div className="mx-auto max-w-3xl px-4 md:px-10 py-10 md:py-12">
    <h2 className="font-display font-light text-[27px] md:text-[38px] leading-[1.08] text-center">Questions</h2>
    <div className="mt-8 border-t border-[#1b1915]/80">
      <details className="group border-b border-[#d8d0c1]" open>
        <summary className="list-none [&::-webkit-details-marker]:hidden flex justify-between items-center gap-6 py-4 cursor-pointer"><span className="font-display text-[17px] md:text-[20px]">What is the lead time for delivery?</span><span className="group-open:rotate-45 text-[20px] transition-transform">+</span></summary>
        <p className="pb-4 text-[14px] leading-[1.7] text-[#47423a] max-w-2xl">Made to order in Britain, with production and delivery dates confirmed by quote.</p>
      </details>
      <details className="group border-b border-[#d8d0c1]">
        <summary className="list-none [&::-webkit-details-marker]:hidden flex justify-between items-center gap-6 py-4 cursor-pointer"><span className="font-display text-[17px] md:text-[20px]">Will it fit our existing pet beds?</span><span className="group-open:rotate-45 text-[20px] transition-transform">+</span></summary>
        <p className="text-[14px] leading-[1.7] text-[#47423a] max-w-2xl">The Alcove and The Suite fit beds up to 105 × 75 cm.</p>
        <a href="#bed-fit" className="mb-2 inline-flex min-h-10 items-center text-[13.5px] text-[#2f4170] underline underline-offset-4">Check your bed size</a>
      </details>
      <details className="group border-b border-[#d8d0c1]">
        <summary className="list-none [&::-webkit-details-marker]:hidden flex justify-between items-center gap-6 py-4 cursor-pointer"><span className="font-display text-[17px] md:text-[20px]">Can we mix designs and formats in one order?</span><span className="group-open:rotate-45 text-[20px] transition-transform">+</span></summary>
        <p className="pb-4 text-[14px] leading-[1.7] text-[#47423a] max-w-2xl">Yes, you can mix designs and their available formats in one order.</p>
      </details>
      <details className="group border-b border-[#d8d0c1]">
        <summary className="list-none [&::-webkit-details-marker]:hidden flex justify-between items-center gap-6 py-4 cursor-pointer"><span className="font-display text-[17px] md:text-[20px]">Does it work for cats as well as dogs?</span><span className="group-open:rotate-45 text-[20px] transition-transform">+</span></summary>
        <p className="pb-4 text-[14px] leading-[1.7] text-[#47423a] max-w-2xl">Yes, the Alcove and Suite fit dog or cat beds.</p>
      </details>
      <details className="group border-b border-[#d8d0c1]">
        <summary className="list-none [&::-webkit-details-marker]:hidden flex justify-between items-center gap-6 py-4 cursor-pointer"><span className="font-display text-[17px] md:text-[20px]">Can we machine wash or dry clean it?</span><span className="group-open:rotate-45 text-[20px] transition-transform">+</span></summary>
        <p className="pb-4 text-[14px] leading-[1.7] text-[#47423a] max-w-2xl">Do not machine wash or dry clean the rigid felt.</p>
      </details>
      <details className="group border-b border-[#d8d0c1]">
        <summary className="list-none [&::-webkit-details-marker]:hidden flex justify-between items-center gap-6 py-4 cursor-pointer"><span className="font-display text-[17px] md:text-[20px]">Can you create a bespoke design for our hotel?</span><span className="group-open:rotate-45 text-[20px] transition-transform">+</span></summary>
        <p className="pb-4 text-[14px] leading-[1.7] text-[#47423a] max-w-2xl">Yes, include bespoke artwork in your quote request.</p>
      </details>
    </div>
  </div>
</section>


<section aria-labelledby="how" className="mx-auto max-w-6xl px-4 md:px-10 py-10 md:py-11">
  <h2 id="how" className="text-[11px] tracking-[0.28em] uppercase text-[#2f4170]">Ordering</h2>
  <ol className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-6 mt-6">
    <li className="border-t border-[#1b1915] pt-3"><p className="font-display text-[30px] leading-none text-[#8b7355]">1</p><p className="mt-2.5 text-[14px] leading-[1.55]">Choose designs and formats.</p></li>
    <li className="border-t border-[#1b1915] pt-3"><p className="font-display text-[30px] leading-none text-[#8b7355]">2</p><p className="mt-2.5 text-[14px] leading-[1.55]">Receive quote and lead time.</p></li>
    <li className="border-t border-[#1b1915] pt-3"><p className="font-display text-[30px] leading-none text-[#8b7355]">3</p><p className="mt-2.5 text-[14px] leading-[1.55]">Confirm your order.</p></li>
    <li className="border-t border-[#1b1915] pt-3"><p className="font-display text-[30px] leading-none text-[#8b7355]">4</p><p className="mt-2.5 text-[14px] leading-[1.55]">Delivered made to order.</p></li>
  </ol>
</section>

<section id="enquire" className="bg-[#1a1714] text-[#f5f0e7]">
  <div className="mx-auto max-w-6xl px-4 md:px-10 py-10 md:py-12 grid md:grid-cols-12 gap-10">
    <div className="md:col-span-5">
      <h2 id="enquire-heading" tabIndex={-1} className="font-display font-light text-[30px] md:text-[46px] leading-[1.05]">Get a quote</h2>
      <p className="text-[15px] leading-[1.7] text-[#f5f0e7]/75 mt-4">Pricing and lead time confirmed by quote.</p>
      <div className="mt-7 border-t border-[#f5f0e7]/15 pt-5 text-[12.5px] text-[#f5f0e7]/65 space-y-2">
        <p>{pricing}</p>
      </div>
    </div>
    <EnquiryForm />
  </div>
</section>

</main>

<footer className="bg-[#120f0c] text-[#f5f0e7]/60">
  <div className="mx-auto max-w-6xl px-4 md:px-10 py-10 grid md:grid-cols-12 gap-8 text-[12.5px]">
    <div className="md:col-span-4">
      <Image src="/images/screenery logo.svg" alt="Screenery" width={200} height={41} className="h-5 w-auto" />
      <p className="mt-4 leading-[1.65] max-w-xs">Made-to-order illustrated felt screens for hotels and family venues.</p>
    </div>
    <div className="md:col-span-2">
      <p className="text-[10.5px] tracking-[0.2em] uppercase text-[#f5f0e7]/45 mb-3">Screenery</p>
      <ul className="md:space-y-1.5"><li><Link href="/" className="inline-flex min-h-10 items-center md:min-h-0 hover:text-[#f5f0e7]">Hotel screens</Link></li><li><Link href="/#standard" className="inline-flex min-h-10 items-center md:min-h-0 hover:text-[#f5f0e7]">Play screens</Link></li><li><Link href="/pets" className="inline-flex min-h-10 items-center md:min-h-0 hover:text-[#f5f0e7]">Pet surrounds</Link></li></ul>
    </div>
    <div className="md:col-span-2">
      <p className="text-[10.5px] tracking-[0.2em] uppercase text-[#f5f0e7]/45 mb-3">On this page</p>
      <ul className="md:space-y-1.5"><li><a href="#collection" className="inline-flex min-h-10 items-center md:min-h-0 hover:text-[#f5f0e7]">Designs</a></li><li><a href="#models" className="inline-flex min-h-10 items-center md:min-h-0 hover:text-[#f5f0e7]">Formats</a></li><li><a href="#enquire" className="inline-flex min-h-10 items-center md:min-h-0 hover:text-[#f5f0e7]">Get a quote</a></li></ul>
    </div>
    <div className="md:col-span-4">
      <p className="leading-[1.65]">Images are visualisations. Bed, bowls and toys not included. Colours may vary slightly. Prices exclude VAT and delivery.</p>
    </div>
  </div>
  <div className="mx-auto max-w-6xl px-4 md:px-10"><div className="py-5 border-t border-[#f5f0e7]/10 text-[11.5px] flex flex-col sm:flex-row justify-between gap-2">
    <span>© 2026 Screenery</span>
    <span>www.screenery.design</span>
  </div></div>
</footer>

    </div>
  );
}
