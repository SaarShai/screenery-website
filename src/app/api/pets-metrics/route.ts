// Same-origin document keeps form inputs, customer details and Stripe URLs
// out of the document where the optional measurement tag executes.
export function GET() {
  // Analytics imports are the only conversion channel. The separate Ads beacon
  // reads the parent URL, which may contain the Stripe lookup token.
  const collect = "https://*.google-analytics.com/g/collect https://*.analytics.google.com/g/collect";
  return new Response("<!doctype html><html lang=en><head><title>Screenery Pets</title><script src='/pets-measure.js'></script></head><body></body></html>", {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
      "Content-Security-Policy": `default-src 'none'; frame-ancestors 'self'; script-src 'self' https://www.googletagmanager.com/gtag/js; connect-src ${collect}; img-src ${collect}`,
    },
  });
}
