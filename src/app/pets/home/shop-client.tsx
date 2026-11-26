"use client";

import { type ReactNode, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MoveHorizontal, ShoppingBag } from "lucide-react";
import PetsCookieBanner from "@/components/pets-cookie-banner";
import { PETS_SIZES, SHOP_COPY, type CheckoutItemInput } from "@/data/pets-shop";
import CartDrawer, { addBagItem, useBag } from "./_components/cart-drawer";
import PersonaliserStudio from "./_components/personaliser-studio";
import { heading, primaryButton, shell, shippingSurcharge, smallLabel } from "./_components/shop-details";

const navigation = [
  ["#collection", "Shop designs"],
  ["#personalise", "Personalise"],
  ["#object", "Material & care"],
  ["#sizes", "Sizes & fit"],
  ["#questions", "Questions"],
];

function BeforeAfter() {
  const [before, setBefore] = useState(48);
  return (
    <section className="border-y border-[#d8d0c1] bg-[#ece5d8] py-12 md:py-20" aria-labelledby="same-corner-heading">
      <div className={`${shell} grid gap-7 lg:grid-cols-[.75fr_1.25fr] lg:items-center lg:gap-16`}>
        <div>
          <h2 id="same-corner-heading" className={heading}>The same <em className="text-[#2f4170]">corner.</em></h2>
          <p className="mt-4 max-w-sm leading-relaxed text-[#514638]">Their familiar bed stays in place. The surround stands around it, framing the corner in printed felt.</p>
          <p className="mt-3 text-xs text-[#5f5448]">{SHOP_COPY.notIncludedNote}</p>
        </div>
        <figure>
          <div className="relative aspect-video overflow-hidden bg-[#d8d0c1]">
            <Image src="/pets/home/room-toile.jpg" alt="The corner with a blue Toile de Jouy pet-bed surround" fill sizes="(min-width: 1024px) 54vw, 100vw" className="object-cover" />
            <Image src="/pets/home/room-toile-bed-only.jpg" alt="The same corner with just the pet bed" fill sizes="(min-width: 1024px) 54vw, 100vw" className="object-cover" style={{ clipPath: `inset(0 ${100 - before}% 0 0)` }} />
            {before > 0 && before < 100 && (
              <span aria-hidden="true" className="absolute inset-y-0 flex w-px items-center justify-center bg-[#faf7f1]" style={{ left: `${before}%` }}>
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#d8d0c1] bg-[#faf7f1] text-[#2f4170]">
                  <MoveHorizontal size={17} strokeWidth={1.5} />
                </span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 border-b border-[#c6b9a7] py-2 sm:gap-5">
            <button type="button" onClick={() => setBefore(100)} className={`${smallLabel} min-h-11 shrink-0 text-[#2f4170] underline-offset-4 hover:underline`}>Before</button>
            <input
              aria-label="Compare the corner before and after"
              aria-valuetext={`${before}% before, ${100 - before}% after`}
              type="range"
              min={0}
              max={100}
              step={1}
              value={100 - before}
              onChange={(event) => setBefore(100 - Number(event.target.value))}
              className="min-h-11 min-w-0 flex-1 cursor-ew-resize accent-[#2f4170]"
            />
            <button type="button" onClick={() => setBefore(0)} className={`${smallLabel} min-h-11 shrink-0 text-[#2f4170] underline-offset-4 hover:underline`}>After</button>
          </div>
          <figcaption className="mt-2 text-xs text-[#5f5448]">Toile de Jouy · Product visualisations</figcaption>
        </figure>
      </div>
    </section>
  );
}

export default function ShopClient({ hero, children, footer }: {
  hero: ReactNode;
  children: ReactNode;
  footer: ReactNode;
}) {
  const items = useBag();
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const [bagOpen, setBagOpen] = useState(false);

  function addToBag(item: CheckoutItemInput) {
    addBagItem(item);
    setBagOpen(true);
  }

  return (
    <div className="flex h-dvh flex-col bg-[#f5f0e7] font-sans font-light text-[#1a1714] [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-[#2f4170]">
      <a href="#shop-main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#faf7f1] focus:px-4 focus:py-3">Skip to shop</a>
      <header className="relative z-40 shrink-0 border-b border-[#d8d0c1]">
        <div className={`${shell} flex min-h-16 items-center justify-between gap-4 lg:min-h-[4.5rem]`}>
          <Link href="/pets/home" aria-label="Screenery Pets home" className="flex shrink-0 items-center gap-3 py-2">
            <Image src="/images/screenery-logo-dark.svg" alt="Screenery" width={200} height={41} className="h-5 w-auto sm:h-6" />
            <span className={`${smallLabel} border-l border-[#b3a693] pl-3 text-[#2f4170]`}>Pets</span>
          </Link>
          <nav aria-label="Shop navigation" className="hidden items-center gap-5 text-sm font-medium lg:flex xl:gap-7">
            {navigation.map(([href, label]) => <a key={href} href={href} className="whitespace-nowrap hover:text-[#2f4170] hover:underline hover:underline-offset-4">{label}</a>)}
          </nav>
          <div className="flex shrink-0 items-center gap-3 sm:gap-4 xl:gap-5">
            <Link href="/pets" className="hidden text-xs font-medium whitespace-nowrap text-[#5f5448] underline-offset-4 hover:underline min-[370px]:inline sm:text-sm">For hotels</Link>
            <button type="button" aria-haspopup="dialog" onClick={() => setBagOpen(true)} className="inline-flex min-h-11 items-center gap-2 border border-[#b3a693] px-2.5 text-sm font-medium whitespace-nowrap text-[#2f4170] hover:bg-[#ece5d8] sm:px-3">
              <ShoppingBag size={17} strokeWidth={1.5} aria-hidden="true" /> Bag ({count})
            </button>
          </div>
        </div>
        <nav aria-label="Shop navigation" className="flex min-h-11 items-center gap-2 overflow-x-auto border-t border-[#d8d0c1] px-3 text-[11px] font-medium whitespace-nowrap [scrollbar-width:none] max-sm:justify-between sm:gap-5 sm:px-8 sm:text-xs md:px-12 lg:hidden [&::-webkit-scrollbar]:hidden">
          {navigation.map(([href, label]) => <a key={href} href={href} className="flex min-h-11 shrink-0 items-center hover:text-[#2f4170]">{label}</a>)}
          <Link href="/pets" className="flex min-h-11 shrink-0 items-center text-[#2f4170] min-[370px]:hidden">For hotels</Link>
        </nav>
      </header>

      <div className="relative min-h-0 flex-1 overflow-y-auto motion-safe:scroll-smooth">
        <main id="shop-main">
          {hero}
          <BeforeAfter />
          <PersonaliserStudio onAdd={addToBag} />
          {children}
        </main>
        {footer}
      </div>

      <div className="shrink-0 bg-[#faf7f1] pb-[env(safe-area-inset-bottom)]">
        <PetsCookieBanner docked />
        <div className="flex min-h-16 items-center justify-between gap-3 border-t border-[#d8d0c1] px-4 py-2 md:hidden">
          <div>
            <p className="text-sm font-medium">{count ? `${count} ${count === 1 ? "item" : "items"} in your bag` : `From ${PETS_SIZES.pantry.priceDisplay} inc. VAT`}</p>
            <p className="text-[11px] leading-tight text-[#5f5448]">{shippingSurcharge} · 14-day returns</p>
          </div>
          {count
            ? <button type="button" aria-haspopup="dialog" onClick={() => setBagOpen(true)} className={`${primaryButton} min-h-11 shrink-0 px-3 py-2`}>View bag <ArrowRight size={15} aria-hidden="true" /></button>
            : <a href="#collection" className={`${primaryButton} min-h-11 shrink-0 px-3 py-2`}>Shop designs <ArrowRight size={15} aria-hidden="true" /></a>}
        </div>
      </div>
      <CartDrawer open={bagOpen} onClose={() => setBagOpen(false)} items={items} />
    </div>
  );
}
