import { cityStyles } from "./city-styles";
/**
 * Single source of truth for the Screenery Pets for Pet Owners e-commerce store:
 * catalog, sizes, GB VAT-inclusive pricing, personalisation rules, shipping,
 * company disclosures, and shared frontend/backend API types.
 *
 * When Saar finalises the consumer lineup or carrier shipping quote, update this
 * file once — both the storefront UI and server-side Stripe Checkout validation
 * read directly from here.
 */

import { OPTIONAL_CATALOG_PHOTOS } from "./pets-shop-fanout";

export type SizeId = "alcove" | "suite" | "pantry" | "threshold";
export type CollectionId = "festive" | "ornamental" | "illustrated" | "cities" | "novelties";

export interface SizeSpec {
  id: SizeId;
  name: string;
  tagline: string;
  pricePence: number;
  priceDisplay: string;
  widthCm: string;
  depthCm?: string;
  heightCm: string;
  fit: string;
  bedLimit?: { widthCm: number; depthCm: number };
  availableForOrder: boolean;
  badge?: string;
}

export interface ShopColorway {
  thumbnail?: string;
  id: string;
  label: string;
  swatchHex: string;
  secondaryHex?: string;
  studioAlcove: string;
  roomAlcove?: string;
}

export interface ShopDesign {
  id: string;
  name: string;
  collection: CollectionId;
  collectionLabel: string;
  summary: string;
  atmosphere: string;
  palette: string;
  images: Record<"alcove", string> & Partial<Record<SizeId | "room", string>>;
  artworkPair?: string;
  roomImages?: Partial<Record<SizeId, string>>;
  samplePetName: string;
  personalisedImages?: Partial<Record<SizeId, string>>;
  colorways?: ShopColorway[];
  colorwayLabel?: string;
  breedImages?: Partial<Record<string, { alcove: string; suite?: string; pantry?: string; room: string }>>;
  /** True for Whole Dog series where buyer chooses their dog's breed. */
  requiresBreed?: boolean;
  /** Formats not offered for this design (e.g. Whole Dog is not offered as a Divider). */
  excludedSizes?: readonly SizeId[];
  /** Marks sample/candidate designs while final lineup is being locked. */
  isPlaceholder?: boolean;
  /** Primary accent ink hex used in live name preview badge for this design. */
  inkHex: string;
  plaqueBgHex: string;
}

export const COMPANY_INFO = {
  legalName: "Wanderland London Ltd",
  tradingName: "Screenery",
  companyNumber: "15745882",
  registeredOffice: "39 Page's Lane, London N10 1PU, United Kingdom",
  vatNumber: "GB 486124773",
  supportEmail: "hello@screenery.design",
  hotelEnquiryEmail: "alicia@wanderland.london",
} as const;

/** Last order time for estimated pre-Christmas delivery, in UK time (GMT in December). Edit this one line to move or switch off the cutoff. */
export const CHRISTMAS_CUTOFF = { enabled: false, date: "2026-12-14", time: "16:00" } as const;

function cutoffLabel({ date, time }: { date: string; time: string }): string {
  const [hours, minutes] = time.split(":").map(Number);
  const clock = `${hours % 12 || 12}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""}${hours < 12 ? "am" : "pm"}`;
  const day = new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  return `${day}, ${clock} UK time`;
}

export const SHOP_COPY = {
  vatIncludedNote: "UK VAT included. Optional pet-name personalisation +£65.",
  notIncludedNote: "Bed, bowls and toys are not included.",
  visualisationNote: "Product visualisations. Colours and grain vary slightly on natural PET felt.",
  leadTimeNote: "Made to order in Britain · We aim to dispatch within 2–3 weeks.",
  christmasCutoffNote: CHRISTMAS_CUTOFF.enabled
    ? `Order by ${cutoffLabel(CHRISTMAS_CUTOFF)} for estimated pre-Christmas mainland Great Britain delivery.`
    : "",
  shippingRegionNote: "Free tracked courier delivery across mainland Great Britain on every order.",
  guaranteeNote: "14-day cancellation period for standard surrounds.",
  bespokePriceDisplay: "From £895",
} as const;

export const PERSONALISATION_FEE_PENCE = 6500;

export const STANDARD_RETURNS = "You can cancel standard items from the day you order until 14 days after delivery. This includes breed choices without a printed name.";
export const REFUND_TIMING = "We refund your original payment method. If we offer collection or have not sent the goods, we refund within 14 days of cancellation. Otherwise, we refund within 14 days of receiving the goods or proof of posting, whichever comes first.";
export const VAT_INVOICE = "For a VAT invoice, email us with your order reference, billing name and billing address.";
export const RETURN_COLLECTION = "For a change of mind, we can collect your return for £29.95 including VAT per collection. You can also arrange your own courier at your expense.";
export const DELIVERY_EXCLUSIONS = "We do not deliver to Northern Ireland, the Channel Islands, the Isle of Man or offshore islands. Excluded postcodes include BT, GY, HS, IM, JE, ZE, IV41–49, IV51, IV55–56, KA27–28, KW15–17, PA20, PA41–49, PA60–78, PH42–44, PO30–41 and TR21–25.";

