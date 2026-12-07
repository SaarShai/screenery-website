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

export default function PetsCookieBanner({ docked = false }: { docked?: boolean }) {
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
      className={`border-t border-[#d8d0c1] bg-[#faf7f1] font-sans text-[#1a1714] ${docked ? "" : "fixed inset-x-0 bottom-0 z-50 pb-[env(safe-area-inset-bottom)]"}`}
    >
      <div className="mx-auto items-center justify-between gap-5 px-4 py-2 sm:flex sm:px-8 lg:max-w-[85rem] lg:px-12">
        <div>
          <h2 id="pets-cookie-title" className="text-sm font-medium">Cookies on Screenery</h2>
          <p className="text-xs leading-snug text-[#514638]">Essential cookies keep your bag working. Optional cookies support analytics and marketing. <Link href="/pets/home/privacy" className="font-medium whitespace-nowrap underline underline-offset-2">Privacy &amp; cookies</Link></p>
        </div>
        <div className="mt-1.5 grid shrink-0 grid-cols-2 gap-2 sm:mt-0">
          <button type="button" onClick={() => choose("essential")} className="min-h-11 border border-[#8b7355] px-2 py-2 text-xs font-medium hover:bg-[#ece5d8] sm:px-3">Essential only</button>
          <button type="button" onClick={() => choose("all")} className="min-h-11 border border-[#8b7355] px-2 py-2 text-xs font-medium hover:bg-[#ece5d8] sm:px-3">Allow all cookies</button>
        </div>
      </div>
    </aside>
  );
}
