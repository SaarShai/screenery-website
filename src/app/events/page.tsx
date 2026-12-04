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
  "Luxury celebrations, set up in minutes. Bespoke freestanding PET-felt entryways, photo-opportunity walls, seating charts, bar surrounds, novelty head-cutout booths, and walk-in play pods for birthdays, weddings, baby showers, Bar & Bat Mitzvahs, brand launches, and ballroom galas.";
const shareImage = { url: "/events/sets/2C-Tuscan-Entryway-SeatingChart-Amara-Luca-Outdoor.jpg", width: 1264, height: 848, alt: "Screenery Events Collection at a luxury Tuscan courtyard wedding" };

export const metadata: Metadata = {
  title,
  alternates: { canonical: "/events" },
  description,
  openGraph: { type: "website", siteName: "Screenery", url: "/events", title, description, images: [shareImage] },
  twitter: { card: "summary_large_image", title, description, images: [shareImage.url] },
};

type EventSet = {
  title: string;
  tag: string;
  img: string;
  desc: string;
};

type Category = {
  id: string;
  nav: string;
  kicker: string;
  heading: string;
  sub: string;
  accent: string;
  hero: EventSet;
  items: EventSet[];
};

const categories: Category[] = [
  {
    id: "birthdays",
    nav: "Birthdays",
    kicker: "01 · Birthdays",
    heading: "Villa dinners, rooftops, cocktail clubs & photo booths",
    sub: "From sunlit Italian villa dinners and sunset rooftop 18ths to buzzing 21st cocktail lofts, playful Riviera head-cutout booths, and multi-generational 70th orangeries.",
    accent: "#B5522A",
    hero: {
      title: "Amalfi Terrace · Sophie",
      tag: "Outdoor Villa Dinner · 3-Panel Scalloped Divider & Lemon Urn",
      img: "/events/sets/1A-Amalfi-Sophie-Outdoor.jpg",
      desc: "Hand-painted majolica ceramic tiles and bright lemon boughs on thick matte PET felt with matching freestanding lemon-urn floor prop.",
    },
    items: [
      { title: "Midnight Disco · Chloe", tag: "Indoor Cocktail Salon", img: "/events/sets/1B-Midnight-Disco-Chloe-Indoor.jpg", desc: "Bold 1970s burgundy, tangerine, and gold geometric arches paired with a matching tabletop felt bar arch." },
      { title: "Secret Garden · David", tag: "Outdoor Marquee Lunch", img: "/events/sets/1C-Secret-Garden-David-Outdoor.jpg", desc: "Painterly English woodland foliage and heritage crest on a 4-panel arched Divider." },
      { title: "Sunset Rooftop · Mia", tag: "Outdoor Walk-Through Arch", img: "/events/sets/1D-Rooftop-18th-Mia-Outdoor.jpg", desc: "Compact scalloped walk-through photo arch with starburst and disco-cherry floor cutouts." },
      { title: "Aperitivo Club · Leo's Night", tag: "Indoor Loft & Bar Surround", img: "/events/sets/1E-Cocktail-Loft-21st-Leo-Indoor.jpg", desc: "Stepped photo-booth backdrop, matching bar wrap, and oversized cocktail floor cutouts." },
      { title: "Grand Orangery · Eleanor", tag: "Multi-Generational Orangery", img: "/events/sets/1F-Grand-Orangery-70th-Eleanor-Indoor.jpg", desc: "Champagne gold and sage chinoiserie vaulted backdrop with matching welcome board." },
      { title: "California Sunset · Elena", tag: "Beverly Hills Villa · Photo Wall & Bar", img: "/events/sets/1G-Beverly-Hills-Villa-Elena-USA.jpg", desc: "Bold terracotta, cobalt, and citrus modern graphic backdrop with matching cocktail bar surround." },
      { title: "Birthday VIP · Riviera Yacht", tag: "Novelty Head-Cutout Booth", img: "/events/sets/6B-Riviera-Yacht-Birthday-Cutout-Outdoor.jpg", desc: "Cheeky 1960s French Riviera jet-setter face-in-hole photo board on warm cream PET felt." },
    ],
  },
  {
    id: "weddings",
    nav: "Weddings",
    kicker: "02 · Weddings",
    heading: "Entryways, seating charts & playful photo moments",
    sub: "Elevate estate lawns, glasshouses, and twilight courtyards with custom-illustrated PET-felt arrival portals, Order of the Day schedules, entrance photo-ops, and novelty head-cutout booths.",
    accent: "#2F5E5B",
    hero: {
      title: "Tuscan Courtyard · Amara & Luca",
      tag: "Outdoor Twilight Courtyard · Entryway Arch & Seating Chart",
      img: "/events/sets/2C-Tuscan-Entryway-SeatingChart-Amara-Luca-Outdoor.jpg",
      desc: "Emerald-and-gold Renaissance walk-through welcome portal paired with a matching freestanding arched Seating Chart board.",
    },
    items: [
      { title: "Villa Orangery · Olivia & James", tag: "Estate Lawn · Arch & Order of the Day", img: "/events/sets/2A-Villa-Orangery-Olivia-James-Outdoor.jpg", desc: "French blue chinoiserie 3-panel arch paired with a beautifully lettered freestanding Order of the Day schedule board." },
      { title: "Modern Glasshouse · Zuri & Malik", tag: "Glasshouse Entrance · Welcome Photo-Op", img: "/events/sets/2B-Modern-Minimalist-Clara-Marcus-Welcome-PhotoOp.jpg", desc: "Matisse-inspired terracotta and olive botanical 3-panel photo backdrop with matching curved entrance welcome sign." },
      { title: "The Happy Couple · Regency Tandem", tag: "Novelty Head-Cutout Booth", img: "/events/sets/6A-Regency-Tandem-Wedding-Cutout-Outdoor.jpg", desc: "Storybook gouache illustration of a Regency couple on a tandem bicycle in a sunlit English rose garden." },
      { title: "Palace Courtyard · Nour & Karim", tag: "Dubai Villa Terrace · Arrival & Welcome", img: "/events/sets/2D-Dubai-Villa-Wedding-Nour-Karim-ME.jpg", desc: "Champagne-gold, ivory, and emerald geometric filigree 3-panel wedding arch with matching welcome board." },
      { title: "Claire & Thomas · Vineyard Vow Renewal", tag: "Outdoor Vineyard · Backdrop & Schedule", img: "/events/sets/11A-Vineyard-Anniversary-Claire-Thomas-Outdoor.jpg", desc: "Heirloom olive-branch and white-rose 3-panel arch paired with an Order of the Evening schedule board at golden hour." },
    ],
  },
  {
    id: "kids",
    nav: "Kids' Parties",
    kicker: "03 · Kids' Birthday Parties",
    heading: "Play zones, castles, walk-in pods & ballroom galas",
    sub: "Turn backyards, playrooms, marquees, and five-star ballrooms into unforgettable worlds children can walk through, pose inside, and keep in their bedroom long after the party ends.",
    accent: "#2D7A5E",
    hero: {
      title: "Eloise's Magic Forest Gala",
      tag: "Grand Hotel Ballroom · 5-Panel Stage & Floor Props",
      img: "/events/sets/7A-Ballroom-Eloises-Magic-Forest-Kids-Gala.jpg",
      desc: "Sweeping 5-panel fairytale woodland backdrop framing the dessert stage with freestanding felt deer, toadstools, and lanterns.",
    },
    items: [
      { title: "Safari Explorer · Max Turns 4", tag: "Outdoor Walk-Through & Jeep Cutout", img: "/events/sets/4A-Safari-Entryway-Max-4-Outdoor.jpg", desc: "Compact jungle-leaf walk-through entryway, 3-panel safari backdrop, giraffe, and open-window jeep photo cutout." },
      { title: "Fairy-Tale Castle · Emma Is 6", tag: "Indoor Walk-In Castle", img: "/events/sets/4B-Castle-Playhouse-Emma-6-Indoor.jpg", desc: "4-panel turret playhouse with open doorway and shuttered windows, plus unicorn and crown floor cutouts." },
      { title: "Blast-Off Space · Zion · 7", tag: "Porthole Photo-Booth", img: "/events/sets/4C-Space-Photobooth-Noah-7-Indoor.jpg", desc: "Sculpted rocket-ship backdrop with circular porthole photo cutout, paired with astronaut and Saturn props." },
      { title: "Lily's Sweet Shop Pod", tag: "Walk-In Octagonal Play Pod", img: "/events/sets/4D-Sweet-Shop-Play-Pod-Lily-Outdoor.jpg", desc: "8-wall Parisian patisserie walk-in PET-felt pod with open doorway and ice-cream serving hatch." },
      { title: "Oliver's Dino Camp Pod", tag: "Walk-In Octagonal Play Pod", img: "/events/sets/4E-Dino-Camp-Play-Pod-Oliver-Indoor.jpg", desc: "Jungle-leaf octagonal explorer pod with lookout windows and storybook dinosaur artwork." },
      { title: "Step Right Up! · Vintage Circus", tag: "3-Head Circus Cutout Booth", img: "/events/sets/6C-Circus-Kids-Birthday-Cutout-Outdoor.jpg", desc: "Child-height circus-tent face-in-hole board featuring a ringmaster, crowned lion, and strongman." },
      { title: "Arabian Garden · Zara", tag: "Dubai Private Villa Courtyard", img: "/events/sets/4F-Dubai-Villa-Kids-Party-Zara-ME.jpg", desc: "Turquoise, coral, and gold garden-palace backdrop with freestanding camel, palm, and lantern props." },
    ],
  },
  {
    id: "baby-showers",
    nav: "Baby Showers",
    kicker: "04 · Baby Showers",
    heading: "Sunlit brunches, nursery charm & pastel arches",
    sub: "Soft, tactile matte PET-felt backdrops and floor cutouts that frame dessert tables, grazing stations, and gift corners with zero glare in daytime photography.",
    accent: "#C48A2C",
    hero: {
      title: "Little Lemon & Sun · Oh Baby Leo",
      tag: "Outdoor Garden Brunch · Layered Photo Wall",
      img: "/events/sets/3A-Lemon-Sun-Baby-Leo-Outdoor.jpg",
      desc: "Staggered scalloped butter-yellow and sky-blue Mediterranean watercolour arches with freestanding sun and lemon-basket floor props.",
    },
    items: [
      { title: "Storybook Nursery · Welcome Baby Mei", tag: "Indoor Conservatory · Gift-Corner Backdrop", img: "/events/sets/3B-Storybook-Nursery-Maya-Indoor.jpg", desc: "Classic British watercolour hot-air balloons, woodland bears, and bunting with matching slotted felt floor cutouts." },
      { title: "Modern Pastel Clouds · Baby on the Way", tag: "Belgravia Townhouse · Sculptural Photo Wall", img: "/events/sets/3C-Modern-Pastel-Clouds-Indoor.jpg", desc: "Playful Scandinavian lilac, peach, and mint wavy-top arches paired with freestanding rainbow and teddy-bear props." },
      { title: "Tropical Courtyard · Welcome Baby Noah", tag: "Palm Beach Estate Poolside · Tropical Brunch", img: "/events/sets/3D-Palm-Beach-Baby-Shower-Noah-USA.jpg", desc: "Vibrant coral, palm green, turquoise, and butter-yellow scalloped backdrop with felt palm and cradle props." },
    ],
  },
  {
    id: "mitzvahs",
    nav: "Bar & Bat Mitzvahs",
    kicker: "05 · Bar & Bat Mitzvahs",
    heading: "Banquet halls, ballroom stages & club lounges",
    sub: "Switch seamlessly from formal dinner arrival arches and custom family seating charts to five-star ballroom DJ stages, dancefloor photo walls, and poolside lounges.",
    accent: "#263B6A",
    hero: {
      title: "Art Deco Heritage · Ariel",
      tag: "Indoor Candlelit Banquet · Arrival Arch & Seating Chart",
      img: "/events/sets/5C-Art-Deco-Arrival-Ariel-Indoor.jpg",
      desc: "Midnight-navy and champagne-gold vaulted arrival arch flanked by gilded celestial side panels and a custom arched family Seating Chart.",
    },
    items: [
      { title: "Celebrating Layla · Ballroom Suite", tag: "Five-Star Ballroom · Stage, DJ & VIP Lounge", img: "/events/sets/7C-Ballroom-Stage-Lounge-Layla.jpg", desc: "Plum, dusty rose, and champagne-gold stage backdrop coordinated with a printed PET-felt DJ booth front and curved VIP lounge dividers." },
      { title: "Club Neon · Ethan Bar Mitzvah", tag: "Indoor Club Dancefloor · Flat 3-Panel Wall", img: "/events/sets/5A-Club-Neon-Flat-Ethan-Indoor.jpg", desc: "High-energy cobalt, magenta, and acid-yellow street-graphic 3-panel photo wall with flat die-cut sneaker and boombox props." },
      { title: "Riviera Sunset · Talia's Bat Mitzvah", tag: "Outdoor Poolside Terrace · Twilight Photo-Wall", img: "/events/sets/5B-Riviera-Poolside-Talia-Outdoor.jpg", desc: "Coral, hot pink, and turquoise staggered scalloped arches paired with freestanding palm and disco-ball floor cutouts." },
    ],
  },
  {
    id: "bridal-hens",
    nav: "Bridal & Hens",
    kicker: "06 · Bridal Showers, Engagements & Hen Parties",
    heading: "Pre-wedding celebrations made for the camera",
    sub: "Coordinate every chapter leading up to the big day with bespoke couple monograms, Mimosa Bar signage, coastal twilight welcome arches, and poolside hen photo booths.",
    accent: "#B84A6A",
    hero: {
      title: "Miss to Mrs · Hannah",
      tag: "Sunlit Conservatory · Backdrop & Live Mimosa Bar",
      img: "/events/sets/9A-Bridal-Shower-Hannah-Outdoor.jpg",
      desc: "Watercolour blush peony scalloped backdrop paired with a matching Mimosa Bar sign and champagne-bottle floor cutout beside the live bar.",
    },
    items: [
      { title: "Sophia & Daniel · Engaged", tag: "Twilight Coastal Terrace · Engagement Wall", img: "/events/sets/9B-Engagement-Sophia-Daniel-Outdoor.jpg", desc: "Royal blue and gold Mediterranean olive-grove 3-panel photo wall with matching welcome board under evening string lights." },
      { title: "Final Fiesta · Zoe", tag: "Poolside Villa · Bachelorette Photo Wall", img: "/events/sets/9C-Hen-Party-Zoe-Poolside-Outdoor.jpg", desc: "Hot pink, tangerine, and turquoise retro-pop scalloped backdrop with oversized felt heart-sunglasses and cocktail floor props." },
    ],
  },
  {
    id: "brand-launches",
    nav: "Brand Launches",
    kicker: "07 · Brand Launches, Press Days & VIP Pop-Ups",
    heading: "Tactile brand worlds built for press & guests",
    sub: "Replace disposable foam-board press walls with reusable, museum-matte printed PET felt — complete with matching product display plinths, tasting bars, and tester counters.",
    accent: "#A44F2E",
    hero: {
      title: "Solaire · Eau de Parfum Launch",
      tag: "Parisian Gallery · Fragrance Press Wall & Plinths",
      img: "/events/sets/8A-Solaire-Perfume-Launch-Indoor.jpg",
      desc: "Sculptural golden flacon artwork across a 3-panel arched press wall with two matching printed PET-felt display plinths for live scent testing.",
    },
    items: [
      { title: "Maison Dorée · Champagne Launch", tag: "Mediterranean Terrace · Tasting Bar & Crest Wall", img: "/events/sets/8B-Maison-Doree-Champagne-Launch-Outdoor.jpg", desc: "Emerald and gold heritage crest photo wall paired with a matching champagne-tasting bar surround for sommelier service." },
      { title: "Botanica · Botanical Skincare Pop-Up", tag: "Soho Flagship · Pop-Up Wall & Tester Counter", img: "/events/sets/8C-Botanica-Skincare-PopUp-Indoor.jpg", desc: "Bold sage and cobalt dropper-bottle wavy-arch wall paired with a matching printed PET-felt tester counter." },
    ],
  },
  {
    id: "galas-seasonal",
    nav: "Galas & Seasonal",
    kicker: "08 · Charity Galas, Anniversaries & Seasonal Events",
    heading: "Grand balls, vow renewals & year-round holidays",
    sub: "Invest once and restyle season after season — from black-tie palace charity balls and golden vineyard anniversaries to New Year's Eve, ballroom Halloween, and spring garden Easter hunts.",
    accent: "#6E2B42",
    hero: {
      title: "The Autumn Ball · Black-Tie Charity Gala",
      tag: "Palace Ballroom · Charity Gala Arrival, Schedule & Bar",
      img: "/events/sets/7B-Ballroom-Autumn-Ball-Charity-Gala.jpg",
      desc: "Deep emerald and gold VIP arrival photo wall paired with an Order of the Evening & Live Auction board and matching Champagne Bar wrap.",
    },
    items: [
      { title: "Happy New Year 2027 · NYE Gala", tag: "Black-Tie Ballroom · Photo Wall & Bar", img: "/events/sets/11B-Happy-New-Year-2027-Ballroom-Indoor.jpg", desc: "Roaring-20s obsidian and champagne-gold Art Deco photo wall paired with a matching 2027 champagne bar surround." },
      { title: "Happy Halloween · Ballroom Event", tag: "Grand Ballroom · Halloween Gala", img: "/events/sets/11C-Luxury-Halloween-Event-Ballroom-Indoor.jpg", desc: "Storybook moonlit gothic-arch backdrop, matching cocktail bar wrap, and die-cut pumpkin stack & black cat floor props." },
      { title: "Easter in the Garden", tag: "Country Garden · Family Easter Hunt", img: "/events/sets/11D-Spring-Garden-Easter-Outdoor.jpg", desc: "Spring botanical watercolour scalloped wall with freestanding giant painted Easter egg and storybook bunny cutouts." },
    ],
  },
  {
    id: "cultural",
    nav: "Cultural",
    kicker: "09 · Cultural Celebrations",
    heading: "Rich heritage palettes for multi-day & family feasts",
    sub: "Vibrant, deeply saturated matte prints crafted for Sangeet & Mehndi nights, Diwali Festivals of Lights, and Lunar New Year family banquets — alongside our dedicated Ramadan & Eid collection.",
    accent: "#8E2958",
    hero: {
      title: "Priya & Arjun · Sangeet & Mehndi",
      tag: "Twilight Courtyard · 4-Panel Stage & Welcome Board",
      img: "/events/sets/10A-Sangeet-Mehndi-Priya-Arjun-Outdoor.jpg",
      desc: "Hand-illustrated Rajasthani palace arches, marigolds, and peacocks in magenta, saffron, emerald, and gold with matching welcome board.",
    },
    items: [
      { title: "Happy Diwali · Festival of Lights", tag: "Candlelit Ballroom · Arrival Arch & Diya Props", img: "/events/sets/10B-Diwali-Festival-Of-Lights-Indoor.jpg", desc: "Royal plum, crimson, and gold rangoli mandala and lotus 3-panel vaulted arch with freestanding glowing-diya floor cutouts." },
      { title: "Happy Lunar New Year · Chinoiserie", tag: "Grand Dining Hall · Family Banquet Wall", img: "/events/sets/10C-Lunar-New-Year-Banquet-Indoor.jpg", desc: "Lacquer crimson, imperial gold, and jade lantern-and-blossom 3-panel photo wall with matching family banquet welcome board." },
    ],
  },
  {
    id: "festive-events",
    nav: "Festive Events",
    kicker: "10 · Seasonal Events",
    heading: "Hotel kids' Christmas galas, corporate family days & grottos",
    sub: "Transform five-star hotel ballrooms, corporate headquarters, and winter venues into bustling storybook Christmas celebrations — complete with walk-in play facades, Santa's Sleigh photo-ops, and branded hot-chocolate bars.",
    accent: "#8B2635",
    hero: {
      title: "Winter Wonderland · Hotel Kids' Christmas Gala",
      tag: "Five-Star Hotel Ballroom · Children's Christmas Gala",
      img: "/events/sets/F1-Hotel-Ballroom-Kids-Christmas.jpg",
      desc: "Sweeping printed PET-felt Gingerbread & Alpine Chalet play village with freestanding Santa's Sleigh photo booth and kids-sized banquet seating.",
    },
    items: [
      { title: "Corporate Family Day · Gingerbread House & Bar", tag: "Corporate HQ Atrium · Staff & Families Party", img: "/events/sets/F2-Corporate-Family-Christmas-Party.jpg", desc: "Freestanding Screenery Gingerbread House photo wall with pro photographer, Santa's Sleigh cutouts, and matching printed PET-felt hot-chocolate bar." },
      { title: "Santa's Grotto · Winter Wonderland Entry", tag: "Winter Gala Hall · Walk-Through Arrival Arch", img: "/events/sets/F3-Luxury-Santas-Grotto-Event.jpg", desc: "Doorway-height sculpted alpine-chalet walk-through grotto arch flanked by freestanding snowy pine trees, gingerbread figures, and woodland props." },
    ],
  },
  {
    id: "ramadan-events",
    nav: "Ramadan & Eid",
    kicker: "11 · Seasonal Events",
    heading: "Grand Iftar banquets, Eid kids' ballrooms & VIP Suhoor tents",
    sub: "Elevate five-star hotel Iftar banquets, corporate Suhoor lounges, and royal family Eid celebrations with architectural Dividers, octagonal walk-in play pods, and sculpted crescent-and-lantern photo displays.",
    accent: "#1D5B5C",
    hero: {
      title: "Eid Mubarak · Grand Ballroom Arrival",
      tag: "Five-Star Hotel Ballroom · Grand Iftar & Eid Banquet",
      img: "/events/sets/R1-Grand-Iftar-Eid-Ballroom-Banquet.jpg",
      desc: "3-panel Persian garden pavilion Divider paired with freestanding crescent moon and graduated lanterns — framed for family portraits with a pro photographer.",
    },
    items: [
      { title: "Lantern Majlis · Eid Kids' Pavilion", tag: "Luxury Hotel Ballroom · Eid Kids' Play Zone", img: "/events/sets/R2-Luxury-Eid-Kids-Ballroom-Pod.jpg", desc: "8-wall octagonal walk-in PET-felt Play Pod with shuttered windows alongside miniature gold kids' banquet seating and crescent-moon balloons." },
      { title: "Ramadan Kareem · Twilight Suhoor Pavilion", tag: "Hotel Courtyard Majlis · Corporate & VIP Suhoor", img: "/events/sets/R3-Corporate-VIP-Suhoor-Gathering.jpg", desc: "Moonlit Arabian old-town skyline arrival backdrop with sculpted crescent-and-lantern floor props and a matching printed PET-felt Arabic-coffee bar." },
    ],
  },
];

