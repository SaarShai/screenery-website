"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { NameToppersLink } from "./pets-client";

const presets = ["Barnaby", "Margot", "Poppy", "Otis"];
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4170]";

export default function NameTopperPreview() {
  const [value, setValue] = useState(presets[0]);
  const input = useRef<HTMLInputElement>(null);
  const inscription = useRef<SVGTextElement>(null);
  const name = value.trim();
  const fontSize = Math.max(34, 54 - Math.max(0, Array.from(name).length - 7) * 3);

  useLayoutEffect(() => {
    const text = inscription.current;
    if (!text) return;
    let current = true;
    const fit = () => {
      if (!current) return;
      text.removeAttribute("textLength");
      // Wide letters can outgrow the cartouche even at the minimum font size.
      if (text.getComputedTextLength() > 280) text.setAttribute("textLength", "280");
    };
    fit();
    void document.fonts.ready.then(fit);
    return () => { current = false; };
  }, [name]);

  return (
    <div className="grid items-center gap-8 md:grid-cols-12 md:gap-8 lg:gap-12">
      <figure className="md:col-span-6">
        <div className="relative isolate aspect-[4/3] bg-[#ece5d8]">
          <Image src="/pets/hotel/name-toppers-toile.jpg" alt="Three Toile de Jouy songbird toppers. The upright topper reads Biscuit." fill
            sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          <svg viewBox="0 0 1448 1086" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" style={{ mixBlendMode: "multiply" }}>
            <g transform="translate(458 788) rotate(-1.5) scale(1, 0.88)">
              <text ref={inscription} className="font-display italic" textAnchor="middle" dominantBaseline="central"
                fill="#2c3f5f" opacity="0.88" fontSize={fontSize} fontWeight="400" lengthAdjust="spacingAndGlyphs">{name}</text>
            </g>
          </svg>
        </div>
        <figcaption className="mt-3 text-[11px] tracking-[0.12em] uppercase text-[#716a5e]">
          Toile de Jouy name toppers · Shown with Biscuit{name && <> and <span className="break-all">{name}</span></>}
        </figcaption>
      </figure>

      <div className="md:col-span-6 lg:col-span-5 lg:col-start-8">
        <p className="text-[11px] tracking-[0.28em] uppercase text-[#2f4170]">Name toppers</p>
        <h2 className="mt-5 font-display text-[34px] font-light leading-[1.05] md:text-[48px]">Welcome each guest pet by name.</h2>
        <p className="mt-6 text-[16px] leading-[1.8] text-[#47423a]">The pack contains 20 toppers to match your design. Each has a blank space for a guest pet’s name.</p>
        <div className="mt-6 border-y border-[#d8d0c1] py-4">
          <label htmlFor="guest-pet-name" className="text-[14px] font-medium text-[#2f4170]">Preview a guest pet&apos;s name</label>
          <div className="mt-2 flex items-center gap-2">
            <input id="guest-pet-name" ref={input} type="text" value={value} onChange={(event) => setValue(event.target.value)}
              maxLength={16} autoComplete="off" spellCheck={false}
              className={`min-h-11 w-full min-w-0 border border-[#b8ac99] bg-[#faf7f1] px-3 text-[16px] caret-[#2f4170] ${focus}`} />
            <button type="button" aria-label="Clear name" disabled={!value} onClick={() => { setValue(""); input.current?.focus(); }}
              className={`min-h-11 min-w-11 px-2 text-[13px] text-[#2f4170] underline underline-offset-4 disabled:opacity-50 ${focus}`}>Clear</button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Suggested pet names">
            {presets.map((preset) => (
              <button key={preset} type="button" aria-pressed={value === preset} onClick={() => setValue(preset)}
                className={`min-h-11 rounded-full border px-3 text-[13px] ${focus} ${value === preset
                  ? "border-[#2f4170] bg-[#2f4170] text-[#faf7f1]"
                  : "border-[#c4b7a4] text-[#47423a] hover:border-[#2f4170] hover:text-[#2f4170]"}`}>
                {preset}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-4 text-[14px] text-[#716a5e]">Pack of 20 · Price on request</p>
        <NameToppersLink />
      </div>
    </div>
  );
}
