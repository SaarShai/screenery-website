"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { PETS_SIZES, SHOP_COPY, type ShopDesign, type SizeId } from "@/data/pets-shop";
import { field, smallLabel } from "./shop-details";

/** The selected catalog design and size are the inputs for the approved FeltViewer.
 * Replace the footprint panel with FeltViewer when it can consume those inputs.
 */
export interface FeltEngineSlotProps {
  design: ShopDesign;
  size: SizeId;
  petName?: string;
}

const views = [
  ["studio", "Studio view"],
  ["room", "In a room"],
  ["name", "Name detail"],
  ["plan", "3D & bed fit preview"],
] as const;

const beds = [
  { name: "Orthopaedic bolster bed", width: 85, depth: 65, radius: 10 },
  { name: "Round cat / small-dog cushion", width: 45, depth: 45, radius: 23 },
  { name: "Sofa mattress", width: 100, depth: 70, radius: 4 },
];

export function NamePlaque({ design, name }: { design: ShopDesign; name: string }) {
  return (
    <span
      className="inline-grid min-h-14 max-w-full min-w-28 place-items-center rounded-[45%] border border-current px-2 py-1.5 shadow-[inset_0_0_0_2px_#ffffff50,0_3px_10px_#1a17142b]"
      style={{ backgroundColor: design.plaqueBgHex, color: design.inkHex }}
    >
      <span className="grid min-h-9 w-full place-items-center rounded-[45%] border border-dashed border-current/55 px-3 py-1 text-center font-display text-xl leading-tight break-all italic sm:text-2xl">
        {name || <span className="sr-only">Blank name plaque</span>}
      </span>
    </span>
  );
}

function Footprint({ size }: { size: SizeId }) {
  const [bedIndex, setBedIndex] = useState(0);
  const labelId = useId();
  const bed = beds[bedIndex];
  const spec = PETS_SIZES[size];
  const width = Number(spec.widthCm.match(/\d+/)?.[0]);
  const depth = Number(spec.depthCm.match(/\d+/)?.[0]);
  const suite = size === "suite";
  const fits = bed.width <= spec.maxBedWidthCm && bed.depth <= spec.maxBedDepthCm;
  const left = (194 - width) / 2;
  const top = 14;
  const panel = 2.4;
  const bedX = left + (width - (suite ? 46 : 0) - bed.width) / 2;
  const bedY = top + 6;
  const trayX = left + width - 44;

  return (
    <div className="flex min-h-0 flex-col gap-3 bg-[#ece5d8] p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-1 text-[#2f4170]">
        <p className={smallLabel}>Scaled floor plan</p>
        <p className="text-xs">{spec.name} · top view</p>
      </div>
      <svg viewBox="0 0 194 99" role="img" aria-labelledby={labelId} className="w-full bg-[#faf7f1]">
        <title id={labelId}>{spec.name}, {width} cm wide and {depth} cm deep, around a {bed.width} by {bed.depth} cm {bed.name.toLowerCase()}{suite ? " and a 40 by 50 cm bowl tray" : ""}</title>
        <path d={`M ${left} 5.5 V 10 M ${left} 7.75 H ${left + width} M ${left + width} 5.5 V 10`} fill="none" stroke="#8b7355" strokeWidth=".35" />
        <rect x={97 - 12} y="4.75" width="24" height="6" fill="#faf7f1" />
        <text x="97" y="9.1" textAnchor="middle" fill="#574a3a" fontSize="3.8">{width} cm</text>
        <path d={`M ${left} ${top + depth} V ${top} H ${left + width} V ${top + depth} H ${left + width - panel} V ${top + panel} H ${left + panel} V ${top + depth} Z`} fill="#2f4170" />
        <rect x={bedX} y={bedY} width={bed.width} height={bed.depth} rx={bed.radius} fill={fits ? "#e5d8c3" : "#f4e3d6"} fillOpacity=".84" stroke={fits ? "#8b7355" : "#982f26"} strokeWidth=".5" />
        {bedIndex === 0 && <rect x={bedX + 8} y={bedY + 8} width={bed.width - 16} height={bed.depth - 16} rx="6" fill="none" stroke="#8b7355" strokeWidth=".45" />}
        <text x={bedX + bed.width / 2} y={bedY + bed.depth / 2} textAnchor="middle" dominantBaseline="middle" fill="#45382b" fontSize="4">{bed.width} × {bed.depth} cm</text>
        {suite && (
          <g>
            <rect x={trayX} y={bedY} width="40" height="50" rx="2" fill="#e8eaf0" stroke="#596788" strokeWidth=".5" />
            <circle cx={trayX + 20} cy={bedY + 13} r="7" fill="none" stroke="#596788" strokeWidth=".5" />
            <circle cx={trayX + 20} cy={bedY + 30} r="7" fill="none" stroke="#596788" strokeWidth=".5" />
            <text x={trayX + 20} y={bedY + 45} textAnchor="middle" fill="#2f4170" fontSize="3.5">40 × 50 cm</text>
          </g>
        )}
      </svg>
      <label className="space-y-1.5 text-sm font-medium">
        <span>Example bed type</span>
        <select className={field} value={bedIndex} onChange={(event) => setBedIndex(Number(event.target.value))}>
          {beds.map((example, index) => <option key={example.name} value={index}>{example.name}</option>)}
        </select>
      </label>
      <p role="status" className="text-xs leading-relaxed text-[#514638]">
        {fits ? "This example fits. The bed can extend through the open front." : "This example exceeds the recommended bed dimensions for this size."} {" "}
        <a href="#sizes" className="font-medium text-[#2f4170] underline underline-offset-2">Check your own bed.</a>
      </p>
    </div>
  );
}

