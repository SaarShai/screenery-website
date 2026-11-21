"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";

const consentKey = "screenery-cookie-consent";
const consentEvent = "screenery-cookie-consent-change";
const settingsEvent = "screenery-cookie-settings";
type Consent = "essential" | "all";

let sessionChoice: Consent | null = null;

function getConsent() {
  try {
    const value = window.localStorage.getItem(consentKey);
    return value === "essential" || value === "all" ? value : sessionChoice;
  } catch {
    return sessionChoice;
  }
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== consentKey && event.key !== null) return;
    sessionChoice = null;
    onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(consentEvent, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(consentEvent, onChange);
  };
}

/** Optional tracking may load only when this hook returns "all". */
export function usePetsCookieConsent() {
  return useSyncExternalStore(subscribe, getConsent, () => undefined);
}

export function PetsCookieSettings() {
  return (
    <button type="button" className="min-h-11 text-left underline underline-offset-4" onClick={() => window.dispatchEvent(new Event(settingsEvent))}>
      Cookie settings
    </button>
  );
}

export default function PetsCookieBanner({ aboveMobileBar = false }: { aboveMobileBar?: boolean }) {
  const choice = usePetsCookieConsent();
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const openSettings = () => setSettingsOpen(true);
    window.addEventListener(settingsEvent, openSettings);
    return () => window.removeEventListener(settingsEvent, openSettings);
  }, []);

  if (choice === undefined || (choice && !settingsOpen)) return null;

  function choose(nextChoice: Consent) {
    sessionChoice = nextChoice;
    try {
      window.localStorage.setItem(consentKey, nextChoice);
    } catch {
      // Keep this choice for the current page when storage is blocked.
    }
    window.dispatchEvent(new Event(consentEvent));
    setSettingsOpen(false);
  }

  return (
    <aside
      aria-labelledby="pets-cookie-title"
      className={`fixed inset-x-3 z-50 border border-[#d8d0c1] bg-[#faf7f1] p-4 font-sans text-[#1a1714] shadow-[0_8px_32px_#1a171426] md:right-auto md:bottom-5 md:left-5 md:max-w-md md:p-5 ${aboveMobileBar ? "bottom-[calc(5rem+env(safe-area-inset-bottom))]" : "bottom-3"}`}
    >
      <h2 id="pets-cookie-title" className="font-display text-2xl font-light">Cookies on Screenery</h2>
      <p className="mt-1.5 text-xs leading-relaxed text-[#514638] sm:text-sm">Essential storage keeps your bag working. With your permission, we can also use optional cookies for analytics and marketing. <Link href="/pets/home/privacy" className="font-medium underline underline-offset-2">Privacy &amp; cookies</Link></p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => choose("essential")} className="min-h-11 border border-[#8b7355] px-2 py-2 text-xs font-medium hover:bg-[#ece5d8] sm:text-sm">Essential only</button>
        <button type="button" onClick={() => choose("all")} className="min-h-11 border border-[#8b7355] px-2 py-2 text-xs font-medium hover:bg-[#ece5d8] sm:text-sm">Allow all cookies</button>
      </div>
    </aside>
  );
}
