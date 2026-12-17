"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { StyleSelector } from "./style-selector";
import { Check, ChevronRight } from "lucide-react";
import data from "@/data/pets-hotel.json";
import { collections, designDetail, designImages, designPreview, formats, quoteDesignName, type Design, type DesignChoice } from "./pets-catalog";

export const controlFocus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4170]";
const pill = `min-h-9 rounded-full border px-2 py-1 text-[11.5px] font-light transition-colors motion-reduce:transition-none sm:min-h-11 sm:px-3.5 sm:py-0 sm:text-[12px] ${controlFocus}`;
const selectedPill = "border-[#1b1915] bg-[#1b1915] text-[#faf7f1]";
const plainPill = "border-[#c9bfae] text-[#47423a] hover:border-[#2f4170] hover:text-[#2f4170]";

export function useDesignChoices() {
  const [choices, setChoices] = useState<Record<string, DesignChoice>>({});
  const [styleId, setStyleId] = useState<string>();
  return {
    choiceFor: (design: Design): DesignChoice => {
      const choice: DesignChoice = choices[design.id] ?? {
        model: "alcove", colorway: design.colorways?.[0], breed: design.breeds?.[0],
      };
      if (design.colorwayLabel !== "Style") return choice;
      const colorway = design.colorways?.find((option) => option.id === styleId) ?? design.colorways?.[0];
      return { ...choice, colorway };
    },
    choose: (design: Design, choice: DesignChoice) => {
      if (design.colorwayLabel === "Style") setStyleId(choice.colorway?.id);
      setChoices((current) => ({ ...current, [design.id]: choice }));
    },
  };
}

export function CollectionTabs({ active, onSelect, panelId }: {
  active: number;
  onSelect: (index: number) => void;
  panelId: string;
}) {
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    if (event.key === "ArrowLeft") next = (index + collections.length - 1) % collections.length;
    else if (event.key === "ArrowRight") next = (index + 1) % collections.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = collections.length - 1;
    else return;
    event.preventDefault();
    onSelect(next);
    event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus();
  }

  return (
    <div role="tablist" aria-label="Design collections" className="flex flex-wrap gap-1.5 md:gap-2">
      {collections.map((collection, index) => (
        <button key={collection.id} id={`${collection.id}-collection-tab`} type="button" role="tab" aria-selected={index === active}
          tabIndex={index === active ? 0 : -1} aria-controls={panelId}
          onClick={() => onSelect(index)} onKeyDown={(event) => onKeyDown(event, index)}
          className={`${pill} ${index === active ? selectedPill : plainPill}`}>
          {collection.name}
        </button>
      ))}
    </div>
  );
}

