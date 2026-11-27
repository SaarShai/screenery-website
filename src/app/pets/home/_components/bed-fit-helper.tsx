"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUp, Check } from "lucide-react";
import { COMPANY_INFO, PETS_SIZES, SIZE_ORDER, type SizeId, type SizeSpec } from "@/data/pets-shop";

const FORMAT_PHOTOS: Record<SizeId, { src: string; alt: string }> = {
  alcove: {
    src: "/pets/home/catalog/ornamental/20-toile-alcove.jpg",
    alt: "Blue-and-cream Toile de Jouy Alcove surround around a pet bed",
  },
  suite: {
    src: "/pets/home/catalog/ornamental/21-chinoiserie-suite.jpg",
    alt: "Sage-green Chinoiserie Suite surround around a pet bed and two bowls",
  },
  compact: {
    src: "/pets/home/catalog/final/35-library-cat-alcove.jpg",
    alt: "Library Cat Compact surround sized for cats and small dogs",
  },
  pantry: {
    src: "/pets/home/catalog/ornamental/24-modern-graphic-pantry.jpg",
    alt: "Modern Graphic Pantry feeding surround with a pill-shaped lift cutout and two bowls",
  },
  threshold: {
    src: "/pets/home/catalog/ornamental/22-linocut-divider.jpg",
    alt: "Freestanding Linocut Block Print Divider showing four hinged felt panels",
  },
};

const dimensionInput = "min-h-11 w-full min-w-0 border border-[#b8ac99] bg-[#faf7f1] px-3 text-[16px] tabular-nums focus-visible:outline-2 focus-visible:outline-[#2f4170]";

function fits(size: SizeSpec, width: number, depth: number) {
  if (!size.bedLimit) return false;
  const longSide = Math.max(width, depth);
  const shortSide = Math.min(width, depth);
  return longSide <= size.bedLimit.widthCm && shortSide <= size.bedLimit.depthCm;
}

