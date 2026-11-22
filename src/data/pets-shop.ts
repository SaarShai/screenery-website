/**
 * Single source of truth for the Screenery Pets for Pet Owners e-commerce store:
 * catalog, sizes, GB VAT-inclusive pricing, personalisation rules, shipping,
 * company disclosures, and shared frontend/backend API types.
 *
 * When Saar finalises the consumer lineup or carrier shipping quote, update this
 * file once — both the storefront UI and server-side Stripe Checkout validation
 * read directly from here.
 */

export type SizeId = "alcove" | "suite" | "compact" | "pantry" | "threshold";
export type CollectionId = "house" | "illustrated" | "whole-dog";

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

export interface ShopDesign {
  id: string;
  name: string;
  collection: CollectionId;
  collectionLabel: string;
  summary: string;
  atmosphere: string;
  palette: string;
  images: Record<"alcove" | "suite", string> & Partial<Record<SizeId | "room", string>>;
  samplePetName: string;
  personalisedImages?: Partial<Record<SizeId, string>>;
  /** True for Whole Dog series where buyer chooses their dog's breed. */
  requiresBreed?: boolean;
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

export const SHOP_COPY = {
  vatIncludedNote: "UK VAT included. Optional pet-name personalisation +£65.",
  notIncludedNote: "Bed, bowls and toys are not included.",
  visualisationNote: "Product visualisations. Colours and grain vary slightly on natural PET felt.",
  leadTimeNote: "Made to order in Britain · Dispatched within 2–3 weeks.",
  shippingRegionNote: "Tracked courier delivery across mainland Great Britain.",
  bespokePriceDisplay: "From £895",
} as const;

export const PERSONALISATION_FEE_PENCE = 6500;

export const SHIPPING_CONFIG = {
  /** Default mainland GB courier charge in pence (£25.00). Server route checks PETS_GB_SHIPPING_PENCE first. */
  defaultGbShippingPence: 2500,
  displayLabel: "Mainland Great Britain tracked courier",
  deliveryEstimateMinBusinessDays: 10,
  deliveryEstimateMaxBusinessDays: 15,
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
    pricePence: 39500,
    priceDisplay: "£395",
    widthCm: "approx. 115 cm",
    depthCm: "approx. 64 cm",
    heightCm: "up to 75 cm",
    fit: "Beds up to 105 × 75 cm",
    bedLimit: { widthCm: 105, depthCm: 75 },
    availableForOrder: true,
    badge: "Most popular",
  },
  suite: {
    id: "suite",
    name: "The Suite",
    tagline: "Frames the bed, two bowls and a toy.",
    pricePence: 39500,
    priceDisplay: "£395",
    widthCm: "approx. 163 cm",
    depthCm: "approx. 51 cm",
    heightCm: "up to 75 cm",
    fit: "Bed up to 105 × 75 cm + 40 × 50 cm bowl tray",
    bedLimit: { widthCm: 105, depthCm: 75 },
    availableForOrder: true,
  },
  compact: {
    id: "compact",
    name: "The Compact",
    tagline: "Scaled for cats and small dogs.",
    pricePence: 29500,
    priceDisplay: "£295",
    widthCm: "approx. 78 cm",
    depthCm: "approx. 52 cm",
    heightCm: "up to 58 cm",
    fit: "Beds up to 65 × 50 cm",
    bedLimit: { widthCm: 65, depthCm: 50 },
    availableForOrder: true,
    badge: "Cats & small dogs",
  },
  pantry: {
    id: "pantry",
    name: "The Pantry",
    tagline: "Feeding-corner surround with splayed wings and a pill-shaped lifting cutout for one hand.",
    pricePence: 24500,
    priceDisplay: "£245",
    widthCm: "approx. 74 cm",
    depthCm: "approx. 35 cm",
    heightCm: "34 cm",
    fit: "Double-bowl trays up to 58 × 36 cm",
    availableForOrder: true,
  },
  threshold: {
    id: "threshold",
    name: "The Threshold",
    tagline: "Four-leaf freestanding concertina divider with three alternating V-groove hinges. No drilling or wall fixings.",
    pricePence: 54500,
    priceDisplay: "£545",
    widthCm: "225 cm",
    heightCm: "95 cm",
    fit: "Freestanding room divider",
    availableForOrder: true,
  },
};

export const BED_FORMATS = ["alcove", "suite", "compact"] as const;
export const SIZE_ORDER: SizeId[] = [...BED_FORMATS, "pantry", "threshold"];

export const FORMAT_REFERENCE_IMAGES: Partial<Record<SizeId, string>> = {
  pantry: "/pets/home/structure-pantry.jpg",
  threshold: "/pets/home/structure-threshold.jpg",
};

