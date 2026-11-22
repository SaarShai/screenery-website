"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { BED_SIZE_EVENT, BED_SIZE_PREFIX, enquire, loadDraft, saveDraft } from "@/lib/enquiry";
import data from "@/data/pets-hotel.json";

export type Model = keyof typeof data.models;
export type Design = {
  id: string;
  name: string;
  text: string;
  suits: string;
  images?: Partial<Record<Model, string>>;
  badge?: string;
};
const modelIds = Object.keys(data.models) as Model[];
const multipleFormats = "Multiple formats";

export function Designs({ designs }: { designs: Design[] }) {
  const [models, setModels] = useState<Record<string, Model>>({});
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-10 gap-y-14 mt-12 md:mt-16 border-t border-[#d8d0c1] pt-10 md:pt-12">
      <style>{"@keyframes pets-swap{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:no-preference){.pets-swap{animation:pets-swap .45s ease}}"}</style>
      {designs.map((d) => {
        const m = models[d.id] ?? "alcove";
        const format = data.models[m];
        const designImage = d.images?.[m];
        const formStudy = !designImage && (m === "pantry" || m === "threshold");
        return (
          <article key={d.id} className="flex flex-col">
            <div className="relative overflow-hidden bg-[#ece5d8]">
              <Image key={m} src={designImage ?? format.defaultImage} alt={designImage ? `${d.name} ${format.shortLabel} render` : format.defaultImageAlt} width={1536} height={1024}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="pets-swap w-full aspect-[3/2] object-cover" />
              {formStudy && (
                <p className="absolute bottom-2 left-2 right-2 w-fit bg-[#faf7f1] px-2.5 py-1.5 text-[12px] leading-snug text-[#2f4170]">
                  3D form study · Applied in {d.name}
                  {format.defaultImageNote && <span className="block text-[#716a5e]">{format.defaultImageNote}</span>}
                </p>
              )}
            </div>
            <h3 className="font-display text-[25px] leading-[1.15] mt-5">{d.name}</h3>
            {d.badge && <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#2f4170]">{d.badge}</p>}
            <p className="text-[14px] leading-[1.65] text-[#47423a] mt-2">{d.text}</p>
            <p className="text-[14px] leading-[1.65] text-[#47423a]">{d.suits}</p>
            <div className="mt-auto pt-5">
              <div className="grid grid-cols-2 gap-px border border-[#d8d0c1] bg-[#d8d0c1]" role="group" aria-label={`Choose a format for ${d.name}`}>
                {modelIds.map((k) => (
                  <button key={k} type="button" aria-pressed={m === k} onClick={() => setModels((s) => ({ ...s, [d.id]: k }))}
                    className={`min-h-[44px] whitespace-nowrap px-2 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#8b7355] ${m === k ? "bg-[#1b1915] text-[#f5f0e7]" : "bg-[#f5f0e7] text-[#47423a] hover:bg-[#ece5d8]"}`}>
                    {data.models[k].shortLabel}
                  </button>
                ))}
              </div>
              <div aria-live="polite" className="mt-3">
                <div key={m} className="pets-swap flex items-baseline justify-between gap-3">
                  <p className="text-[14px] text-[#1b1915]">{data.size[m]}</p>
                  <p className="font-display text-[17px] whitespace-nowrap">
                    {data.price[m]} <span className="font-sans text-[11px] text-[#716a5e]">per set, ex VAT</span>
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => enquire(`Pets — ${d.name} (${format.shortLabel})`)}
                className="mt-1 min-h-11 py-3.5 text-[11px] tracking-[0.16em] uppercase underline decoration-[#1b1915] decoration-1 underline-offset-[6px] hover:text-[#2f4170] hover:decoration-[#2f4170]">
                Add to quote <span aria-hidden="true">›</span>
              </button>
            </div>
          </article>
        );
      })}
      <article className="flex flex-col">
        <div className="relative overflow-hidden bg-[#ece5d8] aspect-[3/2]">
          <Image src="/pets/hotel/bespoke-travelposter-alcove.jpg" alt="Grand Tour detail: a lakeside grand hotel with a terrier and a cat on the terrace" width={1536} height={1024}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="w-full h-full object-cover scale-[1.75] origin-[52%_26%]" />
        </div>
        <h3 className="font-display text-[25px] leading-[1.15] mt-5">Bespoke: your hotel in the art</h3>
        <p className="text-[14px] leading-[1.65] text-[#47423a] mt-2">Custom artwork of your hotel.</p>
        <div className="mt-auto pt-5">
          <div className="flex items-baseline justify-end gap-3 mt-3">
            <p className="font-display text-[17px] whitespace-nowrap"><span className="font-sans text-[11px] text-[#716a5e]">from</span> £895</p>
          </div>
          <BespokeLink className="mt-1 py-3.5 text-[11px] tracking-[0.16em] uppercase underline decoration-[#1b1915] decoration-1 underline-offset-[6px] hover:text-[#2f4170] hover:decoration-[#2f4170]" />
        </div>
      </article>
    </div>
  );
}

