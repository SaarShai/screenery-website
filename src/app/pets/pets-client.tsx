"use client";

import { useEffect, useState } from "react";
import { BED_SIZE_EVENT, BED_SIZE_PREFIX, contactFillTime, enquire, loadDraft, saveDraft } from "@/lib/enquiry";
import data from "@/data/pets-hotel.json";
import { collections, quoteDesignName } from "./pets-catalog";

export function BespokeLink({ className = "mt-5 py-3.5 text-[12px] tracking-[0.18em] uppercase underline decoration-[#1b1915] decoration-1 underline-offset-[6px] hover:text-[#2f4170] hover:decoration-[#2f4170]" }: { className?: string }) {
  return <a href="#enquire" onClick={() => enquire("Pets — Bespoke")} className={`inline-flex min-h-11 items-center gap-1 ${className}`}>Ask about bespoke <span aria-hidden="true">›</span></a>;
}

export const PETS_QUOTE_CHANGE = "pets:quote-change";

const quoteFormats = new Set(Object.values(data.models).map(({ shortLabel }) => shortLabel));
const quoteDesigns = new Map(collections.flatMap(({ designs }) => designs.flatMap((design) => [
  [design.name, design.colorwayLabel === "Style" ? design.name : quoteDesignName(design, design.colorways?.[0] ?? design.breeds?.[0])] as const,
  ...(design.colorways ?? design.breeds ?? []).map((option) => {
    const name = quoteDesignName(design, option);
    return [name, name] as const;
  }),
  ...(design.breeds ?? []).map((breed) => [breed.name, quoteDesignName(design, breed)] as const),
])));

function currentFormatLabel(label: string) {
  // Earlier drafts used a French label for the Divider.
  return /^Le /i.test(label) ? data.models.threshold.shortLabel : label;
}

function currentQuoteItems(items: string[]) {
  const current = items.flatMap((item) => {
    if (typeof item !== "string") return [];
    if (!item.startsWith("Pets — ") || item === "Pets — Bespoke") return [item];
    const match = item.match(/^Pets — (.+) \(([^)]+)\)$/);
    if (!match) return [];

    const name = quoteDesigns.get(match[1] === "Woodblock" ? "Japanese Woodblock" : match[1]);
    const format = currentFormatLabel(match[2]);
    return name && quoteFormats.has(format) ? [`Pets — ${name} (${format})`] : [];
  });
  return [...new Set(current)];
}

const label = "text-[11px] tracking-[0.2em] uppercase text-[#f5f0e7]/55";
const input = "mt-2 min-h-11 w-full bg-transparent border-b border-[#f5f0e7]/30 focus:border-[#f5f0e7] outline-none py-3 text-[16px] placeholder:text-[#f5f0e7]/55";
const optional = <span className="normal-case tracking-normal">(optional)</span>;