export const SHIPPING_CONFIG = {
  /** Free mainland GB tracked courier delivery on every order. */
  defaultGbShippingPence: 0,
  displayLabel: "Free mainland Great Britain tracked courier",
  allowedCountries: ["GB"] as const,
} as const;

export function formatGbp(pence: number): string {
  const pounds = pence / 100;
  return Number.isInteger(pounds) ? `£${pounds.toLocaleString("en-GB")}` : `£${pounds.toFixed(2)}`;
}

export const PETS_SIZES: Record<SizeId, SizeSpec> = {
  alcove: {
    id: "alcove",
    name: "The Alcove",
    tagline: "Frames the bed.",
    pricePence: 24900,
    priceDisplay: "£249",
    widthCm: "approx. 115 cm",
    depthCm: "approx. 64 cm",
    heightCm: "up to 59.5 cm",
    fit: "Beds up to 105 × 75 cm",
    bedLimit: { widthCm: 105, depthCm: 75 },
    availableForOrder: true,
    badge: "Most popular",
  },
  suite: {
    id: "suite",
    name: "The Suite",
    tagline: "Frames the bed, two bowls and a toy.",
    pricePence: 29500,
    priceDisplay: "£295",
    widthCm: "approx. 163 cm",
    depthCm: "approx. 51 cm",
    heightCm: "up to 59.5 cm",
    fit: "Bed up to 105 × 75 cm + 40 × 50 cm bowl tray",
    bedLimit: { widthCm: 105, depthCm: 75 },
    availableForOrder: true,
  },
  pantry: {
    id: "pantry",
    name: "The Pantry",
    tagline: "Feeding-corner surround with splayed wings and a pill-shaped lifting cutout for one hand.",
    pricePence: 19500,
    priceDisplay: "£195",
    widthCm: "approx. 74 cm",
    depthCm: "approx. 35 cm",
    heightCm: "34 cm",
    fit: "Double-bowl trays up to 58 × 36 cm",
    availableForOrder: true,
  },
  threshold: {
    id: "threshold",
    name: "The Divider",
    tagline: "Four-leaf freestanding concertina divider with three alternating V-groove hinges. No drilling or wall fixings.",
    pricePence: 49500,
    priceDisplay: "£495",
    widthCm: "225 cm",
    heightCm: "95 cm",
    fit: "Freestanding room divider",
    availableForOrder: true,
  },
};

export const BED_FORMATS = ["alcove", "suite"] as const;
export const SIZE_ORDER: SizeId[] = [...BED_FORMATS, "pantry", "threshold"];

export function getAvailableSizes(design: ShopDesign): SizeId[] {
  return design.excludedSizes?.length
    ? SIZE_ORDER.filter((id) => !design.excludedSizes!.includes(id))
    : SIZE_ORDER;
}

export function isSizeAvailableForDesign(design: ShopDesign, sizeId: SizeId): boolean {
  return !design.excludedSizes?.includes(sizeId);
}

export const FORMAT_REFERENCE_IMAGES: Partial<Record<SizeId, string>> = {
  pantry: "/pets/home/structure-pantry.jpg",
  threshold: "/pets/home/structure-threshold.jpg",
};

export function getColorway(design: ShopDesign, id?: string): ShopColorway | undefined {
  return id === undefined ? design.colorways?.[0] : design.colorways?.find((colorway) => colorway.id === id);
}

// City lines saved before the selector belong to the original Travel Poster edition.
export function getOrderColorway(design: ShopDesign, id?: string) {
  return design.collection === "cities" && id === undefined ? undefined : getColorway(design, id);
}

export function getFormatImage(design: ShopDesign, size: SizeId, personalised = false, breed = "", colorwayId?: string): string {
  if (design.collection === "cities" && colorwayId === undefined) return design.images.alcove;
  const defaultColorway = getColorway(design);
  const colorway = colorwayId === undefined ? defaultColorway : getColorway(design, colorwayId) ?? defaultColorway;
  if (colorway && colorway !== defaultColorway) return colorway.studioAlcove;
  const breedPhotos = design.breedImages?.[breed];
  const breedPhoto = size === "alcove" || size === "suite" || size === "pantry" ? breedPhotos?.[size] : undefined;
  return (personalised ? design.personalisedImages?.[size] : undefined)
    ?? (size === "alcove" ? colorway?.studioAlcove : undefined)
    ?? breedPhoto
    ?? design.images[size] ?? colorway?.studioAlcove ?? FORMAT_REFERENCE_IMAGES[size] ?? breedPhotos?.alcove ?? design.images.alcove;
}

export const DOG_BREEDS = [
  "Whippet / Sighthound",
  "Dachshund",
  "Labrador Retriever",
  "Golden Retriever",
  "Cocker Spaniel",
  "Cavalier King Charles Spaniel",
  "French Bulldog",
  "Pug",
  "Border Terrier",
  "Border Collie",
  "Cockapoo / Poodle",
  "Shiba Inu",
  "Staffordshire Bull Terrier",
  "Other breed (add note at checkout)",
] as const;

