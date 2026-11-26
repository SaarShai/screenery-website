"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { enquire, loadDraft } from "@/lib/enquiry";
import { usePrefersStill } from "@/lib/use-prefers-still";
import { CollectionTabs, controlFocus, DesignOptions, useDesignChoices } from "../catalog-options";
import { SlideTray } from "../collection-carousel";
import { collections, designPreview, type DesignCollection } from "../pets-catalog";
import styles from "./layout-playground.module.css";

const layouts = [
  { id: "tray", label: "Circular Slide-Tray" },
  { id: "showroom", label: "Showroom Split" },
  { id: "editorial", label: "Editorial Rail" },
] as const;
const panelId = "mockup-collection-panel";

type LayoutProps = {
  collection: DesignCollection;
  active: number;
  onSelect: (index: number) => void;
  choices: ReturnType<typeof useDesignChoices>;
  quoteItems: string[];
  onQuote: (label: string) => void;
};

function ShowroomSplit({ collection, active, onSelect, choices, quoteItems, onQuote }: LayoutProps) {
  const design = collection.designs[active];
  const choice = choices.choiceFor(design);
  const { src, alt } = designPreview(design, choice);
  const selected = useRef<HTMLButtonElement>(null);
  const strip = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const rail = strip.current;
    const button = selected.current;
    if (!rail || !button || rail.scrollWidth <= rail.clientWidth) return;
    const item = button.getBoundingClientRect();
    const viewport = rail.getBoundingClientRect();
    if (item.left < viewport.left || item.right > viewport.right) {
      rail.scrollLeft += item.left - viewport.left;
    }
  }, [active]);

  return (
    <div className={styles.showroom}>
      <ul ref={strip} role="list" aria-label={`${collection.name} design thumbnails`} className={styles.filmstrip}>
        {collection.designs.map((item, index) => (
          <li key={item.id}>
            <button ref={index === active ? selected : undefined} type="button" aria-current={index === active || undefined}
              onClick={() => onSelect(index)} className={`${styles.thumbnail} ${controlFocus}`}>
              <Image src={designPreview(item, choices.choiceFor(item)).src} alt="" width={1600} height={1067}
                sizes="(min-width: 1024px) 124px, (min-width: 768px) 100px, 112px" className={styles.image} />
              <span>{item.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className={styles.inspector}>
        <Image src={src} alt={alt} width={1600} height={1067} sizes="(min-width: 1280px) 760px, (min-width: 768px) 62vw, 100vw"
          className={styles.hero} />
        <div className="px-3.5 py-4 md:px-6">
          <DesignOptions design={design} choice={choice} onChoose={(next) => choices.choose(design, next)}
            quoteItems={quoteItems} onQuote={onQuote} />
        </div>
      </div>
    </div>
  );
}

function EditorialRail({ collection, active, onSelect, choices, quoteItems, onQuote }: LayoutProps) {
  const rail = useRef<HTMLUListElement>(null);
  const drawer = useRef<HTMLDivElement>(null);
  const design = collection.designs[active];
  const choice = choices.choiceFor(design);

  useLayoutEffect(() => {
    const track = rail.current;
    const specs = drawer.current;
    const selected = track?.children[active];
    if (!track || !specs || !selected) return;

    const card = selected.getBoundingClientRect();
    const viewport = track.getBoundingClientRect();
    if (card.left < viewport.left || card.right > viewport.right) {
      track.scrollLeft += card.left - viewport.left;
    }

    function positionNotch() {
      if (!track || !specs || !selected) return;
      const item = selected.getBoundingClientRect();
      const viewport = track.getBoundingClientRect();
      const visibleLeft = Math.max(item.left, viewport.left);
      const visibleRight = Math.min(item.right, viewport.right);
      const midpoint = (visibleLeft + visibleRight) / 2 - viewport.left;
      specs.style.setProperty("--notch-x", `${Math.max(12, Math.min(viewport.width - 12, midpoint))}px`);
      specs.dataset.notch = String(visibleRight - visibleLeft >= 12);
    }

    positionNotch();
    const resize = new ResizeObserver(positionNotch);
    resize.observe(track);
    track.addEventListener("scroll", positionNotch, { passive: true });
    return () => {
      resize.disconnect();
      track.removeEventListener("scroll", positionNotch);
    };
  }, [active]);

  return (
    <div>
      <ul ref={rail} role="list" aria-label={`${collection.name} editorial cards`} className={styles.editorialRail}>
        {collection.designs.map((item, index) => (
          <li key={item.id}>
            <button type="button" aria-current={index === active || undefined} onClick={() => onSelect(index)}
              className={`${styles.editorialCard} ${controlFocus}`}>
              <Image src={designPreview(item, choices.choiceFor(item)).src} alt="" width={1600} height={1067}
                sizes="(min-width: 1280px) 350px, (min-width: 768px) 30vw, 40vw" className={styles.image} />
              <span>{item.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <div ref={drawer} className={`${styles.drawer} px-3.5 py-4 md:px-6`}>
        <div className="max-w-2xl">
          <DesignOptions design={design} choice={choice} onChoose={(next) => choices.choose(design, next)}
            quoteItems={quoteItems} onQuote={onQuote} />
        </div>
      </div>
    </div>
  );
}

export function LayoutPlayground() {
  const [layout, setLayout] = useState<(typeof layouts)[number]["id"]>("tray");
  const [collectionIndex, setCollectionIndex] = useState(0);
  const [activeByCollection, setActiveByCollection] = useState<Record<string, number>>({});
  const [quoteItems, setQuoteItems] = useState<string[]>([]);
  const choices = useDesignChoices();
  const still = usePrefersStill();
  const collection = collections[collectionIndex];
  const active = activeByCollection[collection.id] ?? 0;

  useEffect(() => {
    const frame = requestAnimationFrame(() => setQuoteItems(loadDraft().designs));
    return () => cancelAnimationFrame(frame);
  }, []);

  const onSelect = useCallback((index: number) => {
    setActiveByCollection((current) => ({ ...current, [collection.id]: index }));
  }, [collection.id]);

  function onQuote(label: string) {
    enquire(label);
    setQuoteItems(loadDraft().designs);
  }

  const props = { collection, active, onSelect, choices, quoteItems, onQuote };
  return (
    <>
      <div role="group" aria-label="Layout mockups" className={`${styles.layoutSwitcher} mt-4 md:mt-5`}>
        {layouts.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={layout === id} onClick={() => setLayout(id)}
            className={controlFocus}>{label}</button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-3 md:mt-5 md:items-center">
        <CollectionTabs active={collectionIndex} onSelect={setCollectionIndex} panelId={panelId} />
        {quoteItems.length > 0 && (
          <Link href="/pets#enquire" className={`inline-flex min-h-11 items-center gap-1 text-[12px] text-[#2f4170] hover:underline ${controlFocus}`}>
            View quote <ArrowRight size={15} aria-hidden="true" />
          </Link>
        )}
      </div>
      <div id={panelId} role="tabpanel" aria-labelledby={`${collection.id}-collection-tab`} className="mt-2.5 md:mt-4">
        {layout === "tray" && <SlideTray key={collection.id} {...props} still={still} />}
        {layout === "showroom" && <ShowroomSplit key={collection.id} {...props} />}
        {layout === "editorial" && <EditorialRail key={collection.id} {...props} />}
      </div>
    </>
  );
}
