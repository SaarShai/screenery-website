"use client";

import { type ReactNode, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import PetsCookieBanner from "@/components/pets-cookie-banner";
import { type CheckoutItemInput } from "@/data/pets-shop";
import CartDrawer, { addBagItem, useBag } from "./_components/cart-drawer";
import ShopCollections from "./_components/shop-collections";
import ShopHero from "./_components/shop-hero";
import { smallLabel } from "./_components/shop-details";

const navigation = [
  ["#collection", "Designs"],
  ["#object", "Material & care"],
  ["#sizes", "Formats"],
  ["#questions", "Questions"],
];

export default function ShopClient({ guarantees, children, footer }: {
  guarantees: ReactNode;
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
    <div className="min-h-screen bg-[#f5f0e7] font-sans font-light text-[#1b1915] [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-[#2f4170]">
      <a href="#shop-main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#faf7f1] focus:px-4 focus:py-3">Skip to shop</a>
      <header className="sticky top-0 z-40 h-16 border-b border-[#d8d0c1]/70 bg-[#f5f0e7]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-12">
          <Link href="/pets/home" aria-label="Screenery Pets home" className="flex shrink-0 items-center gap-3 py-2">
            <Image src="/images/screenery-logo-dark.svg" alt="Screenery" width={200} height={41} className="h-5 w-auto md:h-6" />
            <span className={`${smallLabel} border-l border-[#b3a693] pl-3 text-[#2f4170]`}>Pets</span>
          </Link>
          <nav aria-label="Shop navigation" className="hidden items-center gap-6 whitespace-nowrap text-[12px] tracking-[0.18em] text-[#47423a] uppercase lg:flex xl:gap-9">
            {navigation.map(([href, label]) => (
              <a key={href} href={href} className="hover:text-[#1b1915]">{label}</a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-3 md:gap-5">
            <Link href="/pets" className="hidden text-[12px] tracking-[0.12em] whitespace-nowrap text-[#5f5448] uppercase hover:text-[#1b1915] sm:inline">For hotels</Link>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setBagOpen(true)}
              className="inline-flex min-h-11 items-center gap-2 border border-[#1b1915] px-3.5 text-[11px] font-medium tracking-[0.16em] whitespace-nowrap uppercase transition-colors hover:bg-[#1b1915] hover:text-[#f5f0e7] md:px-4 md:text-[12px]"
            >
              <ShoppingBag size={15} strokeWidth={1.5} aria-hidden="true" /> Bag ({count})
            </button>
          </div>
        </div>
      </header>

      <main id="shop-main">
        <ShopHero />
        {guarantees}
        <ShopCollections onAdd={addToBag} />
        {children}
      </main>

      {footer}
      <PetsCookieBanner />
      <CartDrawer open={bagOpen} onClose={() => setBagOpen(false)} items={items} />
    </div>
  );
}
