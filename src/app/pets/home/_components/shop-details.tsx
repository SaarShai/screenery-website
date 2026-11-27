import { formatGbp, SHIPPING_CONFIG } from "@/data/pets-shop";

export const shell = "mx-auto max-w-[85rem] px-5 sm:px-8 lg:px-12";
export const heading = "font-display text-4xl leading-[1.03] font-light tracking-[-0.03em] sm:text-5xl lg:text-6xl";
export const smallLabel = "text-[11px] font-medium tracking-[0.18em] uppercase";
export const primaryButton = "inline-flex min-h-12 items-center justify-center gap-2 bg-[#2f4170] px-5 py-3 text-center text-sm font-medium text-[#faf7f1] transition-colors hover:bg-[#233353] disabled:cursor-not-allowed disabled:opacity-65";
export const secondaryButton = "inline-flex min-h-12 items-center justify-center gap-2 border border-[#8b7355] px-5 py-3 text-center text-sm font-medium transition-colors hover:bg-[#ece5d8]";
export const field = "min-h-12 w-full rounded-none border border-[#b3a693] bg-[#faf7f1] px-3 py-2 text-base text-[#1a1714] placeholder:text-[#6a6054] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4170]";
export const isFreeShipping = SHIPPING_CONFIG.defaultGbShippingPence === 0;
export const shippingPrice = isFreeShipping ? "Free" : formatGbp(SHIPPING_CONFIG.defaultGbShippingPence);
export const shippingSurcharge = isFreeShipping ? "Free tracked mainland GB delivery" : `+ ${shippingPrice} mainland GB delivery`;
export const careNote = "Use indoors on a clean, dry floor. Lift dust or pet hair with a soft brush or vacuum attachment. Blot spills and spot-clean with a lightly damp cloth (or dab stubborn marks lightly with isopropyl alcohol) and air-dry. Do not soak, scrub with harsh cleaners, machine wash, or dry clean.";
export const careBullets = [
  "Place indoors on a clean, dry floor.",
  "Lift dust or pet hair with a soft brush or vacuum attachment.",
  "Blot spills with a lightly damp cloth, or dab stubborn marks lightly with isopropyl alcohol, and air-dry.",
  "Do not soak, machine wash, or dry clean.",
  "Keep away from open flames and heaters.",
] as const;
export const personalisationTerms = "14-day returns on standard surrounds: cancel within 14 days starting the day after delivery (direct return courier cost applies). Printed names and custom breed editions are made to your specification and are exempt from statutory change-of-mind cancellation under the UK Consumer Contracts Regulations 2013, Reg. 28(1)(b) once production starts. Statutory rights for faulty or damaged goods always apply.";

export function PriceNotes() {
  return <p className="text-xs leading-relaxed text-[#5f5448]">UK VAT included · {shippingSurcharge}.</p>;
}