export type DogBreedOption = (typeof DOG_BREEDS)[number];

export const COLLECTIONS: { id: "all" | CollectionId; label: string; description: string }[] = [
  {
    id: "all",
    label: "All designs",
    description: "Browse the full catalogue.",
  },
  {
    id: "festive",
    label: "Festive",
    description: "Seasonal Christmas and winter scenes, made to order for their corner.",
  },
  {
    id: "ornamental",
    label: "Ornamental",
    description: "Decorative traditions drawn to sit quietly with period and contemporary rooms.",
  },
  {
    id: "novelties",
    label: "Novelty",
    description: "Canine takes on art and cinema, playful scenes and breed portraits.",
  },
  {
    id: "illustrated",
    label: "Illustrated",
    description: "Prints and illustrated scenes inspired by gardens, travel and interiors.",
  },
  {
    id: "cities",
    label: "Cities",
    description: "Cityscapes and familiar landmarks.",
  },
];

const finalCatalog = "/pets/home/catalog/final";

const zenGardenColorways: ShopColorway[] = [
  {
    id: "woodblock",
    label: "Woodblock",
    swatchHex: "#244E7A",
    secondaryHex: "#E9DFCE",
    studioAlcove: `${finalCatalog}/29-japanese-woodblock-alcove.jpg`,
    roomAlcove: `${finalCatalog}/29-japanese-woodblock-room-alcove.jpg`,
  },
  {
    id: "raked-sand",
    label: "Raked Sand",
    swatchHex: "#476A4A",
    secondaryHex: "#D6572D",
    studioAlcove: `${finalCatalog}/13-raked-sand-alcove.jpg`,
    roomAlcove: `${finalCatalog}/13-raked-sand-room-alcove.jpg`,
  },
  {
    id: "moon-gate",
    label: "Moon Gate",
    swatchHex: "#1C3B5B",
    secondaryHex: "#E7A44A",
    studioAlcove: `${finalCatalog}/14-moon-gate-alcove.jpg`,
    roomAlcove: `${finalCatalog}/14-moon-gate-room-alcove.jpg`,
  },
];

const patchworkColorways = [
  ["indigo-sashiko", "Indigo Sashiko", "#27406B", "#E9DFCE", "26-patchwork-indigo-default"],
  ["terracotta-ochre", "Terracotta & Ochre", "#A8482B", "#D69838", "26-patchwork-terracotta-ochre"],
  ["sage-olive", "Forest Sage & Olive", "#4E6A52", "#B5A888", "26-patchwork-sage-olive"],
  ["claret-rose", "Claret & Muted Rose", "#742D3C", "#CFA19A", "26-patchwork-claret-rose"],
].map(([id, label, swatchHex, secondaryHex, stem]): ShopColorway => {
  const room = `${stem}-room-alcove.jpg`;
  return {
    id, label, swatchHex, secondaryHex, studioAlcove: `${finalCatalog}/${stem}.jpg`,
    ...(OPTIONAL_CATALOG_PHOTOS.includes(room) && { roomAlcove: `${finalCatalog}/${room}` }),
  };
});

const homeLifestyle = "/pets/home/lifestyle";

function ornamentalPhotography(
  stem: string,
  alcove = `/pets/home/catalog/ornamental/${stem}-alcove.jpg`,
  roomOverrides?: Partial<Record<SizeId, string>>,
): Pick<ShopDesign, "images" | "roomImages" | "personalisedImages"> {
  const base = `/pets/home/catalog/ornamental/${stem}`;
  return {
    images: {
      alcove,
      suite: `${base}-suite.jpg`,
      pantry: `${base}-pantry.jpg`,
      threshold: `${base}-divider.jpg`,
    },
    roomImages: {
      alcove: `${base}-room-alcove.jpg`,
      suite: `${base}-room-suite.jpg`,
      pantry: `${base}-room-pantry.jpg`,
      threshold: `${base}-room-divider.jpg`,
      ...roomOverrides,
    },
    personalisedImages: { alcove: `${finalCatalog}/${stem}-alcove-personalised.jpg` },
  };
}

// Add a format only after checking both photographs together.
const pairedFormats = new Set<string>([
  "17-marine-pantry",
  "15-cabana-club-pantry",
  "17-marine-divider",
  "17-marine-suite",
  "15-cabana-club-divider",
  "15-cabana-club-suite",
]);