export default function BedFitHelper() {
  const [width, setWidth] = useState("");
  const [depth, setDepth] = useState("");
  const [includeBowls, setIncludeBowls] = useState(false);
  const bedWidth = Number(width);
  const bedDepth = Number(depth);
  const measured = Number.isFinite(bedWidth) && Number.isFinite(bedDepth) && bedWidth > 0 && bedDepth > 0;
  const standardFit = measured
    ? (["compact", "alcove"] as const).find((size) => fits(PETS_SIZES[size], bedWidth, bedDepth))
    : undefined;
  const recommendation = standardFit && includeBowls ? "suite" : standardFit;

  return (
    <section id="sizes" className="scroll-mt-16 border-y border-[#d8d0c1] bg-[#faf7f1] py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-12">
        <div className="max-w-2xl">
          <h2 className="font-display text-[34px] leading-[1.05] font-light tracking-[-0.01em] md:text-[52px]">
            Formats and fit
          </h2>
          <p className="mt-4 text-[15px] leading-[1.7] text-[#47423a]">
            All prices include UK VAT and free tracked mainland GB delivery.
          </p>
        </div>

        <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-2 md:gap-16">
          {SIZE_ORDER.map((id) => {
            const size = PETS_SIZES[id];
            const photo = FORMAT_PHOTOS[id];
            const best = recommendation === id;
            const willFit = measured && Boolean(size.bedLimit) && fits(size, bedWidth, bedDepth);
            return (
              <article key={id} className={best ? "outline-2 outline-offset-8 outline-[#2f4170]" : undefined}>
                <figure>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={1600}
                    height={1067}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="aspect-[3/2] w-full bg-[#ece5d8] object-cover"
                  />
                </figure>
                <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-b border-[#d8d0c1] pb-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display text-[30px] leading-tight font-light md:text-[36px]">{size.name}</h3>
                    {best && (
                      <span className="inline-flex items-center gap-1 border border-[#2f4170] bg-[#2f4170] px-2 py-0.5 text-[10px] font-medium tracking-[0.12em] text-[#faf7f1] uppercase">
                        <Check size={12} aria-hidden="true" /> Best fit
                      </span>
                    )}
                    {!best && willFit && (
                      <span className="inline-flex items-center gap-1 border border-[#2f4170]/40 px-2 py-0.5 text-[10px] font-medium tracking-[0.12em] text-[#2f4170] uppercase">
                        <Check size={12} aria-hidden="true" /> Also fits
                      </span>
                    )}
                  </div>
                  <p className="flex flex-wrap items-baseline gap-2 whitespace-nowrap">
                    <span className="font-display text-[22px] font-light tabular-nums">{size.priceDisplay}</span>
                    {size.compareAtDisplay && (
                      <span className="text-[13px] text-[#716a5e] line-through tabular-nums">
                        <span className="sr-only">Was </span>{size.compareAtDisplay}
                      </span>
                    )}
                    {size.discountLabel && (
                      <span className="border border-[#2f4170]/30 bg-[#eeedf1] px-1.5 py-0.5 text-[10px] font-medium tracking-[0.08em] text-[#2f4170] uppercase">
                        {size.discountLabel}
                      </span>
                    )}
                  </p>
                </div>
                <p className="mt-4 text-[15px] leading-[1.7] text-[#47423a]">{size.tagline}</p>
                <dl className="mt-5 grid grid-cols-[minmax(4.5rem,1fr)_3fr] gap-x-6 gap-y-2.5 text-[13px]">
                  <dt className="text-[11px] tracking-[0.14em] text-[#716a5e] uppercase">Width</dt>
                  <dd>{id === "threshold" ? `${size.widthCm} when straight` : size.widthCm}</dd>
                  {size.depthCm && (
                    <>
                      <dt className="text-[11px] tracking-[0.14em] text-[#716a5e] uppercase">Depth</dt>
                      <dd>{size.depthCm}</dd>
                    </>
                  )}
                  <dt className="text-[11px] tracking-[0.14em] text-[#716a5e] uppercase">Height</dt>
                  <dd>{size.heightCm}</dd>
                  <dt className="text-[11px] tracking-[0.14em] text-[#716a5e] uppercase">{id === "threshold" ? "Placement" : "Fits"}</dt>
                  <dd>{size.fit}</dd>
                </dl>
              </article>
            );
          })}
        </div>

        <section
          id="bed-fit"
          aria-labelledby="bed-fit-heading"
          className="mt-12 grid gap-5 scroll-mt-20 border-y border-[#d8d0c1] bg-[#f5f0e7] px-4 py-6 md:mt-16 md:grid-cols-2 md:gap-x-10 md:px-8"
        >
          <div className="md:col-span-2">
            <h3 id="bed-fit-heading" className="font-display text-[26px] leading-tight font-light md:text-[30px]">
              Check your existing pet bed
            </h3>
            <p className="mt-1 text-[13px] text-[#5f5448]">
              Measure the bed you already have at its widest and deepest points, including bolsters.
            </p>
          </div>
          <div>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-2 text-[13px] font-medium text-[#47423a]">
                Bed width (cm)
                <input
                  type="number"
                  inputMode="decimal"
                  min="0.1"
                  step="any"
                  placeholder="e.g. 90"
                  value={width}
                  onChange={(event) => setWidth(event.target.value)}
                  className={dimensionInput}
                />
              </label>
              <label className="grid gap-2 text-[13px] font-medium text-[#47423a]">
                Bed depth (cm)
                <input
                  type="number"
                  inputMode="decimal"
                  min="0.1"
                  step="any"
                  placeholder="e.g. 65"
                  value={depth}
                  onChange={(event) => setDepth(event.target.value)}
                  className={dimensionInput}
                />
              </label>
            </div>
            <label className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-3 text-[13px] leading-snug text-[#47423a]">
              <input
                type="checkbox"
                checked={includeBowls}
                onChange={(event) => setIncludeBowls(event.target.checked)}
                className="size-5 shrink-0 accent-[#2f4170] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4170]"
              />
              Include space inside for water and food bowls
            </label>
          </div>

          <div className="flex flex-col justify-between border-t border-[#d8d0c1] pt-4 md:border-t-0 md:pt-0">
            <div role="status" aria-atomic="true" className="text-[14px] leading-[1.65] text-[#47423a]">
              {!measured && <p>Enter the bed’s width and depth in centimetres to check the fit.</p>}
              {recommendation && (
                <p>
                  <strong className="font-medium text-[#2f4170]">
                    {PETS_SIZES[recommendation].name} ({PETS_SIZES[recommendation].priceDisplay}).
                  </strong>{" "}
                  Fits {includeBowls ? "your bed and leaves space inside for a 40 × 50 cm bowl tray." : "your bed with the smallest footprint."}
                </p>
              )}
              {measured && !recommendation && (
                <p>
                  Larger than our standard sizes. Email{" "}
                  <a href={`mailto:${COMPANY_INFO.supportEmail}`} className="font-medium text-[#2f4170] underline underline-offset-4">
                    {COMPANY_INFO.supportEmail}
                  </a>{" "}
                  to check fit.
                </p>
              )}
            </div>
            <a href="#collection" className="mt-3 inline-flex min-h-11 items-center gap-2 text-[12px] tracking-[0.16em] text-[#2f4170] uppercase underline underline-offset-[6px] hover:text-[#1b1915]">
              Back to designs <ArrowUp size={14} aria-hidden="true" />
            </a>
          </div>
        </section>
      </div>
    </section>
  );
}
