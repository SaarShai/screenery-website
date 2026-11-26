"use client";

import { useState } from "react";
import data from "@/data/pets-hotel.json";
import { enquireBedSize } from "@/lib/enquiry";

const dimensionInput = "min-h-11 w-full min-w-0 border border-[#b8ac99] bg-[#faf7f1] px-3 text-[16px] tabular-nums focus-visible:outline-2 focus-visible:outline-[#2f4170]";
const alcove = `The Alcove (from ${data.price.alcove} ex VAT)`;
const suite = `The Suite (from ${data.price.suite} ex VAT)`;

export default function BedFitChecker() {
  const [width, setWidth] = useState("");
  const [depth, setDepth] = useState("");
  const [bowls, setBowls] = useState(false);
  const w = Number(width);
  const d = Number(depth);
  const measured = Number.isFinite(w) && Number.isFinite(d) && w > 0 && d > 0;
  const standard = Math.max(w, d) <= 105 && Math.min(w, d) <= 75;

  return (
    <section id="bed-fit" aria-labelledby="bed-fit-heading" className="mt-10 grid gap-5 border-y border-[#d8d0c1] bg-[#f5f0e7] px-4 py-6 md:mt-14 md:grid-cols-2 md:gap-x-10 md:px-8">
      <h3 id="bed-fit-heading" className="font-display text-[26px] leading-tight md:col-span-2 md:text-[30px]">Check your hotel&apos;s existing pet beds</h3>
      <div>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-2 text-[13px] font-medium text-[#47423a]">Bed width (cm)
            <input type="number" inputMode="decimal" min="0" step="any" value={width} onChange={(event) => setWidth(event.target.value)} className={dimensionInput} />
          </label>
          <label className="grid gap-2 text-[13px] font-medium text-[#47423a]">Bed depth (cm)
            <input type="number" inputMode="decimal" min="0" step="any" value={depth} onChange={(event) => setDepth(event.target.value)} className={dimensionInput} />
          </label>
        </div>
        <label className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-3 text-[13px] leading-snug text-[#47423a]">
          <input type="checkbox" checked={bowls} onChange={(event) => setBowls(event.target.checked)}
            className="size-5 shrink-0 accent-[#2f4170] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4170]" />
          Include space inside for water &amp; food bowls
        </label>
      </div>

      <div className="border-t border-[#d8d0c1] pt-4 md:border-t-0 md:pt-0">
        <div role="status" aria-atomic="true" className="text-[14px] leading-[1.65] text-[#47423a]">
          {!measured ? <p>Enter the bed’s width and depth in centimetres to check the fit.</p>
            : !standard ? <p><strong className="font-medium text-[#2f4170]">Bespoke sizing.</strong> Larger than standard. Send us this bed size and we will confirm custom dimensions on your quote.</p>
            : bowls ? <p><strong className="font-medium text-[#2f4170]">{suite}.</strong> Fits a bed up to 105 × 75 cm plus a 40 × 50 cm bowl tray.</p>
            : <p><strong className="font-medium text-[#2f4170]">{alcove}</strong> fits your bed. Choose {suite} if you’d also like to frame bowls and a toy inside.</p>}
        </div>
        <button type="button" disabled={!measured} onClick={() => enquireBedSize(w, d, bowls)}
          className="mt-2 min-h-11 text-left text-[12px] uppercase tracking-[0.16em] text-[#2f4170] underline underline-offset-[6px] hover:text-[#1b1915] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4170] disabled:text-[#716a5e] disabled:no-underline">
          Add bed size to quote <span aria-hidden="true">›</span>
        </button>
      </div>
    </section>
  );
}
