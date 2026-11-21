"use client";

import { type FormEvent, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowRight, ShoppingBag } from "lucide-react";
import {
  COLLECTIONS,
  DOG_BREEDS,
  MAX_PET_NAME_LENGTH,
  PETS_SHOP_DESIGNS,
  PETS_SIZES,
  SHOP_COPY,
  SIZE_ORDER,
  sanitizePetName,
  type CheckoutItemInput,
  type SizeId,
} from "@/data/pets-shop";
import FeltEngineSlot, { NamePlaque } from "./felt-engine-slot";
import { field, heading, personalisationTerms, PriceNotes, primaryButton, shell, smallLabel } from "./shop-details";

const sampleNames = ["Margot", "Biscuit", "Pip", "Barnaby"];
const otherBreed = DOG_BREEDS[DOG_BREEDS.length - 1];

export default function PersonaliserStudio({ onAdd }: { onAdd: (item: CheckoutItemInput) => void }) {
  const [collection, setCollection] = useState<(typeof COLLECTIONS)[number]["id"]>("all");
  const [selectedId, setSelectedId] = useState(PETS_SHOP_DESIGNS[0].id);
  const [size, setSize] = useState<SizeId>("alcove");
  const [printName, setPrintName] = useState(true);
  const [name, setName] = useState("");
  const [breed, setBreed] = useState("");
  const [breedNote, setBreedNote] = useState("");
  const [nameError, setNameError] = useState(false);

  const designs = PETS_SHOP_DESIGNS.filter((design) => collection === "all" || design.collection === collection);
  const selectedDesign = designs.find((design) => design.id === selectedId) ?? designs[0];
  const selectedSize = PETS_SIZES[size];
  const petName = printName ? sanitizePetName(name) : "";

  function addToBag(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (printName && !petName) {
      setNameError(true);
      return;
    }
    const breedCustomisation = selectedDesign.requiresBreed ? breed : "";
    onAdd({
      designId: selectedDesign.id,
      sizeId: size,
      quantity: 1,
      petName,
      ...(breedCustomisation && { breed: breedCustomisation }),
      ...(breedCustomisation === otherBreed && breedNote.trim() && { note: breedNote.trim() }),
    });
  }

  return (
    <>
      <section id="collection" className="scroll-mt-12 bg-[#f5f0e7] py-16 md:scroll-mt-0 md:py-24">
        <div className={shell}>
          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <h2 className={heading}>Choose their <em className="text-[#2f4170]">surround.</em></h2>
            <p className="max-w-md leading-relaxed text-[#5f5448]">Country-house prints, illustrated worlds and a portrait of your dog’s breed. Find the design you’d like to live with.</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-1 border-y border-[#d8d0c1] sm:gap-x-8" role="group" aria-label="Filter designs by collection">
            {COLLECTIONS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={collection === id}
                onClick={() => setCollection(id)}
                className="min-h-12 border-b-2 border-transparent py-2 text-sm text-[#645749] hover:text-[#2f4170] aria-pressed:border-[#2f4170] aria-pressed:font-medium aria-pressed:text-[#2f4170]"
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-6 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {designs.map((design) => (
              <article key={design.id} className="flex flex-col border-b border-[#d8d0c1] pb-4">
                <div className="relative aspect-[3/2] overflow-hidden bg-[#ece5d8]">
                  <Image
                    src={design.images.alcove}
                    alt={`${design.name} pet-bed surround visualisation`}
                    fill
                    sizes="(min-width: 1024px) 32vw, (min-width: 640px) 47vw, 100vw"
                    className="object-cover"
                  />
                  {design.isPlaceholder && <span className="absolute top-3 left-3 rounded-full bg-[#faf7f1] px-2.5 py-1 text-[11px] font-medium text-[#554837]">Preview edition</span>}
                </div>
                <h3 className="mt-4 font-display text-2xl leading-tight font-light sm:text-[28px]">{design.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5f5448]">{design.summary}</p>
                <div className="mt-auto pt-3">
                  <p className="text-sm font-medium">From {PETS_SIZES.compact.priceDisplay}</p>
                  <PriceNotes />
                </div>
                <a
                  href="#personalise"
                  onClick={() => {
                    setSelectedId(design.id);
                    document.getElementById("studio-heading")?.focus({ preventScroll: true });
                  }}
                  className="mt-3 flex min-h-11 w-fit items-center gap-2 text-sm font-medium text-[#2f4170] underline decoration-[#8b7355] underline-offset-4 hover:decoration-current"
                  aria-label={`Select & personalise ${design.name}`}
                >
                  Select &amp; personalise <ArrowRight size={15} aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
          <p className="mt-5 text-xs text-[#5f5448]">{SHOP_COPY.visualisationNote} {SHOP_COPY.notIncludedNote}</p>
        </div>
      </section>

      <section id="personalise" className="scroll-mt-12 border-y border-[#d8d0c1] bg-[#faf7f1] py-16 md:scroll-mt-0 md:py-24">
        <div className={shell}>
          <h2 id="studio-heading" tabIndex={-1} className={heading}>Make it <em className="text-[#2f4170]">theirs.</em></h2>
          <div className="mt-8 grid min-w-0 gap-9 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-12 xl:gap-16">
            <div className="min-w-0 lg:sticky lg:top-24">
              <FeltEngineSlot design={selectedDesign} size={size} petName={petName} />
            </div>

            <form onSubmit={addToBag} className="grid min-w-0 gap-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-2 text-sm font-medium">
                  <span>Collection</span>
                  <select className={field} value={collection} onChange={(event) => setCollection(event.target.value as typeof collection)}>
                    {COLLECTIONS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                  </select>
                </label>
                <label className="space-y-2 text-sm font-medium">
                  <span>Design</span>
                  <select className={field} value={selectedDesign.id} onChange={(event) => setSelectedId(event.target.value)}>
                    {designs.map((design) => <option key={design.id} value={design.id}>{design.name}</option>)}
                  </select>
                </label>
              </div>
              {selectedDesign.isPlaceholder && <p className="-mt-2 w-fit rounded-full bg-[#ece5d8] px-2.5 py-1 text-xs font-medium text-[#554837]">Preview edition</p>}

              <fieldset className="min-w-0">
                <legend className="mb-2 text-sm font-medium">Surround size</legend>
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                  {SIZE_ORDER.map((id) => {
                    const option = PETS_SIZES[id];
                    return (
                      <label key={id} className="flex min-h-16 cursor-pointer flex-wrap content-center items-center gap-1.5 border border-[#b3a693] p-2 text-xs leading-tight has-checked:border-[#2f4170] has-checked:bg-[#e9ebf1] sm:px-3">
                        <input type="radio" name="surround-size" value={id} checked={size === id} disabled={!option.availableForOrder} onChange={() => setSize(id)} className="size-3.5 accent-[#2f4170]" />
                        <span className="font-medium">{option.name}</span>
                        <span className="w-full">{option.priceDisplay}</span>
                      </label>
                    );
                  })}
                </div>
                <PriceNotes />
                <div className="mt-2 text-xs leading-relaxed text-[#5f5448]">
                  <p className="font-medium text-[#2f4170]">{selectedSize.fitsBed}</p>
                  <p>{selectedSize.widthCm} W · {selectedSize.depthCm} D · {selectedSize.heightCm} H</p>
                  <a href="#sizes" className="inline-flex min-h-9 items-center gap-1 font-medium text-[#2f4170] underline underline-offset-4">Check your bed size <ArrowDown size={13} aria-hidden="true" /></a>
                </div>
              </fieldset>

              {selectedDesign.requiresBreed && (
                <div className="grid gap-3 border-t border-[#d8d0c1] pt-4">
                  <label className="space-y-2 text-sm font-medium">
                    <span>Your dog’s breed</span>
                    <select value={breed} onChange={(event) => setBreed(event.target.value)} className={field} required>
                      <option value="" disabled>Select a breed</option>
                      {DOG_BREEDS.map((option) => <option key={option} value={option}>{option === otherBreed ? "Other breed" : option}</option>)}
                    </select>
                  </label>
                  {breed === otherBreed && (
                    <label className="space-y-2 text-sm font-medium">
                      <span>Breed note <span className="font-normal">(optional)</span></span>
                      <input value={breedNote} onChange={(event) => setBreedNote(event.target.value)} maxLength={160} className={field} placeholder="e.g. Wire-haired Vizsla" />
                    </label>
                  )}
                </div>
              )}

              <fieldset className="min-w-0">
                <legend className="text-sm font-medium">Name plaque</legend>
                <div className="mt-1 grid gap-0.5">
                  {([[true, "Print my pet’s name (included)"], [false, "Leave name plaque blank"]] as const).map(([printed, label]) => (
                    <label key={label} className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm">
                      <input type="radio" name="print-name" checked={printName === printed} onChange={() => { setPrintName(printed); setNameError(false); }} className="size-4 accent-[#2f4170]" />
                      {label}
                    </label>
                  ))}
                </div>
                {printName && (
                  <div className="mt-3">
                    <label className="space-y-2 text-sm font-medium">
                      <span>Pet’s name</span>
                      <input
                        required
                        maxLength={MAX_PET_NAME_LENGTH}
                        value={name}
                        aria-invalid={nameError || undefined}
                        aria-describedby={nameError ? "studio-name-error" : undefined}
                        onChange={(event) => { setName(event.target.value); setNameError(false); }}
                        className={field}
                        placeholder="e.g. Margot"
                        autoComplete="off"
                      />
                    </label>
                    {nameError && <p id="studio-name-error" role="alert" className="mt-2 text-sm text-[#8a3027]">Enter a name to print, or choose a blank plaque.</p>}
                    <div className="mt-2 flex flex-wrap items-center gap-1.5" aria-label="Try a sample name" role="group">
                      {sampleNames.map((sampleName) => (
                        <button
                          key={sampleName}
                          type="button"
                          onClick={() => { setName(sampleName); setNameError(false); }}
                          className="min-h-8 rounded-full border border-[#b3a693] px-2.5 text-xs font-medium text-[#2f4170] hover:bg-[#ece5d8]"
                        >
                          {sampleName}
                        </button>
                      ))}
                    </div>
                    {petName && (
                      <div className="mt-4 flex flex-wrap items-center gap-2 lg:hidden">
                        <p className={`${smallLabel} text-[#5f5448]`}>Plaque preview</p>
                        <NamePlaque design={selectedDesign} name={petName} />
                      </div>
                    )}
                  </div>
                )}
              </fieldset>

              <p className="border-y border-[#d8d0c1] py-3 text-xs leading-relaxed text-[#5f5448]">{personalisationTerms}</p>
              <div>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-display text-3xl leading-none">{selectedSize.priceDisplay}</p>
                  <PriceNotes />
                </div>
                <button type="submit" disabled={!selectedSize.availableForOrder} className={`${primaryButton} w-full`}>
                  <ShoppingBag size={17} strokeWidth={1.5} aria-hidden="true" /> Add to bag
                </button>
                <p className="mt-3 text-xs leading-relaxed text-[#5f5448]">{SHOP_COPY.leadTimeNote} {SHOP_COPY.notIncludedNote}</p>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
