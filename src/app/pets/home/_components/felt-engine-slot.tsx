"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { roomImage as findRoom } from "@/data/pets-rooms";
import { FORMAT_REFERENCE_IMAGES, PETS_SIZES, SHOP_COPY, getColorway, getFormatImage, type ShopColorway, type ShopDesign, type SizeId } from "@/data/pets-shop";
import { field, smallLabel } from "./shop-details";

/** The selected catalog design and size are the inputs for the approved FeltViewer.
 * Replace the footprint panel with FeltViewer when it can consume those inputs.
 */
export interface FeltEngineSlotProps {
  design: ShopDesign;
  size: SizeId;
  personalised: boolean;
  petName?: string;
  breed?: string;
  colorway?: ShopColorway;
}

const views = [
  ["studio", "Studio view"],
  ["room", "In a room"],
  ["name", "Name detail"],
  ["plan", "Floor plan"],
] as const;

const beds = [
  { name: "Orthopaedic bolster bed", width: 85, depth: 65, radius: 10 },
  { name: "Round cat / small-dog cushion", width: 45, depth: 45, radius: 23 },
  { name: "Sofa mattress", width: 100, depth: 70, radius: 4 },
];

export function NamePlaque({ design, name }: { design: ShopDesign; name: string }) {
  const shape = design.id === "patchwork" ? "rounded-sm" : "rounded-[45%]";
  return (
    <span
      className={`inline-grid min-h-14 max-w-full min-w-28 place-items-center border border-current px-2 py-1.5 shadow-[inset_0_0_0_2px_#ffffff50,0_3px_10px_#1a17142b] ${shape}`}
      style={{ backgroundColor: design.plaqueBgHex, color: design.inkHex }}
    >
      <span className={`grid min-h-9 w-full place-items-center border border-dashed border-current/55 px-3 py-1 text-center font-display text-xl leading-tight break-all italic sm:text-2xl ${shape}`}>
        {name || <span className="sr-only">Blank name plaque</span>}
      </span>
    </span>
  );
}