const eventDetails: { h: string; p: string }[] = [
  { h: "5–15 minute setup", p: "Slots together without tools, screws, or wall fixings — ideal for tight venue load-in windows and heritage properties." },
  { h: "Durability & reusability", p: "Built from thick 24 mm twin-ply PET felt designed to withstand repeated bookings, travel, and multiple events — replacing single-use foam board and PVC. Packs flat into Wanderland storage boxes between events." },
  { h: "Bespoke studio", p: "Send your invitation suite, brand guidelines, moodboard, or party theme. Our London studio illustrates custom artwork matched to your venue." },
  { h: "Pricing & trade orders", p: "All prices include bespoke artwork and up to 2 proof rounds (extra rounds £95), ex-shipping: Welcome Boards £875 | $1,230 | €1,075, Bar/DJ & 2-Head Booths £1,095, Plinth Pairs £1,495, 3-Head Booths £1,695, Entryway Arches £1,795, Photo Backdrops £1,895–£2,695, and Walk-In Play Pods £2,295 (oversize freight). Trade pricing available for event agencies & multi-piece orders." },
  { h: "Lead times & shipping", p: "Production and delivery worldwide in 4–6 weeks, once design approved." },
  { h: "Samples & venue docs", p: "Printed PET-felt sample packs and supplier material/fire test reports are available on request for hotel and estate operations teams." },
];