export function BespokeLink({ className = "mt-5 py-3.5 text-[12px] tracking-[0.18em] uppercase underline decoration-[#1b1915] decoration-1 underline-offset-[6px] hover:text-[#2f4170] hover:decoration-[#2f4170]" }: { className?: string }) {
  return <a href="#enquire" onClick={() => enquire("Pets — Bespoke")} className={`inline-flex min-h-11 items-center gap-1 ${className}`}>Ask about bespoke <span aria-hidden="true">›</span></a>;
}

const label = "text-[11px] tracking-[0.2em] uppercase text-[#f5f0e7]/55";
const input = "mt-2 min-h-11 w-full bg-transparent border-b border-[#f5f0e7]/30 focus:border-[#f5f0e7] outline-none py-3 text-[16px] placeholder:text-[#f5f0e7]/45";

/** The enquiry form. It sends to /api/contact, as the home page form does. The API has no fields for rooms, model and date, so they go at the top of the message. */
export function EnquiryForm() {
  const [designs, setDesigns] = useState<string[]>([]);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const [flash, setFlash] = useState(0);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const d = loadDraft();
    setDesigns(d.designs);
    setFields(d.fields.model === "Both" ? { ...d.fields, model: multipleFormats } : d.fields);
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) saveDraft({ designs, fields });
  }, [loaded, designs, fields]);

  useEffect(() => {
    const add = (e: Event) => {
      const name = (e as CustomEvent<string>).detail;
      setDesigns((d) => (d.includes(name) ? d : [...d, name]));
      setDone(false);
      setFlash((n) => n + 1);
      document.getElementById("enquire")?.scrollIntoView();
    };
    const addBedSize = (e: Event) => {
      const note = (e as CustomEvent<string>).detail;
      setFields((f) => {
        const lines = f.message ? f.message.split("\n") : [];
        const previous = lines.findIndex((line) => line.startsWith(BED_SIZE_PREFIX));
        lines[previous === -1 ? lines.length : previous] = note;
        return { ...f, message: lines.join("\n") };
      });
      setDone(false);
      setFailed(false);
      document.getElementById("enquire-heading")?.focus({ preventScroll: true });
      document.getElementById("enquire")?.scrollIntoView();
    };
    addEventListener("enquire", add);
    addEventListener(BED_SIZE_EVENT, addBedSize);
    return () => {
      removeEventListener("enquire", add);
      removeEventListener(BED_SIZE_EVENT, addBedSize);
    };
  }, []);

  // Follow changes to the selected formats while preserving manual choices when accessories are added.
  const modelKey = modelIds.map((id) => data.models[id].shortLabel)
    .filter((format) => designs.some((name) => name.startsWith("Pets — ") && name.endsWith(`(${format})`)))
    .join(",");
  const lastKey = useRef("");
  useEffect(() => {
    if (modelKey === lastKey.current) return;
    lastKey.current = modelKey;
    setFields((f) => ({ ...f, model: modelKey.includes(",") ? multipleFormats : modelKey || "Not sure yet" }));
  }, [modelKey]);

  const field = (k: string) => ({
    name: k,
    value: fields[k] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setFields((f) => ({ ...f, [k]: e.target.value })),
  });

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    setFailed(false);
    const f = fields;
    // The shared API mails the design labels; with none, this line marks the email as from the pets page.
    const extra = [!designs.length && "Page: Pets", f.rooms && `Number of rooms: ${f.rooms}`, f.model && f.model !== "Not sure yet" && `Size / format: ${f.model}`, f.needed_by && `Needed by: ${f.needed_by}`].filter(Boolean).join("\n");
    const body = {
      name: f.name ?? "",
      company: f.hotel ?? "",
      email: f.email ?? "",
      message: [extra, f.message].filter(Boolean).join("\n\n"),
      website: new FormData(e.currentTarget).get("website") as string,
      designs,
    };
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error();
      setDone(true);
      setDesigns([]);
      setFields({});
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="md:col-span-6 md:col-start-7 space-y-6">
      <style>{"@keyframes pets-flash{0%,100%{background-color:transparent}20%{background-color:rgba(196,169,125,.22)}}"}</style>
      <div>
        <p className={`${label} mb-3`}>Selected for your quote</p>
        <div key={flash} style={flash ? { animation: "pets-flash 1.6s ease" } : undefined} className="flex flex-wrap gap-2 min-h-[40px] items-center">
          {designs.length === 0 && <span className="text-[14px] text-[#f5f0e7]/55">Nothing selected. Choose a design, bespoke artwork or name toppers above.</span>}
          {designs.map((d) => (
            <span key={d} className="inline-flex items-center gap-2 border border-[#f5f0e7]/30 px-3 py-2 text-[13px]">
              {d}
              <button type="button" aria-label={`Remove ${d}`} onClick={() => setDesigns(designs.filter((x) => x !== d))}
                className="inline-flex items-center justify-center w-11 h-11 -my-3 -mr-3 text-[#f5f0e7]/55 hover:text-[#f5f0e7]">×</button>
            </span>
          ))}
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-6">
        <label className="block"><span className={label}>Your name</span>
          <input required autoComplete="name" maxLength={200} {...field("name")} className={input} /></label>
        <label className="block"><span className={label}>Hotel or group name</span>
          <input required autoComplete="organization" maxLength={200} {...field("hotel")} className={input} /></label>
        <label className="block"><span className={label}>Work email</span>
          <input required type="email" autoComplete="email" maxLength={320} {...field("email")} className={input} /></label>
        <label className="block"><span className={label}>Number of rooms</span>
          <input inputMode="numeric" placeholder="e.g. 6" maxLength={20} {...field("rooms")} className={input} /></label>
        <label className="block"><span className={label}>Size / format</span>
          <select {...field("model")} value={fields.model ?? "Not sure yet"} className={`${input} [color-scheme:dark] [&>option]:text-[#1b1915]`}>
            <option>Not sure yet</option>
            {modelIds.map((id) => <option key={id}>{data.models[id].shortLabel}</option>)}
            <option>{multipleFormats}</option>
          </select></label>
        <label className="block"><span className={label}>Target delivery month <span className="normal-case tracking-normal">(optional)</span></span>
          <input placeholder="e.g. March 2027" maxLength={40} {...field("needed_by")} className={input} /></label>
      </div>
      <label className="block"><span className={label}>Notes or bed dimensions <span className="normal-case tracking-normal">(optional)</span></span>
        <textarea rows={3} maxLength={1800} placeholder="Pet bed dimensions, designs of interest or a bespoke idea" {...field("message")} className={`${input} resize-none`} /></label>
      {/* Honeypot for bots; hidden from people and screen readers */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="flex flex-col sm:flex-row sm:items-center gap-5 pt-2">
        <button type="submit" disabled={sending} className="min-h-11 bg-[#f5f0e7] text-[#1b1915] text-[12px] tracking-[0.18em] uppercase px-8 py-4 hover:bg-[#c4a97d] transition-colors disabled:opacity-50">
          {sending ? "Sending…" : "Request a quote"}
        </button>
        <p className="text-[12px] text-[#f5f0e7]/55">We use your details only to reply.</p>
      </div>
      <p role="alert" className="text-[14px] text-red-300">
        {failed && <>Not sent. Please try again, or email <a href="mailto:alicia@wanderland.london" className="underline underline-offset-4 hover:text-[#f5f0e7]">alicia@wanderland.london</a>.</>}
      </p>
      {done && <p role="status" className="text-[14px] text-[#c4a97d]">Thank you. Your quote request is with the Screenery team.</p>}
    </form>
  );
}