export default function FeltEngineSlot({ design, size, petName = "" }: FeltEngineSlotProps) {
  const [view, setView] = useState<(typeof views)[number][0]>("studio");
  const studioImage = design.images[size] ?? design.images.alcove;
  const roomImage = design.id === "chinoiserie" ? "/pets/hotel/room-chinoiserie-suite.jpg" : design.images.room;
  const nameImage = design.id === "chinoiserie" ? "/pets/home/name-chinoiserie.jpg" : "/pets/hotel/name-toppers-toile.jpg";
  const source = view === "room" ? roomImage ?? "/pets/home/room-toile.jpg" : view === "name" ? nameImage : studioImage;
  const alt = view === "room"
    ? `${roomImage ? design.name : "Toile de Jouy"} surround in a furnished room`
    : view === "name" ? "Close-up reference of a printed felt topper and its name plaque" : `${design.name} surround, studio visualisation`;
  const studioReference = size === "compact" && !design.images.compact
    ? "Alcove reference shown. Check the floor plan for Compact dimensions. "
    : design.isPlaceholder ? "Collection artwork preview. Check the floor plan for the selected size. " : "";

  return (
    <div>
      <div className="grid grid-cols-2 gap-px border border-[#d8d0c1] bg-[#d8d0c1] sm:grid-cols-4" role="group" aria-label="Product preview">
        {views.map(([id, label]) => (
          <button
            type="button"
            key={id}
            aria-pressed={view === id}
            onClick={() => setView(id)}
            className="min-h-11 bg-[#faf7f1] px-2 py-2 text-xs font-medium text-[#443b30] hover:bg-[#ece5d8] aria-pressed:bg-[#2f4170] aria-pressed:text-[#faf7f1]"
          >
            {label}
          </button>
        ))}
      </div>
      {view === "plan" ? <Footprint size={size} /> : (
        <figure>
          <div className="relative aspect-[3/2] overflow-hidden bg-[#ece5d8]">
            <Image src={source} alt={alt} fill sizes="(min-width: 1024px) 52vw, (min-width: 640px) 90vw, 100vw" className="object-cover" />
            {view !== "room" && (
              <div className="absolute right-3 bottom-3 max-w-[calc(100%-1.5rem)] text-right sm:right-5 sm:bottom-5">
                <p className="mb-1 inline-block bg-[#faf7f1] px-2 py-1 text-[11px] font-medium text-[#473d31]">Your plaque preview</p>
                <div><NamePlaque design={design} name={petName} /></div>
              </div>
            )}
          </div>
          <figcaption className="mt-3 text-xs leading-relaxed text-[#5f5448]">
            {view === "studio" && studioReference}
            {view === "room" && (roomImage ? "Room reference. Surround sizes may vary. " : "Toile de Jouy room reference. This design’s room view is coming. ")}
            {view === "name" && design.id !== "chinoiserie" && "Toile de Jouy detail shown for reference. "}
            {SHOP_COPY.visualisationNote}
          </figcaption>
        </figure>
      )}
    </div>
  );
}
