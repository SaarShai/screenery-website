"use client";

import { type FormEvent, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import ShopDrawer from "./shop-drawer";
import { field, primaryButton, secondaryButton } from "./shop-details";

export default function BespokeModal() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function enquire(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const petDetails = String(form.get("petDetails")).trim();
    const roomNotes = String(form.get("roomNotes")).trim();
    if (!petDetails || !roomNotes) {
      setError("Please add a few details about your pet, bed and room.");
      return;
    }

    setError("");
    setStatus("sending");
    try {
      const response = await fetch("/api/pets-interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ for: "Bespoke Home Commission", email, pet: petDetails, notes: roomNotes }),
      });
      if (!response.ok) throw new Error("Enquiry failed");
      setStatus("sent");
    } catch {
      setStatus("idle");
      setError("Your enquiry couldn’t be sent. Please try again in a moment.");
    }
  }

  return (
    <>
      <button type="button" className={secondaryButton} onClick={() => setOpen(true)}>
        Enquire about a commission <ArrowUpRight size={16} aria-hidden="true" />
      </button>
      <ShopDrawer title="A bespoke commission" open={open} onClose={() => setOpen(false)}>
        <div className="overflow-y-auto overscroll-contain px-5 py-6 sm:px-8">
          {status === "sent" ? (
            <p role="status" className="text-base leading-relaxed">Thank you. We’ll be in touch by email to talk about your room and your pet.</p>
          ) : (
            <form className="grid gap-5" onSubmit={enquire}>
              <p className="text-sm leading-relaxed text-[#5f5448]">Tell us a little about your pet, their bed and the room you have in mind.</p>
              <label className="space-y-2 text-sm font-medium">
                <span>Email address</span>
                <input name="email" type="email" autoComplete="email" maxLength={254} required className={field} />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Pet and bed details</span>
                <input name="petDetails" required maxLength={200} placeholder="e.g. Pip, spaniel, 85 × 60 cm bed" className={field} />
              </label>
              <label className="space-y-2 text-sm font-medium">
                <span>Room notes</span>
                <textarea name="roomNotes" required rows={4} maxLength={1000} placeholder="Colours, patterns or details you’d like us to draw" className={field} />
              </label>
              <p className="text-xs leading-relaxed text-[#5f5448]">We’ll use these details to respond to your enquiry. <Link href="/pets/home/privacy" className="underline underline-offset-2">Privacy &amp; cookies</Link></p>
              {error && <p role="alert" className="text-sm font-medium text-[#8a3027]">{error}</p>}
              <button type="submit" disabled={status === "sending"} className={primaryButton}>
                {status === "sending" ? "Sending…" : "Send enquiry"}
              </button>
            </form>
          )}
        </div>
      </ShopDrawer>
    </>
  );
}
