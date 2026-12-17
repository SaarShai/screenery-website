/**
 * The quote draft: the designs a visitor picked and what they typed in the form. It lives in
 * this browser tab's session storage, so it survives a visit to /festive and back.
 */
export type Draft = { designs: string[]; fields: Record<string, string> };

const KEY = "screenery-enquiry";

export async function contactFillTime(started: number) {
  let elapsed = Math.floor(performance.now() - started);
  while (elapsed < 3000) {
    await new Promise((resolve) => setTimeout(resolve, 3000 - elapsed));
    elapsed = Math.floor(performance.now() - started);
  }
  return elapsed;
}

export function loadDraft(): Draft {
  try {
    const d = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    if (d && Array.isArray(d.designs)) return { designs: d.designs, fields: d.fields ?? {} };
  } catch {}
  return { designs: [], fields: {} };
}

export function saveDraft(d: Draft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(d));
  } catch {}
}

/** Adds a design to the quote. The home page form shows it at once; from /festive the draft carries it there. */
export function enquire(name: string) {
  const d = loadDraft();
  if (!d.designs.includes(name)) saveDraft({ ...d, designs: [...d.designs, name] });
  window.dispatchEvent(new CustomEvent("enquire", { detail: name }));
}

export const BED_SIZE_EVENT = "enquire:bed-size";
export const BED_SIZE_PREFIX = "Bed size (width × depth): ";

export function enquireBedSize(width: number, depth: number, bowls: boolean) {
  const note = `${BED_SIZE_PREFIX}${width} × ${depth} cm${bowls ? " · Space for bowls inside" : ""}`;
  window.dispatchEvent(new CustomEvent(BED_SIZE_EVENT, { detail: note }));
}