function finalAlcovePhotography(stem: string, {
  alcove = `${stem}-alcove`,
  roomAlcove = `${stem}-room-alcove`,
  suite,
  excludeSizes = [],
}: { alcove?: string; roomAlcove?: string; suite?: string; excludeSizes?: readonly SizeId[] } = {}): Pick<ShopDesign, "images" | "roomImages"> {
  const images: ShopDesign["images"] = { alcove: `${finalCatalog}/${alcove}.jpg` };
  const roomImages: NonNullable<ShopDesign["roomImages"]> = { alcove: `${finalCatalog}/${roomAlcove}.jpg` };
  for (const [size, format] of [["suite", "suite"], ["pantry", "pantry"], ["threshold", "divider"]] as const) {
    if (excludeSizes.includes(size)) continue;
    const pair = `${stem}-${format}`;
    if (pairedFormats.has(pair)) {
      images[size] = `/pets/rooms/${pair}-studio${stem === "17-marine" ? "-v2" : ""}.webp`;
      roomImages[size] = `/pets/rooms/${pair}-home${pair === "17-marine-divider" ? "-v2" : ""}.webp`;
      continue;
    }
    const studio = `${pair}.jpg`;
    const room = `${stem}-room-${format}.jpg`;
    if (OPTIONAL_CATALOG_PHOTOS.includes(studio)) images[size] = `${finalCatalog}/${studio}`;
    if (OPTIONAL_CATALOG_PHOTOS.includes(room)) roomImages[size] = `${finalCatalog}/${room}`;
  }
  if (suite && !excludeSizes.includes("suite")) images.suite = `${finalCatalog}/${suite}.jpg`;
  return { images, roomImages };
}

function breedPhotography(stem: string, studioStem: string) {
  return {
    alcove: `${finalCatalog}/${studioStem}-v4.jpg`,
    suite: `${finalCatalog}/${studioStem}-suite.jpg`,
    pantry: `/pets/hotel/ornamental/${studioStem}-pantry.jpg`,
    room: `${finalCatalog}/${stem}-room-alcove.jpg`,
  };
}

