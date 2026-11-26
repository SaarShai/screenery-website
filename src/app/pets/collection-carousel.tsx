"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import { enquire } from "@/lib/enquiry";
import { usePrefersStill } from "@/lib/use-prefers-still";
import { controlFocus, DesignOptions, useDesignChoices } from "./catalog-options";
import { collections, designPreview, type DesignCollection } from "./pets-catalog";
import { PETS_QUOTE_CHANGE } from "./pets-client";
import styles from "./collection-carousel.module.css";

type Drag = { id: number; x: number; left: number; moved: boolean };

function slidePositions(rail: HTMLUListElement) {
  const first = rail.children[0] as HTMLElement;
  const second = rail.children[1] as HTMLElement | undefined;
  return {
    firstCenter: first.offsetLeft + (first.offsetWidth - rail.clientWidth) / 2,
    step: second ? second.offsetLeft - first.offsetLeft : first.offsetWidth,
  };
}

export function SlideTray({ collection, still, showHeading = false, active, onSelect, choices, quoteItems, onQuote }: {
  collection: DesignCollection;
  still: boolean;
  showHeading?: boolean;
  active: number;
  onSelect: (index: number) => void;
  choices: ReturnType<typeof useDesignChoices>;
  quoteItems: string[];
  onQuote: (label: string) => void;
}) {
  const { designs } = collection;
  const railRef = useRef<HTMLUListElement>(null);
  const centered = useRef(active);
  const requested = useRef<number | null>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const hasMultiple = designs.length > 1;
  const is3D = hasMultiple && !still;
  const design = designs[active];
  const railId = `${collection.id}-slides`;

  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail || !hasMultiple) return;
    let frame = 0;
    let width = 0;

    function schedule() {
      if (frame || !rail) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!rail.clientWidth) return;

        const { firstCenter, step } = slidePositions(rail);
        const progress = (rail.scrollLeft - firstCenter) / step;
        const nearest = Math.max(0, Math.min(designs.length - 1, Math.round(progress)));

        if (is3D) {
          const isNarrow = rail.clientWidth < 640;
          for (const [index, card] of Array.from(rail.children).entries()) {
            const distance = Math.max(-2, Math.min(2, index - progress));
            const d = Math.abs(distance) < 0.005 ? 0 : distance;
            const amount = Math.abs(d);
            const slide = card as HTMLElement;
            if (isNarrow) {
              slide.style.setProperty("--angle", `${Math.max(-14, Math.min(14, d * -12))}deg`);
              slide.style.setProperty("--tilt", `${Math.max(-2, Math.min(2, d * 1.6))}deg`);
              slide.style.setProperty("--scale", String(1 - Math.min(amount, 1) * 0.1 - Math.max(0, amount - 1) * 0.06));
              slide.style.setProperty("--inset", `${Math.max(-1, Math.min(1, d)) * 2}px`);
              slide.style.setProperty("--drop", `${Math.min(amount, 1) * 13 + Math.max(0, amount - 1) * 5}px`);
              slide.style.setProperty("--opacity", String(1 - Math.min(amount, 1) * 0.26 - Math.max(0, amount - 1) * 0.44));
            } else {
              slide.style.setProperty("--angle", `${Math.max(-18, Math.min(18, d * -16))}deg`);
              slide.style.setProperty("--tilt", "0deg");
              slide.style.setProperty("--scale", String(1 - Math.min(amount, 1) * 0.11 - Math.max(0, amount - 1) * 0.05));
              slide.style.setProperty("--inset", `${Math.max(-1, Math.min(1, d)) * -12}px`);
              slide.style.setProperty("--drop", `${amount * 4}px`);
              slide.style.setProperty("--opacity", String(1 - Math.min(amount, 1) * 0.18 - Math.max(0, amount - 1) * 0.24));
            }
          }
        }
        if (requested.current !== null && Math.abs(progress - requested.current) < 0.005) {
          requested.current = null;
        }
        if (centered.current !== nearest) {
          centered.current = nearest;
          onSelect(nearest);
        }
      });
    }

    function fitRail() {
      if (!rail || width === rail.clientWidth) return;
      width = rail.clientWidth;
      if (!width) return;
      requested.current = null;
      const { firstCenter, step } = slidePositions(rail);
      rail.scrollTo({ left: firstCenter + centered.current * step, behavior: "instant" });
      schedule();
    }

    const resize = new ResizeObserver(fitRail);
    resize.observe(rail);
    rail.addEventListener("scroll", schedule, { passive: true });
    fitRail();
    return () => {
      resize.disconnect();
      rail.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, [designs.length, hasMultiple, is3D, onSelect]);

  function go(index: number) {
    const rail = railRef.current;
    if (!rail) return;
    const target = Math.max(0, Math.min(index, designs.length - 1));
    const { firstCenter, step } = slidePositions(rail);
    const left = firstCenter + step * target;
    requested.current = Math.abs(rail.scrollLeft - left) < 1 ? null : target;
    rail.scrollTo({ left, behavior: still ? "instant" : "smooth" });
  }

  function stepBy(direction: number) {
    go((requested.current ?? centered.current) + direction);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    stepBy(event.key === "ArrowLeft" ? -1 : 1);
  }

  function onPointerDown(event: PointerEvent<HTMLUListElement>) {
    requested.current = null;
    suppressClick.current = false;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, left: event.currentTarget.scrollLeft, moved: false };
    event.preventDefault();
  }

  function onPointerMove(event: PointerEvent<HTMLUListElement>) {
    const start = drag.current;
    if (!start || event.pointerId !== start.id) return;
    const delta = event.clientX - start.x;
    const rail = event.currentTarget;

    if (!start.moved) {
      if (Math.abs(delta) < 6) return;
      start.moved = true;
      suppressClick.current = true;
      rail.setPointerCapture(event.pointerId);
      rail.dataset.dragging = "true";
    }
    rail.scrollTo({ left: start.left - delta, behavior: "instant" });
  }

  function endDrag(event: PointerEvent<HTMLUListElement>) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    drag.current = null;
    if (!start.moved) return;

    const rail = event.currentTarget;
    const { firstCenter, step } = slidePositions(rail);
    const nearest = Math.round((rail.scrollLeft - firstCenter) / step);
    delete rail.dataset.dragging;
    go(nearest);
  }

  return (
    <>
      {showHeading && <h3 id={`${collection.id}-collection-title`} className="font-display font-light text-[29px] leading-tight tracking-[-0.02em] md:text-[39px]">{collection.name}</h3>}
      {hasMultiple && (
        <div role="group" aria-label={`Jump to an image in ${collection.name}`} className="flex justify-center">
          {designs.map((slide, index) => (
            <button key={slide.id} type="button" aria-label={`Show ${slide.name}`} aria-current={index === active || undefined} aria-controls={railId}
              onClick={() => go(index)} className={`group grid h-11 w-7 place-items-center rounded-full sm:w-9 ${controlFocus}`}>
              <span className={`block h-2 rounded-full transition-[width,background-color] motion-reduce:transition-none ${index === active ? "w-4 bg-[#2f4170]" : "w-2 bg-[#a79a86] group-hover:bg-[#2f4170]"}`} />
            </button>
          ))}
        </div>
      )}
      <div className={styles.stage} data-motion={is3D ? "3d" : "flat"} data-single={!hasMultiple || undefined}
        onKeyDown={hasMultiple ? onKeyDown : undefined}>
        <ul id={railId} ref={railRef} role="list"
          aria-label={hasMultiple ? `${collection.name} slides. Use the left and right arrow keys to browse.` : collection.name}
          tabIndex={hasMultiple ? 0 : undefined} className={`${styles.rail} ${controlFocus} focus-visible:-outline-offset-2`}
          onPointerDown={hasMultiple ? onPointerDown : undefined} onPointerMove={onPointerMove}
          onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}
          onPointerLeave={() => { if (!drag.current?.moved) drag.current = null; }}
          onWheel={() => { requested.current = null; }}
          onClickCapture={(event) => {
            if (!suppressClick.current) return;
            suppressClick.current = false;
            event.stopPropagation();
          }}>
          {designs.map((slide, index) => {
            const { src, alt } = designPreview(slide, choices.choiceFor(slide));
            const frame = (
              <span className={styles.frame}>
                <Image src={src} alt={alt}
                  width={1600} height={1067} sizes="(min-width: 1280px) 550px, (min-width: 640px) 54vw, 68vw" draggable={false} className={styles.photo} />
              </span>
            );
            return (
              <li key={slide.id} className={styles.slide} data-active={index === active} data-depth={Math.min(2, Math.abs(index - active))}>
                {hasMultiple ? (
                  <button type="button" tabIndex={-1} aria-label={`Centre ${slide.name}`} aria-current={index === active || undefined}
                    onClick={() => go(index)} className={styles.card}>
                    {frame}
                  </button>
                ) : frame}
              </li>
            );
          })}
        </ul>
      </div>
      <div className={`${styles.tag} relative mx-auto mt-2.5 max-w-xl px-3.5 pt-3.5 pb-3 md:px-6 md:py-4`}>
        <DesignOptions design={design} choice={choices.choiceFor(design)} onChoose={(choice) => choices.choose(design, choice)}
          quoteItems={quoteItems} onQuote={onQuote} titleAs={showHeading ? "h4" : "h2"} />
      </div>
    </>
  );
}

