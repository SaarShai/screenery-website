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
const bespokePrice = "Bespoke from £895 for the first set";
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
<header className="sticky top-0 z-40 h-16 bg-[#f5f0e7]/90 backdrop-blur border-b border-[#d8d0c1]/70">
  <div className="mx-auto max-w-7xl px-4 md:px-12 h-16 flex items-center justify-between gap-4">
    <Link href="/" className="shrink-0 py-2.5" aria-label="Screenery home">
      <Image src="/images/screenery-logo-dark.svg" alt="" width={200} height={41} className="h-6 md:h-7 w-auto" />
    </Link>
    <nav className="hidden lg:flex items-center gap-5 xl:gap-9 whitespace-nowrap text-[12px] tracking-[0.18em] uppercase text-[#47423a]">
      <a href="#collection" className="hover:text-[#1b1915]">Designs</a>
      <a href="#bespoke" className="hover:text-[#1b1915]">Bespoke</a>
      <a href="#pet-safe" className="hover:text-[#1b1915]">Pet safe</a>
      <a href="#models" className="hover:text-[#1b1915]">Formats</a>
      <a href="#practical" className="hover:text-[#1b1915]">Care</a>
      <a href="#questions" className="hover:text-[#1b1915]">Questions</a>
    </nav>
    <a href="#enquire" className="inline-flex items-center min-h-[44px] text-[11px] md:text-[12px] tracking-[0.18em] uppercase border border-[#1b1915] px-4 md:px-5 py-2.5 hover:bg-[#1b1915] hover:text-[#f5f0e7] transition-colors whitespace-nowrap">Get a quote</a>
  </div>
</header>

<main>
<PetsHero />

<section aria-labelledby="pets-clients-heading" className="mx-auto max-w-6xl px-4 md:px-12 pt-10 md:pt-14 pb-6 md:pb-10">
  <h2 id="pets-clients-heading" className="text-center text-[11px] tracking-[0.28em] uppercase text-[#716a5e]">Trusted by</h2>
  <div className="mt-8 overflow-hidden motion-safe:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_10%,black_90%,transparent_100%)] motion-safe:[mask-image:linear-gradient(to_right,transparent_0%,black_10%,black_90%,transparent_100%)]">
    <div className="flex w-max animate-[marquee_52s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none">
      {/* Each copy includes the trailing gap so half the track is one complete loop. */}
      {["original", "duplicate"].map((copy) => (
        <ul key={copy} role="list" aria-hidden={copy === "duplicate" || undefined}
          className={`flex shrink-0 items-center gap-6 py-2 pr-6 motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-x-4 motion-reduce:px-3 md:motion-reduce:px-5 ${copy === "duplicate" ? "motion-reduce:hidden" : ""}`}>
          {logos.map(({ src, alt }) => (
            <li key={src} className="w-24 shrink-0 md:w-[132px]">
              <Image src={src} alt={alt} width={520} height={180} sizes="(min-width: 768px) 132px, 96px" loading="eager"
                className={`h-auto w-full ${alt === "Mandarin Oriental" ? "scale-125 opacity-80" : "opacity-75"}`} />
            </li>
          ))}
        </ul>
      ))}
    </div>
  </div>
</section>


<section id="collection" className="mx-auto max-w-7xl px-4 md:px-12 pt-16 md:pt-24 pb-20 md:pb-28">
  <h2 className="font-display font-light text-[34px] md:text-[56px] leading-[1.02] tracking-[-0.01em]">House styles, or bespoke.</h2>
  <p className="mt-5 text-[15px] leading-[1.7] text-[#47423a] max-w-xl">Four freestanding formats: Alcove, Suite, Pantry and Divider.</p>

  <Collections />

</section>