const eventCerts = [
  ["cert-made-in-britain", "Made in Britain"],
  ["cert-patented", "Patented"],
  ["cert-hand-made", "Hand crafted"],
];

export default function EventsPage() {
  return (
    <main className={`${bitter.variable} ${poppins.variable} bg-[#f7f4ee] text-[#1f1d1a] font-[family-name:var(--font-poppins)] font-light`}>
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#f7f4ee]/92 backdrop-blur-md border-b border-[#e6e0d4]">
        <div className="mx-auto max-w-6xl px-5 md:px-8 h-14 flex items-center justify-between gap-4">
          <Link href="/" aria-label="Screenery home">
            <Image src="/images/screenery-logo-dark.svg" alt="Screenery" width={180} height={37} className="h-5 md:h-6 w-auto" priority />
          </Link>
          <nav className="hidden xl:flex items-center gap-4 whitespace-nowrap text-[10px] tracking-[0.16em] uppercase text-[#47423a]">
            {categories.slice(0, 8).map((c) => (
              <a key={c.id} href={`#${c.id}`} className="hover:text-[#7A2E43] transition-colors">
                {c.nav}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2.5">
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
      <section className="mx-auto max-w-6xl px-5 md:px-8 pt-8 md:pt-11 pb-10 md:pb-14">
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] items-center">
          <div className="relative aspect-[3/2] overflow-hidden rounded-[10px]">
            <Image
              src="/events/sets/2C-Tuscan-Entryway-SeatingChart-Amara-Luca-Outdoor.jpg"
              alt="Screenery Events Tuscan Courtyard Wedding Entryway and Seating Chart"
              fill
              priority
              sizes="(min-width:1024px) 60vw, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <p className="text-[10px] tracking-[0.26em] uppercase text-[#7A2E43] font-medium">Screenery Events Collection · 2026</p>
            <h1 className="font-[family-name:var(--font-bitter)] font-normal text-[30px] md:text-[38px] leading-[1.08] mt-2">
              Luxury celebrations, <em className="italic text-[#7A2E43]">set up in minutes.</em>
            </h1>
            <p className="mt-4 text-[14px] leading-[1.65] text-[#3f3b35]">
              Bespoke freestanding PET-felt entryways, photo-opportunity walls, seating charts, bar surrounds, novelty head-cutout booths, and walk-in play pods — crafted in Britain for luxury weddings, milestone birthdays, Bar &amp; Bat Mitzvahs, brand launches, and grand ballroom galas.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {categories.map((c) => (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  className="text-[10px] tracking-[0.15em] uppercase px-3 py-1.5 rounded-full border border-[#d9d3c7] text-[#47423a] hover:border-[#7A2E43] hover:text-[#7A2E43] transition-colors"
                >
                  {c.nav}
                </a>
              ))}
            </div>
            <p className="mt-4 text-[11.5px] text-[#6f695e]">
              Product visualisations shown · Bespoke event pieces from <b className="font-medium text-[#1f1d1a]">£875 – £2,695 ex-shipping</b> (bespoke artwork included) · Global delivery 4–6 weeks.
            </p>
          </div>
        </div>
      </section>

      {/* All 11 Event Categories */}
      <div className="mx-auto max-w-6xl px-5 md:px-8 pb-14 space-y-14 md:space-y-18">
        {categories.map((cat) => (
          <section key={cat.id} id={cat.id} className="pt-10 border-t border-[#d9d3c7] scroll-mt-16">
            <div className="max-w-2xl mb-6">
              <p className="text-[10px] tracking-[0.26em] uppercase font-medium" style={{ color: cat.accent }}>
                {cat.kicker}
              </p>
              <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[25px] md:text-[31px] leading-tight mt-1">
                {cat.heading}
              </h2>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-[#5e574e]">{cat.sub}</p>
            </div>

            {/* Category Hero */}
            <article className="grid lg:grid-cols-[1.45fr_1fr] gap-6 items-center mb-8 bg-[#f1ece1] rounded-[10px] p-4 md:p-5">
              <div className="relative aspect-[3/2] overflow-hidden rounded-[8px]">
                <Image src={cat.hero.img} alt={cat.hero.title} fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" />
              </div>
              <div className="px-1 md:px-2">
                <p className="text-[10px] tracking-[0.22em] uppercase font-medium" style={{ color: cat.accent }}>
                  {cat.hero.tag}
                </p>
                <h3 className="font-[family-name:var(--font-bitter)] font-normal text-[22px] md:text-[26px] leading-tight mt-1.5">
                  {cat.hero.title}
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#3f3b35]">{cat.hero.desc}</p>
                <div className="mt-4">
                  <FestiveEnquire name={`Events: ${cat.hero.title}`}>Enquire about this setup</FestiveEnquire>
                </div>
              </div>
            </article>

            {/* Remaining Category Sets */}
            <div className={cat.items.length === 2 ? "grid md:grid-cols-2 gap-7" : "grid sm:grid-cols-2 lg:grid-cols-3 gap-7"}>
              {cat.items.map((it) => (
                <article key={it.title} className="flex flex-col">
                  <div className="relative aspect-[3/2] overflow-hidden rounded-[8px]">
                    <Image src={it.img} alt={it.title} fill sizes="(min-width:1024px) 32vw, (min-width:640px) 50vw, 100vw" className="object-cover" />
                  </div>
                  <p className="text-[9.5px] tracking-[0.22em] uppercase font-medium mt-3.5" style={{ color: cat.accent }}>
                    {it.tag}
                  </p>
                  <h3 className="font-[family-name:var(--font-bitter)] font-normal text-[19px] leading-tight mt-1">{it.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-[1.58] text-[#4a443d]">{it.desc}</p>
                  <div className="mt-auto pt-2.5">
                    <FestiveEnquire name={`Events: ${it.title}`}>Enquire</FestiveEnquire>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Dedicated Seasonal Collections Cross-Links */}
      <section className="border-t border-[#e2dcd0] bg-[#f1ece1]">
        <div className="mx-auto max-w-6xl px-5 md:px-8 py-12 grid md:grid-cols-2 gap-7">
          <Link href="/festive" className="group grid sm:grid-cols-[180px_1fr] gap-5 items-center bg-[#f7f4ee] rounded-[10px] p-4 border border-[#e5dfd3] hover:border-[#7A2E43] transition-colors">
            <div className="relative aspect-[3/2] overflow-hidden rounded-[6px]">
              <Image src="/festive/cottage.jpg" alt="Festive Collection" fill sizes="180px" className="object-cover" />
            </div>
            <div>
              <p className="text-[9.5px] tracking-[0.22em] uppercase text-[#7A2E43] font-medium">Also available</p>
              <h3 className="font-[family-name:var(--font-bitter)] text-[20px] mt-1 group-hover:text-[#7A2E43]">Festive Collection →</h3>
              <p className="text-[12.5px] text-[#5e574e] mt-1">Winter cottages, gingerbread houses, sleighs, and festive props for seasonal parties.</p>
            </div>
          </Link>
          <Link href="/ramadan" className="group grid sm:grid-cols-[180px_1fr] gap-5 items-center bg-[#f7f4ee] rounded-[10px] p-4 border border-[#e5dfd3] hover:border-[#7A2E43] transition-colors">
            <div className="relative aspect-[3/2] overflow-hidden rounded-[6px]">
              <Image src="/ramadan/01-eid-garden.jpg" alt="Ramadan and Eid Collection" fill sizes="180px" className="object-cover" />
            </div>
            <div>
              <p className="text-[9.5px] tracking-[0.22em] uppercase text-[#7A2E43] font-medium">Also available</p>
              <h3 className="font-[family-name:var(--font-bitter)] text-[20px] mt-1 group-hover:text-[#7A2E43]">Ramadan &amp; Eid Collection →</h3>
              <p className="text-[12.5px] text-[#5e574e] mt-1">Architectural Dividers, octagonal walk-in play pods, and freestanding lantern sets.</p>
            </div>
          </Link>
        </div>
      </section>

      {/* Trusted by luxury hospitality */}
      <section className="mx-auto max-w-6xl px-5 md:px-8 py-10 border-t border-[#e2dcd0]">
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
      <section id="details" className="scroll-mt-16 border-t border-[#e2dcd0]">
        <div className="mx-auto max-w-6xl px-5 md:px-8 py-12 md:py-16">
          <p className="text-[10px] tracking-[0.26em] uppercase text-[#7A2E43] font-medium">Practical Information</p>
          <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[25px] md:text-[30px] leading-tight mt-1">
            Built for real event turnarounds.
          </h2>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-7">
            {eventDetails.map((d) => (
              <div key={d.h} className="border-t border-[#d9d3c7] pt-3.5">
                <h3 className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#7A2E43]">{d.h}</h3>
                <p className="mt-2 text-[13px] leading-[1.6] text-[#3f3b35]">{d.p}</p>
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
