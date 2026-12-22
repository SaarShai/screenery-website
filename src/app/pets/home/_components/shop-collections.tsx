"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent, type PointerEvent } from "react";
import Image, { getImageProps } from "next/image";
import { PhotoCard } from "../../photo-card";
import { roomImage } from "@/data/pets-rooms";
import { StyleSelector } from "../../style-selector";
import { ShoppingBag } from "lucide-react";
import {
  COLLECTIONS,
  DOG_BREEDS,
  FORMAT_REFERENCE_IMAGES,
  MAX_PET_NAME_LENGTH,
  PERSONALISATION_FEE_PENCE,
  PETS_SHOP_DESIGNS,
  PETS_SIZES,
  SHOP_COPY,
  formatGbp,
  getAvailableSizes,
  getColorway,
  getFormatImage,
  isSizeAvailableForDesign,
  sanitizePetName,
  type CheckoutItemInput,
  type CollectionId,
  type ShopDesign,
  type SizeId,
} from "@/data/pets-shop";
import { usePrefersStill } from "@/lib/use-prefers-still";
import { NamePlaque } from "./felt-engine-slot";
import { field } from "./shop-details";
import styles from "./shop-carousel.module.css";

const CAROUSEL_IMAGE_SIZES = "(min-width: 1280px) 550px, (min-width: 640px) 54vw, 68vw";
const predecodedSrcs = new Set<string>();
const inFlightPreloads = new Set<string>();

/** Fetch and decode the exact next/image srcSet candidate into the browser bitmap cache. */
function preloadCarouselSrc(src: string): Promise<void> {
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

function designCandidateSrcs(design: ShopDesign): string[] {
  const seen = new Set<string>();
  const add = (src?: string) => {
    if (src) seen.add(src);
  };
  add(design.artworkPair);
  for (const size of getAvailableSizes(design)) {
    add(getFormatImage(design, size));
    add(getRoomImage(design, size, ""));
  }
  for (const src of Object.values(design.images)) add(src);
  for (const src of Object.values(design.personalisedImages ?? {})) add(src);
  for (const cw of design.colorways ?? []) {
    add(cw.studioAlcove);
    add((cw.studioAlcove && roomImage(cw.studioAlcove, "home")) ?? cw.roomAlcove);
  }
  for (const breed of Object.values(design.breedImages ?? {})) {
    if (!breed) continue;
    add(breed.alcove);
    add(breed.suite);
    add(breed.pantry);
    add(roomImage(breed.alcove, "home") ?? breed.room);
  }
  return [...seen];
}

type Drag = { id: number; x: number; left: number; moved: boolean };
type DesignSelection = {
  size: SizeId;
  view: "studio" | "room" | "artwork";
  colorway?: string;
  personalised: boolean;
  petName: string;
  breed: string;
  breedNote: string;
};

const otherBreed = DOG_BREEDS[DOG_BREEDS.length - 1];
const nameFee = formatGbp(PERSONALISATION_FEE_PENCE);
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4170]";
const pill = `min-h-9 rounded-full border px-2.5 py-1 text-[11.5px] font-light transition-colors motion-reduce:transition-none sm:min-h-10 sm:px-3.5 sm:text-[12px] ${focusRing}`;
const selectedPill = "border-[#1b1915] bg-[#1b1915] text-[#faf7f1]";
const plainPill = "border-[#c9bfae] text-[#47423a] hover:border-[#2f4170] hover:text-[#2f4170]";

const SHOP_COLLECTIONS = COLLECTIONS.filter((c): c is { id: CollectionId; label: string; description: string } => c.id !== "all")
  .map((collection) => ({
    ...collection,
    designs: PETS_SHOP_DESIGNS.filter((d) => d.collection === collection.id),
  }))
  .filter((collection) => collection.designs.length > 0);

function defaultSelection(design: ShopDesign): DesignSelection {
  return {
    size: getAvailableSizes(design)[0],
    view: "room",
    colorway: design.colorways?.[0]?.id,
    personalised: false,
    petName: "",
    breed: "",
    breedNote: "",
  };
}