export function DesignOptions({ design, choice, onChoose, quoteItems, onQuote, titleAs: Title = "h2" }: {
  design: Design;
  choice: DesignChoice;
  onChoose: (choice: DesignChoice) => void;
  quoteItems: string[];
  onQuote: (label: string) => void;
  titleAs?: "h2" | "h3" | "h4";
}) {
  const { model, colorway, breed } = choice;
  const images = designImages(design, breed);
  const detail = designDetail(design, choice);
  const [zoomedSrc, setZoomedSrc] = useState<string | null>(null);
  const zoomed = !!detail && zoomedSrc === detail.src;
  const quoteLabel = `Pets — ${quoteDesignName(design, breed ?? colorway)} (${data.models[model].shortLabel})`;
  const added = quoteItems.includes(quoteLabel);

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setZoomedSrc(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomed]);

  return (
    <>
      <div className={detail ? "grid grid-cols-[minmax(0,1fr)_64px] items-start gap-x-3 sm:grid-cols-[minmax(0,1fr)_84px] sm:gap-x-4" : undefined}>
        <div aria-live="polite" aria-atomic="true">
          <Title className="font-display font-light text-[26px] leading-tight tracking-[-0.02em] md:text-[30px]">{design.name}</Title>
          <p className="mt-1 text-[14px] leading-snug text-[#47423a]">{design.text}</p>
        </div>
        {detail && (
          <button type="button" onClick={() => setZoomedSrc(detail.src)} aria-label={`Inspect ${detail.alt}`}
            className={`col-start-2 row-start-1 block size-16 shrink-0 justify-self-end overflow-hidden border border-[#d8d0c1] bg-[#ece5d8] cursor-zoom-in transition-colors hover:border-[#2f4170] sm:row-span-2 sm:size-[84px] ${controlFocus}`}>
            <Image src={detail.src} alt={detail.alt} width={600} height={600} sizes="(min-width: 640px) 84px, 64px"
              className="size-full object-cover" />
          </button>
        )}
        <div className={detail ? "col-span-2 sm:col-span-1" : undefined}>
          <div role="group" aria-label={`Formats for ${design.name}`} className="mt-3 flex flex-wrap gap-1 md:gap-2">
            {formats.filter((format) => images[format]).map((format) => (
              <button key={format} type="button" aria-pressed={format === model} onClick={() => onChoose({ ...choice, model: format })}
                className={`${pill} ${format === model ? selectedPill : plainPill}`}>
                {data.models[format].shortLabel}
              </button>
            ))}
          </div>
          {design.colorways && design.colorwayLabel === "Style" ? (
            <StyleSelector options={design.colorways} value={colorway?.id}
              onSelect={(option) => onChoose({ ...choice, colorway: option })} />
          ) : design.colorways && (
            <div role="group" aria-label={design.colorwayLabel ?? "Colourway"} className="mt-3">
              <p aria-live="polite" className="text-[13px] font-light text-[#47423a]">{design.colorwayLabel ?? "Colourway"} · {colorway?.name}</p>
              <div className="-ml-1.5 mt-0.5 flex flex-wrap">
                {design.colorways.map((option) => {
                  const selected = option.id === colorway?.id;
                  const [first, second] = option.colors;
                  return (
                    <button key={option.id} type="button" aria-label={option.name} title={option.name} aria-pressed={selected}
                      onClick={() => onChoose({ ...choice, colorway: option })}
                      className={`group grid size-11 shrink-0 place-items-center rounded-full ${controlFocus}`}>
                      <span aria-hidden="true"
                        className={`size-7 rounded-full border border-[#1b1915]/20 ring-1 ring-offset-[3px] ring-offset-[#faf7f1] ${selected ? "ring-[#2f4170]" : "ring-transparent group-hover:ring-[#a79a86]"}`}
                        style={{ background: `linear-gradient(135deg, ${first} 50%, ${second} 50%)` }} />
                    </button>
                  );
                })}
              </div>
              {designPreview(design, choice).showsAlcove && <p className="text-[12px] text-[#716a5e]">{design.colorwayLabel ?? "Colourway"} shown on Alcove</p>}
            </div>
          )}
          {design.breeds && (
            <div role="group" aria-label="Breed" className="mt-3">
              <p aria-live="polite" className="text-[13px] font-light text-[#47423a]">Breed · {breed?.name}</p>
              <div className="mt-1 flex flex-wrap gap-1 md:gap-2">
                {design.breeds.map((option) => {
                  const selected = option.id === breed?.id;
                  return (
                    <button key={option.id} type="button" aria-pressed={selected}
                      onClick={() => onChoose({ ...choice, breed: option, model: option.images[model] ? model : "alcove" })}
                      className={`${pill} ${selected ? selectedPill : plainPill}`}>
                      {option.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-2 border-t border-[#d8d0c1] pt-3 md:gap-x-6 md:gap-y-0">
        <div aria-live="polite" className="contents md:flex md:flex-wrap md:items-baseline md:gap-x-3">
          <p className="col-span-2 whitespace-nowrap text-[12px] leading-snug text-[#47423a] md:col-span-1 md:text-[13px]">{data.size[model]}</p>
          <p className="whitespace-nowrap font-display font-light text-[19px] leading-tight">
            from {data.price[model]} <span className="font-sans text-[11px] text-[#716a5e]">ex VAT</span>
          </p>
        </div>
        <button type="button" onClick={() => onQuote(quoteLabel)}
          className={`inline-flex min-h-10 items-center justify-center gap-1.5 whitespace-nowrap border px-3 text-[12px] font-light transition-colors motion-reduce:transition-none md:min-h-11 md:px-4 ${controlFocus} ${added ? "border-[#2f4170] text-[#2f4170] hover:bg-[#ece5d8]" : "border-[#2f4170] bg-[#2f4170] text-[#faf7f1] hover:border-[#1b1915] hover:bg-[#1b1915]"}`}>
          <span aria-live="polite">{added ? "Added to quote" : "Add to quote"}</span>
          {added ? <Check size={15} strokeWidth={1.5} aria-hidden="true" /> : <ChevronRight size={15} strokeWidth={1.5} aria-hidden="true" />}
        </button>
      </div>
      {zoomed && detail && (
        <div role="dialog" aria-modal="true" aria-label={detail.alt} onClick={() => setZoomedSrc(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-[#1b1915]/90 p-6 cursor-zoom-out">
          <img src={detail.src} alt={detail.alt}
            className="max-h-[82vh] max-w-[92vw] border border-[#faf7f1]/20 object-contain shadow-2xl" />
          <p className="text-[12px] font-light tracking-[0.04em] text-[#faf7f1]/80">{detail.alt}</p>
        </div>
      )}
    </>
  );
}
