"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { LAUNCH_OFFER, PETS_SIZES } from "@/data/pets-shop";
import { usePrefersStill } from "@/lib/use-prefers-still";
import styles from "./shop-hero.module.css";

const SLIDES = [
  {
    name: "Nutcracker Theatre · Festive Alcove",
    pos: "46% 62%",
    portraitPos: "44% 58%",
    src: "/pets/home/catalog/final/09-nutcracker-theatre-room-alcove.jpg",
    alt: "Dog resting in a Nutcracker Theatre festive Alcove surround beside a velvet bed and Christmas tree",
    width: 1600,
    height: 1067,
  },
  {
    name: "Christmas Jumper · Festive Alcove",
    pos: "44% 62%",
    portraitPos: "44% 58%",
    src: "/pets/home/catalog/final/10-christmas-jumper-room-alcove.jpg",
    alt: "Beagle asleep inside a knitted-print Christmas Jumper Alcove surround in a warm timber bedroom",
    width: 1600,
    height: 1067,
  },
  {
    name: "Gingerbread House · Festive Suite",
    pos: "46% 64%",
    portraitPos: "44% 60%",
    src: "/pets/home/catalog/final/12-gingerbread-room-suite.jpg",
    alt: "Gingerbread House festive Suite surround framing a dog bed and brass bowls in a green panelled room",
    width: 1600,
    height: 1067,
  },
  {
    name: "Toile de Jouy · Alcove",
    pos: "44% 56%",
    portraitPos: "42% 55%",
    src: "/pets/home/room-toile.jpg",
    alt: "Blue Toile de Jouy felt surround framing a dog bed in a warm panelled room",
    width: 1672,
    height: 941,
  },
  {
    name: "Zen Garden · Moon Gate",
    pos: "42% 62%",
    portraitPos: "42% 58%",
    src: "/pets/home/catalog/final/14-moon-gate-room-alcove.jpg",
    alt: "Shiba Inu resting inside a Moon Gate Alcove surround in a pale timber room",
    width: 1600,
    height: 1067,
  },
] as const;

const HOLD_MS = 2800;
const TRANSITION_MS = 840;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f7f3eb]";