function CollectionCarousel({ collection, still, quoteItems }: {
  collection: DesignCollection;
  still: boolean;
  quoteItems: string[];
}) {
  const [active, setActive] = useState(0);
  const choices = useDesignChoices();

  return (
    <section id={`${collection.id}-collection-panel`} aria-labelledby={`${collection.id}-collection-title`}
      className="border-t border-[#d8d0c1] pt-4 md:pt-6">
      <SlideTray collection={collection} still={still} showHeading active={active} onSelect={setActive}
        choices={choices} quoteItems={quoteItems} onQuote={enquire} />
    </section>
  );
}

export function Collections() {
  const [quoteItems, setQuoteItems] = useState<string[]>([]);
  const still = usePrefersStill();

  useEffect(() => {
    const updateQuote = (event: Event) => setQuoteItems((event as CustomEvent<string[]>).detail);
    window.addEventListener(PETS_QUOTE_CHANGE, updateQuote);
    return () => window.removeEventListener(PETS_QUOTE_CHANGE, updateQuote);
  }, []);

  return (
    <div className="mt-8 space-y-10 md:mt-10 md:space-y-14">
      {collections.map((collection) => (
        <CollectionCarousel key={collection.id} collection={collection} still={still} quoteItems={quoteItems} />
      ))}
    </div>
  );
}
