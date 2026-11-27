"use client";

import { useState } from "react";
import { ArrowUp, Check } from "lucide-react";
import { BED_FORMATS, COMPANY_INFO, PETS_SIZES, type SizeSpec } from "@/data/pets-shop";
import { field, heading, PriceNotes, smallLabel } from "./shop-details";

function fits(size: SizeSpec, width: number, depth: number) {
  return size.bedLimit && width <= size.bedLimit.widthCm && depth <= size.bedLimit.depthCm;
}

export default function BedFitHelper() {
  const [width, setWidth] = useState("");
  const [depth, setDepth] = useState("");
  const [includeBowls, setIncludeBowls] = useState(false);
  const bedWidth = Number(width);
  const bedDepth = Number(depth);
  const measured = bedWidth > 0 && bedDepth > 0;
  const standardFit = measured
    ? (["compact", "alcove"] as const).find((size) => fits(PETS_SIZES[size], bedWidth, bedDepth))
    : undefined;
  const recommendation = standardFit && includeBowls ? "suite" : standardFit;

  return (
    <section id="sizes" className="scroll-mt-16 border-y border-[#d8d0c1] bg-[#faf7f1] py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-12">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
          <div>
            <h2 className={heading}>Formats &amp; <em className="italic text-[#2f4170]">fit.</em></h2>
            <p className="mt-4 max-w-lg leading-relaxed text-[#5f5448]">Measure the bed you already have at its widest and deepest points, including bolsters.</p>
          </div>
          <div className="border-y border-[#d8d0c1] py-4">
            <div className="grid grid-cols-2 gap-4">
              <label className="space-y-2 text-sm font-medium">
                <span>Bed width (cm)</span>
                <input className={field} type="number" inputMode="decimal" min="0.1" step="any" placeholder="e.g. 90" value={width} onChange={(event) => setWidth(event.target.value)} />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Bed depth (cm)</span>
                <input className={field} type="number" inputMode="decimal" min="0.1" step="any" placeholder="e.g. 65" value={depth} onChange={(event) => setDepth(event.target.value)} />
              </label>
            </div>
            <label className="mt-3 flex min-h-9 items-center gap-2 text-sm">
              <input type="checkbox" checked={includeBowls} onChange={(event) => setIncludeBowls(event.target.checked)} className="size-4 accent-[#2f4170]" />
              I’d like space for bowls
            </label>
            <p role="status" className="mt-3 min-h-5 text-sm font-medium text-[#2f4170]">
              {!measured && "Enter both measurements to check your fit."}
              {recommendation && `${PETS_SIZES[recommendation].name} fits ${includeBowls ? "your bed and leaves space for the bowl tray" : "your bed with the smallest footprint"}.`}
              {measured && !recommendation && <>Your bed exceeds our standard sizes. Email <a href={`mailto:${COMPANY_INFO.supportEmail}`} className="underline underline-offset-4">{COMPANY_INFO.supportEmail}</a>.</>}
            </p>
          </div>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-3">
          {BED_FORMATS.map((id) => {
            const size = PETS_SIZES[id];
            const best = recommendation === id;
            const willFit = measured && fits(size, bedWidth, bedDepth);
            return (
              <article key={id} className={`border p-4 sm:p-5 ${best ? "border-[#2f4170] bg-[#eeedf1]" : "border-[#d8d0c1] bg-[#f5f0e7]"}`}>
                <div className="flex min-h-7 items-center gap-2 text-[#2f4170]">
                  {willFit && <Check size={15} aria-hidden="true" />}
                  <span className={smallLabel}>{best ? "Best fit" : measured ? (willFit ? "Also fits" : "Exceeds bed limit") : size.tagline}</span>
                </div>
                <h3 className="mt-2 font-display text-3xl font-light">{size.name}</h3>
                <p className="mt-2 text-sm font-medium">{size.fit}</p>
                <p className="mt-2 text-xs leading-relaxed text-[#5f5448]">{size.widthCm} W · {size.depthCm} D · {size.heightCm} H</p>
                <p className="mt-4 font-display text-2xl">{size.priceDisplay}</p>
                <PriceNotes />
              </article>
            );
          })}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {(["pantry", "threshold"] as const).map((id) => {
            const size = PETS_SIZES[id];
            return (
              <article key={id} className="border border-[#d8d0c1] bg-[#f5f0e7] p-4 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-3xl font-light">{size.name}</h3>
                  <p className="font-display text-2xl">{size.priceDisplay}</p>
                </div>
                <p className="mt-2 text-sm font-medium text-[#2f4170]">{size.fit}</p>
                <p className="mt-1 text-sm leading-relaxed text-[#514638]">{size.tagline}</p>
                <p className="mt-2 text-xs leading-relaxed text-[#5f5448]">{size.widthCm}{id === "threshold" ? " when straight" : ` W · ${size.depthCm} D`} · {size.heightCm} H</p>
                <div className="mt-2"><PriceNotes /></div>
              </article>
            );
          })}
        </div>
        <a href="#collection" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#2f4170] underline underline-offset-4">
          Back to designs <ArrowUp size={15} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
