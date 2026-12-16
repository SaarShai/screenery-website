export const consentKey = "screenery-pets-consent-v2";
export type Consent = "essential" | "analytics" | "all";
let failedWrite: Consent | null = null;

export function getConsent() {
  if (failedWrite) return failedWrite;
  try {
    const value = window.localStorage.getItem(consentKey);
    return value === "essential" || value === "analytics" || value === "all" ? value : null;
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
  const value = getConsent();
  return !failedWrite && (value === "analytics" || value === "all");
}