/** Phone only: a slim bar with the price and the enquire button. It shows after the hero Enquire button scrolls up out of view, and hides while the form is on screen. */
export function StickyBar() {
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    const btn = document.getElementById("hero-enquire"), el = document.getElementById("enquire");
    if (!btn || !el) return;
    // A scroll check, not an observer: an anchor jump moves the button from below to above the screen with no intersection change.
    const on = () => {
      const f = el.getBoundingClientRect();
      setHidden(btn.getBoundingClientRect().bottom > 0 || (f.top < innerHeight && f.bottom > 0));
    };
    on();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
    };
  }, []);
  return (
    <div inert={hidden} style={hidden ? { transform: "translateY(110%)" } : undefined}
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#f5f0e7]/95 backdrop-blur border-t border-[#d8d0c1] px-4 py-3 flex items-center justify-between gap-3 transition-transform motion-reduce:transition-none">
      <p className="font-display text-[18px]"><span className="font-sans text-[11px] text-[#716a5e]">From</span> {data.price.pantry} <span className="font-sans text-[11px] text-[#716a5e]">per set, ex VAT</span></p>
      <a href="#enquire" className="inline-flex items-center min-h-[44px] bg-[#1b1915] text-[#f5f0e7] text-[11px] tracking-[0.16em] uppercase px-5 py-3 whitespace-nowrap">Get a quote</a>
    </div>
  );
}

export function NameToppersLink() {
  return <a href="#enquire" onClick={() => enquire("Pets — Name toppers (pack of 20)")} className="mt-2 inline-flex min-h-11 items-center gap-1 text-[12px] tracking-[0.18em] uppercase underline decoration-[#1b1915] decoration-1 underline-offset-[6px] hover:text-[#2f4170] hover:decoration-[#2f4170]">Add to quote <span aria-hidden="true">›</span></a>;
}