<section id="bespoke" className="bg-[#ece5d8]">
  <div className="mx-auto max-w-7xl px-4 md:px-12 py-20 md:py-28">
    <div className="grid md:grid-cols-12 gap-10 md:gap-12 items-end">
      <div className="md:col-span-7">
        <p className="text-[11px] tracking-[0.28em] uppercase text-[#2f4170]">Bespoke</p>
        <h2 className="font-display font-light text-[38px] md:text-[64px] leading-[1.02] mt-5 tracking-[-0.01em]">Your property, <em className="italic text-[#2f4170]">illustrated.</em></h2>
      </div>
      <p className="md:col-span-4 md:col-start-9 text-[16px] md:text-[17px] leading-[1.8] text-[#47423a]">Commission original artwork in any format. From £895 ex VAT.</p>
    </div>
    <figure className="mt-12 md:mt-16">
      <div className="overflow-hidden aspect-[4/3] md:aspect-[21/9]">
        <Image src="/pets/hotel/ornamental/30-grand-tour-alcove.jpg" alt="Grand Tour detail: a lakeside grand hotel with a terrier and a cat on the terrace" width={1600} height={1067} quality={90}
          sizes="(min-width: 1024px) 1600px, (min-width: 768px) 165vw, 200vw" className="w-full h-full object-cover scale-[2] origin-[48%_21%] md:scale-[1.65] md:origin-[55%_4%] md:object-[50%_42%]" />
      </div>
      <figcaption className="mt-3 text-[11px] tracking-[0.12em] uppercase text-[#716a5e]">Detail from Grand Tour</figcaption>
    </figure>
    <div className="grid md:grid-cols-12 gap-10 md:gap-12 mt-12 md:mt-16">
      <div className="md:col-span-5">
        <h3 className="text-[11px] tracking-[0.28em] uppercase text-[#716a5e]">Artwork details</h3>
        <ul className="mt-4 border-t border-[#d8d0c1] text-[15px] text-[#47423a]">
          {["Façade", "Gardens", "Setting or view", "Signature colours"].map((t) => (
            <li key={t} className="py-3 border-b border-[#d8d0c1]">{t}</li>
          ))}
        </ul>
      </div>
      <div className="md:col-span-6 md:col-start-7">
        <h3 className="text-[11px] tracking-[0.28em] uppercase text-[#716a5e]">Commissioning steps</h3>
        <ol className="grid grid-cols-2 gap-x-8 gap-y-8 mt-4">
          {["Share references.", "Agree the brief.", "Approve artwork.", "Made to order."].map((t, i) => (
            <li key={t} className="border-t border-[#1b1915] pt-4"><p className="font-display text-[30px] leading-none text-[#8b7355]">{i + 1}</p><p className="mt-3 text-[15px] leading-[1.6]">{t}</p></li>
          ))}
        </ol>
        <BespokeLink />
      </div>
    </div>
  </div>
</section>


<section id="welcome" className="bg-[#ece5d8]">
  <div className="mx-auto max-w-7xl px-4 md:px-12 pt-20 md:pt-28">
    <p className="text-[11px] tracking-[0.28em] uppercase text-[#2f4170]">In the room</p>
    <h2 className="font-display font-light text-[34px] md:text-[52px] leading-[1.05] mt-5 tracking-[-0.01em]">Built around your existing beds.</h2>
  </div>
  <figure className="mx-auto max-w-7xl md:px-12 pt-12 md:pt-16">
    <Image {...featureRoom.image} alt={featureRoom.image.alt} sizes="(min-width: 1280px) 1184px, 100vw" className="w-full h-auto" />
    <figcaption className="px-4 md:px-0 mt-3 text-[11px] tracking-[0.12em] uppercase text-[#716a5e] flex justify-between gap-4"><span id="cap-p2">{featureRoom.caption}</span></figcaption>
  </figure>
  <div className="mx-auto max-w-7xl px-4 md:px-12 pt-12 md:pt-16 pb-20 md:pb-28 grid md:grid-cols-12 gap-8 md:gap-12 items-start">
    <figure className="md:col-span-5">
      <div className="overflow-hidden"><Image {...alcoveRoom.image} alt={alcoveRoom.image.alt} sizes="(min-width: 768px) 50vw, 100vw" className="w-full aspect-square object-cover object-[40%_50%]" /></div>
      <figcaption className="mt-3 text-[11px] tracking-[0.12em] uppercase text-[#716a5e] flex justify-between gap-4"><span id="cap-p3">{alcoveRoom.caption}</span></figcaption>
    </figure>
    <div className="md:col-span-6 md:col-start-7 md:pt-16">
      <figure>
        <div className="overflow-hidden"><Image {...suiteRoom.image} alt={suiteRoom.image.alt} sizes="(min-width: 768px) 50vw, 100vw" className="w-full aspect-[4/3] object-cover object-[55%_50%]" /></div>
        <figcaption className="mt-3 text-[11px] tracking-[0.12em] uppercase text-[#716a5e] flex justify-between gap-4"><span id="cap-p4">{suiteRoom.caption}</span></figcaption>
      </figure>
    </div>
  </div>
