"use client";

import { useState } from "react";
import Image from "next/image";
import { usePrefersStill } from "@/lib/use-prefers-still";

const features = [
  {
    number: "01",
    label: "Felt layers",
    title: "24 mm PET felt in two layers",
    description: "Two bonded 12 mm layers, printed both faces. Solid felt, no stuffing.",
    x: 1408,
    y: 345,
    markerX: 1468,
    markerY: 210,
    detail: "edge",
  },
  {
    number: "02",
    label: "Corner hinges",
    title: "Two grooved corner hinges",
    description: "One hinged piece, freestanding without tools or brackets.",
    x: 485,
    y: 345,
    markerX: 360,
    markerY: 175,
    detail: "corner",
  },
  {
    number: "03",
    label: "Bevelled edges",
    title: "6 mm bevelled edges",
    description: "45° bevel on each layer along the top and sides.",
    x: 752,
    y: 140,
    markerX: 665,
    markerY: 86,
    detail: "edge",
  },
] as const;

const details = [
  {
    id: "edge",
    src: "/pets/hotel/detail-edge-toile.jpg",
    alt: "Top edge showing two bonded 12 mm PET felt layers with a 6 mm bevel on each",
    caption: "24 mm bonded felt · 6 mm bevels",
  },
  {
    id: "corner",
    src: "/pets/hotel/detail-corner-toile.jpg",
    alt: "Close-up of a grooved, rounded felt hinge",
    caption: "Grooved felt hinge",
  },
] as const;

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4170]";

export default function ConstructionDiagram() {
  const [active, setActive] = useState(0);
  const still = usePrefersStill();
  const feature = features[active];
  const motion = still ? "" : "transition-colors duration-200";

  return (
    <div className="mt-10 md:mt-14">
      <div className="grid gap-5 md:grid-cols-12 md:items-center md:gap-8">
        <div className="relative aspect-[3/2] bg-[#f5f0e7] md:col-span-8" role="group" aria-label="Construction diagram">
          <Image
            src="/pets/home/catalog/ornamental/20-toile-alcove.jpg"
            alt="Toile de Jouy Alcove showing the back panel, corner hinges and bevelled top edge"
            fill
            sizes="(min-width: 1280px) 780px, (min-width: 768px) 66vw, 100vw"
            className="object-cover"
          />
          <svg viewBox="0 0 1600 1067" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
            {features.map(({ number, x, y, markerX, markerY }, index) => (
              <g key={number} stroke={index === active ? "#2f4170" : "#f5f0e7"}>
                <line x1={x} y1={y} x2={markerX} y2={markerY} strokeWidth="1.25" vectorEffect="non-scaling-stroke" className={motion} />
                <circle cx={x} cy={y} r="10" fill={index === active ? "#2f4170" : "#716a5e"} stroke="#f5f0e7" vectorEffect="non-scaling-stroke" className={motion} />
              </g>
            ))}
          </svg>
          {features.map(({ number, title, markerX, markerY }, index) => (
            <button
              key={number}
              type="button"
              aria-label={`${number} · ${title}`}
              aria-pressed={index === active}
              aria-controls="construction-feature"
              onClick={() => setActive(index)}
              onFocus={() => setActive(index)}
              style={{ left: `${(markerX / 1600) * 100}%`, top: `${(markerY / 1067) * 100}%` }}
              className={`absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${focus}`}
            >
              <span
                className={`grid size-7 place-items-center rounded-full border text-[11px] font-medium tabular-nums md:size-8 ${motion} ${
                  index === active
                    ? "border-[#f5f0e7] bg-[#2f4170] text-[#faf7f1]"
                    : "border-[#2f4170] bg-[#faf7f1] text-[#2f4170]"
                }`}
              >
                {number}
              </span>
            </button>
          ))}
        </div>

        <div className="md:col-span-4">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-1 lg:grid-cols-2" role="group" aria-label="Explore construction details">
            {features.map(({ number, label }, index) => (
              <button
                key={number}
                type="button"
                aria-pressed={index === active}
                aria-controls="construction-feature"
                onClick={() => setActive(index)}
                className={`flex min-h-11 items-center gap-2 border px-2.5 py-2 text-left text-[12px] ${focus} ${motion} ${
                  index === active
                    ? "border-[#2f4170] bg-[#2f4170] text-[#faf7f1]"
                    : "border-[#c4b7a4] text-[#47423a] hover:border-[#2f4170] hover:text-[#2f4170]"
                }`}
              >
                <span className="font-medium tabular-nums">{number}</span> {label}
              </button>
            ))}
          </div>
          <div id="construction-feature" aria-live="polite" className="mt-5 min-h-[116px] border-t border-[#c6b9a7] pt-4 lg:min-h-[140px]">
            <h3 className="font-display text-[24px] leading-tight text-[#2f4170]">{feature.title}</h3>
            <p className="mt-2 text-[14px] leading-[1.7] text-[#47423a]">{feature.description}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 md:mt-9 md:max-w-3xl md:gap-6">
        {details.map(({ id, src, alt, caption }) => (
          <figure key={id}>
            <Image
              src={src}
              alt={alt}
              width={1448}
              height={1086}
              sizes="(min-width: 896px) 372px, 50vw"
              style={{ transition: still ? "none" : "outline-color 200ms ease-out" }}
              className={`aspect-[4/3] w-full object-cover outline-2 outline-offset-2 ${id === feature.detail ? "outline-[#2f4170]" : "outline-transparent"}`}
            />
            <figcaption className={`mt-3 text-[11px] tracking-[0.12em] uppercase ${id === feature.detail ? "text-[#2f4170]" : "text-[#716a5e]"}`}>
              {caption}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