export default function ShopHero() {
  const still = usePrefersStill();
  const [[cur, prev], setPair] = useState<[number, number | null]>([0, null]);
  const [count, setCount] = useState(2);
  const [first, setFirst] = useState(false);
  const [held, setHeld] = useState(false);
  const [focused, setFocused] = useState(false);
  const seen = useRef(new Set<number>());
  const done = useRef(new Set<number>());
  const wanted = useRef<number | null>(null);
  const touch = useRef(0);

  const show = (k: number) => {
    if (!done.current.has(k)) {
      wanted.current = k;
      return;
    }
    wanted.current = null;
    setPair(([c]) => (k === c ? [c, null] : [k, c]));
  };

  const loaded = (k: number, img: HTMLImageElement | null) => {
    if (!img || !img.complete || !img.naturalWidth || seen.current.has(k)) return;
    seen.current.add(k);
    img.decode().catch(() => {}).finally(() => {
      done.current.add(k);
      if (k === 0) {
        setFirst(true);
        setCount(SLIDES.length);
      }
      if (wanted.current === k) show(k);
    });
  };

  const go = (k: number) => {
    setCount(SLIDES.length);
    show((k + SLIDES.length) % SLIDES.length);
  };

  useEffect(() => {
    const vis = () => setHeld(document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, []);

  useEffect(() => {
    if (prev === null) return;
    const t = setTimeout(() => setPair(([c]) => [c, null]), TRANSITION_MS);
    return () => clearTimeout(t);
  }, [cur, prev]);

  const paused = still || held || focused || !first || SLIDES.length < 2;

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => show((cur + 1) % SLIDES.length), HOLD_MS);
    return () => clearTimeout(t);
  }, [cur, paused]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Pet surrounds in home rooms"
      className={`relative isolate flex h-[82svh] min-h-[560px] max-h-[760px] items-end overflow-hidden bg-[#161310] sm:h-[calc(100svh-64px)] sm:min-h-[560px] sm:max-h-[820px] ${paused ? styles.paused : ""}`}
      onFocus={(e) => { if (e.target.matches(":focus-visible")) setFocused(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
      }}
    >
      <div className="absolute inset-x-0 top-0 isolate h-[76%] mask-[linear-gradient(#000_64%,#0009_72%,transparent)] sm:h-[83%] sm:mask-[linear-gradient(#000_62%,transparent)] lg:h-full lg:mask-none">
        {SLIDES.map((s, k) => {
          if (k >= count) return null;
          const isCur = k === cur;
          const isPrev = k === prev;
          const stateClass = isCur
            ? (prev !== null ? styles.entering : styles.active)
            : isPrev
              ? styles.leaving
              : styles.hidden;
          return (
            <div key={s.src} className={`${styles.slide} ${stateClass}`}>
              <Image
                src={s.src}
                width={s.width}
                height={s.height}
                sizes="100vw"
                quality={90}
                alt={isCur ? s.alt : ""}
                loading={k === 0 ? "eager" : undefined}
                fetchPriority={k === 0 ? "high" : undefined}
                ref={(el) => loaded(k, el)}
                onLoad={(e) => loaded(k, e.currentTarget)}
                className={styles.img}
                style={{
                  "--portrait-pos": s.portraitPos,
                  "--wide-pos": s.pos,
                } as React.CSSProperties}
              />
            </div>
          );
        })}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161310]/82 via-[#161310]/28 to-[#161310]/10" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block md:bg-gradient-to-tr md:from-[#161310]/74 md:via-[#161310]/24 to-transparent" />
      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-x-8 px-4 pb-8 md:px-12 md:pb-12 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="max-w-2xl font-display text-[36px] leading-[1.02] font-light tracking-[-0.02em] text-[#f7f3eb] sm:text-[52px] lg:text-[64px]">
            A room of their own,<br /><em className="italic text-[#efe4d0]">around the bed they already have.</em>
          </h1>
          <p className="mt-3 max-w-lg text-[15px] leading-[1.55] text-[#f7f3eb]/85 md:text-[17px]">
            Printed PET felt surrounds and dividers. Free tracked UK delivery · 14-day returns on standard surrounds.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 md:gap-4">
            <a href="#festive-collection-panel" className={`inline-flex min-h-11 items-center whitespace-nowrap bg-[#f5f0e7] px-4 text-[12px] font-medium tracking-[0.12em] text-[#1b1915] uppercase transition-colors hover:bg-white motion-reduce:transition-none md:px-5 ${focus}`}>Shop Festive</a>
            <a href="#collection" className={`inline-flex min-h-11 items-center whitespace-nowrap border border-[#f5f0e7]/60 px-4 text-[12px] font-medium tracking-[0.12em] text-[#f7f3eb] uppercase transition-colors hover:border-[#f5f0e7] hover:bg-[#f5f0e7]/10 motion-reduce:transition-none md:px-5 ${focus}`}>All designs</a>
            <p className="text-[13px] tracking-[0.04em] text-[#f7f3eb]/85 md:ml-1">
              From {PETS_SIZES.pantry.priceDisplay} inc. VAT{LAUNCH_OFFER.enabled ? ` · ${LAUNCH_OFFER.badge}` : ""}
            </p>
          </div>
        </div>
        <div className="mt-4 self-start text-[#f7f3eb] lg:mt-0 lg:self-end lg:text-right lg:whitespace-nowrap">
          <p key={SLIDES[cur].src} aria-live="polite" className={`${styles.caption} text-[11px] tracking-[0.14em] text-[#f7f3eb]/90 uppercase`}>
            {SLIDES[cur].name}
          </p>
          <div className="mt-2.5 flex items-center gap-1.5 lg:justify-end">
            {SLIDES.map((s, k) => (
              <button
                key={s.src}
                type="button"
                onClick={() => go(k)}
                aria-label={`Show slide ${k + 1}: ${s.name}`}
                aria-current={k === cur || undefined}
                className="group relative flex h-8 w-7 items-center justify-center focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#f7f3eb]"
              >
                <span className="relative block h-[1.5px] w-full overflow-hidden bg-[#f7f3eb]/30 transition-colors group-hover:bg-[#f7f3eb]/55">
                  {k === cur && (
                    <span
                      key={`${cur}-${k}`}
                      className={`${styles.progressFill} absolute inset-0 block bg-[#f7f3eb]`}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
