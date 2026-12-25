import { Resend } from "resend";
import { NextResponse } from "next/server";
import { isIP } from "node:net";
import { contentReason } from "./signals";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// At most 5 enquiries per address in 10 minutes. The count lives in this server instance's
// memory, so it slows a flood from one sender; it is not a hard limit across instances.
const WINDOW = 10 * 60 * 1000;
const LIMIT = 5;
const recent = new Map<string, number[]>();
function tooMany(request: Request) {
  const ip = request.headers.get("x-vercel-forwarded-for");
  if (!ip || !isIP(ip)) return false;
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (times.length >= LIMIT) return true;
  times.push(now);
  if (!recent.has(ip) && recent.size >= 5000) recent.delete(recent.keys().next().value!);
  recent.set(ip, times);
  return false;
}

function discard(reason: string) {
  console.warn(reason);
  return NextResponse.json({ success: true });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    // Honeypot: real visitors never see or fill this field.
    if (body.website) return discard("honeypot");
    if (body.fillMs !== undefined && (!Number.isSafeInteger(body.fillMs) || body.fillMs < 3000)) return discard("fill_time");

    const name = clean(body.name, 200);
    const company = clean(body.company, 200);
    const email = clean(body.email, 320);
    const message = clean(body.message, 2000);
    const designs = (Array.isArray(body.designs) ? body.designs : []).slice(0, 30).map((d: unknown) => clean(d, 100)).filter(Boolean);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const reason = contentReason([name, company, message, ...designs].join("\n"));
    if (reason) return discard(reason);
    if (tooMany(request)) return discard("rate_limit");

    // RESEND_FROM_EMAIL should be set in Vercel env vars to: Screenery <hello@screenery.design>
    const fromAddress = process.env.RESEND_FROM_EMAIL || "Screenery <hello@screenery.design>";
    const [n, c, e] = [esc(name), esc(company), esc(email)];

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error("Contact form: missing RESEND_API_KEY");
      return NextResponse.json(
        { error: "We could not send your enquiry. Please email alicia@wanderland.london." },
        { status: 502 }
      );
    }
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: fromAddress,
      to: "alicia@wanderland.london",
      replyTo: email,
      subject: `New enquiry from ${name || email}${company ? ` — ${company}` : ""}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; color: #1a1a1a;">
          <h2 style="font-weight: 300; font-size: 22px; color: #8b7355; margin-bottom: 24px;">
            New Screenery Enquiry
          </h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e2dc; color: #6b6b6b; width: 120px;">Name</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e2dc;">${n || "—"}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e2dc; color: #6b6b6b;">Hotel / Company</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e2dc;">${c || "—"}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e2dc; color: #6b6b6b;">Email</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e2dc;">
                <a href="mailto:${e}" style="color: #8b7355;">${e}</a>
              </td>
            </tr>
            ${designs.length ? `<tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e2dc; color: #6b6b6b;">Interested in</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e2dc;">${designs.map(esc).join(", ")}</td>
            </tr>` : ""}
            ${message ? `<tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e2dc; color: #6b6b6b; vertical-align: top;">Message</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e2dc; white-space: pre-wrap;">${esc(message)}</td>
            </tr>` : ""}
          </table>
          <p style="margin-top: 24px; font-size: 13px; color: #999;">
            Sent from the Screenery website contact form.
            You can reply directly to this email to reach ${n || e}.
          </p>
        </div>
      `,
    });

    if (error || !data?.id) {
      console.error("Contact form: email rejected", error);
      return NextResponse.json(
        { error: "We could not send your enquiry. Please email alicia@wanderland.london." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
