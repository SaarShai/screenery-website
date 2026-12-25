"use client";

import { type FormEvent, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { measureCart } from "@/lib/pets-shop/measurement";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag } from "lucide-react";
import {
  DOG_BREEDS,
  MAX_PET_NAME_LENGTH,
  PERSONALISATION_FEE_PENCE,
  PETS_SIZES,
  SHIPPING_CONFIG,
  SHOP_COPY,
  SIZE_ORDER,
  deliveryPostcodeError,
  formatGbp,
  getOrderColorway,
  getDesignById,
  getFormatImage,
  isSizeAvailableForDesign,
  sanitizePetName,
  type CheckoutItemInput,
  type CreateCheckoutRequest,
  type CreateCheckoutResponse,
} from "@/data/pets-shop";
import ShopDrawer from "./shop-drawer";
import { field, personalisationTerms, primaryButton, shippingPrice, smallLabel } from "./shop-details";

const bagKey = "screenery-pets-bag-v1";
const bagEvent = "screenery-pets-bag-change";
const maxQuantity = 10;
const maxCheckoutQuantity = 20;

interface BagLine extends CheckoutItemInput {
  id: string;
}

let memoryBag: string | null = null;
let useMemory = false;

function getBagSnapshot() {
  if (useMemory) return memoryBag;
  try {
    return window.localStorage.getItem(bagKey);
  } catch {
    return memoryBag;
  }
}

function readBag(snapshot: string | null): BagLine[] {
  if (snapshot === null) return [];
  try {
    const saved: unknown = JSON.parse(snapshot);
    if (!Array.isArray(saved)) return [];
    return saved.flatMap((line: Partial<BagLine> | null, index) => {
      if (!line || typeof line.designId !== "string" || !line.sizeId || !SIZE_ORDER.includes(line.sizeId)) return [];
      const design = getDesignById(line.designId);
      const { quantity } = line;
      if (!design || !isSizeAvailableForDesign(design, line.sizeId) || typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity) return [];
      const breed = design.requiresBreed ? DOG_BREEDS.find((option) => option === line.breed) : undefined;
      if (design.requiresBreed && !breed) return [];
      const colorway = getOrderColorway(design, line.colorway);
      if (line.colorway !== undefined && !colorway) return [];
      const storedName = typeof line.petName === "string" ? line.petName.slice(0, MAX_PET_NAME_LENGTH) : "";
      const personalised = line.personalised ?? Boolean(sanitizePetName(storedName));
      return [{
        id: typeof line.id === "string" ? line.id : `stored-${index}`,
        designId: design.id,
        sizeId: line.sizeId,
        quantity,
        personalised: personalised === true,
        petName: personalised === true ? storedName : "",
        ...(colorway && { colorway: colorway.id }),
        ...(design.requiresBreed && breed && { breed }),
        ...(typeof line.note === "string" && line.note.trim() && { note: line.note.trim().slice(0, 160) }),
      }];
    });
  } catch {
    return [];
  }
}

function writeBag(items: BagLine[]) {
  memoryBag = items.length ? JSON.stringify(items) : null;
  try {
    if (memoryBag === null) window.localStorage.removeItem(bagKey);
    else window.localStorage.setItem(bagKey, memoryBag);
    useMemory = false;
  } catch {
    useMemory = true;
  }
  window.dispatchEvent(new Event(bagEvent));
}

export function clearBag() {
  writeBag([]);
}

export function addBagItem(item: CheckoutItemInput) {
  const items = readBag(getBagSnapshot());
  const matching = item.personalised ? -1 : items.findIndex((line) =>
    line.designId === item.designId && line.sizeId === item.sizeId &&
    !line.personalised && line.colorway === item.colorway && line.breed === item.breed && line.note === item.note &&
    line.quantity + item.quantity <= maxQuantity,
  );
  writeBag(matching === -1
    ? [...items, { ...item, id: crypto.randomUUID() }]
    : items.map((line, index) => index === matching ? { ...line, quantity: line.quantity + item.quantity } : line));
}

function subscribeToBag(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === bagKey || event.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(bagEvent, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(bagEvent, onChange);
  };
}

export function useBag() {
  const snapshot = useSyncExternalStore(subscribeToBag, getBagSnapshot, () => null);
  return useMemo(() => readBag(snapshot), [snapshot]);
}

