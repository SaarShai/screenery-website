"use client";

import { useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import {
  COLLECTIONS,
  DOG_BREEDS,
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
import { field, PriceNotes } from "./shop-details";
import styles from "./shop-carousel.module.css";

type Drag = { id: number; x: number; left: number; moved: boolean };
type DesignSelection = {
  size: SizeId;
  view: "studio" | "room";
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
    view: "studio",
    colorway: design.colorways?.[0]?.id,
    personalised: false,
    petName: "",
    breed: "",
    breedNote: "",
  };
}

function getRoomImage(design: ShopDesign, size: SizeId, breed: string, colorwayId?: string): string | undefined {
  const defaultColorway = getColorway(design);
  const colorway = colorwayId === undefined ? defaultColorway : getColorway(design, colorwayId) ?? defaultColorway;
  const isDefault = !colorway || colorway === defaultColorway;
  const breedRoom = design.breedImages?.[breed]?.room;
  const alcoveRoom = colorway?.roomAlcove ?? breedRoom ?? (isDefault ? design.roomImages?.alcove : undefined);
  return size === "alcove" ? alcoveRoom : (isDefault ? design.roomImages?.[size] : undefined) ?? alcoveRoom;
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
  const railRef = useRef<HTMLUListElement>(null);
  const centered = useRef(0);
  const requested = useRef<number | null>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const hasMultiple = designs.length > 1;
  const is3D = hasMultiple && !still;
  const railId = `${collection.id}-slides`;

  const choiceFor = (design: ShopDesign): DesignSelection => choices[design.id] ?? defaultSelection(design);
  const updateChoice = (design: ShopDesign, patch: Partial<DesignSelection>) =>
    setChoices((prev) => ({ ...prev, [design.id]: { ...(prev[design.id] ?? defaultSelection(design)), ...patch } }));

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
          setActive(nearest);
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
  }, [designs.length, hasMultiple, is3D]);

  function go(index: number) {
    const rail = railRef.current;
    if (!rail) return;
    const target = Math.max(0, Math.min(index, designs.length - 1));
    const { firstCenter, step } = slidePositions(rail);
    const left = firstCenter + step * target;
    requested.current = Math.abs(rail.scrollLeft - left) < 1 ? null : target;
    rail.scrollTo({ left, behavior: still ? "instant" : "smooth" });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    go((requested.current ?? centered.current) + (event.key === "ArrowLeft" ? -1 : 1));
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

  const design = designs[active];
  const sel = choiceFor(design);
  const availableSizes = getAvailableSizes(design);
  const activeSize = isSizeAvailableForDesign(design, sel.size) ? sel.size : availableSizes[0];
  const spec = PETS_SIZES[activeSize];
  const selectedColorway = getColorway(design, sel.colorway);
  const roomSrc = getRoomImage(design, activeSize, sel.breed, selectedColorway?.id);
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
        {collection.id === "festive" && (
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
          {designs.map((slide, index) => {
            const slideChoice = choiceFor(slide);
            const slideSize = isSizeAvailableForDesign(slide, slideChoice.size) ? slideChoice.size : getAvailableSizes(slide)[0];
            const slideColorway = getColorway(slide, slideChoice.colorway);
            const slideRoom = getRoomImage(slide, slideSize, slideChoice.breed, slideColorway?.id);
            const showRoom = slideChoice.view === "room" && Boolean(slideRoom);
            const studioSrc = getFormatImage(slide, slideSize, slideChoice.personalised && !sanitizePetName(slideChoice.petName), slideChoice.breed, slideColorway?.id);
            const src = showRoom ? slideRoom! : studioSrc;
            const dedicatedNamed = !showRoom && slideChoice.personalised && studioSrc === slide.personalisedImages?.[slideSize];
            const previewName = sanitizePetName(slideChoice.petName) || slide.samplePetName;
            const frame = (
              <span className={`${styles.frame} relative`}>
                <Image
                  src={src}
                  alt={`${slide.name} · ${PETS_SIZES[slideSize].name} ${showRoom ? "in a room" : "studio visualisation"}`}
                  width={1600}
                  height={1067}
                  sizes="(min-width: 1280px) 550px, (min-width: 640px) 54vw, 68vw"
                  draggable={false}
                  className={styles.photo}
                />
                {slideChoice.personalised && !showRoom && !dedicatedNamed && (
                  <span className="pointer-events-none absolute inset-x-3 top-[42%] -translate-y-1/2 text-center">
                    <NamePlaque design={slide} name={previewName} />
                  </span>
                )}
              </span>
            );
            return (
              <li key={slide.id} className={styles.slide} data-active={index === active} data-depth={Math.min(2, Math.abs(index - active))}>
                {hasMultiple ? (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={`Centre ${slide.name}`}
                    aria-current={index === active || undefined}
                    onClick={() => go(index)}
                    className={styles.card}
                  >
                    {frame}
                  </button>
                ) : frame}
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
          </div>
          {roomSrc && (
            <div role="group" aria-label={`Photo view for ${design.name}`} className="inline-flex shrink-0 border border-[#c9bfae]">
              {(["studio", "room"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={sel.view === mode}
                  onClick={() => updateChoice(design, { view: mode })}
                  className={`min-h-9 px-2.5 text-[11px] font-medium ${focusRing} ${sel.view === mode ? "bg-[#1b1915] text-[#faf7f1]" : "text-[#47423a] hover:text-[#2f4170]"}`}
                >
                  {mode === "studio" ? "Studio" : "In a room"}
                </button>
              ))}
            </div>
          )}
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

        {design.colorways && selectedColorway && (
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

        <div className="mt-2.5 border-t border-[#d8d0c1] pt-2.5">
          <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-[13px] font-medium text-[#1b1915]">
            <input
              type="checkbox"
              checked={sel.personalised}
              onChange={(event) => updateChoice(design, { personalised: event.target.checked })}
              className="size-4 shrink-0 accent-[#2f4170]"
            />
            <span>Personalise with pet&apos;s name (+{nameFee})</span>
          </label>
          {sel.personalised && (
            <input
              maxLength={MAX_PET_NAME_LENGTH}
              value={sel.petName}
              onChange={(event) => updateChoice(design, { petName: event.target.value })}
              className={`${field} mt-1.5`}
              placeholder={`Pet's name (e.g. ${design.samplePetName}) — or enter in bag`}
              aria-label={`Pet's name for ${design.name}`}
              autoComplete="off"
            />
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#d8d0c1] pt-3">
          <div aria-live="polite">
            <p className="text-[12px] text-[#47423a]">{spec.fit} · {formatDimensions(spec)}</p>
            <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
              <span className="font-display text-[24px] leading-tight font-light tabular-nums">{formatGbp(unitPrice)}</span>
              {sel.personalised && <span className="text-[11px] text-[#514638]">inc. {nameFee} name</span>}
            </p>
            <PriceNotes />
          </div>
          <button
            type="submit"
            disabled={!spec.availableForOrder}
            className={`inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap bg-[#2f4170] px-5 text-[12px] font-medium tracking-[0.1em] text-[#faf7f1] uppercase transition-colors hover:bg-[#1b1915] motion-reduce:transition-none ${focusRing}`}
          >
            <ShoppingBag size={15} strokeWidth={1.5} aria-hidden="true" /> Add to bag
          </button>
        </div>
      </form>
    </section>
  );
}

export default function ShopCollections({ onAdd }: { onAdd: (item: CheckoutItemInput) => void }) {
  const still = usePrefersStill();

  return (
    <section id="collection" className="mx-auto max-w-7xl scroll-mt-16 px-4 pt-14 pb-16 md:px-12 md:pt-20 md:pb-24">
      <h2 className="font-display text-[34px] leading-[1.02] font-light tracking-[-0.01em] md:text-[54px]">
        Choose their <em className="italic text-[#2f4170]">surround.</em>
      </h2>
      <p className="mt-4 max-w-xl text-[15px] leading-[1.65] text-[#47423a]">
        Five freestanding formats: Alcove, Suite, Compact, Pantry and Divider. Add your pet’s name to any design for +{nameFee}.
      </p>
      <div className="mt-8 space-y-12 md:mt-10 md:space-y-16">
        {SHOP_COLLECTIONS.map((collection) => (
          <CollectionRow key={collection.id} collection={collection} still={still} onAdd={onAdd} />
        ))}
      </div>
      <p className="mt-8 text-xs text-[#5f5448]">{SHOP_COPY.visualisationNote} {SHOP_COPY.notIncludedNote}</p>
    </section>
  );
}
