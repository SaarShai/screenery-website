import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Bitter, Poppins } from "next/font/google";
import Footer from "@/components/footer";
import FestiveEnquire from "@/components/festive-enquire";
import logos from "@/data/hotel-logos.json";

const bitter = Bitter({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-bitter" });
const poppins = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-poppins" });

const title = "Events Collection — Screenery™";
const description =
  "Luxury celebrations, set up in minutes. Hand-illustrated freestanding PET-felt Dividers, play settings, and bespoke themed setups for kids' parties, Bar & Bat Mitzvahs, destination weddings, and seasonal celebrations.";
const shareImage = { url: "/events/hero-events.jpg", width: 1536, height: 1024, alt: "Screenery Events Collection in a luxury celebration salon" };

export const metadata: Metadata = {
  title,
  alternates: { canonical: "/events" },
  description,
  openGraph: { type: "website", siteName: "Screenery", url: "/events", title, description, images: [shareImage] },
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
    id: "signature",
    kicker: "Signature Events Collection",
    heading: "Freestanding Printed PET-Felt Dividers",
    sub: "Hand-illustrated 4-leaf freestanding Dividers crafted for kids' parties, Bar & Bat Mitzvahs, luxury weddings, and bespoke celebrations. Product visualisations shown.",
    items: [
      {
        n: "01",
        kicker: "Birthdays & kids' parties",
        title: "Birthday Pavilion",
        img: "/events/01-birthday-pavilion.jpg",
        copy:
          "A storybook garden marquee illustrated with scalloped stripes, vintage balloons, botanical garlands, and woodland details. Frames a cake table, gift station, or children's play corner in minutes.",
        dims: (
          <>
            <b>Width</b> 225 cm · <b>Height</b> 95 cm (tall 155 cm Modular Divider available)
            <br />
            24 mm twin-ply PET felt · Double-sided print · No tools or fixings
          </>
        ),
        price: (
          <>
            <p>
              <b>Price</b> <P gbp="£1,150" usd="$1,450" eur="€1,325" />
            </p>
            <p className="text-[#6f695e] text-[0.92em]">Custom child&apos;s name, age &amp; colour palette available on request</p>
          </>
        ),
      },
      {
        n: "02",
        kicker: "Luxury & destination weddings",
        title: "Garden Wedding",
        img: "/events/02-garden-wedding.jpg",
        copy:
          "Heirloom garden roses, silvery eucalyptus, and classical orangery arches on warm ivory felt. Creates an elevated, camera-ready children's corner or styled reception nook that blends effortlessly into estate and marquee decor.",
        dims: (
          <>
            <b>Width</b> 225 cm · <b>Height</b> 95 cm (tall 155 cm Modular Divider available)
            <br />
            24 mm twin-ply PET felt · Double-sided print · No tools or fixings
          </>
        ),
        price: (
          <>
            <p>
              <b>Price</b> <P gbp="£1,150" usd="$1,450" eur="€1,325" />
            </p>
            <p className="text-[#6f695e] text-[0.92em]">Optional couple&apos;s monogram &amp; floral palette matching available</p>
          </>
        ),
      },
      {
        n: "03",
        kicker: "Bar & Bat Mitzvahs · evening galas",
        title: "Starlight Celebration",
        img: "/events/03-starlight-celebration.jpg",
        copy:
          "Deep midnight-navy PET felt illustrated with glowing brass lanterns, golden constellations, and classical arches. Tailored for Bar & Bat Mitzvah lounges, milestone family dinners, and evening receptions.",
        dims: (
          <>
            <b>Width</b> 225 cm · <b>Height</b> 95 cm (tall 155 cm Modular Divider available)
            <br />
            24 mm twin-ply PET felt · Double-sided print · No tools or fixings
          </>
        ),
        price: (
          <>
            <p>
              <b>Price</b> <P gbp="£1,150" usd="$1,450" eur="€1,325" />
            </p>
            <p className="text-[#6f695e] text-[0.92em]">Personalised lettering, family crest &amp; event date available</p>
          </>
        ),
      },
      {
        n: "04",
        kicker: "Bespoke branded & themed setups",
        title: "Bespoke Atelier",
        img: "/events/04-bespoke-atelier.jpg",
        copy:
          "Commission a one-of-a-kind illustrated Divider around your client's monogram, family crest, venue architecture, or party theme — from Riviera citrus groves to storybook worlds.",
        dims: (
          <>
            <b>Dimensions</b> 225 × 95 cm or 225 × 155 cm · Custom widths on request
            <br />
            Double-sided bespoke artwork · Reusable keepsake after the celebration
          </>
        ),
        price: (
          <>
            <p>
              <b>Price</b> From <P gbp="£1,450" usd="$1,850" eur="€1,695" />
            </p>
            <p className="text-[#6f695e] text-[0.92em]">Includes bespoke London illustration studio service &amp; colour proofs</p>
          </>
        ),
      },
    ],
  },
  {
    id: "festive",
    kicker: "Seasonal Collection 01",
    heading: "Festive & Winter Celebrations",
    sub: "Storybook winter play cottages, gingerbread facades, and freestanding props for Christmas parties, winter wonderlands, and private estate celebrations.",
    items: [
      {
        n: "05",
        kicker: "Festive play facade",
        title: "Festive Cottage",
        img: "/festive/cottage.jpg",
        copy:
          "Hand-illustrated alpine chalet play facade with opening windows — ideal for winter holiday parties, seasonal children's corners, and festive afternoon teas.",
        dims: (
          <>
            <b>Standard &amp; XL formats</b> · Freestanding printed PET felt · No tools required
          </>
        ),
        price: (
          <p>
            <b>Price</b> <P gbp="£1,150" usd="$1,450" eur="€1,325" />
          </p>
        ),
      },
      {
        n: "06",
        kicker: "Festive play facade",
        title: "Gingerbread House",
        img: "/festive/gingerbread-house.jpg",
        copy:
          "Warm spiced gingerbread house with hand-drawn icing and candy details — a standout centrepiece for winter birthdays and family festive receptions.",
        dims: (
          <>
            <b>Freestanding play facade</b> · Double-sided printed PET felt · Reusable year after year
          </>
        ),
        price: (
          <p>
            <b>Price</b> <P gbp="£1,150" usd="$1,450" eur="€1,325" />
          </p>
        ),
      },
      {
        n: "07",
        kicker: "Festive photo prop",
        title: "Santa's Sleigh",
        img: "/festive/sleigh.jpg",
        copy:
          "A freestanding photo-ready festive sleigh in printed PET felt for seasonal photo booths, winter arrivals, and holiday styling.",
        dims: (
          <>
            <b>Freestanding prop</b> · Quick slot-together assembly · No tools required
          </>
        ),
        price: (
          <p>
            <b>Price</b> <P gbp="£895" usd="$1,125" eur="€1,025" />
          </p>
        ),
      },
    ],
  },
  {
    id: "ramadan",
    kicker: "Seasonal Collection 02",
    heading: "Ramadan & Eid Gatherings",
    sub: "Architectural Dividers, octagonal walk-in play pods, and freestanding lantern sets crafted for Iftar dinners, Suhoor lounges, and Eid family celebrations.",
    items: [
      {
        n: "08",
        kicker: "Modular room divider",
        title: "Eid Garden Divider",
        img: "/ramadan/01-eid-garden.jpg",
        copy:
          "A serene courtyard gazebo inspired by classical Persian and Andalusian miniature gardens, with celadon domes, damask roses, and an opening arched double door.",
        dims: (
          <>
            <b>Width</b> 225 cm · <b>Height</b> 154 cm · <b>Depth</b> 35 cm
          </>
        ),
        price: (
          <p>
            <b>Price</b> <P gbp="£1,150" usd="$1,450" eur="€1,325" />
          </p>
        ),
      },
      {
        n: "09",
        kicker: "Walk-in play pod",
        title: "Lantern Majlis Pod",
        img: "/ramadan/05-lantern-majlis.jpg",
        copy:
          "An octagonal walk-in play sanctuary with working shutters and glowing lantern artwork — giving younger guests their own dedicated space during Iftar and Eid banquets.",
        dims: (
          <>
            <b>8-wall octagonal pod</b> · Freestanding slotted PET felt · Fast tool-free setup
          </>
        ),
        price: (
          <p>
            <b>Price</b> <P gbp="£1,650" usd="$2,095" eur="€1,895" />
          </p>
        ),
      },
      {
        n: "10",
        kicker: "Freestanding accessories",
        title: "Moon & Lanterns Set",
        img: "/ramadan/04-moon-lanterns.jpg",
        copy:
          "A sculpted crescent moon paired with three graduated brass-inspired lanterns on slotted felt bases — ideal as a welcome vignette or alongside any Divider.",
        dims: (
          <>
            <b>4-piece set</b> · Crescent Moon 85 × 85 cm + 3 graduated lanterns
          </>
        ),
        price: (
          <p>
            <b>Price</b> <P gbp="£495" usd="$595" eur="€575" />
          </p>
        ),
      },
    ],
  },
];

const eventDetails: { h: string; p: string[] }[] = [
  {
    h: "Fast venue setup",
    p: ["Sets up and packs away in 5 to 15 minutes with no tools, screws, or wall fixings — ideal for tight venue load-in windows and heritage properties."],
  },
  {
    h: "Built for repeated events",
    p: ["Unlike single-use cardboard or foam-board props, thick printed PET felt is designed to be reused across a planner's bookings or kept by families as a playroom keepsake."],
  },
  {
    h: "Bespoke event studio",
    p: ["Custom monograms, family crests, invitation palettes, venue facades, and children's party themes illustrated to order by our London design team."],
  },
  {
    h: "Venue documentation",
    p: ["PET-felt supplier material and fire test reports are available on request for venue operations teams and estate managers."],
  },
  {
    h: "Lead times & global shipping",
    p: ["Standard pieces ship worldwide in 4–6 weeks; bespoke illustrated commissions in 5–7 weeks. Trade pricing available for event agencies and multi-set orders."],
  },
  {
    h: "Material samples",
    p: ["Request a printed PET-felt sample pack to inspect the thickness, tactile finish, and print clarity before ordering."],
  },
];

const eventCerts = [
  ["cert-made-in-britain", "Made in Britain"],
  ["cert-patented", "Patented"],
  ["cert-hand-made", "Hand crafted"],
];

const kicker = "font-[family-name:var(--font-poppins)] text-[10px] tracking-[0.24em] uppercase text-[#7A2E43] font-medium";
const rule = "border-t border-[#d9d3c7]";

export default function EventsPage() {
  return (
    <main className={`${bitter.variable} ${poppins.variable} bg-[#f7f4ee] text-[#1f1d1a] font-[family-name:var(--font-poppins)] font-light`}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#f7f4ee]/90 backdrop-blur-md border-b border-[#e6e0d4]">
        <div className="mx-auto max-w-5xl px-5 md:px-8 h-14 flex items-center justify-between gap-4">
          <Link href="/" aria-label="Screenery home">
            <Image src="/images/screenery-logo-dark.svg" alt="Screenery" width={180} height={37} className="h-5 md:h-6 w-auto" priority />
          </Link>
          <nav className="hidden lg:flex items-center gap-5 whitespace-nowrap text-[10px] tracking-[0.18em] uppercase text-[#47423a]">
            <a href="#signature" className="hover:text-[#7A2E43]">Signature Events</a>
            <a href="#bespoke" className="hover:text-[#7A2E43]">Bespoke</a>
            <a href="#festive" className="hover:text-[#7A2E43]">Festive</a>
            <a href="#ramadan" className="hover:text-[#7A2E43]">Ramadan &amp; Eid</a>
            <a href="#details" className="hover:text-[#7A2E43]">Details</a>
          </nav>
          <div className="flex items-center gap-2.5 md:gap-3">
            <a
              href="/events/Events-Screenery-Catalogue-2026.pdf"
              download
              className="text-[10px] tracking-[0.16em] uppercase font-medium border border-[#7A2E43] text-[#7A2E43] px-3.5 py-2 rounded-full hover:bg-[#7A2E43] hover:text-white transition-colors whitespace-nowrap"
            >
              Download PDF
            </a>
            <Link
              href="/#contact"
              className="text-[10px] tracking-[0.18em] uppercase font-medium bg-[#1f1d1a] text-white px-3.5 py-2 rounded-full hover:bg-[#7A2E43] transition-colors whitespace-nowrap"
            >
              Request quote
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-5xl px-5 md:px-8 pt-7 md:pt-10 pb-8 md:pb-12">
        <div className="grid gap-6 lg:grid-cols-[1fr_285px] lg:grid-rows-[auto_auto] lg:gap-x-8 lg:gap-y-5">
          <div className="relative aspect-[3/2] overflow-hidden rounded-[8px] lg:col-start-1 lg:row-start-1 xl:row-span-2 xl:aspect-auto xl:h-full xl:min-h-[430px]">
            <Image
              src="/events/hero-events.jpg"
              alt="Screenery Events Birthday Pavilion Divider in a luxury celebration salon"
              fill
              priority
              sizes="(min-width:1024px) 720px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="lg:col-start-2 lg:row-start-1">
            <p className={kicker}>Screenery Events Collection</p>
            <h1 className="font-[family-name:var(--font-bitter)] font-normal text-[28px] md:text-[34px] leading-[1.1] mt-2">
              Luxury celebrations, set up in minutes.
            </h1>
            <p className="mt-3.5 text-[13.5px] leading-[1.6] text-[#3f3b35]">
              Hand-illustrated freestanding PET-felt Dividers and play settings for luxury kids&apos; parties, Bar &amp; Bat Mitzvahs, destination weddings, and bespoke family celebrations. Delivered ready for fast, tool-free setup — and designed to be reused or kept as an heirloom.
            </p>
            <p className="mt-3 text-[12px] text-[#3f3b35]">
              <b className="font-medium text-[#7A2E43]">Production &amp; global delivery:</b> 4–6 weeks (bespoke 5–7 weeks).
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 lg:col-start-1 lg:row-start-2 xl:col-start-2 xl:row-start-2 xl:grid-cols-1 xl:self-end [&_figure]:max-w-[260px] xl:[&_figure]:max-w-[215px]">
            <figure>
              <div className="relative aspect-[3/2] overflow-hidden rounded-[6px]">
                <Image src="/festive/dining.jpg" alt="Festive celebration dining setup" fill sizes="(min-width:1280px) 215px, (min-width:640px) 260px, 50vw" quality={90} className="object-cover" />
              </div>
              <figcaption className="mt-1.5 text-[9.5px] tracking-[0.2em] uppercase text-[#6f695e]">Winter &amp; festive parties</figcaption>
            </figure>
            <figure>
              <div className="relative aspect-[3/2] overflow-hidden rounded-[6px]">
                <Image src="/ramadan/venue-lounge.jpg" alt="Ramadan and Eid family celebration lounge" fill sizes="(min-width:1280px) 215px, (min-width:640px) 260px, 50vw" quality={90} className="object-cover" />
              </div>
              <figcaption className="mt-1.5 text-[9.5px] tracking-[0.2em] uppercase text-[#6f695e]">Ramadan, Eid &amp; galas</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Product Sections */}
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
                  <div className={`${rule} mt-3.5 pt-2.5 text-[11.5px] leading-[1.65] text-[#6f695e] [&_b]:font-medium [&_b]:text-[#1f1d1a]`}>{it.dims}</div>
                  <div className={`${rule} mt-auto pt-2.5 text-[12px] leading-[1.65] [&_b]:font-medium`}>{it.price}</div>
                  <div className="mt-2.5 flex flex-wrap gap-x-5 text-[12.5px]">
                    <FestiveEnquire name={`Events: ${it.title}`}>Enquire about {it.title}</FestiveEnquire>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Bespoke Studio */}
      <section id="bespoke" className="scroll-mt-16 border-t border-[#e2dcd0] bg-[#f1ece1]">
        <div className="mx-auto max-w-5xl px-5 md:px-8 py-12 md:py-16 grid md:grid-cols-[1.1fr_1fr] gap-8 md:gap-12 items-center">
          <div>
            <p className={kicker}>Bespoke Events Studio</p>
            <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[26px] md:text-[32px] leading-[1.12] mt-2">
              Custom monograms, themes &amp; event worlds.
            </h2>
            <p className="mt-3.5 text-[13.5px] leading-[1.65] text-[#3f3b35]">
              Planning a destination wedding, milestone Bar or Bat Mitzvah, or one-of-a-kind children&apos;s birthday? Send us your invitation suite, colour palette, or moodboard. Our London design studio illustrates bespoke Dividers and play settings that match the event architecture — ready to be reused or treasured afterwards.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <FestiveEnquire name="Events: Bespoke Commission">Start a bespoke brief</FestiveEnquire>
            </div>
          </div>
          <div className="relative aspect-[3/2] overflow-hidden rounded-[8px]">
            <Image src="/events/04-bespoke-atelier.jpg" alt="Bespoke custom monogrammed Screenery Event Divider" fill sizes="(min-width:768px) 45vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* Trusted by luxury hospitality */}
      <section className="mx-auto max-w-5xl px-5 md:px-8 py-10 md:py-12 border-t border-[#e2dcd0]">
        <p className="text-[10px] tracking-[0.26em] uppercase text-[#6f695e] mb-5 text-center">
          Trusted by leading luxury hotels &amp; hospitality venues worldwide
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-4 opacity-70">
          {logos.slice(0, 14).map((l: { src: string; alt: string }) => (
            <Image key={l.alt} src={l.src} alt={l.alt} width={120} height={36} className="h-6 md:h-7 w-auto object-contain grayscale" />
          ))}
        </div>
      </section>

      {/* Practical Details */}
      <section id="details" className="scroll-mt-16 border-t border-[#e2dcd0] bg-[#f7f4ee]">
        <div className="mx-auto max-w-5xl px-5 md:px-8 py-12 md:py-16">
          <p className={kicker}>Practical Information</p>
          <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[24px] md:text-[30px] leading-tight mt-1">
            Built for real event turnarounds.
          </h2>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-7">
            {eventDetails.map((d) => (
              <div key={d.h} className="border-t border-[#d9d3c7] pt-3.5">
                <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#7A2E43]">{d.h}</h3>
                {d.p.map((para, i) => (
                  <p key={i} className="mt-2 text-[13px] leading-[1.6] text-[#3f3b35]">{para}</p>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-10 pt-6 border-t border-[#d9d3c7] flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              {eventCerts.map(([file, alt]) => (
                <Image key={file} src={`/festive/${file}.png`} alt={alt} width={96} height={48} className="h-10 w-auto object-contain opacity-80" />
              ))}
            </div>
            <p className="text-[11.5px] text-[#6f695e]">
              Product visualisations shown · Printed PET-felt samples available on request.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