export function getFormatImage(design: ShopDesign, size: SizeId, personalised = false): string {
  return (personalised ? design.personalisedImages?.[size] : undefined)
    ?? design.images[size] ?? FORMAT_REFERENCE_IMAGES[size] ?? design.images.alcove;
}

export const DOG_BREEDS = [
  "Whippet / Sighthound",
  "Dachshund",
  "Labrador Retriever",
  "Golden Retriever",
  "Cocker Spaniel",
  "Cavalier King Charles Spaniel",
  "French Bulldog",
  "Border Terrier",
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
    description: "Every house style, illustrated scene and breed edition.",
  },
  {
    id: "house",
    label: "House Classics",
    description: "Decorative traditions drawn to sit quietly with period and contemporary rooms.",
  },
  {
    id: "illustrated",
    label: "Storybook Worlds",
    description: "Playful architectural and travel scenes with a wink of humour.",
  },
  {
    id: "whole-dog",
    label: "Whole Dog Edition",
    description: "Sculptural marquetry-inspired hound studies — choose your dog's breed.",
  },
];

export const PETS_SHOP_DESIGNS: ShopDesign[] = [
  {
    id: "toile",
    samplePetName: "Milo",
    name: "Toile de Jouy",
    collection: "house",
    collectionLabel: "House Classics",
    summary: "The romance of the country house, drawn in cobalt blue on warm cream felt.",
    atmosphere: "Country houses, panelled rooms and classic interiors.",
    palette: "Cobalt ink on natural cream",
    images: {
      alcove: "/pets/hotel/bespoke-toile-alcove.jpg",
      suite: "/pets/hotel/bespoke-toile-suite.jpg",
      room: "/pets/home/room-toile.jpg",
    },
    inkHex: "#2c3f5f",
    plaqueBgHex: "#f4ead9",
  },
  {
    id: "chinoiserie",
    samplePetName: "Luna",
    name: "Chinoiserie",
    collection: "house",
    collectionLabel: "House Classics",
    summary: "Blossom branches, songbirds and garden pavilions on celadon-tinted ground.",
    atmosphere: "Townhouses, drawing rooms and layered decorative spaces.",
    palette: "Celadon, coral blossom & warm ink",
    images: {
      alcove: "/pets/hotel/bespoke-chinoiserie-alcove.jpg",
      suite: "/pets/hotel/bespoke-chinoiserie-suite.jpg",
      room: "/pets/home/name-chinoiserie.jpg",
    },
    inkHex: "#5d2d24",
    plaqueBgHex: "#f3e7d3",
  },
  {
    id: "botanical",
    samplePetName: "Max",
    name: "Botanical",
    collection: "house",
    collectionLabel: "House Classics",
    summary: "Pressed garden flora and trailing foliage in calm, sunlit greens.",
    atmosphere: "Garden rooms, kitchens and natural linen palettes.",
    palette: "Sage leaf, fern & parchment",
    images: {
      alcove: "/pets/hotel/bespoke-botanical-alcove.jpg",
      suite: "/pets/hotel/bespoke-botanical-suite.jpg",
      room: "/pets/hotel/room-botanical-alcove.jpg",
    },
    inkHex: "#2d4734",
    plaqueBgHex: "#f3ecdc",
  },
  {
    id: "woodblock",
    samplePetName: "Buddy",
    name: "Woodblock",
    collection: "house",
    collectionLabel: "House Classics",
    summary: "The quiet rhythm of Japanese printmaking, balanced for calm architectural rooms.",
    atmosphere: "Minimalist homes, pale oak and travertine.",
    palette: "Indigo, pine & warm stone",
    images: {
      alcove: "/pets/hotel/bespoke-woodblock-alcove.jpg",
      suite: "/pets/hotel/bespoke-woodblock-suite.jpg",
      room: "/pets/hotel/room-woodblock-suite.jpg",
    },
    inkHex: "#243546",
    plaqueBgHex: "#f2e9d8",
  },
  {
    id: "travelposter",
    samplePetName: "Cooper",
    name: "Grand Tour",
    collection: "house",
    collectionLabel: "House Classics",
    summary: "Lakeside terraces and alpine silhouettes from the golden age of rail and sea travel.",
    atmosphere: "Eclectic studies, hallways and colour-rich rooms.",
    palette: "Terracotta, lake blue & ochre",
    images: {
      alcove: "/pets/hotel/bespoke-travelposter-alcove.jpg",
      suite: "/pets/hotel/bespoke-travelposter-suite.jpg",
      room: "/pets/hotel/room-travelposter-lobby.jpg",
    },
    inkHex: "#263d54",
    plaqueBgHex: "#f5ebd8",
  },
  {
    id: "pick-and-mix",
    samplePetName: "Daisy",
    name: "Pick & Mix Pet Shop",
    collection: "illustrated",
    collectionLabel: "Storybook Worlds",
    summary: "Striped awning, biscuit jars and checkerboard wings — a corner sweet-shop for pets.",
    atmosphere: "Playful family kitchens, boot rooms and colourful flats.",
    palette: "Vermilion, powder blue & cream",
    images: {
      alcove: "/pets/home/catalog/pick-and-mix.jpg",
      suite: "/pets/home/catalog/pick-and-mix.jpg",
    },
    isPlaceholder: true,
    inkHex: "#b62b24",
    plaqueBgHex: "#f7ecd8",
  },
  {
    id: "lounging-hound",
    samplePetName: "Barnaby",
    name: "Whole Dog — Breed Edition",
    collection: "whole-dog",
    collectionLabel: "Whole Dog Edition",
    summary: "Warm walnut and maple marquetry-inspired silhouette curved around the bed. Made in your dog's breed.",
    atmosphere: "Timber-lined living rooms, studies and mid-century interiors.",
    palette: "Walnut, honey oak & natural felt",
    images: {
      alcove: "/pets/home/catalog/lounging-hound.jpg",
      suite: "/pets/home/catalog/lounging-hound.jpg",
    },
    requiresBreed: true,
    isPlaceholder: true,
    inkHex: "#5a341c",
    plaqueBgHex: "#f3e5cf",
  },
  {
    id: "out-of-office",
    samplePetName: "Poppy",
    name: "Out of Office",
    collection: "illustrated",
    collectionLabel: "Storybook Worlds",
    summary: "Sunlit beach parasols, sea breeze and holiday calm all year round.",
    atmosphere: "Bright living spaces, conservatories and coastal homes.",
    palette: "Sunset coral, seafoam & sand",
    images: {
      alcove: "/pets/home/catalog/out-of-office.jpg",
      suite: "/pets/home/catalog/out-of-office.jpg",
    },
    isPlaceholder: true,
    inkHex: "#244c63",
    plaqueBgHex: "#f6ecd9",
  },
  {
    id: "garden-pavilion",
    samplePetName: "Otis",
    name: "Garden Pavilion",
    collection: "illustrated",
    collectionLabel: "Storybook Worlds",
    summary: "Trellis archways and topiary framing a quiet conservatory retreat.",
    atmosphere: "Period terraces, garden rooms and classic British interiors.",
    palette: "Boxwood green, stone & chalk",
    images: {
      alcove: "/pets/home/catalog/garden-pavilion.jpg",
      suite: "/pets/home/catalog/garden-pavilion.jpg",
    },
    isPlaceholder: true,
    inkHex: "#2e4a38",
    plaqueBgHex: "#f3ecdc",
  },
  {
    id: "dogs-at-the-seaside",
    samplePetName: "Willow",
    name: "Dogs at the Seaside",
    collection: "illustrated",
    collectionLabel: "Storybook Worlds",
    summary: "Striped bathing huts, gulls and promenading hounds along the shore.",
    atmosphere: "Family homes, coastal cottages and cheerful guest rooms.",
    palette: "Harbour blue, deckchair red & sand",
    images: {
      alcove: "/pets/home/catalog/dogs-at-the-seaside.jpg",
      suite: "/pets/home/catalog/dogs-at-the-seaside.jpg",
    },
    isPlaceholder: true,
    inkHex: "#244363",
    plaqueBgHex: "#f5ecd8",
  },
  {
    id: "library-cat",
    samplePetName: "Margot",
    name: "Library Cat",
    collection: "illustrated",
    collectionLabel: "Storybook Worlds",
    summary: "Floor-to-ceiling book spines, brass lamps and a warm shelf of their own.",
    atmosphere: "Reading nooks, studies and book-filled flats.",
    palette: "Oxblood, forest leather & gilt",
    images: {
      alcove: "/pets/home/catalog/library-cat.jpg",
      suite: "/pets/home/catalog/library-cat.jpg",
    },
    isPlaceholder: true,
    inkHex: "#572622",
    plaqueBgHex: "#f2e5d0",
  },
  {
    id: "night-train",
    samplePetName: "Teddy",
    name: "Night Train",
    collection: "illustrated",
    collectionLabel: "Storybook Worlds",
    summary: "First-class sleeper carriage windows looking out onto a starlit alpine pass.",
    atmosphere: "Snugs, bedrooms and rich evening palettes.",
    palette: "Midnight blue, brass & warm amber",
    images: {
      alcove: "/pets/home/catalog/night-train.jpg",
      suite: "/pets/home/catalog/night-train.jpg",
    },
    isPlaceholder: true,
    inkHex: "#1f314d",
    plaqueBgHex: "#f2e7d3",
  },
];

/** Maximum characters printed cleanly on a pet name plaque/topper. */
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

export interface CreateCheckoutRequest {
  items: CheckoutItemInput[];
  /** Customer acknowledged the cancellation terms for printed names or breed customisation. */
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