</section>


<section id="object" className="mx-auto max-w-7xl px-4 md:px-12 py-20 md:py-28">
  <div className="grid md:grid-cols-12 gap-8 md:gap-12 items-end">
    <div className="md:col-span-7">
      <p className="text-[11px] tracking-[0.28em] uppercase text-[#2f4170]">Construction</p>
      <h2 className="font-display font-light text-[34px] md:text-[52px] leading-[1.05] mt-5 tracking-[-0.01em]">Solid felt. One hinged piece.</h2>
    </div>
  </div>

  <ConstructionDiagram />
</section>


<section id="pet-safe" className="bg-[#ece5d8]">
  <div className="mx-auto max-w-7xl px-4 md:px-12 py-20 md:py-28 grid md:grid-cols-12 gap-10 md:gap-12">
    <div className="md:col-span-5">
      <p className="text-[11px] tracking-[0.28em] uppercase text-[#2f4170]">Pet safe</p>
      <h2 className="font-display font-light text-[34px] md:text-[48px] leading-[1.05] mt-5">Materials</h2>
    </div>
    <dl className="md:col-span-6 md:col-start-7 divide-y divide-[#d8d0c1] border-y border-[#d8d0c1] text-[14px]">
      <div className="grid grid-cols-5 gap-4 py-4"><dt className="col-span-2 text-[#716a5e]">Material</dt><dd className="col-span-3">24 mm bonded PET felt (2 × 12 mm)</dd></div>
      <div className="grid grid-cols-5 gap-4 py-4"><dt className="col-span-2 text-[#716a5e]">Edges</dt><dd className="col-span-3">6 mm bevel on each layer</dd></div>
      <div className="grid grid-cols-5 gap-4 py-4"><dt className="col-span-2 text-[#716a5e]">Fill</dt><dd className="col-span-3">Solid felt — no stuffing</dd></div>
      <div className="grid grid-cols-5 gap-4 py-4"><dt className="col-span-2 text-[#716a5e]">Print</dt><dd className="col-span-3">Printed both faces</dd></div>
    </dl>
  </div>
</section>