export const PETS_SHOP_DESIGNS: ShopDesign[] = [
  {
    id: "christmas-jumper",
    samplePetName: "Biscuit",
    name: "Christmas Jumper",
    collection: "festive",
    collectionLabel: "Festive",
    summary: "Fair Isle knitted stripes with dogs, cats and winter stars in festive red, pine green and cream.",
    atmosphere: "Cosy family kitchens, snugs and winter retreats.",
    palette: "Cranberry red, forest green & natural cream",
    images: { alcove: `${finalCatalog}/10-christmas-jumper-alcove.jpg` },
    roomImages: { alcove: `${finalCatalog}/10-christmas-jumper-room-alcove.jpg` },
    excludedSizes: ["suite", "pantry", "threshold"],
    inkHex: "#7b2421",
    plaqueBgHex: "#f4ead8",
  },
  {
    id: "nutcracker-theatre",
    samplePetName: "Pippin",
    name: "Nutcracker Theatre",
    collection: "festive",
    collectionLabel: "Festive",
    summary: "A bulldog nutcracker and dancing cat beneath crimson theatre curtains and a lit Christmas tree.",
    atmosphere: "Drawing rooms, sitting rooms and festive bedrooms.",
    palette: "Crimson velvet, midnight navy & gold",
    images: { alcove: `${finalCatalog}/09-nutcracker-theatre-alcove.jpg` },
    roomImages: { alcove: `${finalCatalog}/09-nutcracker-theatre-room-alcove.jpg` },
    excludedSizes: ["suite", "pantry", "threshold"],
    inkHex: "#7b1e23",
    plaqueBgHex: "#f4e7d2",
  },
  {
    id: "toile",
    samplePetName: "Milo",
    name: "Toile de Jouy",
    collection: "ornamental",
    collectionLabel: "Ornamental",
    summary: "The romance of the country house, drawn in cobalt blue on warm cream felt.",
    atmosphere: "Country houses, panelled rooms and classic interiors.",
    palette: "Cobalt ink on natural cream",
    ...ornamentalPhotography("20-toile", undefined, { alcove: `${homeLifestyle}/01-toile-alcove-home.jpg` }),
    inkHex: "#2c3f5f",
    plaqueBgHex: "#f4ead9",
  },
  {
    id: "chinoiserie",
    samplePetName: "Luna",
    name: "Chinoiserie",
    collection: "ornamental",
    collectionLabel: "Ornamental",
    summary: "Blossom branches, songbirds and garden pavilions on celadon-tinted ground.",
    atmosphere: "Townhouses, drawing rooms and layered decorative spaces.",
    palette: "Celadon, coral blossom & warm ink",
    ...ornamentalPhotography("21-chinoiserie", undefined, { suite: `${homeLifestyle}/02-chinoiserie-suite-home.jpg` }),
    inkHex: "#5d2d24",
    plaqueBgHex: "#f3e7d3",
  },
  {
    id: "botanical",
    samplePetName: "Daisy",
    name: "Botanical",
    collection: "ornamental",
    collectionLabel: "Ornamental",
    summary: "Pressed garden flora and trailing foliage in calm, sunlit greens.",
    atmosphere: "Garden rooms, kitchens and natural linen palettes.",
    palette: "Sage leaf, fern & parchment",
    ...ornamentalPhotography("25-botanical"),
    inkHex: "#2d4734",
    plaqueBgHex: "#f3ecdc",
  },
  {
    id: "linocut",
    samplePetName: "Max",
    name: "Linocut Block Print",
    collection: "ornamental",
    collectionLabel: "Ornamental",
    summary: "Carved leaves and stems give the print the rhythm of a hand-cut block.",
    atmosphere: "Light-filled studios, garden rooms and natural timber.",
    palette: "Ink and warm cream",
    ...ornamentalPhotography("22-linocut", undefined, { pantry: `${homeLifestyle}/03-linocut-pantry-home.jpg` }),
    inkHex: "#30392d",
    plaqueBgHex: "#f1e6ca",
  },
  {
    id: "verdure",
    samplePetName: "Buddy",
    name: "Verdure Tapestry",
    collection: "ornamental",
    collectionLabel: "Ornamental",
    summary: "A stag beneath a canopy of leaves, drawn in the style of a verdure tapestry.",
    atmosphere: "Panelled rooms, libraries and layered traditional interiors.",
    palette: "Midnight teal and ochre",
    ...ornamentalPhotography("23-verdure", undefined, { threshold: `${homeLifestyle}/04-verdure-divider-home.jpg` }),
    inkHex: "#24433e",
    plaqueBgHex: "#ead7ac",
  },
  {
    id: "modern-graphic",
    samplePetName: "Cooper",
    name: "Modern Graphic",
    collection: "ornamental",
    collectionLabel: "Ornamental",
    summary: "Broad terracotta arcs sweep across fields of sand and taupe.",
    atmosphere: "Contemporary living rooms and uncluttered spaces.",
    palette: "Terracotta, sand & taupe",
    ...ornamentalPhotography("24-modern-graphic"),
    inkHex: "#723e30",
    plaqueBgHex: "#f1dfc4",
  },
  {
    id: "patchwork",
    samplePetName: "OTIS",
    name: "Patchwork Quilt",
    collection: "ornamental",
    collectionLabel: "Ornamental",
    summary: "Japanese sashiko patchwork squares in four colourways.",
    atmosphere: "Bedrooms and snug corners with linen and natural timber.",
    palette: "Four sashiko colourways",
    colorways: patchworkColorways,
    images: {
      alcove: patchworkColorways[0].studioAlcove,
      suite: `${finalCatalog}/26-patchwork-suite.jpg`,
      pantry: "/pets/hotel/ornamental/26-patchwork-pantry.jpg",
      threshold: `${finalCatalog}/26-patchwork-divider.jpg`,
    },
    roomImages: {
      alcove: `${finalCatalog}/26-patchwork-room-alcove.jpg`,
      suite: `${finalCatalog}/26-patchwork-room-suite.jpg`,
      threshold: `${finalCatalog}/26-patchwork-room-divider.jpg`,
    },
    personalisedImages: { alcove: `${finalCatalog}/26-patchwork-alcove-personalised.jpg` },
    inkHex: "#273c5b",
    plaqueBgHex: "#efdcc0",
  },
  {
    id: "azulejo",
    samplePetName: "Poppy",
    name: "Azulejo Plinth",
    collection: "ornamental",
    collectionLabel: "Ornamental",
    summary: "Two swallows above a cobalt-and-marigold dado inspired by Portuguese tilework.",
    atmosphere: "Whitewashed rooms, stone floors and sunny kitchens.",
    palette: "Cobalt, marigold & limewash",
    ...ornamentalPhotography("27-azulejo", `${finalCatalog}/27-azulejo-perspective-fixed-v3.jpg`),
    inkHex: "#294a80",
    plaqueBgHex: "#f4eacb",
  },
  {
    id: "cane",
    samplePetName: "Barnaby",
    name: "Woven Cane",
    collection: "ornamental",
    collectionLabel: "Ornamental",
    summary: "A fine cane weave printed on felt and framed with a walnut-toned border.",
    atmosphere: "Mid-century interiors, warm timber and natural linen.",
    palette: "Honey cane and walnut",
    ...ornamentalPhotography("28-cane"),
    inkHex: "#583b27",
    plaqueBgHex: "#efe1c2",
  },
  {
    id: "woodblock",
    samplePetName: "Jasper",
    name: "Zen Garden",
    collection: "illustrated",
    collectionLabel: "Illustrated",
    summary: "Three Japanese garden scenes — woodblock waves, raked sand and a moonlit gate.",
    atmosphere: "Minimalist homes, pale oak and travertine.",
    palette: "Woodblock indigo, pine & warm stone",
    colorways: zenGardenColorways,
    colorwayLabel: "Scene",
    ...finalAlcovePhotography("29-japanese-woodblock"),
    inkHex: "#243546",
    plaqueBgHex: "#f2e9d8",
  },
  {
    id: "travelposter",
    samplePetName: "Scout",
    name: "Grand Tour",
    collection: "illustrated",
    collectionLabel: "Illustrated",
    summary: "Lakeside terraces and alpine silhouettes from the golden age of rail and sea travel.",
    atmosphere: "Eclectic studies, hallways and colour-rich rooms.",
    palette: "Terracotta, lake blue & ochre",
    ...finalAlcovePhotography("30-grand-tour"),
    inkHex: "#263d54",
    plaqueBgHex: "#f5ebd8",
  },
  {
    id: "reservoir-dogs",
    samplePetName: "Harvey",
    name: "Reservoir Dogs",
    collection: "novelties",
    collectionLabel: "Novelty",
    summary: "Six dogs in black suits stride towards you. On the reverse, they walk past a turquoise pickup.",
    atmosphere: "Lofts, film rooms and reading corners.",
    palette: "Brick red, black & turquoise",
    images: { alcove: "/pets/home/novelty/reservoir-dogs-v3.webp" },
    artworkPair: "/pets/home/novelty/reservoir-dogs-sides-v3.webp",
    roomImages: { alcove: "/pets/home/novelty/reservoir-dogs-home.webp" },
    excludedSizes: ["suite", "pantry", "threshold"],
    inkHex: "#a52015",
    plaqueBgHex: "#faf7f1",
  },
  {
    id: "the-last-sausage",
    samplePetName: "Leo",
    name: "The Last Sausage",
    collection: "novelties",
    collectionLabel: "Novelty",
    summary: "Thirteen dogs, one sausage. The reverse shows the same dinner party from behind, tails and all.",
    atmosphere: "Kitchens, dining rooms and snug corners.",
    palette: "Burnished gold, rust & ultramarine",
    images: { alcove: "/pets/home/novelty/the-last-sausage-v2.webp" },
    artworkPair: "/pets/home/novelty/the-last-sausage-sides-v2.webp",
    roomImages: { alcove: "/pets/home/novelty/the-last-sausage-home.webp" },
    excludedSizes: ["suite", "pantry", "threshold"],
    inkHex: "#743d26",
    plaqueBgHex: "#f5ebd8",
  },
  {
    id: "pick-and-mix",
    samplePetName: "PIP",
    name: "Pet Shop",
    collection: "novelties",
    collectionLabel: "Novelty",
    summary: "Striped awning, biscuit jars and checkerboard wings — a corner sweet-shop for pets.",
    atmosphere: "Playful family kitchens, boot rooms and colourful flats.",
    palette: "Vermilion, powder blue & cream",
    ...finalAlcovePhotography("01-pick-and-mix", { alcove: "01-pet-shop-non-named-v3", roomAlcove: "01-pet-shop-room-alcove" }),
    personalisedImages: { alcove: `${finalCatalog}/01-pet-shop-named-v3.jpg` },
    inkHex: "#b62b24",
    plaqueBgHex: "#f7ecd8",
  },
  {
    id: "lounging-hound",
    samplePetName: "Hugo",
    name: "Whole Dog — Breed Edition",
    collection: "novelties",
    collectionLabel: "Novelty",
    summary: "Warm walnut and maple marquetry-inspired silhouette curved around the bed. Made in your dog's breed.",
    atmosphere: "Timber-lined living rooms, studies and mid-century interiors.",
    palette: "Walnut, honey oak & natural felt",
    ...finalAlcovePhotography("03-lounging-hound", {
      alcove: "03-whole-hound-v4",
      suite: "03-whole-hound-suite",
      excludeSizes: ["threshold"],
    }),
    breedImages: {
      Pug: breedPhotography("04-pug", "04-whole-pug"),
      "Golden Retriever": breedPhotography("05-golden-retriever", "05-whole-retriever"),
      "Border Collie": breedPhotography("06-border-collie", "06-whole-collie"),
    },
    requiresBreed: true,
    excludedSizes: ["threshold"],
    inkHex: "#5a341c",
    plaqueBgHex: "#f3e5cf",
  },
  {
    id: "out-of-office",
    samplePetName: "Ruby",
    name: "Beach Wave",
    collection: "novelties",
    collectionLabel: "Novelty",
    summary: "Sunlit beach parasols, sea breeze and holiday calm all year round.",
    atmosphere: "Bright living spaces, conservatories and coastal homes.",
    palette: "Sunset coral, seafoam & sand",
    ...finalAlcovePhotography("16-out-of-office", { alcove: "16-beach-wave-clean-v2", roomAlcove: "16-beach-wave-room-alcove" }),
    inkHex: "#244c63",
    plaqueBgHex: "#f6ecd9",
  },
  {
    id: "garden-pavilion",
    samplePetName: "Ivy",
    name: "Garden Pavilion",
    collection: "illustrated",
    collectionLabel: "Illustrated",
    summary: "Trellis archways and topiary framing a quiet conservatory retreat.",
    atmosphere: "Period terraces, garden rooms and classic British interiors.",
    palette: "Boxwood green, stone & chalk",
    ...finalAlcovePhotography("34-garden-pavilion"),
    inkHex: "#2e4a38",
    plaqueBgHex: "#f3ecdc",
  },
  {
    id: "dogs-at-the-seaside",
    samplePetName: "Willow",
    name: "Dogs at the Seaside",
    collection: "novelties",
    collectionLabel: "Novelty",
    summary: "Striped bathing huts, gulls and promenading hounds along the shore.",
    atmosphere: "Family homes, coastal cottages and cheerful guest rooms.",
    palette: "Harbour blue, deckchair red & sand",
    ...finalAlcovePhotography("18-dogs-at-the-seaside", { alcove: "18-dogs-seaside-alcove" }),
    inkHex: "#244363",
    plaqueBgHex: "#f5ecd8",
  },
  {
    id: "library-cat",
    samplePetName: "Margot",
    name: "Library Cat",
    collection: "illustrated",
    collectionLabel: "Illustrated",
    summary: "Floor-to-ceiling book spines, brass lamps and a warm shelf of their own.",
    atmosphere: "Reading nooks, studies and book-filled flats.",
    palette: "Oxblood, forest leather & gilt",
    ...finalAlcovePhotography("35-library-cat"),
    inkHex: "#572622",
    plaqueBgHex: "#f2e5d0",
  },
  {
    id: "night-train",
    samplePetName: "Teddy",
    name: "Night Train",
    collection: "illustrated",
    collectionLabel: "Illustrated",
    summary: "First-class sleeper carriage windows looking out onto a starlit alpine pass.",
    atmosphere: "Snugs, bedrooms and rich evening palettes.",
    palette: "Midnight blue, brass & warm amber",
    ...finalAlcovePhotography("36-night-train"),
    inkHex: "#1f314d",
    plaqueBgHex: "#f2e7d3",
  },
  {
    id: "london",
    samplePetName: "Alfie",
    name: "London",
    collection: "cities",
    collectionLabel: "Cities",
    summary: "Tower Bridge, Big Ben, the Shard and the London Eye along the Thames.",
    atmosphere: "Townhouses, studies and classic city flats.",
    palette: "1950s travel-poster ochre, Thames teal & vermilion",
    colorwayLabel: "Style",
    colorways: cityStyles("london"),
    images: { alcove: "/pets/cities/skyline/london.webp" },
    excludedSizes: ["suite", "pantry", "threshold"],
    inkHex: "#832d2c",
    plaqueBgHex: "#f4e5d0",
  },
  {
    id: "paris",
    samplePetName: "Fleur",
    name: "Paris",
    collection: "cities",
    collectionLabel: "Cities",
    summary: "Notre-Dame, the Eiffel Tower, the Grand Palais and Sacré-Cœur above the Seine.",
    atmosphere: "Drawing rooms, apartments and sunlit studies.",
    palette: "1950s travel-poster limestone, sage & Seine teal",
    colorwayLabel: "Style",
    colorways: cityStyles("paris"),
    images: { alcove: "/pets/cities/skyline/paris.webp" },
    excludedSizes: ["suite", "pantry", "threshold"],
    inkHex: "#24495c",
    plaqueBgHex: "#f4ead7",
  },
  {
    id: "berlin",
    samplePetName: "Bruno",
    name: "Berlin",
    collection: "cities",
    collectionLabel: "Cities",
    summary: "Brandenburg Gate, the Reichstag dome, Fernsehturm and Berlin Cathedral along the Spree.",
    atmosphere: "Contemporary lofts, libraries and warm timber rooms.",
    palette: "1950s travel-poster terracotta, verdigris & mustard",
    colorwayLabel: "Style",
    colorways: cityStyles("berlin"),
    images: { alcove: "/pets/cities/skyline/berlin.webp" },
    excludedSizes: ["suite", "pantry", "threshold"],
    inkHex: "#6f2f23",
    plaqueBgHex: "#f4e8d2",
  },
  {
    id: "sydney",
    samplePetName: "Banjo",
    name: "Sydney",
    collection: "cities",
    collectionLabel: "Cities",
    summary: "Sydney Harbour Bridge, the Opera House and Sydney Tower above jacaranda gardens.",
    atmosphere: "Bright living spaces, garden rooms and coastal homes.",
    palette: "1950s travel-poster sandstone, jacaranda lilac & harbour teal",
    colorwayLabel: "Style",
    colorways: cityStyles("sydney"),
    images: { alcove: "/pets/cities/skyline/sydney.webp" },
    excludedSizes: ["suite", "pantry", "threshold"],
    inkHex: "#244d59",
    plaqueBgHex: "#f4ead6",
  },
  {
    id: "new-york",
    samplePetName: "Olive",
    name: "New York",
    collection: "cities",
    collectionLabel: "Cities",
    summary: "Brooklyn Bridge, Empire State Building, Chrysler Building and Statue of Liberty.",
    atmosphere: "Lofts, studies and city apartments.",
    palette: "1950s travel-poster brownstone, copper verdigris & amber",
    colorwayLabel: "Style",
    colorways: cityStyles("new-york"),
    images: { alcove: "/pets/cities/skyline/new-york.webp" },
    excludedSizes: ["suite", "pantry", "threshold"],
    inkHex: "#1f4252",
    plaqueBgHex: "#f4e9d4",
  },
  {
    id: "zurich",
    samplePetName: "Lotti",
    name: "Zurich",
    collection: "cities",
    collectionLabel: "Cities",
    summary: "Grossmünster, Fraumünster and St. Peter’s clock tower along the Limmat.",
    atmosphere: "Quiet bedrooms, oak floors and understated living rooms.",
    palette: "1950s travel-poster sandstone, pine green & river blue",
    colorwayLabel: "Style",
    colorways: cityStyles("zurich"),
    images: { alcove: "/pets/cities/skyline/zurich.webp" },
    excludedSizes: ["suite", "pantry", "threshold"],
    inkHex: "#274759",
    plaqueBgHex: "#f3e7d1",
  },
  {
    id: "marine",
    samplePetName: "Finn",
    name: "Marine",
    collection: "illustrated",
    collectionLabel: "Illustrated",
    summary: "Whales, dolphins and sea turtles swim through an illustrated underwater scene.",
    atmosphere: "Coastal homes and bright family rooms.",
    palette: "Ocean blue and sea green",
    ...finalAlcovePhotography("17-marine"),
    inkHex: "#284e63",
    plaqueBgHex: "#e3ece0",
  },
  {
    id: "cabana-club",
    samplePetName: "Coco",
    name: "Cabana Club",
    collection: "illustrated",
    collectionLabel: "Illustrated",
    summary: "A striped cabana and beach parasol recall summer on the Italian coast.",
    atmosphere: "Sunrooms, coastal cottages and colour-rich interiors.",
    palette: "Sun-washed beach tones",
    ...finalAlcovePhotography("15-cabana-club"),
    inkHex: "#924b3a",
    plaqueBgHex: "#f7e8cb",
  },
  {
    id: "cottage-hearth",
    samplePetName: "Bramble",
    name: "Cottage Hearth",
    collection: "illustrated",
    collectionLabel: "Illustrated",
    summary: "A brick fireplace beneath a warm oak mantel, brass candlesticks and hearth firelight.",
    atmosphere: "Country cottages, studies and hearthside corners.",
    palette: "Red brick, oak timber & warm amber",
    images: { alcove: `${finalCatalog}/43D-fireplace-cottage-oak-beam.jpg` },
    excludedSizes: ["suite", "pantry", "threshold"],
    inkHex: "#5d3421",
    plaqueBgHex: "#f3e5cf",
  },
];

