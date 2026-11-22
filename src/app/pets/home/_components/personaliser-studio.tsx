"use client";

import { type FormEvent, type ReactNode, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowRight, ShoppingBag } from "lucide-react";
import {
  COLLECTIONS,
  DOG_BREEDS,
  FORMAT_REFERENCE_IMAGES,
  MAX_PET_NAME_LENGTH,
  PERSONALISATION_FEE_PENCE,
  PETS_SHOP_DESIGNS,
  PETS_SIZES,
  SHOP_COPY,
  SIZE_ORDER,
  formatGbp,
  getFormatImage,
  sanitizePetName,
  type CheckoutItemInput,
  type SizeId,
} from "@/data/pets-shop";
import FeltEngineSlot, { NamePlaque } from "./felt-engine-slot";
import { field, heading, personalisationTerms, PriceNotes, primaryButton, shell, smallLabel } from "./shop-details";

const otherBreed = DOG_BREEDS[DOG_BREEDS.length - 1];
const nameFee = formatGbp(PERSONALISATION_FEE_PENCE);
type FormatChoice = { size: SizeId; personalised: boolean };
const standardChoice: FormatChoice = { size: "alcove", personalised: false };

function NameCheckbox({ checked, onChange, children }: { checked: boolean; onChange: (checked: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 py-1.5 text-sm font-medium">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="size-4 shrink-0 accent-[#2f4170]" />
      <span>{children} (+{nameFee})</span>
    </label>
  );
}

export default function PersonaliserStudio({ onAdd }: { onAdd: (item: CheckoutItemInput) => void }) {
  const [collection, setCollection] = useState<(typeof COLLECTIONS)[number]["id"]>("all");
  const [selectedId, setSelectedId] = useState(PETS_SHOP_DESIGNS[0].id);
  const [cardChoices, setCardChoices] = useState<Record<string, FormatChoice>>({});
  const [size, setSize] = useState<SizeId>(standardChoice.size);
  const [personalised, setPersonalised] = useState(standardChoice.personalised);
  const [name, setName] = useState("");
  const [breed, setBreed] = useState("");
  const [breedNote, setBreedNote] = useState("");

  const designs = PETS_SHOP_DESIGNS.filter((design) => collection === "all" || design.collection === collection);
  const selectedDesign = designs.find((design) => design.id === selectedId) ?? designs[0];
  const selectedSize = PETS_SIZES[size];
  const petName = personalised ? sanitizePetName(name) : "";

  function addToBag(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const breedCustomisation = selectedDesign.requiresBreed ? breed : "";
    onAdd({
      designId: selectedDesign.id,
      sizeId: size,
      quantity: 1,
      personalised,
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
            {designs.map((design) => {
              const choice = cardChoices[design.id] ?? standardChoice;
              const spec = PETS_SIZES[choice.size];
              const dedicated = choice.personalised && design.personalisedImages?.[choice.size];
              const reference = !dedicated && !design.images[choice.size];
              const formatReference = reference && FORMAT_REFERENCE_IMAGES[choice.size];
              function changeChoice(update: Partial<FormatChoice>) {
                setCardChoices((previous) => ({
                  ...previous, [design.id]: { ...(previous[design.id] ?? standardChoice), ...update },
                }));
              }
              return (
                <article key={design.id} className="flex flex-col border-b border-[#d8d0c1] pb-4">
                  <figure>
                    <div className="relative aspect-[3/2] overflow-hidden bg-[#ece5d8]">
                      <Image
                        src={getFormatImage(design, choice.size, choice.personalised)}
                        alt={formatReference ? "Printed PET felt detail" : `${design.name}, ${reference ? "The Alcove reference" : spec.name}${dedicated ? " with a printed pet name" : ""}`}
                        fill
                        sizes="(min-width: 1024px) 32vw, (min-width: 640px) 47vw, 100vw"
                        className="object-cover"
                      />
                      {choice.personalised && !dedicated && (
                        <div className="absolute inset-x-3 top-[42%] -translate-y-1/2 text-center">
                          <NamePlaque design={design} name={design.samplePetName} />
                        </div>
                      )}
                    </div>
                    {(reference || choice.personalised || design.isPlaceholder) && <figcaption className="mt-2 text-xs leading-snug text-[#5f5448]">
                      {formatReference ? `Felt detail reference for ${spec.name}. ` : reference ? "Alcove reference shown. " : ""}
                      {choice.personalised ? `Example personalised preview (${design.samplePetName})` : !reference && design.isPlaceholder && "Collection artwork preview"}
                    </figcaption>}
                  </figure>
                  <h3 className="mt-4 font-display text-2xl leading-tight font-light sm:text-[28px]">{design.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5f5448]">{design.summary}</p>
                  <div className="mt-auto pt-4">
                    <label className="block space-y-1.5 text-sm font-medium">
                      <span>Format<span className="sr-only"> for {design.name}</span></span>
                      <select className={field} value={choice.size} onChange={(event) => changeChoice({ size: event.target.value as SizeId })}>
                        {SIZE_ORDER.map((id) => <option key={id} value={id} disabled={!PETS_SIZES[id].availableForOrder}>{PETS_SIZES[id].name.replace(/^The /, "")}</option>)}
                      </select>
                    </label>
                    <NameCheckbox checked={choice.personalised} onChange={(checked) => changeChoice({ personalised: checked })}>Personalised with pet&apos;s name</NameCheckbox>
                    <p className="flex flex-wrap items-baseline gap-x-2" aria-live="polite">
                      <span className="font-display text-2xl tabular-nums">{formatGbp(spec.pricePence + (choice.personalised ? PERSONALISATION_FEE_PENCE : 0))}</span>
                      {choice.personalised && <span className="text-xs text-[#514638]">inc. {nameFee} personalisation</span>}
                    </p>
                    <PriceNotes />
                  </div>
                  <a
                    href="#personalise"
                    onClick={() => {
                      setSelectedId(design.id);
                      setSize(choice.size);
                      setPersonalised(choice.personalised);
                      setName("");
                      document.getElementById("studio-heading")?.focus({ preventScroll: true });
                    }}
                    className="mt-3 flex min-h-11 w-fit items-center gap-2 text-sm font-medium text-[#2f4170] underline decoration-[#8b7355] underline-offset-4 hover:decoration-current"
                    aria-label={`Select & personalise ${design.name}`}
                  >
                    Select &amp; personalise <ArrowRight size={15} aria-hidden="true" />
                  </a>
                </article>
              );
            })}
          </div>
          <p className="mt-5 text-xs text-[#5f5448]">{SHOP_COPY.visualisationNote} {SHOP_COPY.notIncludedNote}</p>
        </div>
      </section>

      <section id="personalise" className="scroll-mt-12 border-y border-[#d8d0c1] bg-[#faf7f1] py-16 md:scroll-mt-0 md:py-24">
        <div className={shell}>
          <h2 id="studio-heading" tabIndex={-1} className={heading}>Make it <em className="text-[#2f4170]">theirs.</em></h2>
          <div className="mt-8 grid min-w-0 gap-9 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-12 xl:gap-16">
            <div className="min-w-0 lg:sticky lg:top-24">
              <FeltEngineSlot design={selectedDesign} size={size} personalised={personalised} petName={petName} />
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
                <legend className="mb-2 text-sm font-medium">Format</legend>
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
                <div className="mt-3 space-y-1 text-sm leading-relaxed text-[#5f5448]">
                  <p className="font-medium text-[#2f4170]">{selectedSize.fit}</p>
                  <p>{selectedSize.widthCm} wide{size === "threshold" && " when straight"}{selectedSize.depthCm && ` · ${selectedSize.depthCm} deep`} · {selectedSize.heightCm} high</p>
                  {selectedSize.bedLimit ? (
                    <a href="#sizes" className="inline-flex min-h-11 items-center gap-1 font-medium text-[#2f4170] underline underline-offset-4">Check your bed size <ArrowDown size={13} aria-hidden="true" /></a>
                  ) : <p>{selectedSize.tagline}</p>}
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
                  <p className="text-xs text-[#5f5448]">Your choice of breed is included in the format price and is made to your specification.</p>
                  {breed === otherBreed && (
                    <label className="space-y-2 text-sm font-medium">
                      <span>Breed note <span className="font-normal">(optional)</span></span>
                      <input value={breedNote} onChange={(event) => setBreedNote(event.target.value)} maxLength={160} className={field} placeholder="e.g. Wire-haired Vizsla" />
                    </label>
                  )}
                </div>
              )}

              <div className="min-w-0">
                <NameCheckbox checked={personalised} onChange={setPersonalised}>Personalise with your pet&apos;s name</NameCheckbox>
                {personalised && (
                  <div className="mt-2">
                    <label className="block space-y-1.5 text-sm font-medium">
                      <span>Preview your pet’s name <span className="font-normal">(optional)</span></span>
                      <input
                        maxLength={MAX_PET_NAME_LENGTH}
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        className={field}
                        placeholder={`e.g. ${selectedDesign.samplePetName}`}
                        autoComplete="off"
                      />
                    </label>
                    <p className="mt-2 text-xs text-[#5f5448]">You can enter or edit the name in your bag.</p>
                    {petName && (
                      <div className="mt-4 flex flex-wrap items-center gap-2 lg:hidden">
                        <p className={`${smallLabel} text-[#5f5448]`}>Plaque preview</p>
                        <NamePlaque design={selectedDesign} name={petName} />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <p className="border-y border-[#d8d0c1] py-3 text-xs leading-relaxed text-[#5f5448]">{personalisationTerms}</p>
              <div>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <p className="flex flex-wrap items-baseline gap-x-2" aria-live="polite">
                    <span className="font-display text-3xl leading-none">{formatGbp(selectedSize.pricePence + (personalised ? PERSONALISATION_FEE_PENCE : 0))}</span>
                    {personalised && <span className="text-xs text-[#514638]">inc. {nameFee} personalisation</span>}
                  </p>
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
