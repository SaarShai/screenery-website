export const consentKey = "screenery-cookie-consent";
export type Consent = "essential" | "all";
let failedWrite: Consent | null = null;

export function getConsent() {
  if (failedWrite) return failedWrite;
  try {
    const value = window.localStorage.getItem(consentKey);
    return value === "essential" || value === "all" ? value : null;
  } catch {
    return null;
  }
}

export function saveConsent(choice: Consent) {
  try {
    window.localStorage.setItem(consentKey, choice);
    failedWrite = null;
  } catch {
    failedWrite = choice;
  }
}

export function clearFallback() {
  failedWrite = null;
}

export function measurementAllowed() {
  return !failedWrite && getConsent() === "all";
}