/** Maximum characters printed cleanly on a pet name plaque. */
export const MAX_PET_NAME_LENGTH = 18;

/** Cleans a visitor-entered pet name (strips control characters, collapses spaces, trims). */
export function sanitizePetName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u001F\u007F<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_PET_NAME_LENGTH);
}

export function getDesignById(id: string): ShopDesign | undefined {
  return PETS_SHOP_DESIGNS.find((d) => d.id === id);
}

export function getSizeById(id: string): SizeSpec | undefined {
  return (PETS_SIZES as Record<string, SizeSpec | undefined>)[id];
}

// ============================================================================
// Shared API Request & Response Contracts (/api/pets-checkout)
// ============================================================================

export interface CheckoutItemInput {
  designId: string;
  colorway?: string;
  sizeId: SizeId;
  quantity: number;
  /** Selects the paid pet-name printing option. */
  personalised: boolean;
  petName: string;
  /** Required when design.requiresBreed is true (Whole Dog series). */
  breed?: string;
  /** Optional customer note (e.g., specific breed note or bed measurement). */
  note?: string;
}

// Screen the delivery address before sending it to Stripe.
export function deliveryPostcodeError(value: unknown): string {
  const code = typeof value === "string" ? value.trim().toUpperCase().replace(/ +/g, "") : "";
  if (!/^[A-PR-UWYZ][A-HK-Y]?\d[\dA-Z]?\d[ABD-HJLNP-UW-Z]{2}$/.test(code)) {
    return "Enter a full UK delivery postcode, for example SW1A 1AA.";
  }
  const district = code.slice(0, -3);
  if (/^(?:BT|GY|JE|IM|HS|ZE|IV(?:4[1-9]|51|5[56])$|KA2[78]$|KW1[5-7]$|PA(?:20|4[1-9]|6[0-9]|7[0-8])$|PH4[2-4]$|PO(?:3[0-9]|4[01])$|TR2[1-5]$)/.test(district)) {
    return "We only deliver to mainland Great Britain. Please use a mainland delivery address.";
  }
  return "";
}

