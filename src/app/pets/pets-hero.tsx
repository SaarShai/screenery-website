"use client";

import { useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import data from "@/data/pets-hotel.json";
import { usePrefersStill } from "@/lib/use-prefers-still";

const SLIDES = data.heroSlides.map((s) => {
  const common = { alt: s.alt, sizes: "100vw", quality: 90 };
  return {
    ...s,
    wide: getImageProps({ ...common, ...s.wide }).props,
    tall: getImageProps({ ...common, ...s.tall }).props,
  };
});
const FIRST = 3000, HOLD = 4000; // ms: the first slide stays 3 s after it shows, each later slide 4 s
const FADE = "opacity 1.2s ease-in-out, transform 1.8s ease-out";

/** Room scenes cross-fade in catalogue order, with a caption for the current scene. */
export default function PetsHero() {
  const still = usePrefersStill();
  const [[cur, prev], setPair] = useState<[number, number | null]>([0, null]);
  const [count, setCount] = useState(1); // slides on the page: each one is added when the one before it is loaded
  const [first, setFirst] = useState(false);
  const [held, setHeld] = useState(false); // pointer on the image, or the tab is hidden
  const [focused, setFocused] = useState(false); // keyboard focus on a hero control
  const seen = useRef(new Set<number>());
  const done = useRef(new Set<number>()); // loaded and decoded slides
  const wanted = useRef<number | null>(null); // the slide to show as soon as it is ready
  const [moved, setMoved] = useState(false); // false until the first change
  const touch = useRef(0);

  // A change starts only when its image is decoded.
  const show = (k: number) => {
    if (!done.current.has(k)) { wanted.current = k; return; }
    wanted.current = null;
    setMoved(true);
    setPair(([c]) => (k === c ? [c, null] : [k, c]));
  };

  const loaded = (k: number, img: HTMLImageElement | null) => {
    if (!img || !img.complete || !img.naturalWidth || seen.current.has(k)) return;
    seen.current.add(k);
    img.decode().catch(() => {}).finally(() => {
      done.current.add(k);
      if (k === 0) setFirst(true);
      setCount((n) => Math.max(n, k + 2));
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

  // The slide below stays only for the length of the fade, so a step back fades too.
  useEffect(() => {
    if (prev === null) return;
    const t = setTimeout(() => setPair(([c]) => [c, null]), 1300);
    return () => clearTimeout(t);
  }, [cur, prev]);

  useEffect(() => {
    if (SLIDES.length < 2 || still || held || focused || !first) return;
    const t = setTimeout(() => show((cur + 1) % SLIDES.length), moved ? HOLD : FIRST);
    return () => clearTimeout(t);
  }, [cur, still, held, focused, first, moved]);

  if (!SLIDES.length) return null;

  return (
    <figure aria-roledescription="carousel" aria-label="Pet surrounds in hotel rooms"
      onFocus={(e) => { if (e.target.matches(":focus-visible")) setFocused(true); }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
      <style>{"@keyframes pets-cap{from{opacity:0}to{opacity:1}}"}</style>
      <div
        className="relative w-full aspect-[4/5] md:aspect-auto md:h-[64vh] md:min-h-[460px] md:max-h-[700px] overflow-hidden bg-[#ece5d8]"
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
        }}
      >
        {SLIDES.map((s, k) => {
          if (k >= count) return null;
          const on = k === cur, under = k === prev;
          return (
            <picture key={s.wide.src} className="absolute inset-0"
              style={{
                zIndex: on ? 2 : under ? 1 : 0,
                opacity: on || under ? 1 : 0,
                transform: on || under ? "none" : "scale(1.03)",
                transition: on && !still ? FADE : "none",
              }}>
              <source media="(max-width: 767px)" srcSet={s.tall.srcSet ?? s.tall.src} sizes="100vw" />
              {/* A wide file on desktop, an upright file on a phone. */}
              <img src={s.wide.src} srcSet={s.wide.srcSet} sizes="100vw" alt={on ? s.alt : ""} decoding="async"
                fetchPriority={k === 0 ? "high" : undefined} ref={(el) => loaded(k, el)} onLoad={(e) => loaded(k, e.currentTarget)}
                style={{ "--pos": s.pos } as React.CSSProperties}
                className="h-full w-full object-cover object-center md:object-[var(--pos)]" />
            </picture>
          );
        })}
      </div>
      <figcaption className="mx-auto flex min-h-11 max-w-7xl flex-col items-start gap-x-4 px-4 md:flex-row md:flex-wrap md:items-center md:justify-between md:px-12">
        <span aria-live="polite" className="pt-3 text-[11px] tracking-[0.12em] uppercase text-[#716a5e] md:py-2">
          <span key={cur} style={still ? undefined : { animation: "pets-cap .5s ease" }}>{SLIDES[cur].name}</span>
        </span>
        {SLIDES.length > 1 && <span className="-ml-3 flex max-w-full flex-wrap md:ml-0">
          {SLIDES.map((s, k) => (
            <button key={s.wide.src} type="button" onClick={() => go(k)} aria-label={`Show slide ${k + 1}: ${s.name}`} aria-current={k === cur || undefined}
              className="size-11 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2f4170]">
              <span className={`block w-4 ${k === cur ? "h-[2px] bg-[#1b1915]" : "h-px bg-[#716a5e]/60"}`} />
            </button>
          ))}
        </span>}
      </figcaption>
    </figure>
  );
}
