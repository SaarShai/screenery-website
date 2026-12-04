import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Bitter, Poppins } from "next/font/google";
import Footer from "@/components/footer";
import Contact from "@/components/contact";
import FestiveEnquire from "@/components/festive-enquire";
import logos from "@/data/hotel-logos.json";

const bitter = Bitter({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-bitter" });
const poppins = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-poppins" });

const title = "Screenery for Events and Celebrations — Screenery™";
const description =
  "Bespoke freestanding PET-felt entryways, bespoke backdrops, seating charts, bar surrounds, novelty cutout booths, and walk-in play pods — crafted in Britain for luxury events across the world.";
const shareImage = {
  url: "/events/sets/2C-Tuscan-Entryway-SeatingChart-Amara-Luca-Outdoor.jpg",
  width: 1264,
  height: 848,
  alt: "Screenery for Events and Celebrations at a luxury courtyard wedding",
};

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

type FormatCard = {
  num: string;
  title: string;
  img: string;
  desc: string;
  prices: { label?: string; value: string }[];
};

const formats: FormatCard[] = [
  {
    num: "Format 01",
    title: "Bespoke Backdrops",
    img: "/events/sets/1A-Amalfi-Sophie-Outdoor.jpg",
    desc: "Freestanding 4-panel (236 × 190 cm) or Grand 6-panel (354 × 190 cm) backdrops on twin-ply connector stabilizers & braced ballast bases.",
    prices: [
      { label: "4-Panel:", value: "£1,895 · $2,660 · €2,335" },
      { label: "6-Panel:", value: "£2,695 · $3,785 · €3,320" },
    ],
  },
  {
    num: "Format 02",
    title: "Walk-Through Entryway Arches",
    img: "/events/sets/2C-Tuscan-Entryway-SeatingChart-Amara-Luca-Outdoor.jpg",
    desc: "220 × 215 cm arrival portals (102 × 190 cm clear walk-through opening) with anti-sag crown bridge, rear corner gussets & mandatory ballast bases.",
    prices: [{ value: "£1,795 · $2,520 · €2,210" }],
  },
  {
    num: "Format 03",
    title: "Seating Charts & Schedules",
    img: "/events/sets/F03-Standalone-Seating-Chart.jpg",
    desc: "Freestanding 67 × 175 cm curved-top welcome, schedule & table-plan boards with twin stabilizers, fully bespoke to match your event.",
    prices: [{ value: "£875 · $1,230 · €1,075" }],
  },
  {
    num: "Format 04",
    title: "Bar, DJ & Plinth Surrounds",
    img: "/events/sets/8B-Maison-Doree-Champagne-Launch-Outdoor.jpg",
    desc: "6 ft Bar/DJ wraps (177 × 110 × 59 cm) and load-bearing Display Plinth Pairs (2 × 48 × 48 × 95 cm with internal X-braces).",
    prices: [
      { label: "Bar / DJ:", value: "£1,095 · $1,540 · €1,350" },
      { label: "Plinth Pair:", value: "£1,495 · $2,095 · €1,840" },
    ],
  },
  {
    num: "Format 05",
    title: "Walk-In Kids' Play Pods",
    img: "/events/sets/4D-Sweet-Shop-Play-Pod-Lily-Outdoor.jpg",
    desc: "Proven 8-wall octagonal freestanding playhouses (185 × 185 × 117 cm) with open doorway & hatches. Ships in 2 oversize cartons.",
    prices: [{ value: "£2,295 · $3,225 · €2,825" }],
  },
  {
    num: "Format 06",
    title: "Novelty Head-Cutout Booths",
    img: "/events/sets/6A-Regency-Tandem-Wedding-Cutout-Outdoor.jpg",
    desc: "2-Head (118 × 190 cm) or 3-Head Wide (177 × 190 cm) bevelled face-in-hole boards with braced anti-tip ballast bases.",
    prices: [
      { label: "2-Head:", value: "£1,095 · $1,540 · €1,350" },
      { label: "3-Head:", value: "£1,695 · $2,380 · €2,085" },
    ],
  },
];

// Exact category order from the Events Brochure; zero personal/fictional names in text
const categories: Category[] = [
  {
    id: "weddings",
    nav: "Weddings",
    kicker: "01 · Event Type",
    heading: "Weddings — Entryways, backdrops, seating charts, & photo booths",
    sub: "Every piece is designed completely bespoke around your venue, theme, and palette — the scenes shown below are illustrative examples of what our studio can create.",
    accent: "#2F5E5B",
    hero: {
      title: "Tuscan Courtyard",
      tag: "Example · Entryway & Seating Chart",
      img: "/events/sets/2C-Tuscan-Entryway-SeatingChart-Amara-Luca-Outdoor.jpg",
      desc: "Emerald-and-gold Renaissance walk-through welcome portal paired with a matching freestanding Seating Chart.",
    },
    items: [
      { title: "Regency Rose Garden", tag: "Example · Novelty Head-Cutout Booth", img: "/events/sets/6A-Regency-Tandem-Wedding-Cutout-Outdoor.jpg", desc: "Storybook Regency tandem-bike face-in-hole board in a blooming rose garden on warm ivory felt." },
      { title: "Palace Courtyard", tag: "Example · Arrival & Welcome Backdrop", img: "/events/sets/2D-Dubai-Villa-Wedding-Nour-Karim-ME.jpg", desc: "Champagne-gold, ivory & emerald filigree multi-panel wedding backdrop." },
      { title: "Villa Orangery", tag: "Example · Backdrop & Order of the Day", img: "/events/sets/2A-Villa-Orangery-Olivia-James-Outdoor.jpg", desc: "French blue chinoiserie backdrop paired with a lettered Order of the Day board." },
      { title: "Botanical Glasshouse", tag: "Example · Welcome & Photo-Op", img: "/events/sets/2B-Modern-Minimalist-Clara-Marcus-Welcome-PhotoOp.jpg", desc: "Matisse terracotta & olive botanical backdrop with curved welcome sign." },
      { title: "Vineyard Estate", tag: "Example · Backdrop & Schedule Board", img: "/events/sets/11A-Vineyard-Anniversary-Claire-Thomas-Outdoor.jpg", desc: "Heirloom olive-branch & white-rose backdrop with Order of the Evening board." },
    ],
  },
  {
    id: "kids",
    nav: "Kids' Birthdays",
    kicker: "02 · Event Type",
    heading: "Kids' Birthdays — Hotel ballrooms, castles, play zones & walk-in pods",
    sub: "Every piece is designed to order around your child's world, venue, and palette — the concepts below are illustrative examples of bespoke themes we can create.",
    accent: "#2D7A5E",
    hero: {
      title: "Magic Forest Gala",
      tag: "Example · 5-Panel Stage & Kids' Tables",
      img: "/events/sets/7A-Ballroom-Eloises-Magic-Forest-Kids-Gala.jpg",
      desc: "Sweeping 5-panel fairytale woodland backdrop framing the dessert stage with kids-sized banquet tables, deer, and toadstools.",
    },
    items: [
      { title: "Fairy-Tale Castle", tag: "Example · Luxury Walk-In Castle", img: "/events/sets/4B-Castle-Playhouse-Emma-6-Indoor.jpg", desc: "4-panel turret playhouse with doorway, unicorn & crown props." },
      { title: "Arabian Garden", tag: "Example · Private Villa Courtyard", img: "/events/sets/4F-Dubai-Villa-Kids-Party-Zara-ME.jpg", desc: "Turquoise, coral & gold garden-palace backdrop + camel & palm props." },
      { title: "Safari Explorer", tag: "Example · Walk-Through Arch & Jeep Cutout", img: "/events/sets/4A-Safari-Entryway-Max-4-Outdoor.jpg", desc: "Compact jungle-leaf entryway arch, safari backdrop, giraffe & open-window jeep photo cutout." },
      { title: "Blast-Off Space", tag: "Example · Porthole Photo Booth", img: "/events/sets/4C-Space-Photobooth-Noah-7-Indoor.jpg", desc: "Rocket-ship backdrop with porthole cutout, astronaut & Saturn." },
      { title: "Step Right Up! · Circus", tag: "Example · 3-Head Cutout Booth", img: "/events/sets/6C-Circus-Kids-Birthday-Cutout-Outdoor.jpg", desc: "Ringmaster, crowned lion & strongman face-in-hole photo board." },
      { title: "Sweet Shop Play Pod", tag: "Example · Walk-In Play Pod", img: "/events/sets/4D-Sweet-Shop-Play-Pod-Lily-Outdoor.jpg", desc: "8-wall Parisian patisserie pod with ice-cream serving hatch." },
      { title: "Dino Camp Play Pod", tag: "Example · Walk-In Play Pod", img: "/events/sets/4E-Dino-Camp-Play-Pod-Oliver-Indoor.jpg", desc: "Jungle-leaf octagonal explorer pod with storybook dinosaurs." },
    ],
  },
  {
    id: "mitzvahs",
    nav: "Bar & Bat Mitzvahs",
    kicker: "03 · Event Type",
    heading: "Bar & Bat Mitzvahs — Banquet halls, ballroom stages & club lounges",
    sub: "Switch seamlessly from grand candlelit dinner arrival arches and custom family seating charts to five-star ballroom DJ stages, dancefloor photo walls, and poolside lounges — all tailored to your brief.",
    accent: "#263B6A",
    hero: {
      title: "Art Deco Heritage",
      tag: "Example · Arrival Arch & Seating Chart",
      img: "/events/sets/5C-Art-Deco-Arrival-Ariel-Indoor.jpg",
      desc: "Midnight-navy and champagne-gold vaulted arrival arch flanked by gilded celestial side panels and a custom family Seating Chart.",
    },
    items: [
      { title: "Ballroom Stage & Lounge", tag: "Example · Teen Dancefloor, DJ & VIP Lounge", img: "/events/sets/7C-Ballroom-Stage-Lounge-Layla.jpg", desc: "Plum, dusty rose, and champagne-gold stage backdrop coordinated with a printed PET-felt DJ booth front and curved VIP lounge dividers." },
      { title: "Club Neon", tag: "Example · Club Dancefloor Wall", img: "/events/sets/5A-Club-Neon-Flat-Ethan-Indoor.jpg", desc: "Cobalt, magenta & yellow street-graphic wall + sneaker & boombox cutouts." },
      { title: "Riviera Sunset", tag: "Example · Poolside Family Photo-Op", img: "/events/sets/5B-Riviera-Poolside-Talia-Outdoor.jpg", desc: "Coral, hot pink & turquoise scalloped wall + palm & disco-ball cutouts." },
    ],
  },
  {
    id: "birthdays",
    nav: "Birthdays",
    kicker: "04 · Event Type",
    heading: "Birthdays — Villa dinners, rooftops, cocktail clubs & photo booths",
    sub: "Every design is created bespoke for the host and venue — the examples below show styles ranging from villa dinners and rooftops to cocktail lounges and novelty photo booths.",
    accent: "#B5522A",
    hero: {
      title: "Amalfi Terrace",
      tag: "Example · Scalloped Divider & Lemon Urn",
      img: "/events/sets/1A-Amalfi-Sophie-Outdoor.jpg",
      desc: "Hand-painted majolica ceramic tiles and bright lemon boughs on warm cream matte PET felt.",
    },
    items: [
      { title: "California Sunset", tag: "Example · Villa Photo Wall & Bar", img: "/events/sets/1G-Beverly-Hills-Villa-Elena-USA.jpg", desc: "Terracotta, cobalt & citrus modern graphic backdrop + bar wrap." },
      { title: "Riviera Yacht Cutout", tag: "Example · Novelty Head-Cutout Booth", img: "/events/sets/6B-Riviera-Yacht-Birthday-Cutout-Outdoor.jpg", desc: "Playful 1960s yacht face-in-hole photo board on warm cream felt." },
      { title: "Sunset Rooftop", tag: "Example · Walk-Through Selfie Arch", img: "/events/sets/1D-Rooftop-18th-Mia-Outdoor.jpg", desc: "Doorway-height scalloped photo arch with starburst and disco-cherry floor cutouts." },
      { title: "Midnight Disco", tag: "Example · Salon & Champagne Bar", img: "/events/sets/1B-Midnight-Disco-Chloe-Indoor.jpg", desc: "1970s burgundy, tangerine & gold arches + tabletop bar arch." },
      { title: "Secret Garden", tag: "Example · Estate Marquee Lunch", img: "/events/sets/1C-Secret-Garden-David-Outdoor.jpg", desc: "English woodland foliage & crest on a 4-panel arched Divider." },
      { title: "Aperitivo Club", tag: "Example · Private Club Lounge", img: "/events/sets/1E-Cocktail-Loft-21st-Leo-Indoor.jpg", desc: "Stepped photo-booth wall, bar wrap & cocktail floor cutouts." },
      { title: "Grand Orangery", tag: "Example · Conservatory Dinner", img: "/events/sets/1F-Grand-Orangery-70th-Eleanor-Indoor.jpg", desc: "Champagne gold & sage chinoiserie backdrop + welcome board." },
    ],
  },
  {
    id: "baby-showers",
    nav: "Baby Showers",
    kicker: "05 · Event Type",
    heading: "Baby Showers — Sunlit brunches, tropical estates & nursery charm",
    sub: "Soft, tactile matte PET-felt backdrops and floor cutouts designed bespoke to your theme — framing dessert tables, grazing stations, and gift corners with zero glare in daytime photography.",
    accent: "#C48A2C",
    hero: {
      title: "Little Lemon & Sun",
      tag: "Example · Garden Brunch Photo Wall",
      img: "/events/sets/3A-Lemon-Sun-Baby-Leo-Outdoor.jpg",
      desc: "Staggered scalloped butter-yellow and sky-blue watercolour arches with freestanding sun and lemon-basket floor props.",
    },
    items: [
      { title: "Tropical Courtyard", tag: "Example · Poolside Tropical Brunch", img: "/events/sets/3D-Palm-Beach-Baby-Shower-Noah-USA.jpg", desc: "Coral, palm green, turquoise, and butter-yellow scalloped backdrop with freestanding felt palm and cradle props." },
      { title: "Storybook Nursery", tag: "Example · Conservatory Gift Backdrop", img: "/events/sets/3B-Storybook-Nursery-Maya-Indoor.jpg", desc: "British watercolour hot-air balloons, bears & slotted floor cutouts." },
      { title: "Modern Pastel Clouds", tag: "Example · Townhouse Sculptural Wall", img: "/events/sets/3C-Modern-Pastel-Clouds-Indoor.jpg", desc: "Lilac, peach & mint wavy arches with rainbow & teddy-bear props." },
    ],
  },
  {
    id: "bridal-hens",
    nav: "Bridal & Hens",
    kicker: "06 · Event Type",
    heading: "Bridal & Hens — Pre-wedding brunches, engagements & poolside parties",
    sub: "Coordinate every chapter leading up to the big day with bespoke monograms, live Mimosa Bar signage, twilight welcome arches, and poolside photo booths.",
    accent: "#B84A6A",
    hero: {
      title: "Garden Bridal Brunch",
      tag: "Example · Backdrop & Live Mimosa Bar",
      img: "/events/sets/9A-Bridal-Shower-Hannah-Outdoor.jpg",
      desc: "Watercolour blush peony scalloped backdrop paired with a matching Mimosa Bar sign and champagne-bottle floor cutout beside the live bar.",
    },
    items: [
      { title: "Twilight Olive Grove", tag: "Example · Coastal Engagement Wall", img: "/events/sets/9B-Engagement-Sophia-Daniel-Outdoor.jpg", desc: "Royal blue and gold Mediterranean olive-grove photo wall with matching welcome board under evening string lights." },
      { title: "Poolside Fiesta", tag: "Example · Poolside Selfie Wall", img: "/events/sets/9C-Hen-Party-Zoe-Poolside-Outdoor.jpg", desc: "Hot pink, tangerine, and turquoise retro-pop scalloped backdrop with oversized felt heart-sunglasses and cocktail floor props." },
    ],
  },
  {
    id: "galas-seasonal",
    nav: "Galas & Seasonal",
    kicker: "07 · Event Type",
    heading: "Galas & Seasonal — Charity balls, New Year's Eve, Halloween & Easter",
    sub: "Invest once and restyle season after season — from black-tie palace charity balls and New Year's Eve countdowns to luxury ballroom Halloween and spring garden Easter hunts.",
    accent: "#6E2B42",
    hero: {
      title: "The Autumn Ball · Black-Tie Charity Gala",
      tag: "Example · Charity Gala Arrival, Schedule & Bar",
      img: "/events/sets/7B-Ballroom-Autumn-Ball-Charity-Gala.jpg",
      desc: "Deep emerald and gold VIP arrival photo wall paired with an Order of the Evening & Live Auction board and matching Champagne Bar wrap.",
    },
    items: [
      { title: "Happy New Year 2027 · NYE Gala", tag: "Example · Pro Photo Wall & Bar", img: "/events/sets/11B-Happy-New-Year-2027-Ballroom-Indoor.jpg", desc: "Roaring-20s obsidian and champagne-gold Art Deco photo wall paired with a matching champagne bar surround." },
      { title: "Happy Halloween Gala", tag: "Example · Grand Ballroom Gala", img: "/events/sets/11C-Luxury-Halloween-Event-Ballroom-Indoor.jpg", desc: "Moonlit gothic-arch backdrop, cocktail bar wrap, pumpkin & cat cutouts." },
      { title: "Easter in the Garden", tag: "Example · Family Easter Hunt", img: "/events/sets/11D-Spring-Garden-Easter-Outdoor.jpg", desc: "Spring botanical watercolour wall with giant Easter egg & bunny cutouts." },
    ],
  },
  {
    id: "festive-events",
    nav: "Festive Events",
    kicker: "08 · Seasonal Events",
    heading: "Festive Events — Hotel kids' Christmas galas, corporate family days & grottos",
    sub: "Transform five-star hotel ballrooms, corporate headquarters, and winter venues into bustling storybook Christmas celebrations — complete with walk-in play facades, Santa's Sleigh photo-ops, and branded hot-chocolate bars.",
    accent: "#8B2635",
    hero: {
      title: "Winter Wonderland · Hotel Kids' Gala",
      tag: "Example · Children's Christmas Gala",
      img: "/events/sets/F1-Hotel-Ballroom-Kids-Christmas.jpg",
      desc: "Sweeping printed PET-felt Gingerbread & Alpine Chalet play village with freestanding Santa's Sleigh photo booth and kids-sized banquet seating.",
    },
    items: [
      { title: "Corporate Family Day · Gingerbread House & Bar", tag: "Example · Corporate HQ Atrium", img: "/events/sets/F2-Corporate-Family-Christmas-Party.jpg", desc: "Freestanding Screenery Gingerbread House photo wall with pro photographer, Santa's Sleigh cutouts, and matching printed PET-felt hot-chocolate bar surround." },
      { title: "Santa's Grotto · Winter Wonderland Entry", tag: "Example · Walk-Through Arrival Arch", img: "/events/sets/F3-Luxury-Santas-Grotto-Event.jpg", desc: "Doorway-height sculpted alpine-chalet walk-through grotto arch flanked by freestanding snowy pine trees, gingerbread figures, and woodland props." },
    ],
  },
  {
    id: "cultural",
    nav: "Cultural",
    kicker: "09 · Event Type",
    heading: "Cultural Celebrations — Sangeet, Diwali & Lunar New Year banquets",
    sub: "Vibrant, deeply saturated matte prints crafted bespoke for Sangeet & Mehndi nights, Diwali Festivals of Lights, and Lunar New Year family banquets.",
    accent: "#8E2958",
    hero: {
      title: "Rajasthani Sangeet & Mehndi",
      tag: "Example · 4-Panel Stage & Welcome Sign",
      img: "/events/sets/10A-Sangeet-Mehndi-Priya-Arjun-Outdoor.jpg",
      desc: "Hand-illustrated Rajasthani palace arches, marigolds, and peacocks in magenta, saffron, emerald, and gold with matching welcome sign.",
    },
    items: [
      { title: "Diwali · Festival of Lights", tag: "Example · Arrival Arch & Diya Props", img: "/events/sets/10B-Diwali-Festival-Of-Lights-Indoor.jpg", desc: "Royal plum, crimson, and gold rangoli mandala and lotus vaulted arch with freestanding glowing-diya floor cutouts." },
      { title: "Lunar New Year · Chinoiserie", tag: "Example · Family Banquet Wall", img: "/events/sets/10C-Lunar-New-Year-Banquet-Indoor.jpg", desc: "Lacquer crimson, imperial gold, and jade lantern-and-blossom photo wall with matching family banquet welcome board." },
    ],
  },
  {
    id: "ramadan-events",
    nav: "Ramadan & Eid",
    kicker: "10 · Seasonal Events",
    heading: "Ramadan & Eid — Grand Iftar banquets, Eid kids' ballrooms & VIP Suhoor tents",
    sub: "Elevate five-star hotel Iftar banquets, corporate Suhoor lounges, and royal family Eid celebrations with architectural Dividers, octagonal walk-in play pods, and sculpted crescent-and-lantern photo displays.",
    accent: "#1D5B5C",
    hero: {
      title: "Eid Mubarak · Grand Ballroom Arrival",
      tag: "Example · Grand Iftar & Eid Banquet",
      img: "/events/sets/R1-Grand-Iftar-Eid-Ballroom-Banquet.jpg",
      desc: "Persian garden pavilion Divider paired with freestanding crescent moon and graduated lanterns — framed for family portraits with a pro photographer.",
    },
    items: [
      { title: "Lantern Majlis · Eid Kids' Pavilion", tag: "Example · Eid Kids' Play Zone", img: "/events/sets/R2-Luxury-Eid-Kids-Ballroom-Pod.jpg", desc: "8-wall octagonal walk-in PET-felt Play Pod with shuttered windows alongside miniature gold kids' banquet seating and crescent-moon balloons." },
      { title: "Ramadan Kareem · Twilight Suhoor Pavilion", tag: "Example · Corporate & VIP Suhoor", img: "/events/sets/R3-Corporate-VIP-Suhoor-Gathering.jpg", desc: "Moonlit Arabian old-town skyline arrival backdrop with sculpted crescent-and-lantern floor props and a matching printed PET-felt Arabic-coffee bar." },
    ],
  },
  {
    id: "brand-launches",
    nav: "Brand Launches",
    kicker: "11 · Event Type",
    heading: "Brand Launches — Press walls, tasting bars & VIP pop-ups",
    sub: "Replace disposable foam-board press walls with reusable, museum-matte printed PET felt — tailored to any brand identity with matching display plinths, tasting bars, and tester counters.",
    accent: "#A44F2E",
    hero: {
      title: "Eau de Parfum Launch",
      tag: "Example · Fragrance Press Wall & Plinths",
      img: "/events/sets/8A-Solaire-Perfume-Launch-Indoor.jpg",
      desc: "Sculptural golden flacon artwork across an arched press wall with two matching printed PET-felt display plinths for live scent testing.",
    },
    items: [
      { title: "Champagne Tasting Bar", tag: "Example · Tasting Bar & Crest Wall", img: "/events/sets/8B-Maison-Doree-Champagne-Launch-Outdoor.jpg", desc: "Emerald and gold heritage crest photo wall paired with a matching champagne-tasting bar surround for sommelier service." },
      { title: "Botanical Skincare Pop-Up", tag: "Example · Pop-Up Wall & Tester Counter", img: "/events/sets/8C-Botanica-Skincare-PopUp-Indoor.jpg", desc: "Bold sage and cobalt dropper-bottle wavy-arch wall paired with a matching printed PET-felt tester counter." },
    ],
  },
];

const studioSteps = [
  {
    img: "/events/studio/bespoke-01-brief.jpg",
    tag: "Moodboard & Concept Sketch",
    title: "01 · Share Your Brief",
    desc: "Send us your invitation suite, colour palette, brand guidelines, venue photos, or party theme. Every set can be personalised with names, monograms, or custom artwork.",
  },
  {
    img: "/events/studio/bespoke-02-proofs.jpg",
    tag: "Scaled Elevations & Artwork",
    title: "02 · Illustrated Proofs",
    desc: "Our London studio designs bespoke illustrations and scaled visual proofs matched to your exact venue architecture, dimensions, and display formats.",
  },
  {
    img: "/events/studio/bespoke-03-production.jpg",
    tag: "Finished Piece & Wanderland Packaging",
    title: "03 · Made in Britain, Shipped Worldwide",
    desc: "Precision-cut and UV-printed on thick matte PET felt from bespoke production files, then packed flat in sturdy Wanderland storage boxes for fast, tool-free load-in.",
  },
];

const eventDetails: { h: string; p: string }[] = [
  { h: "5–15 minute setup", p: "Slots together without tools, screws, or wall fixings." },
  { h: "Durability & reusability", p: "Built from thick 24 mm twin-ply PET felt designed to withstand repeated bookings, travel, and multiple events — replacing single-use foam board and PVC." },
  { h: "Transport & storage", p: "Packs flat in minutes into sturdy Wanderland storage boxes with integrated carry handles — easy to load in a car or van and store neatly between events." },
  { h: "Pricing & trade orders", p: "All prices include bespoke artwork & up to 2 proof rounds (extra rounds £95), ex-shipping. Trade pricing available for event agencies & multi-piece orders." },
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
            <a href="#formats" className="text-[#7A2E43] font-medium hover:opacity-80 transition-opacity">
              Formats &amp; Prices
            </a>
            {categories.slice(0, 5).map((c) => (
              <a key={c.id} href={`#${c.id}`} className="hover:text-[#7A2E43] transition-colors">
                {c.nav}
              </a>
            ))}
            <a href="#studio" className="hover:text-[#7A2E43] transition-colors">
              Bespoke Studio
            </a>
            <a href="#details" className="hover:text-[#7A2E43] transition-colors">
              Practical Info
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <a
              href="/events/Events-Screenery-Catalogue-2026.pdf"
              download
              className="text-[10px] tracking-[0.16em] uppercase font-medium border border-[#7A2E43] text-[#7A2E43] px-3.5 py-2 rounded-full hover:bg-[#7A2E43] hover:text-white transition-colors whitespace-nowrap"
            >
              Download PDF
            </a>
            <a
              href="#contact"
              className="text-[10px] tracking-[0.18em] uppercase font-medium bg-[#1f1d1a] text-white px-3.5 py-2 rounded-full hover:bg-[#7A2E43] transition-colors whitespace-nowrap"
            >
              Request quote
            </a>
          </div>
        </div>
      </header>

      {/* Hero — All 3 Brochure Cover Hero Images Above the Fold */}
      <section className="mx-auto max-w-6xl px-5 md:px-8 pt-6 md:pt-8 pb-8 md:pb-10">
        <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr] items-stretch">
          {/* 3-Photo Editorial Collage matching the Brochure Cover */}
          <div className="grid grid-cols-[1.55fr_1fr] gap-3 min-h-[340px] md:min-h-[430px]">
            <div className="relative overflow-hidden rounded-[10px]">
              <Image
                src="/events/sets/2C-Tuscan-Entryway-SeatingChart-Amara-Luca-Outdoor.jpg"
                alt="Screenery for Events and Celebrations — bespoke Tuscan courtyard entryway and seating chart"
                fill
                priority
                sizes="(min-width:1024px) 38vw, 60vw"
                className="object-cover"
              />
            </div>
            <div className="grid grid-rows-2 gap-3">
              <div className="relative overflow-hidden rounded-[10px]">
                <Image
                  src="/events/sets/6B-Riviera-Yacht-Birthday-Cutout-Outdoor.jpg"
                  alt="Birthday VIP Riviera Yacht Novelty Head-Cutout Booth"
                  fill
                  priority
                  sizes="(min-width:1024px) 22vw, 40vw"
                  className="object-cover"
                />
              </div>
              <div className="relative overflow-hidden rounded-[10px]">
                <Image
                  src="/events/sets/4D-Sweet-Shop-Play-Pod-Lily-Outdoor.jpg"
                  alt="Sweet Shop Walk-In Kids' Play Pod"
                  fill
                  priority
                  sizes="(min-width:1024px) 22vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-[10.5px] tracking-[0.26em] uppercase text-[#B5522A] font-medium">2026 Bespoke Collection</p>
            <h1 className="font-[family-name:var(--font-bitter)] font-normal text-[30px] md:text-[38px] leading-[1.06] mt-2">
              Screenery for <em className="italic text-[#B5522A]">Events and Celebrations</em>
            </h1>
            <div className="w-16 h-[2px] bg-[#C59B3E] mt-3.5" />
            <p className="mt-4 text-[15px] leading-[1.65] text-[#3f3b35]">
              Bespoke freestanding PET-felt entryways, bespoke backdrops, seating charts, bar surrounds, novelty cutout booths, and walk-in play pods — crafted in Britain for luxury events across the world.
            </p>
          </div>
        </div>
      </section>

      {/* Formats & 3-Currency Pricing — Compact 3×2 Grid (All 6 Visible in One Screen) */}
      <section id="formats" className="scroll-mt-16 border-t border-[#d9d3c7] bg-[#f1ece1]">
        <div className="mx-auto max-w-6xl px-5 md:px-8 py-8 md:py-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-2 mb-5">
            <div>
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#7A2E43] font-medium">Bespoke Studio · Modular Display Formats</p>
              <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[26px] md:text-[30px] leading-tight mt-0.5">
                Formats &amp; Pricing
              </h2>
            </div>
            <p className="text-[12.5px] leading-[1.45] text-[#5e574e] max-w-md md:text-right">
              Modular 24 mm twin-ply PET-felt structures, tailored to any brief. Bespoke artwork &amp; 2 proof rounds included (extra rounds £95). Ex-shipping.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {formats.map((f) => (
              <article key={f.num} className="bg-[#f7f4ee] rounded-[9px] p-3 border border-[#e3dccf] flex flex-col">
                <div className="relative aspect-[16/9] overflow-hidden rounded-[6px] mb-2.5">
                  <Image src={f.img} alt={f.title} fill sizes="(min-width:1024px) 31vw, (min-width:640px) 48vw, 100vw" className="object-cover" />
                </div>
                <span className="text-[9.5px] tracking-[0.22em] uppercase text-[#7A2E43] font-semibold">{f.num}</span>
                <h3 className="font-[family-name:var(--font-bitter)] font-medium text-[17.5px] leading-snug mt-0.5 text-[#1f1d1a]">
                  {f.title}
                </h3>
                <p className="mt-1 text-[12px] leading-[1.45] text-[#4a443d]">{f.desc}</p>
                <div className="mt-auto pt-2 mt-2 border-t border-[#ded6c7] space-y-0.5 text-[12.5px] font-semibold text-[#1f1d1a]">
                  {f.prices.map((pr, idx) => (
                    <div key={idx} className="whitespace-nowrap">
                      {pr.label && <span className="font-normal text-[#6f695e] mr-1 text-[11.5px]">{pr.label}</span>}
                      <span>{pr.value}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* All 11 Event Categories — Full Range Per Event Visible in One Screen */}
      <div className="mx-auto max-w-6xl px-5 md:px-8 py-10 space-y-10 md:space-y-12">
        {categories.map((cat) => {
          const allItems = [cat.hero, ...cat.items];
          const gridCls =
            allItems.length === 3
              ? "grid sm:grid-cols-3 gap-4"
              : allItems.length === 6
                ? "grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
                : "grid sm:grid-cols-2 lg:grid-cols-4 gap-4";
          return (
            <section key={cat.id} id={cat.id} className="pt-8 border-t border-[#d9d3c7] first:border-t-0 first:pt-0 scroll-mt-16">
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-2 mb-4">
                <div>
                  <p className="text-[10px] tracking-[0.26em] uppercase font-medium" style={{ color: cat.accent }}>
                    {cat.kicker}
                  </p>
                  <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[23px] md:text-[27px] leading-tight mt-0.5">
                    {cat.heading}
                  </h2>
                </div>
                <p className="text-[12.5px] leading-[1.45] text-[#5e574e] max-w-md lg:text-right">{cat.sub}</p>
              </div>

              <div className={gridCls}>
                {allItems.map((it) => (
                  <article key={it.title} className="flex flex-col bg-[#f1ece1]/70 rounded-[8px] p-2.5 border border-[#e5dfd3]">
                    <div className="relative aspect-[3/2] overflow-hidden rounded-[6px]">
                      <Image
                        src={it.img}
                        alt={it.title}
                        fill
                        sizes={allItems.length >= 4 && allItems.length !== 6 ? "(min-width:1024px) 23vw, 48vw" : "(min-width:1024px) 31vw, 48vw"}
                        className="object-cover"
                      />
                    </div>
                    <p className="text-[9px] tracking-[0.18em] uppercase font-medium mt-2.5 truncate" style={{ color: cat.accent }}>
                      {it.tag}
                    </p>
                    <h3 className="font-[family-name:var(--font-bitter)] font-medium text-[16px] leading-snug mt-0.5">{it.title}</h3>
                    <p className="mt-1 text-[11.5px] leading-[1.45] text-[#4a443d] line-clamp-2">{it.desc}</p>
                    <div className="mt-auto pt-1.5">
                      <FestiveEnquire name={`Events: ${it.title}`}>Enquire</FestiveEnquire>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Bespoke Studio — 3 Steps (with Actual Wanderland Box) */}
      <section id="studio" className="scroll-mt-16 border-t border-[#e2dcd0] bg-[#f1ece1]">
        <div className="mx-auto max-w-6xl px-5 md:px-8 py-12 md:py-16">
          <div className="max-w-2xl mb-8">
            <p className="text-[10.5px] tracking-[0.26em] uppercase text-[#7A2E43] font-medium">How It Works</p>
            <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[28px] md:text-[34px] leading-tight mt-1">
              Bespoke Studio
            </h2>
            <p className="mt-2 text-[14.5px] leading-[1.6] text-[#5e574e]">From your moodboard to global event delivery.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-7">
            {studioSteps.map((s) => (
              <article key={s.title} className="bg-[#f7f4ee] rounded-[10px] p-4 border border-[#e3dccf] flex flex-col">
                <div className="relative aspect-[3/2] overflow-hidden rounded-[7px] mb-4">
                  <Image src={s.img} alt={s.title} fill sizes="(min-width:768px) 30vw, 100vw" className="object-cover" />
                </div>
                <p className="text-[9.5px] tracking-[0.22em] uppercase text-[#7A2E43] font-semibold">{s.tag}</p>
                <h3 className="font-[family-name:var(--font-bitter)] font-medium text-[19px] leading-tight mt-1">{s.title}</h3>
                <p className="mt-2 text-[13.5px] leading-[1.58] text-[#4a443d]">{s.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Practical Details — Built for Events */}
      <section id="details" className="scroll-mt-16 border-t border-[#e2dcd0]">
        <div className="mx-auto max-w-6xl px-5 md:px-8 py-12 md:py-16">
          <p className="text-[10.5px] tracking-[0.26em] uppercase text-[#7A2E43] font-medium">Practical Information</p>
          <h2 className="font-[family-name:var(--font-bitter)] font-normal text-[28px] md:text-[34px] leading-tight mt-1">
            Built for Events
          </h2>
          <p className="mt-1.5 font-[family-name:var(--font-bitter)] italic text-[17px] text-[#7A2E43]">
            Lightweight to carry, effortless to set up, built to last
          </p>

          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-7">
            {eventDetails.map((d) => (
              <div key={d.h} className="border-t border-[#d9d3c7] pt-3.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7A2E43]">{d.h}</h3>
                <p className="mt-2 text-[13.5px] leading-[1.6] text-[#3f3b35]">{d.p}</p>
              </div>
            ))}
          </div>

          {/* Centered 3-Point Material Comparison Strip (no mauve side bar) */}
          <div className="mt-9 rounded-[8px] bg-[#f1ece1] px-6 py-5 flex flex-col sm:flex-row items-center justify-evenly gap-4 text-center font-[family-name:var(--font-bitter)] font-medium text-[15px] text-[#1f1d1a]">
            <div>More reusable and waterproof than cardboard.</div>
            <div>More sustainable than plastic.</div>
            <div>More lightweight than MDF.</div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#d9d3c7] flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              {eventCerts.map(([file, alt]) => (
                <Image key={file} src={`/festive/${file}.png`} alt={alt} width={96} height={48} className="h-10 w-auto object-contain opacity-80" />
              ))}
            </div>
            <p className="text-[12px] text-[#6f695e]">
              Product visualisations shown · Printed PET-felt samples available on request.
            </p>
          </div>
        </div>
      </section>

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
        <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-5 opacity-75">
          {logos.map((l: { src: string; alt: string }) => (
            <Image key={l.alt} src={l.src} alt={l.alt} width={120} height={36} className="h-6 md:h-7 w-auto object-contain grayscale" />
          ))}
        </div>
      </section>

      <Contact
        headingSuffix="your event"
        companyLabel="Event / Company"
        companyPlaceholder="Your event, agency or venue"
      />

      <Footer />
    </main>
  );
}
