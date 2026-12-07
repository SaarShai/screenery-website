import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PetsCookieBanner, { PetsCookieSettings } from "@/components/pets-cookie-banner";
import ConfirmedClient from "./confirmed-client";

export const metadata: Metadata = {
  title: "Your Screenery Pets order",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function OrderConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const { session_id: sessionId } = await searchParams;
  const reference = typeof sessionId === "string" ? sessionId.trim() : "";

  return (
    <div className="min-h-dvh bg-[#f5f0e7] font-sans text-[#1a1714]">
      <header className="border-b border-[#d8d0c1] bg-[#faf7f1] px-5 sm:px-8">
        <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-4">
          <Link href="/pets/home" aria-label="Screenery Pets home" className="py-3">
            <Image src="/images/screenery-logo-dark.svg" alt="Screenery" width={200} height={41} className="h-6 w-auto" />
          </Link>
          <Link href="/pets/home" className="flex min-h-11 items-center text-sm font-medium text-[#2f4170] underline underline-offset-4">Back to the shop</Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-20">
        <ConfirmedClient key={reference} sessionId={reference} />
      </main>
      <footer className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-5 px-5 pb-8 text-sm text-[#514638] sm:px-8">
        <Link href="/pets/home/privacy" className="inline-flex min-h-11 items-center underline underline-offset-4">Privacy &amp; cookies</Link>
        <PetsCookieSettings />
      </footer>
      <PetsCookieBanner />
    </div>
  );
}