export function EnquiryForm() {
  const [designs, setDesigns] = useState<string[]>([]);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);
  const [flash, setFlash] = useState("");
  const [sending, setSending] = useState(false);
  const [started] = useState(() => performance.now());
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const d = loadDraft();
    const { rooms, model, needed_by: neededBy, ...fields } = d.fields;
    const oldNotes = [
      rooms && `Number of rooms: ${rooms}`,
      model && model !== "Not sure yet" && `Size / format: ${model === "Both" ? "Multiple formats" : currentFormatLabel(model)}`,
      neededBy && `Needed by: ${neededBy}`,
    ].filter(Boolean).join("\n");
    setDesigns(currentQuoteItems(d.designs));
    setFields(oldNotes ? { ...fields, message: [fields.message, oldNotes].filter(Boolean).join("\n\n") } : fields);
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) saveDraft({ designs, fields });
  }, [loaded, designs, fields]);

  useEffect(() => {
    if (loaded) window.dispatchEvent(new CustomEvent(PETS_QUOTE_CHANGE, { detail: designs }));
  }, [loaded, designs]);

  useEffect(() => {
    const add = (e: Event) => {
      const name = (e as CustomEvent<string>).detail;
      setDesigns((d) => (d.includes(name) ? d : [...d, name]));
      setDone(false);
      setFlash(name);
      requestAnimationFrame(() => {
        const form = document.getElementById("enquire-form");
        form?.focus({ preventScroll: true });
        form?.scrollIntoView();
      });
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

  const field = (k: string) => ({
    name: k,
    value: fields[k] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setFields((f) => ({ ...f, [k]: e.target.value })),
  });

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    setFailed(false);
    const f = fields;
    // The shared API mails the design labels; with none, this line marks the email as from the pets page.
    const body = {
      name: f.name ?? "",
      company: f.hotel ?? "",
      email: f.email ?? "",
      message: [!designs.length && "Page: Pets", f.message].filter(Boolean).join("\n\n"),
      website: new FormData(e.currentTarget).get("website") as string,
      designs,
    };
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, fillMs: await contactFillTime(started) }),
      });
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
    <form id="enquire-form" aria-labelledby="enquire-heading" tabIndex={-1} onSubmit={submit} className="md:col-span-6 md:col-start-7 space-y-6">
      <style>{"@keyframes pets-flash{0%,100%{background-color:transparent}20%{background-color:rgba(196,169,125,.22)}}"}</style>
      <div className="grid sm:grid-cols-2 gap-6">
        <label className="block sm:col-span-2"><span className={label}>Work email</span>
          <input required type="email" autoComplete="email" maxLength={320} {...field("email")} className={input} /></label>
        <label className="block"><span className={label}>Your name {optional}</span>
          <input autoComplete="name" maxLength={200} {...field("name")} className={input} /></label>
        <label className="block"><span className={label}>Hotel {optional}</span>
          <input autoComplete="organization" maxLength={200} {...field("hotel")} className={input} /></label>
      </div>
      <label className="block"><span className={label}>Notes {optional}</span>
        <textarea rows={3} maxLength={1800} placeholder="Designs, room count, or bespoke brief" {...field("message")} className={`${input} resize-none`} /></label>
      {/* Honeypot for bots; hidden from people and screen readers */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="flex flex-col sm:flex-row sm:items-center gap-5 pt-2">
        <button type="submit" disabled={sending} className="min-h-11 bg-[#f5f0e7] text-[#1b1915] text-[12px] tracking-[0.18em] uppercase px-8 py-4 hover:bg-[#c4a97d] transition-colors disabled:opacity-50">
          {sending ? "Sending…" : "Request a quote"}
        </button>
        <p className="text-[12px] text-[#f5f0e7]/55">We use your details only to reply.</p>
      </div>
      {designs.length > 0 && (
        <div>
          <p id="pets-quote-designs" className={`${label} mb-3`}>Selected for your quote</p>
          <ul aria-labelledby="pets-quote-designs" className="flex flex-wrap items-center gap-2">
            {designs.map((d) => (
              <li key={d} className={`inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-[#f5f0e7]/30 pl-3 text-[13px] ${flash === d ? "motion-safe:animate-[pets-flash_1.6s_ease]" : ""}`}>
                <span className="min-w-0 wrap-break-word">{d}</span>
                <button type="button" aria-label={`Remove ${d}`} onClick={() => setDesigns((items) => items.filter((item) => item !== d))}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#f5f0e7]/55 hover:text-[#f5f0e7]">×</button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p role="alert" className="text-[14px] text-red-300 empty:sr-only">
        {failed && <>Not sent. Please try again, or email <a href="mailto:alicia@wanderland.london" className="underline underline-offset-4 hover:text-[#f5f0e7]">alicia@wanderland.london</a>.</>}
      </p>
      {done && <p role="status" className="text-[14px] text-[#c4a97d]">Thank you. Your quote request is with the Screenery team.</p>}
    </form>
  );
}