function photoNote(design: ShopDesign, size: SizeId, breed: string, colorwayId?: string) {
  if (design.requiresBreed && breed && breed !== DOG_BREEDS[0] && !design.breedImages?.[breed]) {
    return "Whippet shown as a breed example.";
  }
  if (size === "alcove") return;
  const studio = getFormatImage(design, size, false, breed, colorwayId);
  if (studio === FORMAT_REFERENCE_IMAGES[size]) return "Format example only. Artwork varies by design.";
  if (studio === getFormatImage(design, "alcove", false, breed, colorwayId)) {
    return "Artwork shown on the Alcove.";
  }
}

function getRoomImage(design: ShopDesign, size: SizeId, breed: string, colorwayId?: string): string | undefined {
  const defaultColorway = getColorway(design);
  const colorway = colorwayId === undefined ? defaultColorway : getColorway(design, colorwayId) ?? defaultColorway;
  const isDefault = !colorway || colorway === defaultColorway;
  const studio = getFormatImage(design, size, false, breed, colorway?.id);
  const room = roomImage(studio, "home");
  if (room) return room;
  if (size !== "alcove") return isDefault ? design.roomImages?.[size] : undefined;
  const breedRoom = design.breedImages?.[breed]?.room;
  return colorway?.roomAlcove ?? breedRoom ?? (isDefault ? design.roomImages?.alcove : undefined);
}

function slidePositions(rail: HTMLUListElement) {
  const first = rail.children[0] as HTMLElement;
  const second = rail.children[1] as HTMLElement | undefined;
  return {
    firstCenter: first.offsetLeft + (first.offsetWidth - rail.clientWidth) / 2,
    step: second ? second.offsetLeft - first.offsetLeft : first.offsetWidth,
  };
}

function formatDimensions(size: (typeof PETS_SIZES)[SizeId]) {
  return size.depthCm
    ? `${size.widthCm} × ${size.depthCm} × ${size.heightCm}`
    : `${size.widthCm} × ${size.heightCm}`;
}

const subscribeToMount = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

