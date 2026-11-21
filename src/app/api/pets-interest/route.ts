import { appendFile, mkdir } from "node:fs/promises";
import { cleanText } from "@/lib/pets-shop/stripe";

export const runtime = "nodejs";

const fields = ["pet", "bed", "model", "design", "for", "pet_name", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (body?.website) return Response.json({ ok: true });
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  const url = process.env.PETS_SHEET_URL;
  if (!url && process.env.VERCEL) return Response.json({ error: "Enquiries are temporarily unavailable." }, { status: 503 });

  const row = {
    date: new Date().toISOString(), email,
    ...Object.fromEntries(fields.map((key) => [key, cleanText(body[key], 200)])),
    notes: cleanText(body.notes, 2000),
    updates: body.updates === true ? "true" : cleanText(body.updates, 200),
  };
  try {
    if (url) {
      const sheetRow = Object.fromEntries(Object.entries(row).map(([key, value]) => [key, /^[=+@-]/.test(value) ? `'${value}` : value]));
      const response = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sheetRow),
        signal: AbortSignal.timeout(10_000),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok === false || result?.success === false) throw new Error("Interest sheet did not accept the enquiry");
    } else {
      await mkdir(".data", { recursive: true, mode: 0o700 });
      await appendFile(".data/pets-interest.jsonl", `${JSON.stringify(row)}\n`, { mode: 0o600 });
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "We could not save your enquiry. Please try again shortly." }, { status: 502 });
  }
}
