import { formatGbp, SHIPPING_CONFIG } from "@/data/pets-shop";

export const shell = "mx-auto max-w-[85rem] px-5 sm:px-8 lg:px-12";
export const heading = "font-display text-4xl leading-[1.03] font-light tracking-[-0.03em] sm:text-5xl lg:text-6xl";
export const smallLabel = "text-[11px] font-medium tracking-[0.18em] uppercase";
export const primaryButton = "inline-flex min-h-12 items-center justify-center gap-2 bg-[#2f4170] px-5 py-3 text-center text-sm font-medium text-[#faf7f1] transition-colors hover:bg-[#233353] disabled:cursor-not-allowed disabled:opacity-65";
export const secondaryButton = "inline-flex min-h-12 items-center justify-center gap-2 border border-[#8b7355] px-5 py-3 text-center text-sm font-medium transition-colors hover:bg-[#ece5d8]";
export const field = "min-h-12 w-full rounded-none border border-[#b3a693] bg-[#faf7f1] px-3 py-2 text-base text-[#1a1714] placeholder:text-[#6a6054] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4170]";
export const shippingPrice = formatGbp(SHIPPING_CONFIG.defaultGbShippingPence);
export const shippingSurcharge = `+ ${shippingPrice} mainland GB delivery`;
export const careNote = "Vacuum gently and wipe with a damp cloth. Dab stubborn marks with a little isopropyl alcohol. Do not machine wash or dry clean.";
export const personalisationTerms = "You can cancel a standard surround within 14 days starting the day after delivery. Printed names, custom breed artwork and bespoke surrounds are made to your specification and are exempt from statutory change-of-mind cancellation under the UK Consumer Contracts Regulations 2013, Reg. 28(1)(b). We accept cancellation of personalised items until production starts. Your rights for faulty or damaged goods still apply.";

export function PriceNotes() {
  return <p className="text-xs leading-relaxed text-[#5f5448]">UK VAT included. {shippingSurcharge}.</p>;
}
