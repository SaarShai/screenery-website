"use client";

import { useState } from "react";
import Image from "next/image";
import { usePrefersStill } from "@/lib/use-prefers-still";

const features = [
  {
    number: "01", label: "Felt layers", title: "24 mm PET felt in two layers",
    description: "Two bonded 12 mm layers, printed on both faces. Solid felt wall with no stuffing.",
    x: 829, y: 368, markerX: 955, markerY: 404, detail: "edge",
  },
  {
    number: "02", label: "Corner hinges", title: "Two grooved corner hinges",
    description: "Unfolds as one piece and stands around the bed with no tools or brackets.",
    x: 436, y: 399, markerX: 310, markerY: 365, detail: "corner",
  },
  {
    number: "03", label: "Slot-in toppers", title: "Three slot-in toppers",
    description: "Perpendicular felt toppers slot onto the top edge wherever you place them.",
    x: 1205, y: 424, markerX: 1340, markerY: 395, detail: "toppers",
  },
  {
    number: "04", label: "Bevelled edges", title: "6 mm bevelled edges",
    description: "Clean 45° bevel on each 12 mm layer along the sculpted top and side edges.",
    x: 698, y: 203, markerX: 636, markerY: 96, detail: "edge",
  },
];

const details = [
  { id: "edge", alt: "Top edge showing two bonded 12 mm PET felt layers with a 6 mm bevel on each", caption: "24 mm bonded felt wall with 6 mm bevels" },
  { id: "corner", alt: "Close-up of a grooved, rounded felt hinge", caption: "Grooved felt corner hinge" },
  { id: "toppers", alt: "One topper slots onto the top edge. Two sit beside it.", caption: "Three slot-in toppers per set" },
];

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4170]";

export default function ConstructionDiagram() {
  const [active, setActive] = useState(0);
  const still = usePrefersStill();
  const feature = features[active];
  const motion = still ? "" : "transition-colors duration-200";

  return (
    <div className="mt-10 md:mt-14">
      <div className="grid gap-5 md:grid-cols-12 md:items-center md:gap-8">
        <div className="relative aspect-[3/2] bg-[#ece5d8] md:col-span-8" role="group" aria-label="Construction diagram">
          <Image src="/pets/hotel/bespoke-toile-alcove.jpg" alt="Toile de Jouy Alcove showing the back panel, corner hinges and three toppers" fill
            sizes="(min-width: 1280px) 780px, (min-width: 768px) 66vw, 100vw" className="object-cover" />
          <svg viewBox="0 0 1536 1024" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
            {features.map(({ number, x, y, markerX, markerY }, index) => (
              <g key={number} stroke={index === active ? "#2f4170" : "#f5f0e7"}>
                <line x1={x} y1={y} x2={markerX} y2={markerY} strokeWidth="1.25" vectorEffect="non-scaling-stroke" className={motion} />
                <circle cx={x} cy={y} r="10" fill={index === active ? "#2f4170" : "#716a5e"} stroke="#f5f0e7" vectorEffect="non-scaling-stroke" className={motion} />
              </g>
            ))}
          </svg>
          {features.map(({ number, title, markerX, markerY }, index) => (
            <button key={number} type="button" aria-label={`${number} · ${title}`} aria-pressed={index === active} aria-controls="construction-feature"
              onClick={() => setActive(index)} onFocus={() => setActive(index)}
              style={{ left: `${markerX / 1536 * 100}%`, top: `${markerY / 1024 * 100}%` }}
              className={`absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${focus}`}>
              <span className={`grid size-7 place-items-center rounded-full border text-[11px] font-medium tabular-nums md:size-8 ${motion} ${index === active
                ? "border-[#f5f0e7] bg-[#2f4170] text-[#faf7f1]"
                : "border-[#2f4170] bg-[#faf7f1] text-[#2f4170]"}`}>{number}</span>
            </button>
          ))}
        </div>

        <div className="md:col-span-4">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-1 lg:grid-cols-2" role="group" aria-label="Explore construction details">
            {features.map(({ number, label }, index) => (
              <button key={number} type="button" aria-pressed={index === active} aria-controls="construction-feature" onClick={() => setActive(index)}
                className={`flex min-h-11 items-center gap-2 border px-2.5 py-2 text-left text-[12px] ${focus} ${motion} ${index === active
                  ? "border-[#2f4170] bg-[#2f4170] text-[#faf7f1]"
                  : "border-[#c4b7a4] text-[#47423a] hover:border-[#2f4170] hover:text-[#2f4170]"}`}>
                <span className="font-medium tabular-nums">{number}</span> {label}
              </button>
            ))}
          </div>
          <div id="construction-feature" aria-live="polite" className="mt-5 min-h-[116px] border-t border-[#d8d0c1] pt-4 lg:min-h-[140px]">
            <h3 className="font-display text-[24px] leading-tight text-[#2f4170]">{feature.title}</h3>
            <p className="mt-2 text-[14px] leading-[1.7] text-[#47423a]">{feature.description}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 md:mt-9 md:grid-cols-3 md:gap-6">
        {details.map(({ id, alt, caption }) => (
          <figure key={id} className={id === "edge" ? "col-span-2 md:col-span-1" : undefined}>
            <Image src={`/pets/hotel/detail-${id}-toile.jpg`} alt={alt} width={1448} height={1086}
              sizes={id === "edge" ? "(min-width: 768px) 33vw, 100vw" : "(min-width: 768px) 33vw, 50vw"}
              style={{ transition: still ? "none" : "outline-color 200ms ease-out" }}
              className={`w-full object-cover outline-2 outline-offset-2 md:aspect-[4/5] ${id === "edge" ? "aspect-[4/3]" : "aspect-square"} ${id === feature.detail ? "outline-[#2f4170]" : "outline-transparent"}`} />
            <figcaption className={`mt-3 text-[11px] uppercase tracking-[0.12em] ${id === feature.detail ? "text-[#2f4170]" : "text-[#716a5e]"}`}>{caption}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
