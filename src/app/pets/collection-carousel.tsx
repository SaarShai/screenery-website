"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image, { getImageProps } from "next/image";
import { enquire } from "@/lib/enquiry";
import { usePrefersStill } from "@/lib/use-prefers-still";
import { controlFocus, DesignOptions, useDesignChoices } from "./catalog-options";
import { collections, designCandidateSrcs, designImages, designPreview, formats, type DesignCollection } from "./pets-catalog";
import { PETS_QUOTE_CHANGE } from "./pets-client";
import { roomImage } from "@/data/pets-rooms";
import { PhotoCard } from "./photo-card";
import styles from "./collection-carousel.module.css";

const CAROUSEL_IMAGE_SIZES = "(min-width: 1280px) 460px, (min-width: 640px) 52vw, 64vw";
const predecodedSrcs = new Set<string>();
const inFlightPreloads = new Set<string>();

/** Fetch and decode the exact next/image srcSet candidate into the browser bitmap cache. */
export function preloadCarouselSrc(src: string): Promise<void> {
  if (typeof window === "undefined" || predecodedSrcs.has(src) || inFlightPreloads.has(src)) {
    return Promise.resolve();
  }
  inFlightPreloads.add(src);
  const { props } = getImageProps({
    src,
    alt: "",
    width: 1600,
    height: 1067,
    sizes: CAROUSEL_IMAGE_SIZES,
    quality: 75,
  });
  const img = new window.Image();
  img.decoding = "async";
  if (props.sizes) img.sizes = props.sizes;
  if (props.srcSet) img.srcset = props.srcSet;
  img.src = props.src;
  const finish = () => {
    predecodedSrcs.add(src);
    inFlightPreloads.delete(src);
  };
  return img.decode().then(finish, finish);
}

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
  const pad = hasMultiple ? 2 : 0;
  const total = designs.length;
  const slides = hasMultiple
    ? Array.from({ length: total + pad * 2 }, (_, domIndex) => {
        const realIndex = (((domIndex - pad) % total) + total) % total;
        const isClone = domIndex < pad || domIndex >= pad + total;
        return { slide: designs[realIndex], realIndex, domIndex, isClone };
      })
    : designs.map((slide, realIndex) => ({ slide, realIndex, domIndex: realIndex, isClone: false }));
  const is3D = hasMultiple && !still;
  const design = designs[active];
  const railId = `${collection.id}-slides`;
  const [readyForLayers, setReadyForLayers] = useState(false);
  const choicesRef = useRef(choices);
  useLayoutEffect(() => { choicesRef.current = choices; }, [choices]);

  useEffect(() => {
    let timer = 0;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(() => setReadyForLayers(true), 60);
    });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!readyForLayers) return;
    const targets = new Set<number>([active]);
    if (total > 1) {
      targets.add((active + 1) % total);
      targets.add((active - 1 + total) % total);
    }
    for (const idx of targets) {
      for (const src of designCandidateSrcs(designs[idx], choicesRef.current.choiceFor(designs[idx]))) {
        preloadCarouselSrc(src);
      }
    }
  }, [readyForLayers, active, total, designs]);

  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail || !hasMultiple) return;
    let frame = 0;
    let settleTimer = 0;
    let width = 0;

    function wrapIfClone() {
      if (!rail || drag.current?.moved) return;
      const { firstCenter, step } = slidePositions(rail);
      if (!step) return;
      const rawNearest = Math.round((rail.scrollLeft - firstCenter) / step);
      if (rawNearest < pad || rawNearest >= pad + total) {
        const realIndex = (((rawNearest - pad) % total) + total) % total;
        const targetDom = pad + realIndex;
        requested.current = null;
        rail.scrollTo({ left: firstCenter + targetDom * step, behavior: "instant" });
      }
    }

    function schedule() {
      if (frame || !rail) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!rail.clientWidth) return;

        const { firstCenter, step } = slidePositions(rail);
        if (!step) return;
        const progress = (rail.scrollLeft - firstCenter) / step;
        const rawNearest = Math.max(0, Math.min(slides.length - 1, Math.round(progress)));
        const realNearest = (((rawNearest - pad) % total) + total) % total;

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
              slide.style.setProperty("--fade", String(Math.min(amount, 1) * 0.46 + Math.max(0, amount - 1) * 0.2));
            } else {
              slide.style.setProperty("--angle", `${Math.max(-18, Math.min(18, d * -16))}deg`);
              slide.style.setProperty("--tilt", "0deg");
              slide.style.setProperty("--scale", String(1 - Math.min(amount, 1) * 0.11 - Math.max(0, amount - 1) * 0.05));
              slide.style.setProperty("--inset", `${Math.max(-1, Math.min(1, d)) * -12}px`);
              slide.style.setProperty("--drop", `${amount * 4}px`);
              slide.style.setProperty("--fade", String(Math.min(amount, 1) * 0.44 + Math.max(0, amount - 1) * 0.2));
            }
          }
        }
        if (requested.current !== null && Math.abs(progress - requested.current) < 0.01) {
          requested.current = null;
          if (rawNearest < pad || rawNearest >= pad + total) {
            wrapIfClone();
            return;
          }
        }
        if (centered.current !== realNearest) {
          centered.current = realNearest;
          onSelect(realNearest);
        }
        if (rawNearest < pad || rawNearest >= pad + total) {
          window.clearTimeout(settleTimer);
          settleTimer = window.setTimeout(wrapIfClone, still ? 20 : 140);
        }
      });
    }

    function fitRail() {
      if (!rail || width === rail.clientWidth) return;
      width = rail.clientWidth;
      if (!width) return;
      requested.current = null;
      const { firstCenter, step } = slidePositions(rail);
      rail.scrollTo({ left: firstCenter + (pad + centered.current) * step, behavior: "instant" });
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
      window.clearTimeout(settleTimer);
    };
  }, [slides.length, total, pad, hasMultiple, is3D, still, onSelect]);

  function goDom(domIndex: number) {
    const rail = railRef.current;
    if (!rail) return;
    const target = Math.max(0, Math.min(domIndex, slides.length - 1));
    const { firstCenter, step } = slidePositions(rail);
    const left = firstCenter + step * target;
    requested.current = Math.abs(rail.scrollLeft - left) < 1 ? null : target;
    rail.scrollTo({ left, behavior: still ? "instant" : "smooth" });
  }

  function go(realIndex: number) {
    goDom(pad + realIndex);
  }

  function stepBy(direction: number) {
    goDom((requested.current ?? (pad + centered.current)) + direction);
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
    goDom(nearest);
  }

  return (
    <>
      {showHeading && <h3 id={`${collection.id}-collection-title`} className="font-display font-light text-[25px] leading-tight tracking-[-0.02em] md:text-[34px]">{collection.name}</h3>}
      {hasMultiple && (
        <div role="group" aria-label={`Jump to an image in ${collection.name}`} className="flex justify-center">
          {designs.map((slide, index) => (
            <button key={slide.id} type="button" aria-label={`Show ${slide.name}`} aria-current={index === active || undefined} aria-controls={railId}
              onClick={() => go(index)} className={`group grid h-8 w-7 place-items-center rounded-full sm:w-8 ${controlFocus}`}>
              <span className={`block h-1.5 rounded-full transition-[width,background-color] motion-reduce:transition-none ${index === active ? "w-4 bg-[#2f4170]" : "w-1.5 bg-[#a79a86] group-hover:bg-[#2f4170]"}`} />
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
          {slides.map(({ slide, realIndex, domIndex, isClone }) => {
            const slideChoice = choices.choiceFor(slide);
            const studio = designPreview(slide, slideChoice);
            const room = roomImage(studio.src, "hotel");
            const inRoom = !slideChoice.studio && room;
            const src = inRoom || studio.src;
            const alt = inRoom ? studio.alt.replace("studio visualisation", "in a hotel room") : studio.alt;
            const fit = inRoom ? "cover" : studio.fit;
            const isActive = !isClone && realIndex === active;
            const depth = Math.min(2, Math.abs(domIndex - (pad + active)));
            const layerSrcs = readyForLayers && realIndex === active
              ? Array.from(new Set([
                  studio.src, ...(room ? [room] : []),
                  ...formats.map((format) => designImages(slide, slideChoice.breed)[format]).filter((u): u is string => !!u),
                  ...(slide.colorways ?? []).map((cw) => cw.image),
                ]))
              : [src];
            const frame = (
              <span className={styles.frame}>
                <span className={styles.photoBox}>
                  {layerSrcs.map((layerSrc) => {
                    const visible = layerSrc === src;
                    return (
                      <Image key={layerSrc} src={layerSrc} alt={!isClone && visible ? alt : ""}
                        aria-hidden={!visible || undefined}
                        width={1600} height={1067} sizes={CAROUSEL_IMAGE_SIZES} draggable={false}
                        loading={readyForLayers && realIndex === active ? "eager" : undefined}
                        fetchPriority={visible ? undefined : "low"}
                        data-fit={fit === "contain" ? "contain" : undefined}
                        data-visible={layerSrcs.length > 1 ? String(visible) : undefined}
                        className={`${styles.photo} ${layerSrcs.length > 1 ? styles.photoLayer : ""}`} />
                    );
                  })}
                </span>
              </span>
            );
            return (
              <li key={`${slide.id}-${domIndex}`} aria-hidden={isClone || undefined} className={styles.slide} data-active={isActive} data-depth={depth}>
                <PhotoCard name={slide.name} active={isActive} clone={isClone} inRoom={Boolean(inRoom)}
                  centre={() => goDom(domIndex)} className={styles.card}
                  flip={room ? () => choices.choose(slide, { ...slideChoice, studio: Boolean(inRoom) }) : undefined}>
                  {frame}
                </PhotoCard>
              </li>
            );
          })}
        </ul>
      </div>
      <div className={`${styles.tag} relative mx-auto mt-2 max-w-lg px-3 pt-3 pb-2.5 md:px-5 md:py-3.5`}>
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
      className="border-t border-[#d8d0c1] pt-3 md:pt-4">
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
    <div className="mt-6 space-y-6 md:mt-7 md:space-y-8">
      {collections.map((collection) => (
        <CollectionCarousel key={collection.id} collection={collection} still={still} quoteItems={quoteItems} />
      ))}
    </div>
  );
}
