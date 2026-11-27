import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Bitter, Poppins } from "next/font/google";
import Footer from "@/components/footer";
import FestiveEnquire from "@/components/festive-enquire";
import logos from "@/data/hotel-logos.json";
import { details, certs } from "@/data/details";

const bitter = Bitter({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-bitter" });
const poppins = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-poppins" });

const title = "Ramadan & Eid Collection — Screenery™";
const description =
  "An enchanting Ramadan & Eid sanctuary, set up within minutes. Hand-illustrated Modular Room Dividers, Bed Wrappers, Walk-in Play Pods and accessory sets in printed recyclable felt for hotel suites, lobbies and Iftar dining.";
const shareImage = { url: "/ramadan/cover-hero.jpg", width: 1536, height: 1024, alt: "Screenery Ramadan & Eid Collection in a luxury hotel suite" };

export const metadata: Metadata = {
  title,
  alternates: { canonical: "/ramadan" },
  description,
  openGraph: { type: "website", siteName: "Screenery", url: "/ramadan", title, description, images: [shareImage] },
  twitter: { card: "summary_large_image", title, description, images: [shareImage.url] },
};

type Item = {
  n: string;
  kicker: string;
  title: string;
  img: string;
  copy: string;
  dims: React.ReactNode;
  price: React.ReactNode;
  bundle?: string;
};

const Sep = () => <span className="mx-2 text-[#b9b3a6]">|</span>;
const P = ({ gbp, usd, eur }: { gbp: string; usd: string; eur: string }) => (
  <>
    {gbp}
    <Sep />
    {usd}
    <Sep />
    {eur}
  </>
);

type Section = {
  id: string;
  kicker: string;
  heading: string;
  sub: string;
  items: Item[];
};

const sections: Section[] = [
  {
    id: "dividers",
    kicker: "Format 01",
    heading: "Modular Room Dividers",
    sub: "Freestanding 3-panel double-sided screens with slotted stabiliser fins and opening doors — quick to assemble in suites, lobbies and family lounges.",
    items: [
      {
        n: "01",
        kicker: "Modular room divider",
        title: "Eid Garden",
        img: "/ramadan/01-eid-garden.jpg",
        copy:
          "A serene courtyard gazebo inspired by classical Persian and Andalusian miniature gardens. Hand-painted celadon domes, pomegranates, climbing damask roses, fountains and perched nightingales with an opening arched double door.",
        dims: (
          <>
            <b>Width</b> 225 cm · <b>Height</b> 154 cm · <b>Depth</b> 35 cm
            <br />
            3 double-sided panels + 4 slotted stabiliser fins · Bespoke branding available
          </>
        ),
        price: (
          <>
            <p>
              <b>Price</b> <P gbp="£1,150" usd="$1,450" eur="€1,325" />
            </p>
            <p className="text-[#6f695e] text-[0.92em]">
              Additional panel: <P gbp="£350" usd="$450" eur="€395" /> (each)
            </p>
            <p className="mt-3">
              <b>Eid Bundle</b>{" "}
              <span className="text-[#6f695e] text-[0.92em]">(Any 3-panel Divider + choice of Accessories Set)</span>{" "}
              <P gbp="£1,495" usd="$1,895" eur="€1,725" />
            </p>
          </>
        ),
        bundle: "Eid Bundle",
      },
      {
        n: "02",
        kicker: "Modular room divider",
        title: "Old Town at Night",
        img: "/ramadan/02-old-town.jpg",
        copy:
          "A moonlit Arabian old-town silhouette with sculpted domes, minarets, warm sandstone arches and glowing honey-amber lantern windows. Features a working doorway and shutter for imaginative play in suites and family lounges.",
        dims: (
          <>
            <b>Width</b> 225 cm · <b>Height</b> 155 cm · <b>Depth</b> 35 cm
            <br />
            3 double-sided panels + 4 slotted stabiliser fins · Bespoke branding available
          </>
        ),
        price: (
          <>
            <p>
              <b>Price</b> <P gbp="£1,150" usd="$1,450" eur="€1,325" />
            </p>
            <p className="text-[#6f695e] text-[0.92em]">
              Additional panel: <P gbp="£350" usd="$450" eur="€395" /> (each)
            </p>
          </>
        ),
      },
      {
        n: "03",
        kicker: "Modular room divider",
        title: "Desert Night Caravan",
        img: "/ramadan/03-desert-caravan.jpg",
        copy:
          "Golden desert dunes beneath a starry lapis-indigo night sky, with palm oases, Bedouin tents and a storybook camel caravan. A warm, atmospheric play backdrop for family suites and kids clubs.",
        dims: (
          <>
            <b>Width</b> 225 cm · <b>Height</b> 153 cm · <b>Depth</b> 35 cm
            <br />
            3 double-sided panels + 4 slotted stabiliser fins · Bespoke branding available
          </>
        ),
        price: (
          <>
            <p>
              <b>Price</b> <P gbp="£1,150" usd="$1,450" eur="€1,325" />
            </p>
            <p className="text-[#6f695e] text-[0.92em]">
              Additional panel: <P gbp="£350" usd="$450" eur="€395" /> (each)
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: "bed-wrappers",
    kicker: "Format 02",
    heading: "Bed Wrappers",
    sub: "Freestanding 12 mm acoustic felt surrounds that wrap a single or double hotel bed in minutes — no tools, fixings or damage to furniture.",
    items: [
      {
        n: "04",
        kicker: "Around the bed",
        title: "Midnight Lanterns Bed Wrapper",
        img: "/ramadan/08-bed-wrapper-midnight.jpg",
        copy:
          "Wrap a child's single or double hotel bed in a serene midnight-indigo sky of crescent moons, golden stars and glowing fanous lanterns. Freestanding 12 mm felt panels slot together in minutes with no tools or fixings.",
        dims: (
          <>
            <b>Single bed</b> 95 × 200 cm · height 75 cm
            <br />
            <b>Double bed</b> 151 × 208 cm · height 75 cm
          </>
        ),
        price: (
          <>
            <p>
              <b>Single</b> <P gbp="£1,250" usd="$1,550" eur="€1,450" />
            </p>
            <p>
              <b>Double</b> <P gbp="£1,550" usd="$1,950" eur="€1,795" />
            </p>
          </>
        ),
      },
      {
        n: "05",
        kicker: "Around the bed",
        title: "Eid Garden Bed Wrapper",
        img: "/ramadan/09-bed-wrapper-eid-garden.jpg",
        copy:
          "A sunlit botanical courtyard around the bed — soft sage arches, climbing damask roses, fountains and songbirds rendered in delicate mineral-pigment watercolour on warm cream felt.",
        dims: (
          <>
            <b>Single bed</b> 95 × 200 cm · height 75 cm
            <br />
            <b>Double bed</b> 151 × 208 cm · height 75 cm
          </>
        ),
        price: (
          <>
            <p>
              <b>Single</b> <P gbp="£1,250" usd="$1,550" eur="€1,450" />
            </p>
            <p>
              <b>Double</b> <P gbp="£1,550" usd="$1,950" eur="€1,795" />
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: "pods",
    kicker: "Format 03",
    heading: "Walk-in Play Pods",
    sub: "Immersive 8-wall octagonal pavilions with tall child-accessible doorways and double-sided illustrated interiors — ideal for hotel lobbies, suites and Iftar dining spaces.",
    items: [
      {
        n: "06",
        kicker: "Walk-in play pod",
        title: "Lantern Majlis",
        img: "/ramadan/05-lantern-majlis.jpg",
        copy:
          "An 8-wall walk-in octagonal play pavilion bathed in warm amber lantern light, terracotta arches and mashrabiya details. Designed for hotel lobbies, suites and Iftar dining spaces — tall child-accessible doorway, working shutters and printed interior walls.",
        dims: (
          <>
            <b>Width</b> 230 cm · <b>Depth</b> 252 cm · <b>Height</b> 150 cm
            <br />
            8 double-sided walls + 16 printed connectors · Open floor (sits directly on your carpet or rug)
          </>
        ),
        price: (
          <p>
            <b>Price</b> <P gbp="£2,450" usd="$3,050" eur="€2,795" />
          </p>
        ),
      },
      {
        n: "07",
        kicker: "Walk-in play pod",
        title: "Royal Courtyard Pod",
        img: "/ramadan/06-royal-courtyard.jpg",
        copy:
          "A grand emerald-teal and ivory palace pavilion inspired by Andalusian and Persian courtyards. Children step through the scalloped archway into an illustrated interior garden — a signature centrepiece for lobbies, kids clubs and family celebrations.",
        dims: (
          <>
            <b>Width</b> 230 cm · <b>Depth</b> 252 cm · <b>Height</b> 152 cm
            <br />
            8 double-sided walls + 16 printed connectors · Open floor (sits directly on your carpet or rug)
          </>
        ),
        price: (
          <p>
            <b>Price</b> <P gbp="£2,450" usd="$3,050" eur="€2,795" />
          </p>
        ),
      },
    ],
  },
  {
    id: "accessories",
    kicker: "Format 04",
    heading: "Accessories",
    sub: "Freestanding slotted felt figures and lanterns — pair with any Divider as part of our Eid Bundle (£1,495) or style as standalone welcome vignettes.",
    items: [
      {
        n: "08",
        kicker: "Accessories",
        title: "Moon & Lanterns Set",
        img: "/ramadan/04-moon-lanterns.jpg",
        copy:
          "A freestanding sculpted crescent moon paired with three graduated brass-inspired fanous lanterns on slotted felt bases. Ideal alongside any Divider or as a photo-worthy Ramadan welcome vignette.",
        dims: <>Sold as a 4-piece freestanding set (Crescent Moon 85 × 85 cm + 3 graduated lanterns)</>,
        price: (
          <p>
            <b>Price</b> <P gbp="£495" usd="$595" eur="€575" />
          </p>
        ),
      },
      {
        n: "09",
        kicker: "Accessories",
        title: "Desert Caravan Friends",
        img: "/ramadan/10-desert-caravan-friends.jpg",
        copy:
          "Hand-illustrated freestanding felt figures — mother and baby camel in patterned saddle blankets, date palm tree and falcon — crafted to bring any suite, lobby or kids corner to life.",
        dims: <>Sold as a freestanding character &amp; palm accessories set on slotted feet</>,
        price: (
          <p>
            <b>Price</b> <P gbp="£495" usd="$595" eur="€575" />
          </p>
        ),
      },
    ],
  },
];

const info = [
  ...details,
  { h: "Ordering", p: ["Prices as listed; bespoke themes, hotel crests, colour palettes and custom dimensions on request. Production & global delivery lead time 4–6 weeks."] },
];

const kicker = "font-[family-name:var(--font-poppins)] text-[11px] tracking-[0.28em] uppercase text-[#1D5B5C] font-medium";
const rule = "border-t border-[#d9d3c7]";

export default function RamadanPage() {
  return (
    <main className={`${bitter.variable} ${poppins.variable} bg-[#f7f4ee] text-[#1f1d1a] font-[family-name:var(--font-poppins)] font-light`}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#f7f4ee]/90 backdrop-blur-md border-b border-[#e6e0d4]">
        <div className="mx-auto max-w-6xl px-6 md:px-10 py-4 flex items-center justify-between gap-4">
          <Link href="/" aria-label="Screenery home">
            <Image src="/images/screenery-logo-dark.svg" alt="Screenery" width={200} height={41} className="h-6 md:h-7 w-auto" priority />
          </Link>
          <div className="flex items-center gap-3 md:gap-5">
            <span className="hidden lg:inline text-[11px] tracking-[0.28em] uppercase text-[#6f695e]">Ramadan &amp; Eid Collection</span>
            <a
              href="/ramadan/Ramadan-Eid-Screenery-Catalogue-2026.pdf"
              download
              className="text-[11px] tracking-[0.18em] uppercase font-medium border border-[#1D5B5C] text-[#1D5B5C] px-4 py-2.5 rounded-full hover:bg-[#1D5B5C] hover:text-white transition-colors"
            >
              Download PDF
            </a>
            <Link
              href="/#contact"
              className="text-[11px] tracking-[0.2em] uppercase font-medium bg-[#1f1d1a] text-white px-4 py-2.5 rounded-full hover:bg-[#1D5B5C] transition-colors"
            >
              Request quote
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 md:px-10 pt-10 md:pt-16 pb-12 md:pb-20">
        <div className="grid gap-8 lg:grid-cols-[1fr_310px] lg:grid-rows-[auto_auto] lg:gap-x-12 lg:gap-y-8">
          <div className="relative aspect-[3/2] overflow-hidden rounded-[10px] lg:col-start-1 lg:row-start-1 xl:row-span-2 xl:aspect-auto xl:h-full xl:min-h-[540px]">
            <Image
              src="/ramadan/cover-hero.jpg"
              alt="Screenery Ramadan & Eid Collection in a luxury hotel suite"
              fill
              priority
              sizes="(min-width:1024px) 800px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="lg:col-start-2 lg:row-start-1">
            <p className={kicker}>Ramadan &amp; Eid Collection</p>
            <h1 className="font-[family-name:var(--font-bitter)] font-normal text-[34px] md:text-[40px] leading-[1.1] mt-3">
              A Ramadan &amp; Eid sanctuary, set up within minutes.
            </h1>
            <p className="mt-5 text-[15px] leading-[1.65] text-[#3f3b35]">
              Transform hotel suites, lobbies, kids clubs and Iftar dining spaces into an enchanting world for your youngest guests. Hand-illustrated Modular Room Dividers, Bed Wrappers, Walk-in Play Pods and accessory sets in 100% recyclable acoustic felt — delivered flat, assembled in minutes, and packed away cleanly after the season.
            </p>
            <p className="mt-4 text-[13px] text-[#3f3b35]">
              <b className="font-medium text-[#1D5B5C]">Production &amp; global delivery:</b> 4–6 weeks.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6 lg:col-start-1 lg:row-start-2 xl:col-start-2 xl:row-start-2 xl:grid-cols-1 xl:self-end [&_figure]:max-w-[300px] xl:[&_figure]:max-w-[240px]">
            <figure>
              <div className="relative aspect-[3/2] overflow-hidden rounded-[6px]">
                <Image src="/ramadan/venue-lobby.jpg" alt="Royal Courtyard Play Pod in a 5-star hotel lobby" fill sizes="(min-width:1280px) 240px, (min-width:640px) 300px, 50vw" quality={90} className="object-cover" />
              </div>
              <figcaption className="mt-2 text-[10px] tracking-[0.24em] uppercase text-[#6f695e]">Hotel lobby &amp; reception</figcaption>
            </figure>
            <figure>
              <div className="relative aspect-[3/2] overflow-hidden rounded-[6px]">
                <Image src="/ramadan/venue-lounge.jpg" alt="Lantern Majlis Play Pod in a luxury hotel Iftar restaurant" fill sizes="(min-width:1280px) 240px, (min-width:640px) 300px, 50vw" quality={90} className="object-cover" />
              </div>
              <figcaption className="mt-2 text-[10px] tracking-[0.24em] uppercase text-[#6f695e]">Iftar dining &amp; family lounge</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Items grouped by format */}
      <section className="mx-auto max-w-6xl px-6 md:px-10 pb-16 md:pb-24 space-y-20">
        {sections.map((sec, idx) => (
          <div key={sec.id} id={sec.id} className={idx > 0 ? "pt-12 border-t border-[#d9d3c7]" : ""}>
            <div className="mb-10 max-w-3xl">
              <p className={kicker}>{sec.kicker}</p>
              <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[28px] md:text-[34px] leading-tight mt-1.5">
                {sec.heading}
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-[1.65] text-[#6f695e]">{sec.sub}</p>
            </div>
            <div className="grid md:grid-cols-2 gap-x-12 gap-y-16">
              {sec.items.map((it) => (
                <article key={it.n} className="flex flex-col">
                  <div className="relative aspect-[3/2] overflow-hidden rounded-[6px]">
                    <Image src={it.img} alt={it.title} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
                  </div>
                  <p className={`${kicker} mt-6`}>
                    {it.n} · {it.kicker}
                  </p>
                  <h3 className="font-[family-name:var(--font-bitter)] font-normal text-[26px] md:text-[28px] leading-tight mt-1">{it.title}</h3>
                  <p className="mt-3 text-[14px] leading-[1.65] text-[#3f3b35]">{it.copy}</p>
                  <div className={`${rule} mt-5 pt-3 text-[12px] leading-[1.7] text-[#6f695e] [&_b]:font-medium [&_b]:text-[#1f1d1a]`}>{it.dims}</div>
                  <div className={`${rule} mt-auto pt-3 text-[13px] leading-[1.7] [&_b]:font-medium`}>{it.price}</div>
                  <div className="mt-3 flex flex-wrap gap-x-6">
                    <FestiveEnquire name={`Ramadan: ${it.title}`}>Enquire about {it.title}</FestiveEnquire>
                    {it.bundle && <FestiveEnquire name={`Ramadan: ${it.bundle}`}>Enquire about the Eid Bundle</FestiveEnquire>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Bespoke */}
      <section className="mx-auto max-w-6xl px-6 md:px-10 pb-16 md:pb-20">
        <div className="rounded-[10px] border border-[#d9d3c7] bg-white/75 p-8 md:p-12">
          <p className={kicker}>Bespoke designs</p>
          <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[28px] md:text-[34px] leading-tight mt-2">
            Tailored to your <em className="italic text-[#9B6B2F]">property &amp; story.</em>
          </h2>
          <p className="mt-4 text-[15px] leading-[1.65] text-[#3f3b35] max-w-3xl">
            Every Screenery piece can be custom-illustrated and engineered around your hotel&apos;s architecture, heritage, colour palette and seasonal calendar — from subtle crest integration to entirely original worlds.
          </p>
          <div className="grid sm:grid-cols-2 gap-8 mt-8 pt-6 border-t border-[#e6e0d4]">
            <div>
              <h3 className="text-[12px] tracking-[0.18em] uppercase font-medium text-[#1D5B5C]">Property &amp; Brand Integration</h3>
              <p className="mt-2 text-[13.5px] leading-[1.65] text-[#3f3b35]">
                Incorporate your hotel crest, monogram, façade arches, signature tiling or brand palette seamlessly into any Divider, Bed Wrapper or Walk-in Play Pod.
              </p>
            </div>
            <div>
              <h3 className="text-[12px] tracking-[0.18em] uppercase font-medium text-[#1D5B5C]">Original Artwork &amp; Custom Footprints</h3>
              <p className="mt-2 text-[13.5px] leading-[1.65] text-[#3f3b35]">
                Commission regional landmarks or bespoke characters, with custom panel counts and 3D visual mockups placed in your own rooms before production.
              </p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <FestiveEnquire name="Ramadan Bespoke Design">Enquire about a bespoke design</FestiveEnquire>
            <a
              href="/ramadan/Ramadan-Eid-Screenery-Catalogue-2026.pdf"
              download
              className="text-[12px] tracking-[0.16em] uppercase font-medium text-[#1D5B5C] underline underline-offset-4 hover:text-[#9B6B2F]"
            >
              Download full Catalogue PDF
            </a>
          </div>
        </div>
      </section>

      {/* Trusted by */}
      <section className="mx-auto max-w-6xl px-6 md:px-10 pb-14 md:pb-16">
        <p className={`${kicker} mb-6`}>Trusted by</p>
        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-8 gap-x-6 sm:gap-x-8 gap-y-6 opacity-60">
          {logos.map((l) => (
            <div key={l.src} className="relative aspect-[520/180]">
              <Image src={l.src} alt={l.alt} fill sizes="160px" className="object-contain" />
            </div>
          ))}
        </div>
      </section>

      {/* Information */}
      <section className="bg-white border-t border-[#e6e0d4]">
        <div className="mx-auto max-w-6xl px-6 md:px-10 py-16 md:py-24">
          <p className={kicker}>General information</p>
          <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[28px] md:text-[32px] leading-tight mt-2">Durability, material &amp; care.</h2>
          <p className="mt-3 text-[15px] text-[#3f3b35]">High-performance luxury room divider, made from 100% recyclable PET panels.</p>
          <div className="grid grid-cols-2 gap-4 mt-8 max-w-2xl">
            <div className="relative aspect-[1082/367] overflow-hidden rounded-[6px]">
              <Image src="/festive/felt-orange.jpg" alt="PET felt close-up" fill sizes="340px" className="object-cover" />
            </div>
            <div className="relative aspect-[1082/367] overflow-hidden rounded-[6px]">
              <Image src="/festive/felt-green.jpg" alt="Green PET felt close-up" fill sizes="340px" className="object-cover" />
            </div>
          </div>
          <div className="mt-10 columns-1 md:columns-2 gap-12 [&>div]:break-inside-avoid">
            {info.map((s) => (
              <div key={s.h} className="mb-6">
                <h3 className="font-medium text-[13px] tracking-[0.02em] text-[#1f1d1a]">{s.h}</h3>
                {s.p.map((t, i) => (
                  <p key={i} className={`text-[13px] leading-[1.7] text-[#3f3b35] ${i ? "mt-3" : "mt-1"}`}>
                    {t}
                  </p>
                ))}
              </div>
            ))}
            <div className="mb-6">
              <h3 className="font-medium text-[13px] text-[#1f1d1a]">Contact</h3>
              <p className="text-[13px] leading-[1.7] text-[#3f3b35] mt-1">
                Screenery™ by Wanderland ·{" "}
                <a href="mailto:alicia@wanderland.london" className="underline underline-offset-2 hover:text-[#1D5B5C]">
                  alicia@wanderland.london
                </a>
              </p>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-6 md:gap-8">
            {certs.map(([f, alt]) => (
              <Image key={f} src={`/festive/${f}.png`} alt={alt} width={140} height={140} className="h-14 md:h-16 w-auto" />
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
