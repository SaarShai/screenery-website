import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LayoutPlayground } from "./layout-playground";

export const metadata: Metadata = {
  title: "Pet collection layout mockups | Screenery",
  alternates: { canonical: "/pets/mockups" },
  robots: { index: false, follow: false },
};

export default function PetsMockupsPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#f5f0e7] font-sans font-light text-[#1b1915]">
      <header className="border-b border-[#d8d0c1]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-12">
          <Link href="/pets" aria-label="Screenery for Pets">
            <Image src="/images/screenery-logo-dark.svg" alt="" width={200} height={41} className="h-6 w-auto md:h-7" />
          </Link>
          <Link href="/pets#collection" className="inline-flex min-h-11 items-center gap-1.5 text-[12px] text-[#2f4170] hover:underline">
            <ArrowLeft size={15} aria-hidden="true" /> Back to pet collections
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 pt-7 pb-12 md:px-12 md:pt-8 md:pb-16">
        <h1 className="font-display font-light text-[35px] leading-tight tracking-[-0.03em] md:text-[52px]">Pet layout mockups</h1>
        <LayoutPlayground />
      </main>
    </div>
  );
}