function BedPlan({ size }: { size: SizeId }) {
  const [bedIndex, setBedIndex] = useState(0);
  const labelId = useId();
  const bed = beds[bedIndex];
  const spec = PETS_SIZES[size];
  const width = Number(spec.widthCm.match(/\d+/)?.[0]);
  const depth = Number(spec.depthCm?.match(/\d+/)?.[0]);
  const suite = size === "suite";
  const fits = spec.bedLimit && bed.width <= spec.bedLimit.widthCm && bed.depth <= spec.bedLimit.depthCm;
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

function StructurePlan({ size }: { size: "pantry" | "threshold" }) {
  const labelId = useId();
  const spec = PETS_SIZES[size];
  const pantry = size === "pantry";
  const leafLength = 225 / 4;
  const run = leafLength * Math.cos(Math.PI / 6);
  const rise = leafLength / 2;
  const divider = Array.from({ length: 5 }, (_, index) => [
    (250 - 4 * run) / 2 + index * run, 46 - (index % 2) * rise,
  ]);

  return (
    <figure className="flex flex-col gap-3 bg-[#ece5d8] p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-1 text-[#2f4170]">
        <p className={smallLabel}>Scaled floor plan</p>
        <p className="text-xs">{spec.name} · top view</p>
      </div>
      {pantry ? (
        <svg viewBox="0 0 110 63" role="img" aria-labelledby={labelId} className="w-full bg-[#faf7f1]">
          <title id={labelId}>74 × 35 cm Pantry footprint with splayed wings, shown with a 58 × 36 cm double-bowl tray</title>
          <path d="M 18 7 V 12 M 18 9.5 H 92 M 92 7 V 12 M 94 15 H 99 M 96.5 15 V 50 M 94 50 H 99" stroke="#8b7355" strokeWidth=".35" fill="none" />
          <text x="55" y="7" textAnchor="middle" fontSize="3.8" fill="#514638" className="max-sm:text-[4.5px]">74 cm</text>
          <text x="102" y="32.5" transform="rotate(90 102 32.5)" textAnchor="middle" fontSize="3.8" fill="#514638" className="max-sm:text-[4.5px]">35 cm</text>
          <path d="M 19.2 48.8 L 24.5 16.2 H 85.5 L 90.8 48.8" stroke="#2f4170" strokeWidth="2.4" strokeLinejoin="round" fill="none" />
          <rect x="26" y="19" width="58" height="36" rx="2" fill="#e8eaf0" stroke="#596788" strokeWidth=".5" />
          {[41, 69].map((x) => <circle key={x} cx={x} cy="35" r="9" fill="none" stroke="#596788" strokeWidth=".5" />)}
          <text x="55" y="51" textAnchor="middle" fontSize="3.6" fill="#2f4170" className="max-sm:text-[4.5px]">58 × 36 cm tray</text>
        </svg>
      ) : (
        <svg viewBox="0 0 250 79" role="img" aria-labelledby={labelId} className="w-full bg-[#faf7f1]">
          <title id={labelId}>{spec.name} top view showing four leaves on three alternating hinges and a 225 cm straight span</title>
          <polyline points={divider.map((point) => point.join(",")).join(" ")} stroke="#2f4170" strokeWidth="2.4" strokeLinejoin="round" fill="none" />
          {divider.slice(1, 4).map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.9" fill="#faf7f1" stroke="#2f4170" strokeWidth=".8" />)}
          <path d="M 12.5 54 V 62 M 12.5 58 H 237.5 M 237.5 54 V 62" stroke="#8b7355" strokeWidth=".6" fill="none" />
          <text x="125" y="72" textAnchor="middle" fill="#514638" className="text-[11px] sm:text-[6.5px]">225 cm when straight</text>
        </svg>
      )}
      <figcaption className="text-xs leading-relaxed text-[#514638]">
        {pantry ? "Maximum tray shown. The tray can extend through the open front." : "Example freestanding setup. The width on the floor varies with the angle of the leaves."}
      </figcaption>
    </figure>
  );
}

export default function FeltEngineSlot({ design, size, personalised, petName = "", breed = "", colorway }: FeltEngineSlotProps) {
  const [view, setView] = useState<(typeof views)[number][0]>("studio");
  const studioImage = getFormatImage(design, size, personalised && !petName, breed, colorway?.id);
  const dedicated = personalised && studioImage === design.personalisedImages?.[size];
  const structureReference = studioImage === FORMAT_REFERENCE_IMAGES[size];
  const defaultColorway = !colorway || colorway === getColorway(design);
  const breedPhotos = design.breedImages?.[breed];
  const alcoveRoomImage = colorway?.roomAlcove ?? breedPhotos?.room ?? (defaultColorway ? design.roomImages?.alcove : undefined);
  const residential = design.collection === "novelties"
    ? findRoom(getFormatImage(design, size, false, breed), "home")
    : undefined;
  const formatRoomImage = residential ?? (size === "alcove" ? alcoveRoomImage : defaultColorway ? design.roomImages?.[size] : undefined);
  const roomImage = formatRoomImage ?? alcoveRoomImage ?? design.images.room;
  const formatName = PETS_SIZES[size].name;
  const roomReference = alcoveRoomImage
    ? `Alcove room reference shown for ${formatName}. `
    : roomImage ? "Room reference. Surround sizes may vary. "
    : colorway ? `Alcove studio view shown. A room view for this ${design.colorwayLabel === "Style" ? "style" : "colourway"} is coming. `
    : "Toile de Jouy room reference. This design’s room view is coming. ";
  const nameImage = design.id === "chinoiserie" ? "/pets/home/name-chinoiserie.jpg" : "/pets/hotel/name-toppers-toile.jpg";
  const showNamedPhoto = dedicated && (view === "studio" || view === "name");
  const source = view === "room" ? roomImage ?? colorway?.studioAlcove ?? "/pets/home/room-toile.jpg"
    : view === "name" && !showNamedPhoto && !colorway ? nameImage : studioImage;
  const variant = colorway?.label ?? (breedPhotos && [breedPhotos.alcove, breedPhotos.suite, breedPhotos.room].includes(source) ? breed : undefined);
  const photoName = variant ? `${design.name}, ${variant}` : design.name;
  const alt = view === "room" && (roomImage || !colorway)
    ? `${roomImage ? photoName : "Toile de Jouy"} surround in a furnished room`
    : showNamedPhoto ? `${photoName} surround with ${design.samplePetName} printed on the felt`
    : view === "name" && !colorway ? "Reference image of a printed pet-name plaque"
    : view === "studio" && structureReference ? "Printed PET felt detail" : `${photoName} surround, studio visualisation`;
  const usesAlcoveReference = !dedicated && (!design.images[size] || (size !== "alcove" && studioImage === colorway?.studioAlcove));
  const studioReference = structureReference
    ? "Felt detail reference. See the floor plan for the selected format. "
    : usesAlcoveReference
    ? `Alcove reference shown. Check the floor plan for ${formatName} dimensions. `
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
      {view === "plan" ? (size === "pantry" || size === "threshold" ? <StructurePlan size={size} /> : <BedPlan size={size} />) : (
        <figure>
          <div className="relative aspect-[3/2] overflow-hidden bg-[#ece5d8]">
            <Image src={source} alt={alt} fill sizes="(min-width: 1024px) 52vw, (min-width: 640px) 90vw, 100vw" className="object-cover" />
            {personalised && view !== "room" && !showNamedPhoto && (
              <div className="absolute right-3 bottom-3 max-w-[calc(100%-1.5rem)] text-right sm:right-5 sm:bottom-5">
                <p className="mb-1 inline-block bg-[#faf7f1] px-2 py-1 text-[11px] font-medium text-[#473d31]">{petName ? "Your plaque preview" : `Example personalised preview (${design.samplePetName})`}</p>
                <div><NamePlaque design={design} name={petName || design.samplePetName} /></div>
              </div>
            )}
          </div>
          <figcaption className="mt-3 text-xs leading-relaxed text-[#5f5448]">
            {view === "studio" && studioReference}
            {showNamedPhoto && `Example personalised preview (${design.samplePetName}). `}
            {view === "room" && !formatRoomImage && roomReference}
            {view === "name" && !showNamedPhoto && !colorway && (design.id === "chinoiserie" ? "Chinoiserie room reference with Margot printed on the plaque. " : "Toile de Jouy detail shown for reference. ")}
            {SHOP_COPY.visualisationNote}
          </figcaption>
        </figure>
      )}
    </div>
  );
}
