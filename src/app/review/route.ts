import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const DRIVE_ID_RE = /^[A-Za-z0-9_-]{10,80}$/;

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id")?.trim() ?? "";
  if (!id) {
    return new Response(
      "<p style=\"font-family:sans-serif\">Screenery Production Review Viewer is active. Pass <code>?id=&lt;drive_file_id&gt;</code>.</p>",
      {
        status: 200,
        headers: {
          "content-type": "text/html; charset=utf-8",
          "x-robots-tag": "noindex, nofollow",
          "cache-control": "private, no-store",
        },
      }
    );
  }

  if (!DRIVE_ID_RE.test(id)) {
    return new Response("Invalid file id.", { status: 400 });
  }

  const driveUrl = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download&confirm=t`;
  let upstream: Response;
  try {
    upstream = await fetch(driveUrl, { redirect: "follow", cache: "no-store" });
  } catch {
    return new Response("Failed to fetch review file from Google Drive.", { status: 502 });
  }

  if (!upstream.ok) {
    return new Response(
      `Could not load review file from Google Drive (status ${upstream.status}). Ensure the file is link-viewable.`,
      { status: 404 }
    );
  }

  const html = await upstream.text();
  if (!html.includes("— Production Review</title>")) {
    return new Response("Blocked: target Drive file is not a Screenery Production Review HTML file.", {
      status: 403,
    });
  }

  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "x-robots-tag": "noindex, nofollow",
      "cache-control": "private, no-store",
    },
  });
}