function updateBagLine(id: string, update: Partial<Pick<BagLine, "quantity" | "petName">> | null) {
  const items = readBag(getBagSnapshot());
  writeBag(items.flatMap((line) => line.id !== id ? [line] : update ? [{ ...line, ...update }] : []));
}

export default function CartDrawer({ open, onClose, items }: {
  open: boolean;
  onClose: () => void;
  items: BagLine[];
}) {
  const [postcode, setPostcode] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [acceptedTermsFor, setAcceptedTermsFor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const startedBasket = useRef("");
  const personalisationPence = items.reduce((total, item) => total + (item.personalised ? PERSONALISATION_FEE_PENCE * item.quantity : 0), 0);
  const subtotal = items.reduce((total, item) => total + PETS_SIZES[item.sizeId].pricePence * item.quantity, personalisationPence);
  const total = subtotal + SHIPPING_CONFIG.defaultGbShippingPence;
  const overLimit = items.reduce((count, item) => count + item.quantity, 0) > maxCheckoutQuantity;
  const personalised = items.filter((item) => item.personalised);
  const missingName = personalised.find((item) => item.personalised && !sanitizePetName(item.petName));
  const lineKey = ({ id, designId, sizeId, colorway, breed, personalised, note }: BagLine) =>
    JSON.stringify([id, designId, sizeId, colorway, breed, personalised, note]);
  const consentKey = JSON.stringify(personalised.map((line) => [lineKey(line), line.quantity, sanitizePetName(line.petName)]));
  const accepted = consentKey === acceptedTermsFor;
  const [previousItems, setPreviousItems] = useState(items);
  if (items !== previousItems) {
    setPreviousItems(items);
    const previousKeys = new Set(previousItems.map(lineKey));
    const continues = items.some((line) => previousKeys.has(lineKey(line)));
    if (!continues) setOrderNote("");
    if (!continues || !accepted) setAcceptedTermsFor(null);
  }

  // Checkout begins when the buyer enters delivery details. Waiting until
  // Stripe redirects can discard batched analytics. Never read field values here.
  function beginCheckout() {
    const basket = JSON.stringify(items.map(({ id, quantity }) => [id, quantity]));
    if (!items.length || startedBasket.current === basket) return;
    startedBasket.current = basket;
    measureCart("begin_checkout", items);
  }

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !items.length || overLimit || missingName || (personalised.length && !accepted)) return;
    beginCheckout();
    submitting.current = true;
    setLoading(true);
    setError("");
    const fields = new FormData(event.currentTarget);
    const request: CreateCheckoutRequest = {
      items: items.map(({ designId, sizeId, quantity, personalised, petName, colorway, breed, note }) => ({
        designId, sizeId, quantity, personalised, petName: sanitizePetName(petName), colorway, breed, note,
      })),
      deliveryPostcode: postcode,
      delivery: {
        name: String(fields.get("recipient") ?? ""), line1: String(fields.get("street") ?? ""),
        line2: String(fields.get("flat") ?? ""), city: String(fields.get("town") ?? ""),
      },
      acceptedPersonalisedTerms: accepted,
      ...(orderNote.trim() && { orderNote: orderNote.trim() }),
    };

    try {
      const response = await fetch("/api/pets-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
      const result: Partial<CreateCheckoutResponse> & { error?: string } = await response.json();
      if (!response.ok) {
        setError(typeof result?.error === "string" && result.error.trim()
          ? result.error
          : "We couldn’t open checkout. Please try again in a moment.");
        return;
      }
      if (!result?.url?.trim()) throw new Error("Missing checkout URL");
      const destination = new URL(result.url, window.location.origin);
      if (result.mode === "demo" && destination.pathname === "/pets/home/order-confirmed") {
        window.location.assign(destination.pathname + destination.search);
        return;
      }
      if (destination.protocol !== "https:" && destination.origin !== window.location.origin) throw new Error("Invalid checkout URL");
      window.location.assign(result.url);
    } catch {
      setError("We couldn’t open checkout. Please try again in a moment.");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <ShopDrawer title="Your shopping bag" open={open} onClose={onClose}>
      {!items.length ? (
        <div className="grid flex-1 place-content-center justify-items-center gap-4 px-5 text-center">
          <ShoppingBag aria-hidden="true" size={34} strokeWidth={1.2} className="text-[#2f4170]" />
          <p className="font-display text-2xl font-light">Your bag is empty.</p>
          <a className={primaryButton} href="#collection" onClick={onClose}>Browse the collection <ArrowRight size={16} aria-hidden="true" /></a>
        </div>
      ) : (
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={checkout}>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 sm:px-8">
            <ul className="divide-y divide-[#d8d0c1]">
              {items.map((item) => {
                const design = getDesignById(item.designId);
                if (!design) return null;
                const size = PETS_SIZES[item.sizeId];
                const colorway = getOrderColorway(design, item.colorway);
                const nameFee = item.personalised ? PERSONALISATION_FEE_PENCE : 0;
                return (
                  <li key={item.id} className="grid grid-cols-[4.25rem_1fr] gap-3 py-5 sm:grid-cols-[6rem_1fr] sm:gap-4">
                    <Image
                      src={getFormatImage(design, item.sizeId, false, item.breed, item.colorway)}
                      alt=""
                      width={120}
                      height={100}
                      className="aspect-[5/4] w-full object-cover"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                        <h3 className="font-display text-[22px] leading-tight font-light">{design.name}</h3>
                        <p className="flex items-baseline gap-1.5 text-sm font-medium tabular-nums">
                          <span>{formatGbp((size.pricePence + nameFee) * item.quantity)}</span>
                        </p>
                      </div>
                      <p className="mt-1 text-sm text-[#5f5448]">{[size.name, colorway?.label, item.personalised ? "Pet-name personalisation" : "Standard"].filter(Boolean).join(" · ")}</p>
                      {item.personalised && <p className="mt-1 text-xs text-[#5f5448]">Includes +{formatGbp(nameFee)} per surround</p>}
                      {item.breed && <p className="mt-1 text-sm break-words text-[#5f5448]">{item.breed === DOG_BREEDS.at(-1) ? "Other breed" : item.breed}{item.note ? ` · ${item.note}` : ""}</p>}

                      {item.personalised && (
                        <label className="mt-3 block space-y-1 text-sm font-medium">
                          <span>Pet&apos;s name to print<span className="sr-only"> for {design.name}, {size.name}</span></span>
                          <input
                            id={`bag-name-${item.id}`}
                            className={field}
                            value={item.petName}
                            onChange={(event) => updateBagLine(item.id, { petName: event.target.value })}
                            maxLength={MAX_PET_NAME_LENGTH}
                            autoComplete="off"
                            disabled={loading}
                            required
                          />
                        </label>
                      )}

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-[#d8d0c1]" role="group" aria-label={`${design.name} quantity`}>
                          <button type="button" aria-label="Decrease quantity" disabled={item.quantity <= 1 || loading} onClick={() => updateBagLine(item.id, { quantity: item.quantity - 1 })} className="grid size-10 place-items-center hover:bg-[#ece5d8] disabled:opacity-40">
                            <Minus size={15} aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">{item.quantity}</span>
                          <button type="button" aria-label="Increase quantity" disabled={item.quantity >= maxQuantity || loading} onClick={() => updateBagLine(item.id, { quantity: item.quantity + 1 })} className="grid size-10 place-items-center hover:bg-[#ece5d8] disabled:opacity-40">
                            <Plus size={15} aria-hidden="true" />
                          </button>
                        </div>
                        <button type="button" disabled={loading} aria-label={`Remove ${design.name}`} onClick={() => updateBagLine(item.id, null)} className="min-h-10 text-xs text-[#5f5448] underline underline-offset-4">Remove</button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-[#d8d0c1] py-5">
              <fieldset onInput={beginCheckout} className="mb-4 space-y-3">
                <legend className="font-display text-2xl">Delivery address</legend>
                <p className="text-sm text-[#5f5448]">Free tracked delivery to mainland Great Britain. Stripe will ask for your billing details.</p>
                {[
                  ["Recipient’s full name", "recipient", "name"],
                  ["House number and street", "street", "address-line1"],
                  ["Flat or building (optional)", "flat", "address-line2"],
                  ["Town or city", "town", "address-level2"],
                ].map(([label, name, token]) => (
                  <label key={name} className="block space-y-1 text-sm font-medium">
                    <span>{label}</span>
                    <input className={field} name={name} required={name !== "flat"} autoComplete={`shipping ${token}`} maxLength={120} disabled={loading} />
                  </label>
                ))}
              </fieldset>
              <label className="mb-4 block space-y-1 text-sm font-medium">
                <span>Delivery postcode</span>
                <input required autoComplete="shipping postal-code" className={field} maxLength={10}
                  value={postcode} disabled={loading} placeholder="SW1A 1AA"
                  onChange={(event) => {
                    beginCheckout();
                    setPostcode(event.target.value);
                    event.target.setCustomValidity(deliveryPostcodeError(event.target.value));
                    setError("");
                  }} />
              </label>
              <label className="block space-y-2 text-sm font-medium">
                <span>Order or delivery note <span className="font-normal">(optional)</span></span>
                <textarea className={field} rows={2} maxLength={490} disabled={loading} value={orderNote} onChange={(event) => setOrderNote(event.target.value)} />
              </label>
              <dl className="mt-5 space-y-2 text-sm tabular-nums">
                <div className="flex justify-between gap-4"><dt>Items subtotal (inc. 20% UK VAT)</dt><dd>{formatGbp(subtotal)}</dd></div>
                {personalisationPence > 0 && <div className="flex justify-between gap-4 text-xs text-[#5f5448]"><dt>Pet-name personalisation included above</dt><dd>+{formatGbp(personalisationPence)}</dd></div>}
                <div className="flex justify-between gap-4"><dt>{SHIPPING_CONFIG.displayLabel}</dt><dd>{shippingPrice}</dd></div>
              </dl>
              <p className="mt-2 text-xs leading-relaxed text-[#5f5448]">{[SHOP_COPY.leadTimeNote, SHOP_COPY.christmasCutoffNote, SHOP_COPY.notIncludedNote].filter(Boolean).join(" ")}</p>

              <div className="mt-5 border border-[#d8d0c1] bg-[#f5f0e7] p-3.5">
                <p className={`${smallLabel} text-[#2f4170]`}>Personalisation &amp; returns</p>
                <p className="mt-2 text-xs leading-relaxed text-[#5f5448]">{personalisationTerms} <Link href="/pets/delivery-returns" className="font-medium underline underline-offset-2">Delivery &amp; returns</Link></p>
                {personalised.length > 0 && (
                  <label className="mt-3 flex items-start gap-2.5 border-t border-[#d8d0c1] pt-3 text-sm leading-relaxed">
                    <input id="bag-personalised-terms" type="checkbox" required checked={accepted} disabled={loading} onChange={(event) => setAcceptedTermsFor(event.target.checked ? consentKey : null)} className="mt-1 size-4 shrink-0 accent-[#2f4170]" />
                    <span>I understand that change-of-mind cancellation for my personalised items ends when production starts.</span>
                  </label>
                )}
              </div>
            </div>
          </div>
          <div className="shrink-0 border-t border-[#d8d0c1] px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8">
            <dl className="flex items-baseline justify-between gap-4 text-sm font-medium tabular-nums">
              <dt>Total (inc. VAT)</dt>
              <dd className="font-display text-3xl leading-none">{formatGbp(total)}</dd>
            </dl>
            {error && <p role="alert" className="mt-2 text-sm font-medium text-[#8a3027]">{error}</p>}
            {overLimit && <p className="mt-2 text-xs font-medium text-[#8a3027]">Please reduce your bag to {maxCheckoutQuantity} surrounds or fewer for checkout.</p>}
            {(missingName || (personalised.length > 0 && !accepted)) && (
              <button
                type="button"
                onClick={() => document.getElementById(missingName ? `bag-name-${missingName.id}` : "bag-personalised-terms")?.focus()}
                className="mt-1.5 min-h-8 text-left text-xs font-medium text-[#2f4170] underline underline-offset-4"
              >
                {missingName ? "Enter a pet’s name for each personalised item" : "Review personalised terms to continue"}
              </button>
            )}
            <button disabled={loading || overLimit || Boolean(missingName) || (personalised.length > 0 && !accepted)} className={`${primaryButton} mt-2.5 w-full`} type="submit">
              {loading ? "Opening secure checkout…" : "Proceed to secure checkout"} <ArrowRight size={17} aria-hidden="true" />
            </button>
            <p className="mt-2 text-center text-xs leading-relaxed text-[#5f5448]">Stripe shows available payment methods at checkout.</p>
          </div>
        </form>
      )}
    </ShopDrawer>
  );
}