function CollectionRow({
  collection,
  still,
  onAdd,
}: {
  collection: (typeof SHOP_COLLECTIONS)[number];
  still: boolean;
  onAdd: (item: CheckoutItemInput) => void;
}) {
  const { designs } = collection;
  const [active, setActive] = useState(0);
  const [choices, setChoices] = useState<Record<string, DesignSelection>>({});
  const interactive = useSyncExternalStore(subscribeToMount, clientReady, serverReady);
  const personalisation = useRef<HTMLDetailsElement>(null);
  const railRef = useRef<HTMLUListElement>(null);
  const centered = useRef(0);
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
  const railId = `${collection.id}-slides`;
  const [readyForLayers, setReadyForLayers] = useState(false);

  const [styleId, setStyleId] = useState<string>();
  const choiceFor = (design: ShopDesign): DesignSelection => {
    const choice = choices[design.id] ?? defaultSelection(design);
    if (design.colorwayLabel !== "Style") return choice;
    return { ...choice, colorway: getColorway(design, styleId)?.id ?? design.colorways?.[0]?.id };
  };
  const updateChoice = (design: ShopDesign, patch: Partial<DesignSelection>) =>
    setChoices((prev) => ({ ...prev, [design.id]: { ...(prev[design.id] ?? defaultSelection(design)), ...patch } }));

  // The native disclosure and text input can be used before React attaches.
  // Read the browser's initial state once, before the first client update.
  useLayoutEffect(() => {
    const panel = personalisation.current;
    if (!panel) return;
    const petName = panel.querySelector("input")?.value ?? "";
    if (!panel.open && !petName) return;
    const initial = designs[0];
    const personalised = panel.open;
    setChoices((prev) => ({
      ...prev,
      [initial.id]: { ...(prev[initial.id] ?? defaultSelection(initial)), personalised, petName, view: "studio" },
    }));
  }, [designs]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || typeof IntersectionObserver === "undefined") return;
    // Keep the visible image available immediately. Warm alternatives only near this rail.
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      setReadyForLayers(true);
    }, { rootMargin: "320px 0px" });
    observer.observe(rail);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!readyForLayers) return;
    const targets = new Set<number>([active]);
    if (total > 1) {
      targets.add((active + 1) % total);
      targets.add((active - 1 + total) % total);
    }
    for (const idx of targets) {
      for (const src of designCandidateSrcs(designs[idx])) {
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
          setActive(realNearest);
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
  }, [slides.length, total, pad, hasMultiple, is3D, still]);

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

  const design = designs[active];
  const sel = choiceFor(design);
  const availableSizes = getAvailableSizes(design);
  const activeSize = isSizeAvailableForDesign(design, sel.size) ? sel.size : availableSizes[0];
  const spec = PETS_SIZES[activeSize];
  const selectedColorway = getColorway(design, sel.colorway);
  const hasHomePhoto = Boolean(design.roomImages?.[activeSize]);
  const nextView = sel.view === "artwork" ? (hasHomePhoto ? "room" : "studio")
    : sel.view === "room" && hasHomePhoto ? "studio" : "artwork";
  const nextLabel = { artwork: "both sides", studio: "the studio view", room: "the home view" }[nextView];
  const note = photoNote(design, activeSize, sel.breed, selectedColorway?.id);
  const unitPrice = spec.pricePence + (sel.personalised ? PERSONALISATION_FEE_PENCE : 0);

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const chosenBreed = design.requiresBreed ? sel.breed : "";
    onAdd({
      designId: design.id,
      sizeId: activeSize,
      quantity: 1,
      personalised: sel.personalised,
      petName: sel.personalised ? sanitizePetName(sel.petName) : "",
      ...(selectedColorway && { colorway: selectedColorway.id }),
      ...(chosenBreed && { breed: chosenBreed }),
      ...(chosenBreed === otherBreed && sel.breedNote.trim() && { note: sel.breedNote.trim() }),
    });
  }

  return (
    <section
      id={`${collection.id}-collection-panel`}
      aria-labelledby={`${collection.id}-collection-title`}
      className="scroll-mt-20 border-t border-[#d8d0c1] pt-5 md:pt-7"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={`${collection.id}-collection-title`} className="font-display text-[29px] leading-tight font-light tracking-[-0.02em] md:text-[39px]">
          {collection.label}
        </h3>
        {collection.id === "festive" && SHOP_COPY.christmasCutoffNote && (
          <p className="text-xs text-[#514638] sm:text-sm">{SHOP_COPY.christmasCutoffNote}</p>
        )}
      </div>
      {hasMultiple && (
        <div role="group" aria-label={`Jump to an image in ${collection.label}`} className="flex justify-center">
          {designs.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Show ${slide.name}`}
              aria-current={index === active || undefined}
              aria-controls={railId}
              onClick={() => go(index)}
              className={`group grid h-11 w-7 place-items-center rounded-full sm:w-9 ${focusRing}`}
            >
              <span className={`block h-2 rounded-full transition-[width,background-color] motion-reduce:transition-none ${index === active ? "w-4 bg-[#2f4170]" : "w-2 bg-[#a79a86] group-hover:bg-[#2f4170]"}`} />
            </button>
          ))}
        </div>
      )}
      <div
        className={styles.stage}
        data-motion={is3D ? "3d" : "flat"}
        data-single={!hasMultiple || undefined}
        onKeyDown={hasMultiple ? onKeyDown : undefined}
      >
        <ul
          id={railId}
          ref={railRef}
          role="list"
          aria-label={hasMultiple ? `${collection.label} slides. Use the left and right arrow keys to browse.` : collection.label}
          tabIndex={hasMultiple ? 0 : undefined}
          className={`${styles.rail} ${focusRing} focus-visible:-outline-offset-2`}
          onPointerDown={hasMultiple ? onPointerDown : undefined}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onPointerLeave={() => { if (!drag.current?.moved) drag.current = null; }}
          onWheel={() => { requested.current = null; }}
          onClickCapture={(event) => {
            if (!suppressClick.current) return;
            suppressClick.current = false;
            event.stopPropagation();
          }}
        >
          {slides.map(({ slide, realIndex, domIndex, isClone }) => {
            const slideChoice = choiceFor(slide);
            const slideSize = isSizeAvailableForDesign(slide, slideChoice.size) ? slideChoice.size : getAvailableSizes(slide)[0];
            const slideColorway = getColorway(slide, slideChoice.colorway);
            const slideRoom = getRoomImage(slide, slideSize, slideChoice.breed, slideColorway?.id);
            const showRoom = slideChoice.view === "room" && Boolean(slideRoom);
            const studioSrc = getFormatImage(slide, slideSize, slideChoice.personalised && !sanitizePetName(slideChoice.petName), slideChoice.breed, slideColorway?.id);
            const artwork = slideChoice.view === "artwork" && slide.artworkPair;
            const src = artwork || (showRoom ? slideRoom! : studioSrc);
            const dedicatedNamed = !showRoom && slideChoice.personalised && studioSrc === slide.personalisedImages?.[slideSize];
            const previewName = sanitizePetName(slideChoice.petName) || slide.samplePetName;
            const isActive = !isClone && realIndex === active;
            const depth = Math.min(2, Math.abs(domIndex - (pad + active)));
            const previewTitle = slide.colorwayLabel === "Style" && slideColorway ? `${slide.name} · ${slideColorway.label}` : slide.name;
            const example = photoNote(slide, slideSize, slideChoice.breed, slideColorway?.id);
            const alt = artwork ? `${previewTitle} · front and reverse artwork` : `${previewTitle} · ${example ?? PETS_SIZES[slideSize].name} ${showRoom ? "in a room" : "studio visualisation"}`;
            const layerSrcs = readyForLayers && !isClone && realIndex === active
              ? Array.from(new Set([src, ...(slideRoom ? [slideRoom] : []), ...designCandidateSrcs(slide)]))
              : [src];
            const frame = (
              <span className={styles.frame}>
                <span className={styles.photoBox}>
                  {layerSrcs.map((layerSrc) => {
                    const visible = layerSrc === src;
                    return (
                      <Image
                        key={layerSrc}
                        src={layerSrc}
                        alt={!isClone && visible ? alt : ""}
                        aria-hidden={!visible || undefined}
                        width={1600}
                        height={1067}
                        sizes={CAROUSEL_IMAGE_SIZES}
                        draggable={false}
                        loading={readyForLayers && !isClone && realIndex === active ? "eager" : undefined}
                        fetchPriority={visible ? undefined : "low"}
                        data-visible={layerSrcs.length > 1 ? String(visible) : undefined}
                        className={`${styles.photo} ${layerSrcs.length > 1 ? styles.photoLayer : ""}`}
                      />
                    );
                  })}
                  {slideChoice.personalised && !artwork && !showRoom && !dedicatedNamed && (
                    <span className="pointer-events-none absolute inset-x-3 top-[42%] z-[2] -translate-y-1/2 text-center">
                      <NamePlaque design={slide} name={previewName} />
                    </span>
                  )}
                </span>
              </span>
            );
            return (
              <li key={`${slide.id}-${domIndex}`} aria-hidden={isClone || undefined} className={styles.slide} data-active={isActive} data-depth={depth}>
                {slide.artworkPair && isActive ? (
                  <button
                    type="button"
                    className={`${styles.card} ${focusRing}`}
                    aria-label={`Show ${nextLabel} of ${slide.name}`}
                    onClick={() => updateChoice(slide, { view: nextView })}
                  >
                    {frame}
                  </button>
                ) : (
                  <PhotoCard name={slide.name} active={isActive} clone={isClone} inRoom={showRoom}
                    centre={() => goDom(domIndex)} className={styles.card}
                    flip={slideRoom ? () => updateChoice(slide, { view: showRoom ? "studio" : "room" }) : undefined}>
                    {frame}
                  </PhotoCard>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <form onSubmit={handleAdd} className={`${styles.tag} relative mx-auto mt-2.5 max-w-xl px-4 pt-4 pb-3.5 md:px-6 md:py-5`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div aria-live="polite" aria-atomic="true" className="min-w-0 flex-1">
            <h4 className="font-display text-[26px] leading-tight font-light tracking-[-0.02em] md:text-[30px]">{design.name}</h4>
            <p className="mt-1 text-[14px] leading-snug text-[#47423a]">{design.summary}</p>
            {design.artworkPair && (
              <p className="mt-1 text-[13px] text-[#2f4170]">
                Tap the image to see {nextLabel}.
              </p>
            )}
          </div>
        </div>

        <div role="group" aria-label={`Formats for ${design.name}`} className="mt-3 flex flex-wrap gap-1.5 md:gap-2">
          {availableSizes.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === activeSize}
              onClick={() => updateChoice(design, { size: id })}
              className={`${pill} ${id === activeSize ? selectedPill : plainPill}`}
            >
              {PETS_SIZES[id].name.replace(/^The /, "")}
            </button>
          ))}
        </div>

        {note && <p className="mt-2 text-xs text-[#514638]" role="status">{note}</p>}

        {design.colorways && design.colorwayLabel === "Style" ? (
          <StyleSelector options={design.colorways} value={selectedColorway?.id} onSelect={(option) => setStyleId(option.id)} />
        ) : design.colorways && selectedColorway && (
          <div role="group" aria-label={design.colorwayLabel ?? "Colourway"} className="mt-3">
            <p aria-live="polite" className="text-[13px] font-light text-[#47423a]">
              {design.colorwayLabel ?? "Colourway"} · {selectedColorway.label}
            </p>
            <div className="-ml-1.5 mt-0.5 flex flex-wrap">
              {design.colorways.map((option) => {
                const selected = option.id === selectedColorway.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-label={option.label}
                    title={option.label}
                    aria-pressed={selected}
                    onClick={() => updateChoice(design, { colorway: option.id })}
                    className={`group grid size-11 shrink-0 place-items-center rounded-full ${focusRing}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`size-7 rounded-full border border-[#1b1915]/20 ring-1 ring-offset-[3px] ring-offset-[#faf7f1] ${selected ? "ring-[#2f4170]" : "ring-transparent group-hover:ring-[#a79a86]"}`}
                      style={{
                        background: option.secondaryHex
                          ? `linear-gradient(135deg, ${option.swatchHex} 50%, ${option.secondaryHex} 50%)`
                          : option.swatchHex,
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {design.requiresBreed && (
          <div className="mt-3 space-y-2 border-t border-[#d8d0c1] pt-3">
            <label className="block space-y-1 text-xs font-medium text-[#47423a]">
              <span>Your dog’s breed (included)</span>
              <select
                value={sel.breed}
                onChange={(event) => updateChoice(design, { breed: event.target.value })}
                className={field}
                required
              >
                <option value="" disabled>Select a breed</option>
                {DOG_BREEDS.map((option) => (
                  <option key={option} value={option}>{option === otherBreed ? "Other breed" : option}</option>
                ))}
              </select>
            </label>
            {sel.breed === otherBreed && (
              <input
                value={sel.breedNote}
                onChange={(event) => updateChoice(design, { breedNote: event.target.value })}
                maxLength={160}
                className={field}
                placeholder="Breed note (e.g. Wire-haired Vizsla)"
                aria-label="Breed note"
              />
            )}
          </div>
        )}

        <details
          ref={personalisation}
          key={design.id}
          open={sel.personalised}
          suppressHydrationWarning
          onToggle={(event) => {
            const personalised = event.currentTarget.open;
            if (personalised !== sel.personalised) updateChoice(design, { personalised, view: personalised ? "studio" : "room" });
          }}
          className="group/name mt-2.5 open:mt-3 open:border-t open:border-[#d8d0c1] open:pt-3"
        >
          <summary role="button" className={`inline-flex min-h-9 cursor-pointer list-none items-center text-[12.5px] text-[#514638] hover:text-[#2f4170] group-open/name:font-medium group-open/name:text-[#2f4170] [&::-webkit-details-marker]:hidden ${focusRing}`}>
            <span className="inline-flex items-center gap-1.5 group-open/name:hidden">
              <span aria-hidden="true" className="text-[14px] leading-none">+</span>
              <span>Add pet’s name (+{nameFee})</span>
            </span>
            <span className="hidden items-center gap-1.5 group-open/name:inline-flex">
              <span aria-hidden="true" className="text-[14px] leading-none">×</span>
              <span>Remove pet’s name (+{nameFee})</span>
            </span>
          </summary>
          <input
            maxLength={MAX_PET_NAME_LENGTH}
            value={sel.petName}
            onChange={(event) => updateChoice(design, { petName: event.target.value, view: "studio" })}
            className={`${field} mt-2`}
            placeholder={`Pet's name (e.g. ${design.samplePetName}) — or enter in bag`}
            aria-label={`Pet's name for ${design.name}`}
            autoComplete="off"
          />
        </details>

        <div className="mt-3 border-t border-[#d8d0c1] pt-3">
          <p className="text-[12px] text-[#47423a]">{spec.fit} · {formatDimensions(spec)}</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
            <div aria-live="polite" className="min-w-0">
              <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-display text-[24px] leading-tight font-light tabular-nums">{formatGbp(unitPrice)}</span>
                {sel.personalised && <span className="text-[11px] text-[#514638]">inc. {nameFee} name</span>}
              </p>
              <p className="mt-0.5 text-[11px] text-[#6a6054]">inc. VAT · Free mainland GB delivery</p>
            </div>
            <button
              type="submit"
              disabled={!interactive || !spec.availableForOrder}
              className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap disabled:opacity-60 bg-[#2f4170] px-5 text-[12px] font-medium tracking-[0.1em] text-[#faf7f1] uppercase transition-colors hover:bg-[#1b1915] motion-reduce:transition-none ${focusRing}`}
            >
              <ShoppingBag size={15} strokeWidth={1.5} aria-hidden="true" /> Add to bag
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

export default function ShopCollections({ onAdd }: { onAdd: (item: CheckoutItemInput) => void }) {
  const still = usePrefersStill();

  return (
    <section id="collection" className="mx-auto max-w-7xl scroll-mt-16 px-4 pt-16 pb-20 md:px-12 md:pt-24 md:pb-28">
      <h2 className="font-display text-[34px] leading-[1.02] font-light tracking-[-0.01em] md:text-[56px]">
        Choose their surround.
      </h2>
      <p className="mt-4 max-w-xl text-[15px] leading-[1.7] text-[#47423a]">
        Four freestanding formats: Alcove, Suite, Pantry and Divider. Add your pet’s name to any design for +{nameFee}.
      </p>
      <nav aria-label="Jump to collection" className="mt-6 flex flex-wrap items-center gap-1.5 md:gap-2">
        {SHOP_COLLECTIONS.map((collection) => (
          <a
            key={collection.id}
            href={`#${collection.id}-collection-panel`}
            className={`${pill} ${plainPill} inline-flex items-center`}
          >
            {collection.label}
          </a>
        ))}
      </nav>
      <div className="mt-8 space-y-12 md:mt-10 md:space-y-16">
        {SHOP_COLLECTIONS.map((collection) => (
          <CollectionRow key={collection.id} collection={collection} still={still} onAdd={onAdd} />
        ))}
      </div>
      <p className="mt-8 text-xs text-[#5f5448]">{SHOP_COPY.visualisationNote} {SHOP_COPY.notIncludedNote}</p>
    </section>
  );
}
