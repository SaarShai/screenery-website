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

const title = "Ramadan & Eid 2027 Collection — Screenery™";
const description =
  "An enchanting Ramadan & Eid 2027 sanctuary, set up within minutes. Hand-illustrated Modular Room Dividers, Bed Wrappers, Walk-in Play Pods and accessory sets in printed recyclable felt for hotel suites, lobbies and Iftar dining.";
const shareImage = { url: "/ramadan/cover-hero.jpg", width: 1536, height: 1024, alt: "Screenery Ramadan & Eid 2027 Collection in a luxury hotel suite" };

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
  inset?: { img: string; alt: string; cap: string };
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
        inset: { img: "/ramadan/06-royal-courtyard-interior.jpg", alt: "Royal Courtyard Pod interior: a printed Andalusian garden", cap: "Sunlit Andalusian interior" },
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
      {
        n: "08",
        kicker: "Walk-in play pod",
        title: "Moon-watcher Tower",
        img: "/ramadan/moon-watcher-tower.webp",
        copy:
          "A stepped celestial observatory crowned with midnight-blue constellations and gilded astrolabes. Children step through the crescent-medallion door into a wrap-around planetarium for evening stories and moon-sighting.",
        inset: { img: "/ramadan/moon-watcher-interior.webp", alt: "Moon-watcher Tower interior: printed star charts and astrolabe panels", cap: "Midnight planetarium interior" },
        dims: (
          <>
            <b>Width</b> 230 cm · <b>Depth</b> 252 cm · <b>Height</b> 154 cm
            <br />
            8 double-sided stepped walls + 16 printed connectors · Open floor (sits directly on your carpet or rug)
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
        n: "09",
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
        n: "10",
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

const venues = [
  { img: "/ramadan/venue-lounge.jpg", alt: "Lantern Majlis Play Pod beside an iftar buffet in a hotel restaurant", cap: "Iftar dining & family lounge" },
  { img: "/ramadan/venue-suite.jpg", alt: "Lantern Majlis Play Pod in a family suite, with children reading inside", cap: "Family suite" },
];

const info = [
  ...details,
  { h: "Ordering", p: ["Prices as listed; bespoke themes, hotel crests, colour palettes and custom dimensions on request. Production & global delivery lead time 4–6 weeks."] },
];

const kicker = "font-[family-name:var(--font-poppins)] text-[10px] tracking-[0.24em] uppercase text-[#1D5B5C] font-medium";
const rule = "border-t border-[#d9d3c7]";

export default function RamadanPage() {
  return (
    <main className={`${bitter.variable} ${poppins.variable} bg-[#f7f4ee] text-[#1f1d1a] font-[family-name:var(--font-poppins)] font-light`}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#f7f4ee]/90 backdrop-blur-md border-b border-[#e6e0d4]">
        <div className="mx-auto max-w-5xl px-5 md:px-8 h-14 flex items-center justify-between gap-4">
          <Link href="/" aria-label="Screenery home">
            <Image src="/images/screenery-logo-dark.svg" alt="Screenery" width={180} height={37} className="h-5 md:h-6 w-auto" priority />
          </Link>
          <nav className="hidden lg:flex items-center gap-5 whitespace-nowrap text-[10px] tracking-[0.18em] uppercase text-[#47423a]">
            <a href="#dividers" className="hover:text-[#1D5B5C]">Dividers</a>
            <a href="#bed-wrappers" className="hover:text-[#1D5B5C]">Bed Wrappers</a>
            <a href="#pods" className="hover:text-[#1D5B5C]">Play Pods</a>
            <a href="#accessories" className="hover:text-[#1D5B5C]">Accessories</a>
            <a href="#bespoke" className="hover:text-[#1D5B5C]">Bespoke</a>
          </nav>
          <div className="flex items-center gap-2.5 md:gap-3">
            <a
              href="/ramadan/Ramadan-Eid-Screenery-Catalogue-2026.pdf"
              download
              className="text-[10px] tracking-[0.16em] uppercase font-medium border border-[#1D5B5C] text-[#1D5B5C] px-3.5 py-2 rounded-full hover:bg-[#1D5B5C] hover:text-white transition-colors whitespace-nowrap"
            >
              Download PDF
            </a>
            <Link
              href="/#contact"
              className="text-[10px] tracking-[0.18em] uppercase font-medium bg-[#1f1d1a] text-white px-3.5 py-2 rounded-full hover:bg-[#1D5B5C] transition-colors whitespace-nowrap"
            >
              Request quote
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-5xl px-5 md:px-8 pt-7 md:pt-10 pb-8 md:pb-12">
        <div className="grid gap-6 lg:grid-cols-[1fr_275px] lg:grid-rows-[auto_auto] lg:gap-x-8 lg:gap-y-5">
          <div className="relative aspect-[3/2] overflow-hidden rounded-[8px] lg:col-start-1 lg:row-start-1 xl:row-span-2 xl:aspect-auto xl:h-full xl:min-h-[430px]">
            <Image
              src="/ramadan/cover-hero.jpg"
              alt="Screenery Ramadan & Eid Collection in a luxury hotel suite"
              fill
              priority
              sizes="(min-width:1024px) 720px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="lg:col-start-2 lg:row-start-1">
            <p className={kicker}>Ramadan &amp; Eid 2027 Collection</p>
            <h1 className="font-[family-name:var(--font-bitter)] font-normal text-[28px] md:text-[34px] leading-[1.1] mt-2">
              A Ramadan &amp; Eid sanctuary, set up within minutes.
            </h1>
            <p className="mt-3.5 text-[13.5px] leading-[1.6] text-[#3f3b35]">
              Transform hotel suites, lobbies, kids clubs and Iftar dining spaces into an enchanting world for your youngest guests. Hand-illustrated Modular Room Dividers, Bed Wrappers, Walk-in Play Pods and accessory sets in 100% recyclable acoustic felt — delivered flat, assembled in minutes, and packed away cleanly after the season.
            </p>
            <p className="mt-3 text-[12px] text-[#3f3b35]">
              <b className="font-medium text-[#1D5B5C]">Production &amp; global delivery:</b> 4–6 weeks.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-start-1 lg:row-start-2 xl:col-start-2 xl:row-start-2 xl:grid-cols-1 xl:self-end [&_figure]:max-w-[260px] xl:[&_figure]:max-w-[215px]">
            <figure>
              <div className="relative aspect-[3/2] overflow-hidden rounded-[6px]">
                <Image src="/ramadan/venue-lobby.jpg" alt="Royal Courtyard Play Pod in a 5-star hotel lobby" fill sizes="(min-width:1280px) 215px, (min-width:640px) 260px, 50vw" quality={90} className="object-cover" />
              </div>
              <figcaption className="mt-1.5 text-[9.5px] tracking-[0.2em] uppercase text-[#6f695e]">Hotel lobby &amp; reception</figcaption>
            </figure>
            <figure>
              <div className="relative aspect-[3/2] overflow-hidden rounded-[6px]">
                <Image src="/ramadan/venue-lounge.jpg" alt="Lantern Majlis Play Pod in a luxury hotel Iftar restaurant" fill sizes="(min-width:1280px) 215px, (min-width:640px) 260px, 50vw" quality={90} className="object-cover" />
              </div>
              <figcaption className="mt-1.5 text-[9.5px] tracking-[0.2em] uppercase text-[#6f695e]">Iftar dining &amp; family lounge</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Items grouped by format */}
      <section className="mx-auto max-w-5xl px-5 md:px-8 pb-10 md:pb-14 space-y-10 md:space-y-12">
        {sections.map((sec, idx) => (
          <div key={sec.id} id={sec.id} className={idx > 0 ? "pt-8 md:pt-10 border-t border-[#d9d3c7] scroll-mt-16" : "scroll-mt-16"}>
            <div className="mb-6 max-w-2xl">
              <p className={kicker}>{sec.kicker}</p>
              <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[24px] md:text-[29px] leading-tight mt-1">
                {sec.heading}
              </h2>
              <p className="mt-1.5 text-[13px] leading-[1.6] text-[#6f695e]">{sec.sub}</p>
            </div>
            <div className={sec.items.length === 3 ? "grid md:grid-cols-3 gap-x-7 gap-y-9" : "grid md:grid-cols-2 gap-x-9 gap-y-10"}>
              {sec.items.map((it) => (
                <article key={it.n} className="flex flex-col">
                  <div className="relative aspect-[3/2] overflow-hidden rounded-[6px]">
                    <Image src={it.img} alt={it.title} fill sizes={sec.items.length === 3 ? "(min-width:768px) 33vw, 100vw" : "(min-width:768px) 50vw, 100vw"} className="object-cover" />
                  </div>
                  <p className={`${kicker} mt-4`}>
                    {it.n} · {it.kicker}
                  </p>
                  <h3 className="font-[family-name:var(--font-bitter)] font-normal text-[21px] md:text-[23px] leading-tight mt-1">{it.title}</h3>
                  <p className="mt-2 text-[13px] leading-[1.6] text-[#3f3b35]">{it.copy}</p>
                  {it.inset && (
                    <figure className="mt-3.5 grid grid-cols-[112px_1fr] gap-3 items-center">
                      <div className="relative aspect-[3/2] overflow-hidden rounded-[4px]">
                        <Image src={it.inset.img} alt={it.inset.alt} fill sizes="112px" className="object-cover" />
                      </div>
                      <figcaption className="text-[9.5px] tracking-[0.18em] uppercase text-[#6f695e]">{it.inset.cap}</figcaption>
                    </figure>
                  )}
                  <div className={`${rule} mt-3.5 pt-2.5 text-[11.5px] leading-[1.65] text-[#6f695e] [&_b]:font-medium [&_b]:text-[#1f1d1a]`}>{it.dims}</div>
                  <div className={`${rule} mt-auto pt-2.5 text-[12px] leading-[1.65] [&_b]:font-medium`}>{it.price}</div>
                  <div className="mt-2.5 flex flex-wrap gap-x-5 text-[12.5px]">
                    <FestiveEnquire name={`Ramadan & Eid 2027: ${it.title}`}>Enquire about {it.title}</FestiveEnquire>
                    {it.bundle && <FestiveEnquire name={`Ramadan & Eid 2027: ${it.bundle}`}>Enquire about the Eid Bundle</FestiveEnquire>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Venue gallery */}
      <section id="venues" className="bg-[#efe9dd] border-y border-[#e6e0d4] scroll-mt-14">
        <div className="mx-auto max-w-5xl px-5 md:px-8 py-10 md:py-14">
          <p className={kicker}>In your venue</p>
          <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[24px] md:text-[29px] leading-tight mt-1">From the lobby to the iftar table.</h2>
          <p className="mt-1.5 text-[13px] leading-[1.6] text-[#6f695e] max-w-2xl">
            Each piece stands on its own feet. Nothing is fixed to walls or floors, so you can move it between spaces through the season.
          </p>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {venues.map((v) => (
              <figure key={v.img}>
                <div className="relative aspect-[3/2] overflow-hidden rounded-[6px]">
                  <Image src={v.img} alt={v.alt} fill sizes="(min-width:768px) 480px, 100vw" quality={90} className="object-cover" />
                </div>
                <figcaption className="mt-2 text-[9.5px] tracking-[0.2em] uppercase text-[#6f695e]">{v.cap}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Bespoke */}
      <section id="bespoke" className="mx-auto max-w-5xl px-5 md:px-8 pb-10 md:pb-12 scroll-mt-16">
        <div className="rounded-[8px] border border-[#d9d3c7] bg-white/75 p-6 md:p-8">
          <p className={kicker}>Bespoke designs</p>
          <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[24px] md:text-[29px] leading-tight mt-1.5">
            Tailored to your <em className="italic text-[#9B6B2F]">property &amp; story.</em>
          </h2>
          <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#3f3b35] max-w-2xl">
            Every Screenery piece can be custom-illustrated and engineered around your hotel&apos;s architecture, heritage, colour palette and seasonal calendar — from subtle crest integration to entirely original worlds.
          </p>
          <div className="grid sm:grid-cols-2 gap-6 mt-5 pt-5 border-t border-[#e6e0d4]">
            <div>
              <h3 className="text-[11px] tracking-[0.18em] uppercase font-medium text-[#1D5B5C]">Property &amp; Brand Integration</h3>
              <p className="mt-1.5 text-[12.5px] leading-[1.6] text-[#3f3b35]">
                Incorporate your hotel crest, monogram, façade arches, signature tiling or brand palette seamlessly into any Divider, Bed Wrapper or Walk-in Play Pod.
              </p>
            </div>
            <div>
              <h3 className="text-[11px] tracking-[0.18em] uppercase font-medium text-[#1D5B5C]">Original Artwork &amp; Custom Footprints</h3>
              <p className="mt-1.5 text-[12.5px] leading-[1.6] text-[#3f3b35]">
                Commission regional landmarks or bespoke characters, with custom panel counts and 3D visual mockups placed in your own rooms before production.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-4 text-[12.5px]">
            <FestiveEnquire name="Ramadan & Eid 2027 Bespoke Design">Enquire about a bespoke design</FestiveEnquire>
            <a
              href="/ramadan/Ramadan-Eid-Screenery-Catalogue-2026.pdf"
              download
              className="text-[11px] tracking-[0.16em] uppercase font-medium text-[#1D5B5C] underline underline-offset-4 hover:text-[#9B6B2F]"
            >
              Download full Catalogue PDF
            </a>
          </div>
        </div>
      </section>

      {/* Trusted by */}
      <section className="mx-auto max-w-5xl px-5 md:px-8 pb-8 md:pb-10">
        <p className={`${kicker} mb-4`}>Trusted by</p>
        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-8 gap-x-5 sm:gap-x-6 gap-y-4 opacity-60">
          {logos.map((l) => (
            <div key={l.src} className="relative aspect-[520/180]">
              <Image src={l.src} alt={l.alt} fill sizes="140px" className="object-contain" />
            </div>
          ))}
        </div>
      </section>

      {/* Information */}
      <section className="bg-white border-t border-[#e6e0d4]">
        <div className="mx-auto max-w-5xl px-5 md:px-8 py-10 md:py-14">
          <p className={kicker}>General information</p>
          <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[24px] md:text-[28px] leading-tight mt-1.5">Durability, material &amp; care.</h2>
          <p className="mt-2 text-[13.5px] text-[#3f3b35]">High-performance luxury room divider, made from 100% recyclable PET panels.</p>
          <div className="grid grid-cols-2 gap-3.5 mt-5 max-w-xl">
            <div className="relative aspect-[1082/367] overflow-hidden rounded-[6px]">
              <Image src="/festive/felt-orange.jpg" alt="PET felt close-up" fill sizes="300px" className="object-cover" />
            </div>
            <div className="relative aspect-[1082/367] overflow-hidden rounded-[6px]">
              <Image src="/festive/felt-green.jpg" alt="Green PET felt close-up" fill sizes="300px" className="object-cover" />
            </div>
          </div>
          <div className="mt-7 columns-1 md:columns-2 gap-10 [&>div]:break-inside-avoid">
            {info.map((s) => (
              <div key={s.h} className="mb-4">
                <h3 className="font-medium text-[12px] tracking-[0.02em] text-[#1f1d1a]">{s.h}</h3>
                {s.p.map((t, i) => (
                  <p key={i} className={`text-[12px] leading-[1.65] text-[#3f3b35] ${i ? "mt-2" : "mt-1"}`}>
                    {t}
                  </p>
                ))}
              </div>
            ))}
            <div className="mb-4">
              <h3 className="font-medium text-[12px] text-[#1f1d1a]">Contact</h3>
              <p className="text-[12px] leading-[1.65] text-[#3f3b35] mt-1">
                Screenery™ by Wanderland ·{" "}
                <a href="mailto:alicia@wanderland.london?subject=Ramadan%20%26%20Eid%202027%20enquiry" className="underline underline-offset-2 hover:text-[#1D5B5C]">
                  alicia@wanderland.london
                </a>
              </p>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-5 md:gap-6">
            {certs.map(([f, alt]) => (
              <Image key={f} src={`/festive/${f}.png`} alt={alt} width={120} height={120} className="h-11 md:h-13 w-auto" />
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
