// Same-origin blank document keeps form inputs, customer details and Stripe URLs
// out of the document where the optional measurement tag executes.
export function GET() {
  return new Response("<!doctype html><html lang=en><head><title>Screenery Pets</title></head><body></body></html>", {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'self'; script-src https://www.googletagmanager.com; connect-src https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com; img-src https://*.google-analytics.com https://www.googletagmanager.com",
    },
  });
}