<section id="models" className="bg-[#faf7f1] border-y border-[#d8d0c1]">
  <div className="mx-auto max-w-7xl px-4 md:px-12 py-20 md:py-28">
    <h2 className="font-display font-light text-[34px] md:text-[52px] leading-[1.05]">{formatCount} formats</h2>

    <div className="grid md:grid-cols-2 gap-12 md:gap-16 mt-12 md:mt-16">
      {formats.map((format) => (
        <article key={format.id}>
          <figure>
            <Image {...format.image} alt={format.image.alt} sizes="(min-width: 768px) 50vw, 100vw" className="w-full aspect-[3/2] object-cover bg-[#ece5d8]" />
          </figure>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mt-6 border-b border-[#d8d0c1] pb-4">
            <h3 className="font-display font-light text-[32px] md:text-[38px]">{format.name}</h3>
            <p className="font-display font-light text-[20px] whitespace-nowrap">from {format.price} <span className="font-sans text-[11px] text-[#716a5e]">ex VAT</span></p>
          </div>
          <p className="text-[15px] leading-[1.75] text-[#47423a] mt-5">{format.tagline}</p>
          <dl className="grid grid-cols-[minmax(4rem,1fr)_3fr] gap-y-3 gap-x-6 mt-6 text-[13px]">
            <dt className="text-[#716a5e] uppercase tracking-[0.14em] text-[11px]">Width</dt><dd>{format.width}</dd>
            {format.depth && <><dt className="text-[#716a5e] uppercase tracking-[0.14em] text-[11px]">Depth</dt><dd>{format.depth}</dd></>}
            <dt className="text-[#716a5e] uppercase tracking-[0.14em] text-[11px]">Height</dt><dd>{format.height}</dd>
            <dt className="text-[#716a5e] uppercase tracking-[0.14em] text-[11px]">{format.id === "threshold" ? "Placement" : "Fits"}</dt><dd>{format.fits}</dd>
          </dl>
          {format.detail && <p className="text-[14px] leading-[1.65] text-[#47423a] mt-4">{format.detail}</p>}
        </article>
      ))}
    </div>
    <BedFitChecker />
  </div>
</section>




<section id="practical">
  <div className="mx-auto max-w-7xl px-4 md:px-12 py-20 md:py-28 grid md:grid-cols-12 gap-12">
    <div className="md:col-span-4">
      <h2 className="font-display font-light text-[30px] md:text-[44px] leading-[1.08]">Housekeeping</h2>
      <ul className="mt-8 space-y-5 text-[15px] leading-[1.7] text-[#47423a]">
        {["Vacuum or wipe with a damp cloth.", "Safe with spray disinfectant.", "Isopropyl alcohol lifts marks cleanly.", "Do not machine wash or dry clean.", "Lifts away to clean beneath."].map((t) => (
          <li key={t} className="flex gap-4"><span className="font-display text-[#2f4170]">—</span>{t}</li>
        ))}
      </ul>
    </div>

    <div className="md:col-span-7 md:col-start-6">
      <h3 className="text-[11px] tracking-[0.28em] uppercase text-[#716a5e]">Specification</h3>
      <dl className="mt-4 divide-y divide-[#d8d0c1] border-y border-[#d8d0c1] text-[14px]">
        <div className="grid grid-cols-5 gap-4 py-4"><dt className="col-span-2 text-[#716a5e]">Designs</dt><dd className="col-span-3">{houseStyles}, or bespoke</dd></div>
        <div className="grid grid-cols-5 gap-4 py-4"><dt className="col-span-2 text-[#716a5e]">Material</dt><dd className="col-span-3">Printed PET felt</dd></div>
        <div className="grid grid-cols-5 gap-4 py-4"><dt className="col-span-2 text-[#716a5e]">Wall</dt><dd className="col-span-3">24 mm, printed both faces</dd></div>
        <div className="grid grid-cols-5 gap-4 py-4"><dt className="col-span-2 text-[#716a5e]">Edge</dt><dd className="col-span-3">6 mm bevel on each layer</dd></div>
        {modelIds.map((id) => (
          <div key={id} className="grid grid-cols-5 gap-4 py-4">
            <dt className="col-span-2 text-[#716a5e]">{data.models[id].shortLabel}</dt>
            <dd className="col-span-3">{data.size[id]}</dd>
          </div>
        ))}
        <div className="grid grid-cols-5 gap-4 py-4"><dt className="col-span-2 text-[#716a5e]">Assembly</dt><dd className="col-span-3">Grooved felt hinges. Stands without tools or wall fixings.</dd></div>
        <div className="grid grid-cols-5 gap-4 py-4"><dt className="col-span-2 text-[#716a5e]">Delivery</dt><dd className="col-span-3">Made to order · Confirmed with quote</dd></div>
        <div className="grid grid-cols-5 gap-4 py-4"><dt className="col-span-2 text-[#716a5e]">Price</dt><dd className="col-span-3">{pricing}. Delivery quoted.</dd></div>
      </dl>
    </div>
  </div>
</section>


<section id="questions" className="bg-[#ece5d8]">
  <div className="mx-auto max-w-4xl px-4 md:px-12 py-20 md:py-28">
    <h2 className="font-display font-light text-[30px] md:text-[44px] leading-[1.08] text-center">Questions</h2>
    <div className="mt-12 border-t border-[#1b1915]/80">
      <details className="group border-b border-[#d8d0c1]" open>
        <summary className="list-none [&::-webkit-details-marker]:hidden flex justify-between items-center gap-6 py-6 cursor-pointer"><span className="font-display text-[19px] md:text-[22px]">What is the lead time for delivery?</span><span className="group-open:rotate-45 text-[22px] transition-transform">+</span></summary>
        <p className="pb-6 text-[15px] leading-[1.8] text-[#47423a] max-w-2xl">Made to order in Britain, with production and delivery dates confirmed by quote.</p>
      </details>
      <details className="group border-b border-[#d8d0c1]">
        <summary className="list-none [&::-webkit-details-marker]:hidden flex justify-between items-center gap-6 py-6 cursor-pointer"><span className="font-display text-[19px] md:text-[22px]">Will it fit our existing pet beds?</span><span className="group-open:rotate-45 text-[22px] transition-transform">+</span></summary>
        <p className="text-[15px] leading-[1.8] text-[#47423a] max-w-2xl">The Alcove and The Suite fit beds up to 105 × 75 cm.</p>
        <a href="#bed-fit" className="mb-2 inline-flex min-h-11 items-center text-[14px] text-[#2f4170] underline underline-offset-4">Check your bed size</a>
      </details>
      <details className="group border-b border-[#d8d0c1]">
        <summary className="list-none [&::-webkit-details-marker]:hidden flex justify-between items-center gap-6 py-6 cursor-pointer"><span className="font-display text-[19px] md:text-[22px]">Can we mix designs and formats in one order?</span><span className="group-open:rotate-45 text-[22px] transition-transform">+</span></summary>
        <p className="pb-6 text-[15px] leading-[1.8] text-[#47423a] max-w-2xl">Yes, you can mix designs and their available formats in one order.</p>
      </details>
      <details className="group border-b border-[#d8d0c1]">
        <summary className="list-none [&::-webkit-details-marker]:hidden flex justify-between items-center gap-6 py-6 cursor-pointer"><span className="font-display text-[19px] md:text-[22px]">Does it work for cats as well as dogs?</span><span className="group-open:rotate-45 text-[22px] transition-transform">+</span></summary>
        <p className="pb-6 text-[15px] leading-[1.8] text-[#47423a] max-w-2xl">Yes, the Alcove and Suite fit dog or cat beds.</p>
      </details>
      <details className="group border-b border-[#d8d0c1]">
        <summary className="list-none [&::-webkit-details-marker]:hidden flex justify-between items-center gap-6 py-6 cursor-pointer"><span className="font-display text-[19px] md:text-[22px]">Can we machine wash or dry clean it?</span><span className="group-open:rotate-45 text-[22px] transition-transform">+</span></summary>
        <p className="pb-6 text-[15px] leading-[1.8] text-[#47423a] max-w-2xl">Do not machine wash or dry clean the rigid felt.</p>
      </details>
      <details className="group border-b border-[#d8d0c1]">
        <summary className="list-none [&::-webkit-details-marker]:hidden flex justify-between items-center gap-6 py-6 cursor-pointer"><span className="font-display text-[19px] md:text-[22px]">Can you create a bespoke design for our hotel?</span><span className="group-open:rotate-45 text-[22px] transition-transform">+</span></summary>
        <p className="pb-6 text-[15px] leading-[1.8] text-[#47423a] max-w-2xl">Yes, include bespoke artwork in your quote request.</p>
      </details>
    </div>
  </div>
</section>


<section aria-labelledby="how" className="mx-auto max-w-7xl px-4 md:px-12 py-16 md:py-20">
  <h2 id="how" className="text-[11px] tracking-[0.28em] uppercase text-[#2f4170]">Ordering</h2>
  <ol className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8 mt-8">
    <li className="border-t border-[#1b1915] pt-4"><p className="font-display text-[34px] leading-none text-[#8b7355]">1</p><p className="mt-3 text-[15px] leading-[1.6]">Choose designs and formats.</p></li>
    <li className="border-t border-[#1b1915] pt-4"><p className="font-display text-[34px] leading-none text-[#8b7355]">2</p><p className="mt-3 text-[15px] leading-[1.6]">Receive quote and lead time.</p></li>
    <li className="border-t border-[#1b1915] pt-4"><p className="font-display text-[34px] leading-none text-[#8b7355]">3</p><p className="mt-3 text-[15px] leading-[1.6]">Confirm your order.</p></li>
    <li className="border-t border-[#1b1915] pt-4"><p className="font-display text-[34px] leading-none text-[#8b7355]">4</p><p className="mt-3 text-[15px] leading-[1.6]">Delivered made to order.</p></li>
  </ol>
</section>

<section id="enquire" className="bg-[#1a1714] text-[#f5f0e7]">
  <div className="mx-auto max-w-7xl px-4 md:px-12 py-20 md:py-28 grid md:grid-cols-12 gap-12">
    <div className="md:col-span-5">
      <h2 id="enquire-heading" tabIndex={-1} className="font-display font-light text-[34px] md:text-[52px] leading-[1.05]">Get a quote</h2>
      <p className="text-[16px] leading-[1.8] text-[#f5f0e7]/75 mt-6">Pricing and lead time confirmed by quote.</p>
      <div className="mt-10 border-t border-[#f5f0e7]/15 pt-6 text-[13px] text-[#f5f0e7]/65 space-y-2">
        <p>{pricing}</p>
      </div>
    </div>
    <EnquiryForm />
  </div>
</section>

</main>

<footer className="bg-[#120f0c] text-[#f5f0e7]/60">
  <div className="mx-auto max-w-7xl px-4 md:px-12 py-14 grid md:grid-cols-12 gap-10 text-[13px]">
    <div className="md:col-span-4">
      <Image src="/images/screenery logo.svg" alt="Screenery" width={200} height={41} className="h-6 w-auto" />
      <p className="mt-5 leading-[1.7] max-w-xs">Made-to-order illustrated felt screens for hotels and family venues.</p>
    </div>
    <div className="md:col-span-2">
      <p className="text-[11px] tracking-[0.2em] uppercase text-[#f5f0e7]/45 mb-4">Screenery</p>
      <ul className="md:space-y-2"><li><Link href="/" className="inline-flex min-h-11 items-center md:min-h-0 hover:text-[#f5f0e7]">Hotel screens</Link></li><li><Link href="/#standard" className="inline-flex min-h-11 items-center md:min-h-0 hover:text-[#f5f0e7]">Play screens</Link></li><li><Link href="/pets" className="inline-flex min-h-11 items-center md:min-h-0 hover:text-[#f5f0e7]">Pet surrounds</Link></li></ul>
    </div>
    <div className="md:col-span-2">
      <p className="text-[11px] tracking-[0.2em] uppercase text-[#f5f0e7]/45 mb-4">On this page</p>
      <ul className="md:space-y-2"><li><a href="#collection" className="inline-flex min-h-11 items-center md:min-h-0 hover:text-[#f5f0e7]">Designs</a></li><li><a href="#models" className="inline-flex min-h-11 items-center md:min-h-0 hover:text-[#f5f0e7]">Formats</a></li><li><a href="#enquire" className="inline-flex min-h-11 items-center md:min-h-0 hover:text-[#f5f0e7]">Get a quote</a></li></ul>
    </div>
    <div className="md:col-span-4">
      <p className="leading-[1.7]">Images are visualisations. Bed, bowls and toys not included. Colours may vary slightly. Prices exclude VAT and delivery.</p>
    </div>
  </div>
  <div className="mx-auto max-w-7xl px-4 md:px-12"><div className="py-6 border-t border-[#f5f0e7]/10 text-[12px] flex flex-col sm:flex-row justify-between gap-2">
    <span>© 2026 Screenery</span>
    <span>www.screenery.design</span>
  </div></div>
</footer>

    </div>
  );
}
