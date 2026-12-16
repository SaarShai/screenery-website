import { getConsent, measurementAllowed } from "./consent";

const cookiePrefix = "screenerypets";
const origin = "https://www.screenery.design";

export function cleanLanding(url: URL, ads: boolean) {
  const page = new URL(url.pathname === "/pets/home" ? "/pets/home" : "/pets/home/order-confirmed", origin);
  if (page.pathname === "/pets/home") {
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", ...(ads ? ["gclid","gbraid","wbraid"] : [])]) {
      const value = url.searchParams.get(key);
      if (value && /^[a-z0-9_-]{1,200}$/i.test(value) && !/^cs_/i.test(value)) page.searchParams.set(key, value);
    }
  }
  return page.href;
}

export function clearMeasurement() {
  try {
    for (const pair of document.cookie.split(";")) {
      const key = pair.trim().split("=")[0];
      if (key.startsWith(cookiePrefix + "_")) document.cookie = key + "=; Max-Age=0; Path=/; Secure; SameSite=Lax";
    }
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith("screenery-measured:")) sessionStorage.removeItem(key);
    }
  } catch { /* The browser may already block storage. */ }
}

export function startMeasurement(id: string) {
  if (!/^G-[A-Z0-9]{6,16}$/.test(id) || location.origin !== origin || !measurementAllowed()) return;
  const choice = getConsent();
  const ads = choice === "all";
  const allowed = () => measurementAllowed() && getConsent() === choice;
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.title = "Shop measurement";
  frame.referrerPolicy = "no-referrer";
  frame.src = "/api/pets-metrics";
  const queue: unknown[] = [];
  // Google tag reads arguments objects from its own frame's dataLayer.
  function tag(...args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params -- gtag consumes Arguments entries.
    if (args.length && allowed()) queue.push(arguments);
  }
  const event = (e: Event) => {
    const { event, ecommerce } = (e as CustomEvent).detail;
    if (["add_to_cart", "begin_checkout", "purchase"].includes(event)) tag("event", event, ecommerce);
  };
  window.addEventListener("screenery:commerce", event);
  frame.onload = () => {
    if (!allowed() || !frame.contentWindow || !frame.contentDocument) return;
    Object.assign(frame.contentWindow, { dataLayer: queue });
    const script = frame.contentDocument.createElement("script");
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    script.referrerPolicy = "no-referrer";
    frame.contentDocument.head.appendChild(script);
  };
  tag("consent", "default", {
    analytics_storage: "granted", ad_storage: ads ? "granted" : "denied",
    ad_user_data: ads ? "granted" : "denied", ad_personalization: "denied",
  });
  tag("js", new Date());
  tag("config", id, {
    page_location: cleanLanding(new URL(location.href), ads),
    page_title: document.title, page_referrer: "", send_page_view: false,
    cookie_domain: "none", cookie_prefix: cookiePrefix, cookie_expires: 90 * 86400,
    allow_google_signals: false, allow_ad_personalization_signals: false,
  });
  tag("event", "page_view");
  document.body.appendChild(frame);
  return () => {
    window.removeEventListener("screenery:commerce", event);
    frame.remove();
    if (!allowed()) clearMeasurement();
  };
}