export interface DeliveryAddress {
  name: string;
  line1: string;
  line2?: string;
  city: string;
}

export interface CreateCheckoutRequest {
  delivery: DeliveryAddress;
  deliveryPostcode: string;
  items: CheckoutItemInput[];
  /** Customer acknowledged the cancellation terms for printed names. */
  acceptedPersonalisedTerms: boolean;
  /** Optional gift/delivery note for the whole order. */
  orderNote?: string;
}

export interface CreateCheckoutResponse {
  url: string;
  sessionId: string;
  mode: "stripe" | "demo";
}

export interface OrderSummaryItem {
  description: string;
  colorway?: string;
  colorwayLabel?: string;
  quantity: number;
  unitAmountPence: number;
  amountTotalPence: number;
  personalised: boolean;
  petName?: string;
  breed?: string;
  sizeName?: string;
  designName?: string;
}

export interface OrderSummaryResponse {
  sessionId: string;
  mode: "stripe" | "demo";
  status: string;
  paymentStatus: string;
  customerEmail: string | null;
  customerName: string | null;
  shippingName: string | null;
  shippingCity: string | null;
  shippingPostcode: string | null;
  amountSubtotalPence: number;
  amountShippingPence: number;
  amountTotalPence: number;
  currency: string;
  hasPersonalisedItems: boolean;
  items: OrderSummaryItem[];
  createdIso: string;
}
