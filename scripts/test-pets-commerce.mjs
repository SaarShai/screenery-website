import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

// Load the same TS routes on Node 20, resolving the app's @/ alias without starting Next.
function sourceLoader() {
  const modules = new Map();
  function load(path) {
    if (modules.has(path)) return modules.get(path).exports;
    const entry = { exports: {} };
    modules.set(path, entry);
    const nativeRequire = createRequire(path);
    const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    });
    new Function("require", "module", "exports", outputText)((id) => {
      if (id.startsWith("@/")) return load(join(root, "src", `${id.slice(2)}.ts`));
      if (id.startsWith(".")) return load(resolve(dirname(path), `${id}.ts`));
      return nativeRequire(id);
    }, entry, entry.exports);
    return entry.exports;
  }
  return (path) => load(join(root, "src", `${path}.ts`));
}

const load = sourceLoader();
const { cartItems, checkoutMode, encodeStripeForm, gbShippingPence, getStripeOrder, stripeCheckoutForm, validateCheckout, verifyStripeWebhookSignature } = load("lib/pets-shop/stripe");
const { CHRISTMAS_CUTOFF, COLLECTIONS, getAvailableSizes, getColorway, getDesignById, getFormatImage, getSizeById, isSizeAvailableForDesign, PETS_SHOP_DESIGNS, PETS_SIZES, SHIPPING_CONFIG, SHOP_COPY, SIZE_ORDER } = load("data/pets-shop");
const { fulfillOrder } = load("lib/pets-shop/orders");
const checkout = load("app/api/pets-checkout/route");
const webhook = load("app/api/stripe-webhook/route");
const interest = load("app/api/pets-interest/route");
const base = "http://localhost:3000";
const item = { designId: "toile", sizeId: "alcove", quantity: 1, personalised: false, petName: "" };
const namedItem = { ...item, personalised: true, petName: "Milo" };
const patchworkItem = { ...item, designId: "patchwork" };
const retiredPatchwork = [
  ["english-country-calico", "English Country Calico"],
  ["fireside-heritage-plaid", "Fireside Heritage Plaid"],
];
const secret = "whsec_fixture_value";
const sign = (body, timestamp, key = secret) => createHmac("sha256", key).update(`${timestamp}.${body}`, "utf8").digest("hex");
const post = (path, body, headers = {}) => new Request(`${base}/api/${path}`, {
  method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body),
});
const delivery = { name: "Sam Example", line1: "1 Private Street", city: "London" };
const submit = (cart, ip = "192.0.2.1") => checkout.POST(post("pets-checkout", { delivery, deliveryPostcode: "SW1A 1AA", ...cart }, { "x-forwarded-for": ip }));
const lookup = (id, handler = checkout) => handler.GET(new Request(`${base}/api/pets-checkout?session_id=${id}`));

process.env.RESEND_API_KEY = "re_dummy";
delete process.env.STRIPE_SECRET_KEY;
delete process.env.STRIPE_WEBHOOK_SECRET;
delete process.env.PETS_ORDERS_SHEET_URL;
delete process.env.PETS_SHEET_URL;
delete process.env.PETS_DEMO_CHECKOUT;
delete process.env.PETS_PREVIEW_TEST;
delete process.env.PETS_GB_SHIPPING_PENCE;
delete process.env.VERCEL;
delete process.env.VERCEL_ENV;
process.env.NODE_ENV = "development";

await test("the Christmas cutoff copy comes from one constant", () => {
  assert.deepEqual({ ...CHRISTMAS_CUTOFF }, { enabled: false, date: "2026-12-14", time: "16:00" });
  assert.equal(SHOP_COPY.christmasCutoffNote, "");
});

await test("Stripe HMAC allows rotated signatures and rejects tampering, stale and future replays", () => {
  const body = '{"type":"checkout.session.completed","name":"Français 🐾"}';
  const now = 1_700_000_000;
  const valid = `t=${now},v1=${sign(body, now)}`;
  assert.equal(verifyStripeWebhookSignature(body, valid, secret, now), true);
  assert.equal(verifyStripeWebhookSignature(`${body} `, valid, secret, now), false);
  assert.equal(verifyStripeWebhookSignature(body, valid, secret, now + 300), true);
  assert.equal(verifyStripeWebhookSignature(body, valid, secret, now + 301), false);
  assert.equal(verifyStripeWebhookSignature(body, valid, secret, now - 301), false);
  assert.equal(verifyStripeWebhookSignature(body, `t=${now},v1=${sign(body, now, "whsec_old")},v0=legacy,v1=${sign(body, now)}`, secret, now), true);
  for (const header of [null, `v1=${sign(body, now)}`, "t=abc,v1=dead", `t=${now},t=${now},v1=${sign(body, now)}`, `t=${now},v1=z${"0".repeat(63)}`]) {
    assert.equal(verifyStripeWebhookSignature(body, header, secret, now), false);
  }
});

await test("Stripe forms preserve bracketed indices, UTF-8, booleans, empty strings and zero", () => {
  const form = encodeStripeForm({ metadata: { note: "Milo & Zoë + 🐾", empty: "", nil: null }, items: [{ amount: 0 }, { enabled: false }], unset: undefined });
  assert.deepEqual(Object.fromEntries(new URLSearchParams(form.toString())), {
    "metadata[note]": "Milo & Zoë + 🐾", "metadata[empty]": "", "items[0][amount]": "0", "items[1][enabled]": "false",
  });
  assert.match(form.toString(), /items%5B0%5D%5Bamount%5D=0/);
});

await test("all four formats use catalog prices and add £65 per printed name", async () => {
  const prices = { alcove: 24900, suite: 29500, pantry: 19500, threshold: 49500 };
  assert.equal(getSizeById("compact"), undefined);
  assert.deepEqual(SIZE_ORDER, Object.keys(prices));
  assert.deepEqual(SIZE_ORDER.map((id) => PETS_SIZES[id].name), ["The Alcove", "The Suite", "The Pantry", "The Divider"]);
  for (const [sizeId, basePrice] of Object.entries(prices)) {
    const spec = PETS_SIZES[sizeId];
    assert.equal(spec.pricePence, basePrice);
    assert.equal(spec.priceDisplay, `£${basePrice / 100}`);
    for (const key of ["compareAtPence", "compareAtDisplay", "discountLabel"]) assert.equal(key in spec, false);
    const cart = validateCheckout({
      items: [{ ...patchworkItem, sizeId }, { ...patchworkItem, sizeId, quantity: 2, personalised: true, petName: "OTIS" }],
      acceptedPersonalisedTerms: true,
    });
    const form = stripeCheckoutForm(cart, base, { ...delivery, postcode: "SW1A 1AA" });
    assert.equal(form.get("line_items[0][price_data][unit_amount]"), String(basePrice));
    assert.equal(form.get("line_items[1][price_data][unit_amount]"), String(basePrice + 6500));
    assert.equal(cartItems(cart)[1].amountTotalPence, (basePrice + 6500) * 2);
  }
  const design = {
    ...PETS_SHOP_DESIGNS.find(({ id }) => id === "woodblock"),
    colorways: undefined,
    images: { alcove: "/test-alcove.jpg", suite: "/test-suite.jpg", pantry: "/test-pantry.jpg" },
    personalisedImages: { pantry: "/test-pantry-personalised.jpg" },
  };
  assert.equal(getFormatImage(design, "pantry"), "/test-pantry.jpg");
  assert.equal(getFormatImage(design, "pantry", true), "/test-pantry-personalised.jpg");
  assert.equal(getFormatImage(design, "threshold", true), "/pets/home/structure-threshold.jpg");
});

const finalCatalog = "/pets/home/catalog/final";
const formats = { alcove: "alcove", suite: "suite", pantry: "pantry", threshold: "divider" };

await test("catalog collections match their designs and every synced final JPEG has a catalog role", async () => {
  assert.deepEqual(COLLECTIONS.map(({ id, label }) => [id, label]), [
    ["all", "All designs"], ["ornamental", "Ornamental"], ["novelties", "Novelty"],
    ["illustrated", "Illustrated"], ["cities", "Cities"],
  ]);
  const collections = new Map(COLLECTIONS.map(({ id, label }) => [id, label]));
  for (const design of PETS_SHOP_DESIGNS) assert.equal(design.collectionLabel, collections.get(design.collection), design.id);
  for (const id of ["christmas-jumper", "nutcracker-theatre"]) {
    assert.equal(getDesignById(id), undefined);
    assert.throws(() => validateCheckout({ items: [{ ...item, designId: id }] }), /available design and size/);
  }
  assert.equal(getDesignById("gingerbread"), undefined);
  assert.equal(getDesignById("winter-proscenium"), undefined);
  assert.deepEqual(PETS_SHOP_DESIGNS.filter(({ collection }) => collection === "cities").map(({ id }) => id), [
    "london", "paris", "berlin", "sydney", "new-york", "zurich",
  ]);
  for (const city of ["london", "paris", "berlin", "sydney", "new-york", "zurich"]) {
    const design = getDesignById(city);
    assert.deepEqual(getAvailableSizes(design), ["alcove"]);
    assert.equal(getFormatImage(design, "alcove"), `/pets/cities/skyline/${city}.webp`);
  }
  assert.deepEqual(PETS_SHOP_DESIGNS.filter(({ collection }) => collection === "novelties").map(({ id }) => id).sort(), [
    "dogs-at-the-seaside", "lounging-hound", "out-of-office", "pick-and-mix", "reservoir-dogs", "the-last-sausage",
  ]);
  const hotel = readFileSync(join(root, "src/data/pets-hotel.json"), "utf8");
  for (const id of ["reservoir-dogs", "the-last-sausage"]) {
    const design = getDesignById(id);
    assert.deepEqual(getAvailableSizes(design), ["alcove"]);
    assert.ok(!hotel.includes(id));
    for (const src of [design.images.alcove, design.artworkPair, design.roomImages.alcove]) {
      assert.ok(src.startsWith("/pets/home/novelty/") && existsSync(join(root, "public", src)), src);
    }
  }
  assert.equal(getDesignById("patchwork").collection, "ornamental");
  for (const id of ["woodblock", "travelposter", "garden-pavilion", "library-cat", "night-train", "cottage-hearth"]) {
    assert.equal(getDesignById(id).collection, "illustrated", id);
  }
  assert.equal(getDesignById("tinned-fish"), undefined);
  assert.equal(getDesignById("raked-sand"), undefined);

  const images = new Set(PETS_SHOP_DESIGNS.flatMap((design) => [
    ...getAvailableSizes(design).map((size) => getFormatImage(design, size)),
    ...Object.values(design.images),
    ...Object.values(design.roomImages ?? {}),
    ...Object.values(design.personalisedImages ?? {}),
    ...Object.values(design.breedImages ?? {}).flatMap((views) => Object.values(views)),
    ...(design.colorways ?? []).flatMap(({ studioAlcove, roomAlcove }) => roomAlcove ? [studioAlcove, roomAlcove] : [studioAlcove]),
  ]));
  for (const [previous, approved] of [
    ["01-pick-and-mix-room-alcove.jpg", "01-pet-shop-room-alcove.jpg"],
    ["03-lounging-hound-suite.jpg", "03-whole-hound-suite.jpg"],
    ["16-out-of-office-room-alcove.jpg", "16-beach-wave-room-alcove.jpg"],
    ["18-dogs-at-the-seaside-alcove.jpg", "18-dogs-seaside-alcove.jpg"],
  ]) {
    const previousPath = `${finalCatalog}/${previous}`;
    const previousBuf = await readFile(join(root, "public", previousPath));
    const approvedBuf = await readFile(join(root, "public", finalCatalog, approved));
    assert.equal(previousBuf.equals(approvedBuf), true, `${previous} should match approved ${approved}`);
    images.add(previousPath);
  }
  for (const retired of [
    "09-nutcracker-theatre-alcove.jpg",
    "09-nutcracker-theatre-room-alcove.jpg",
    "10-christmas-jumper-alcove.jpg",
    "10-christmas-jumper-room-alcove.jpg",
    "06-winter-proscenium-alcove.jpg",
    "11-gingerbread-alcove-alcove.jpg",
    "11-gingerbread-alcove-room-alcove.jpg",
    "12-gingerbread-room-suite.jpg",
    "12-gingerbread-suite.jpg",
  ]) images.add(`${finalCatalog}/${retired}`);
  for (const image of images) assert.ok((await readFile(join(root, "public", image))).length > 0, image);
  const finalPhotos = (await readdir(join(root, "public", finalCatalog))).filter((name) => name.endsWith(".jpg"));
  assert.deepEqual(new Set([...images].filter((image) => image.startsWith(`${finalCatalog}/`))), new Set(finalPhotos.map((name) => `${finalCatalog}/${name}`)));
  assert.equal(new Set(PETS_SHOP_DESIGNS.map(({ samplePetName }) => samplePetName)).size, PETS_SHOP_DESIGNS.length);
  assert.equal(PETS_SIZES.alcove.heightCm, "up to 59.5 cm");
  assert.equal(PETS_SIZES.suite.heightCm, "up to 59.5 cm");
  assert.equal(SHIPPING_CONFIG.defaultGbShippingPence, 0);
});

await test("Ornamental designs have Studio, Room and named Alcove photography", async () => {
  const homeLifestyle = "/pets/home/lifestyle";
  const lifestyleOverrides = {
    toile: { alcove: `${homeLifestyle}/01-toile-alcove-home.jpg` },
    chinoiserie: { suite: `${homeLifestyle}/02-chinoiserie-suite-home.jpg` },
    linocut: { pantry: `${homeLifestyle}/03-linocut-pantry-home.jpg` },
    verdure: { threshold: `${homeLifestyle}/04-verdure-divider-home.jpg` },
  };
  const lifestyleFiles = (await readdir(join(root, "public", homeLifestyle))).filter((name) => name.endsWith(".jpg")).sort();
  assert.deepEqual(lifestyleFiles, [
    "01-toile-alcove-home.jpg",
    "02-chinoiserie-suite-home.jpg",
    "03-linocut-pantry-home.jpg",
    "04-verdure-divider-home.jpg",
  ]);
  const ornamental = [
    ["toile", "20-toile", "Milo"], ["chinoiserie", "21-chinoiserie", "Luna"],
    ["linocut", "22-linocut", "Max"], ["verdure", "23-verdure", "Buddy"],
    ["modern-graphic", "24-modern-graphic", "Cooper"], ["botanical", "25-botanical", "Daisy"],
    ["azulejo", "27-azulejo", "Poppy"],
    ["cane", "28-cane", "Barnaby"],
  ];
  for (const [id, stem, sampleName] of ornamental) {
    const design = PETS_SHOP_DESIGNS.find((entry) => entry.id === id);
    const base = `/pets/home/catalog/ornamental/${stem}`;
    for (const [size, format] of Object.entries(formats)) {
      const studio = id === "azulejo" && size === "alcove" ? `${finalCatalog}/27-azulejo-perspective-fixed-v3.jpg` : `${base}-${format}.jpg`;
      const room = lifestyleOverrides[id]?.[size] ?? `${base}-room-${format}.jpg`;
      assert.equal(getFormatImage(design, size), studio);
      assert.equal(design.roomImages[size], room);
    }
    assert.equal(design.samplePetName, sampleName);
    assert.equal(getFormatImage(design, "alcove", true), `${finalCatalog}/${stem}-alcove-personalised.jpg`);
    assert.equal(getFormatImage(design, "pantry", true), design.images.pantry);
  }
});

await test("Patchwork has four patch-free sashiko colourways and reserves the OTIS photo for named Indigo", () => {
  const design = getDesignById("patchwork");
  const named = `${finalCatalog}/26-patchwork-alcove-personalised.jpg`;
  const options = [
    ["indigo-sashiko", "Indigo Sashiko", "#27406B", "#E9DFCE", "26-patchwork-indigo-default"],
    ["terracotta-ochre", "Terracotta & Ochre", "#A8482B", "#D69838", "26-patchwork-terracotta-ochre"],
    ["sage-olive", "Forest Sage & Olive", "#4E6A52", "#B5A888", "26-patchwork-sage-olive"],
    ["claret-rose", "Claret & Muted Rose", "#742D3C", "#CFA19A", "26-patchwork-claret-rose"],
  ];
  assert.equal(design.samplePetName, "OTIS");
  assert.match(design.summary, /four colourways/);
  assert.deepEqual(design.colorways.map(({ id, label, swatchHex, secondaryHex, studioAlcove }) => [
    id, label, swatchHex, secondaryHex, studioAlcove,
  ]), options.map(([id, label, primary, secondary, stem]) => [id, label, primary, secondary, `${finalCatalog}/${stem}.jpg`]));
  const indigo = getColorway(design);
  assert.equal(indigo.id, "indigo-sashiko");
  assert.equal(getFormatImage(design, "alcove"), indigo.studioAlcove);
  assert.equal(getFormatImage(design, "alcove", true), named);
  assert.equal(getFormatImage(design, "suite"), `${finalCatalog}/26-patchwork-suite.jpg`);
  assert.equal(getFormatImage(design, "pantry"), "/pets/hotel/ornamental/26-patchwork-pantry.jpg");
  assert.equal(getFormatImage(design, "threshold"), `${finalCatalog}/26-patchwork-divider.jpg`);
  assert.deepEqual(design.roomImages, {
    alcove: `${finalCatalog}/26-patchwork-room-alcove.jpg`,
    suite: `${finalCatalog}/26-patchwork-room-suite.jpg`,
    threshold: `${finalCatalog}/26-patchwork-room-divider.jpg`,
  });
  for (const { id, studioAlcove } of design.colorways.slice(1)) {
    assert.equal(getFormatImage(design, "alcove", false, "", id), studioAlcove);
    assert.equal(getFormatImage(design, "alcove", true, "", id), studioAlcove);
    assert.equal(getFormatImage(design, "threshold", false, "", id), studioAlcove);
  }
});

await test("Zen Garden 3-scene switcher and Alcove-only designs respect format availability and checkout validation", () => {
  const zen = getDesignById("woodblock");
  assert.equal(zen.name, "Zen Garden");
  assert.equal(zen.colorwayLabel, "Scene");
  assert.deepEqual(zen.colorways.map(({ id, label }) => [id, label]), [
    ["woodblock", "Woodblock"], ["raked-sand", "Raked Sand"], ["moon-gate", "Moon Gate"],
  ]);
  for (const { id, studioAlcove, roomAlcove } of zen.colorways) {
    assert.ok(studioAlcove.endsWith(".jpg"));
    assert.ok(roomAlcove.endsWith(".jpg"));
    assert.equal(getFormatImage(zen, "alcove", false, "", id), studioAlcove);
  }
  for (const id of ["reservoir-dogs", "the-last-sausage", "cottage-hearth"]) {
    const design = getDesignById(id);
    assert.deepEqual(getAvailableSizes(design), ["alcove"]);
    assert.throws(() => validateCheckout({ items: [{ ...item, designId: id, sizeId: "suite" }] }), /available design and size/);
  }
});

await test("new Alcove and Wave 12 Studio and Room photos are wired to the right designs", async () => {
  const wave12 = {
    "pick-and-mix": "01-pick-and-mix",
    "night-train": "36-night-train",
    "dogs-at-the-seaside": "18-dogs-at-the-seaside",
    "garden-pavilion": "34-garden-pavilion",
    "lounging-hound": "03-lounging-hound",
    "out-of-office": "16-out-of-office",
    "library-cat": "35-library-cat",
    woodblock: "29-japanese-woodblock",
    travelposter: "30-grand-tour",
  };
  const otherStems = ["15-cabana-club", "17-marine"];
  const upgradedAlcoves = {
    "pick-and-mix": "01-pet-shop-non-named-v3.jpg",
    "lounging-hound": "03-whole-hound-v4.jpg",
    "out-of-office": "16-beach-wave-clean-v2.jpg",
    "dogs-at-the-seaside": "18-dogs-seaside-alcove.jpg",
  };
  const upgradedRoomAlcoves = {
    "pick-and-mix": "01-pet-shop-room-alcove.jpg",
    "out-of-office": "16-beach-wave-room-alcove.jpg",
  };
  const petShop = getDesignById("pick-and-mix");
  assert.equal(petShop.samplePetName, "PIP");
  assert.equal(getFormatImage(petShop, "alcove", true), `${finalCatalog}/01-pet-shop-named-v3.jpg`);
  const files = new Set(await readdir(join(root, "public", finalCatalog)));
  for (const [id, stem] of [...Object.entries(wave12), ...otherStems.map((stem) => [stem.slice(3), stem])]) {
    const design = PETS_SHOP_DESIGNS.find((entry) => entry.id === id);
    assert.ok(design, id);
    assert.equal(Boolean(design.isPlaceholder), false, id);
    for (const [size, format] of Object.entries(formats)) {
      const allowed = isSizeAvailableForDesign(design, size);
      const studio = size === "suite" && id === "lounging-hound" ? "03-whole-hound-suite.jpg"
        : (size === "alcove" && upgradedAlcoves[id]) || `${stem}-${format}.jpg`;
      const room = (size === "alcove" && upgradedRoomAlcoves[id]) || `${stem}-room-${format}.jpg`;
      if (size !== "alcove" && ["marine", "cabana-club"].includes(id)) {
        assert.ok(allowed);
        assert.equal(getFormatImage(design, size), design.images[size]);
        assert.ok(design.roomImages[size]);
        continue;
      }
      const required = allowed && (size === "alcove" || Object.hasOwn(wave12, id));
      assert.equal(design.images[size], allowed && (required || files.has(studio)) ? `${finalCatalog}/${studio}` : undefined, studio);
      assert.equal(design.roomImages[size], allowed && (required || files.has(room)) ? `${finalCatalog}/${room}` : undefined, room);
      if (required) assert.equal(getFormatImage(design, size), `${finalCatalog}/${studio}`);
    }
  }
});

await test("Hotels offers Whole Dog in Alcove, Suite and Pantry only for every breed", () => {
  const hotel = JSON.parse(readFileSync(join(root, "src/data/pets-hotel.json"), "utf8"));
  const dogs = hotel.collections.flatMap(({ designs }) => designs).find(({ id }) => id === "whole-dog");
  assert.ok(dogs.breeds.length > 0);
  for (const breed of dogs.breeds) {
    assert.deepEqual(Object.keys(breed.images).sort(), ["alcove", "pantry", "suite"], breed.name);
  }
});

await test("Whole Dog uses the selected breed photos and keeps the generic fallback", () => {
  const design = PETS_SHOP_DESIGNS.find(({ id }) => id === "lounging-hound");
  for (const [breed, stem, proof] of [
    ["Pug", "04-pug", "04-whole-pug"],
    ["Golden Retriever", "05-golden-retriever", "05-whole-retriever"],
    ["Border Collie", "06-border-collie", "06-whole-collie"],
  ]) {
    const studio = `${finalCatalog}/${proof}-v4.jpg`;
    const suite = `${finalCatalog}/${proof}-suite.jpg`;
    const pantry = `/pets/hotel/ornamental/${proof}-pantry.jpg`;
    assert.equal(getFormatImage(design, "alcove", false, breed), studio);
    assert.equal(getFormatImage(design, "suite", false, breed), suite);
    assert.equal(getFormatImage(design, "pantry", false, breed), pantry);
    assert.equal(design.breedImages[breed].room, `${finalCatalog}/${stem}-room-alcove.jpg`);
    for (const [sizeId, image] of [["alcove", studio], ["suite", suite], ["pantry", pantry]]) {
      const cart = validateCheckout({ items: [{ ...item, designId: design.id, sizeId, breed }] });
      assert.equal(cart.hasPersonalisedItems, false);
      assert.equal(cart.acceptedPersonalisedTerms, false);
      assert.throws(() => validateCheckout({ items: [{ ...namedItem, designId: design.id, sizeId, breed }] }), /personalised item terms/);
      assert.equal(stripeCheckoutForm(cart, base, { ...delivery, postcode: "SW1A 1AA" }).get("line_items[0][price_data][product_data][images][0]"), `${base}${image}`);
    }
  }
  assert.equal(getFormatImage(design, "alcove", false, "Dachshund"), design.images.alcove);
  assert.equal(getFormatImage(design, "suite", false, "Dachshund"), `${finalCatalog}/03-whole-hound-suite.jpg`);
  assert.equal(isSizeAvailableForDesign(design, "threshold"), false);
  assert.deepEqual(getAvailableSizes(design), ["alcove", "suite", "pantry"]);
  assert.equal(design.images.threshold, undefined);
  assert.equal(design.roomImages.threshold, undefined);
  assert.throws(
    () => validateCheckout({ items: [{ ...item, designId: design.id, sizeId: "threshold", breed: "Pug" }], acceptedPersonalisedTerms: true }),
    /available design and size/,
  );
});

await test("checkout validates colourways against the selected design and sends the variant to Stripe", () => {
  for (const invalid of [
    { ...patchworkItem, colorway: "missing" },
    { ...patchworkItem, colorway: "" },
    { ...patchworkItem, colorway: null },
    { ...patchworkItem, colorway: { id: "indigo-sashiko" } },
    { ...item, colorway: "indigo-sashiko" },
    ...retiredPatchwork.map(([colorway]) => ({ ...patchworkItem, colorway })),
  ]) assert.throws(() => validateCheckout({ items: [invalid] }), /available colourway/);

  const cart = validateCheckout({
    items: [patchworkItem, { ...patchworkItem, colorway: "terracotta-ochre" },
      { ...patchworkItem, colorway: "sage-olive" },
      { ...patchworkItem, colorway: "claret-rose", personalised: true, petName: "Luna" }],
    acceptedPersonalisedTerms: true,
  });
  const labels = ["Indigo Sashiko", "Terracotta & Ochre", "Forest Sage & Olive", "Claret & Muted Rose"];
  const ids = ["indigo-sashiko", "terracotta-ochre", "sage-olive", "claret-rose"];
  const form = stripeCheckoutForm(cart, base, { ...delivery, postcode: "SW1A 1AA" });
  assert.deepEqual(cartItems(cart).map((line) => line.colorwayLabel), labels);
  assert.deepEqual(cartItems(cart).map((line) => line.unitAmountPence), [24900, 24900, 24900, 31400]);
  assert.deepEqual(JSON.parse(form.get("metadata[items_compact_json]")).map((entry) => entry[8]), ids);
  for (const [index, id] of ids.entries()) {
    const product = `line_items[${index}][price_data][product_data]`;
    const selected = getColorway(getDesignById("patchwork"), id);
    assert.equal(form.get(`${product}[metadata][colorway]`), id);
    assert.ok(form.get(`${product}[description]`).includes(labels[index]));
    assert.equal(form.get(`${product}[images][0]`), `${base}${selected.studioAlcove}`);
  }
});

await test("checkout validates the shared catalog, consent and quantities and ignores client price overrides", () => {
  for (const invalid of [
    { items: [{ ...item, designId: "not-in-the-catalog" }] },
    { items: [{ ...item, sizeId: "compact" }] },
    { items: [{ ...item, sizeId: "constructor" }] },
    { items: [{ ...item, designId: "lounging-hound" }], acceptedPersonalisedTerms: true },
    { items: [{ ...item, breed: "Unknown breed" }], acceptedPersonalisedTerms: true },
    { items: [namedItem] },
    { items: [namedItem], acceptedPersonalisedTerms: "true" },
    { items: [{ ...namedItem, petName: " <> " }], acceptedPersonalisedTerms: true },
    { items: [{ ...item, breed: "Dachshund" }] },
    ...[0, 11, 1.5, "2"].map((quantity) => ({ items: [{ ...item, quantity }] })),
    { items: [{ ...item, quantity: 10 }, { ...item, quantity: 10 }, item] },
  ]) assert.throws(() => validateCheckout(invalid));
  assert.throws(() => validateCheckout({ items: [{ ...item, petName: "Milo", personalised: false }], acceptedPersonalisedTerms: true }), /Select pet-name personalisation/);

  const cart = validateCheckout({
    acceptedPersonalisedTerms: true, amountTotalPence: 1, orderNote: "Call before delivery",
    items: [{ ...item, pricePence: 1 }, { ...namedItem, sizeId: "suite", designId: "lounging-hound", petName: "<Milo>", breed: "Dachshund", unit_amount: 1 }],
  });
  const form = stripeCheckoutForm(cart, "https://www.screenery.design", { ...delivery, postcode: "SW1A 1AA" });
  assert.equal(form.get("line_items[0][price_data][unit_amount]"), "24900");
  assert.equal(form.get("line_items[1][price_data][unit_amount]"), "36000");
  assert.match(form.get("line_items[1][price_data][product_data][name]"), /Milo/);
  assert.match(form.get("line_items[1][price_data][product_data][description]"), /Milo.*£65/);
  assert.equal(form.get("line_items[1][price_data][product_data][metadata][pet_name]"), "Milo");
  assert.equal(form.get("line_items[1][price_data][product_data][metadata][breed]"), "Dachshund");
  assert.equal(form.get("custom_fields[0][key]"), "petnameconfirm");
  assert.equal(form.get("custom_fields[0][label][custom]"), "Pet's name to print (confirm or update)");
  assert.equal(form.get("custom_fields[0][type]"), "text");
  assert.equal(form.get("custom_fields[0][optional]"), "true");
  assert.equal(form.get("custom_fields[0][text][maximum_length]"), "40");
  assert.equal(form.get("custom_fields[0][text][default_value]"), "Milo");
  assert.equal(stripeCheckoutForm(validateCheckout({ items: [item] }), base, { ...delivery, postcode: "SW1A 1AA" }).has("custom_fields[0][key]"), false);
  assert.equal(form.get("payment_intent_data[shipping][address][country]"), "GB");
  assert.equal(form.get("payment_intent_data[shipping][address][postal_code]"), "SW1A 1AA");
  assert.equal(form.get("payment_intent_data[shipping][name]"), "Sam Example");
  assert.ok(![...form.keys()].some(key => /^shipping_(address_collection|options)/.test(key)));
  assert.equal(form.get("phone_number_collection[enabled]"), "true");
  assert.match(form.get("custom_text[submit][message]"), /dispatch within 2–3 weeks/);
  assert.equal([...form.keys()].some(key => key.includes("delivery_estimate")), false);
  assert.equal(form.get("success_url"), "https://www.screenery.design/pets/home/order-confirmed?session_id={CHECKOUT_SESSION_ID}");
  assert.equal(form.get("cancel_url"), "https://www.screenery.design/pets/home#collection");
  assert.equal([...form.keys()].some((key) => key.startsWith("payment_method_types")), false);

  const largeCart = validateCheckout({ acceptedPersonalisedTerms: true, items: Array.from({ length: 20 }, (_, index) => ({
    ...namedItem, petName: `Milo ${index}`, note: '"'.repeat(160),
  })) });
  const chunks = [...stripeCheckoutForm(largeCart, base, { ...delivery, postcode: "SW1A 1AA" })].filter(([key]) => key.startsWith("metadata[items_compact_json"));
  assert.ok(chunks.every(([, value]) => value.length <= 490));
  assert.deepEqual(chunks.flatMap(([, value]) => JSON.parse(value)).map((entry) => entry[4]), largeCart.items.map((entry) => entry.petName));
});

const scratch = await mkdtemp(join(root, ".pets-commerce-test-"));
const originalCwd = process.cwd();
const originalFetch = globalThis.fetch;
try {
  process.chdir(scratch);
  globalThis.fetch = async () => assert.fail("Unexpected outbound request");

  await test("checkout binds the screened delivery address and rejects missing or unsafe fields", async () => {
    for (const bad of [null, {}, { ...delivery, name: " " }, { ...delivery, line1: "x".repeat(121) }, { ...delivery, city: "" }, { ...delivery, country: "IE" }]) {
      const response = await submit({ items: [item], delivery: bad }, "192.0.2.73");
      assert.equal(response.status, 400);
    }
  });

  await test("checkout screens unsupported delivery postcodes before creating a session", async () => {
    for (const deliveryPostcode of [undefined, "invalid", "bt1 1aa", "IM1 1AA", "HS1 2AB", "PO30 1AA", "KW15 1AA", "KA27 8AA", "PA78 6AA", "IV51 9AA"]) {
      const result = await submit({ items: [item], deliveryPostcode }, "192.0.2.70");
      assert.equal(result.status, 400);
      assert.match((await result.json()).error, /postcode|mainland/);
    }
    for (const postcode of ["sw1a 1aa", "M11AE", "PO1 1AA", "KW1 4AB", "IV40 8AA", "PH41 4AA"]) {
      assert.equal(load("data/pets-shop").deliveryPostcodeError(postcode), "");
    }
  });

  await test("production fails closed and local demo persists across a fresh route instance", async () => {
    process.env.VERCEL_ENV = "production";
    assert.equal(checkoutMode(), null);
    const guarded = await submit({ items: [item] });
    assert.equal(guarded.status, 503);
    assert.deepEqual(await guarded.json(), { error: "Online ordering is opening shortly." });
    process.env.PETS_DEMO_CHECKOUT = "1";
    assert.equal(checkoutMode(), null);
    process.env.STRIPE_SECRET_KEY = "sk_test_fixture";
    assert.equal(checkoutMode(), null);
    process.env.STRIPE_SECRET_KEY = "rk_live_fixture";
    assert.equal((await submit({ items: [item] })).status, 503);
    assert.equal(checkoutMode(), "stripe");
    process.env.VERCEL_ENV = "preview";
    assert.equal(checkoutMode(), null);
    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.PETS_DEMO_CHECKOUT;
    process.env.VERCEL_ENV = "preview";
    process.env.VERCEL = "1";
    assert.equal(checkoutMode(), null);
    delete process.env.VERCEL;
    delete process.env.VERCEL_ENV;
    assert.equal(checkoutMode(), "demo");

    process.env.PETS_GB_SHIPPING_PENCE = "-1";
    assert.equal(gbShippingPence(), 0);
    process.env.PETS_GB_SHIPPING_PENCE = "2500";
    assert.equal(gbShippingPence(), 0);
    process.env.PETS_GB_SHIPPING_PENCE = "0";
    assert.equal(gbShippingPence(), 0);
    process.env.PETS_ORDERS_SHEET_URL = "https://sheet.invalid/orders";
    assert.equal((await submit({ items: [{ ...item, petName: "Milo", personalised: false }], acceptedPersonalisedTerms: true })).status, 400);
    const badColorway = await submit({ items: [{ ...patchworkItem, colorway: "invalid" }] });
    assert.equal(badColorway.status, 400);
    assert.match((await badColorway.json()).error, /available colourway/);
    const result = await submit({
      items: [{ ...patchworkItem, pricePence: 1 }, {
        ...namedItem, designId: "patchwork", colorway: "claret-rose", sizeId: "pantry", quantity: 2,
      }],
      acceptedPersonalisedTerms: true,
    });
    assert.equal(result.status, 200);
    const { url, sessionId, mode } = await result.json();
    assert.equal(mode, "demo");
    assert.equal(url, `${base}/pets/home/order-confirmed?session_id=${sessionId}`);
    // Next can normalise 127.0.0.1 to localhost. Keep the same browser storage origin.
    for (const [origin, expected] of [
      ["http://127.0.0.1:3000", "http://127.0.0.1:3000"],
      ["http://127.0.0.1:8888", base],
      ["https://example.test", base],
    ]) {
      const response = await checkout.POST(post("pets-checkout", { items: [item], delivery, deliveryPostcode: "M1 1AE" },
        { origin, "x-forwarded-for": "192.0.2.52" }));
      assert.equal(new URL((await response.json()).url).origin, expected);
    }
    const persisted = await lookup(sessionId, sourceLoader()("app/api/pets-checkout/route"));
    assert.equal(persisted.status, 200);
    assert.equal(persisted.headers.get("cache-control"), "no-store");
    const order = await persisted.json();
    assert.equal(order.amountTotalPence, 76_900);
    assert.equal(order.amountShippingPence, 0);
    assert.equal(order.paymentStatus, "paid");
    assert.equal(order.customerEmail, null);
    assert.equal(order.items.length, 2);
    assert.equal(order.items[0].personalised, false);
    assert.equal(order.items[1].personalised, true);
    assert.equal(order.items[1].unitAmountPence, 26000);
    assert.deepEqual(order.items.map(({ colorway, colorwayLabel }) => [colorway, colorwayLabel]), [
      ["indigo-sashiko", "Indigo Sashiko"], ["claret-rose", "Claret & Muted Rose"],
    ]);
    assert.match(order.items[1].description, /Claret & Muted Rose/);
    assert.equal((await lookup("demo_not-a-session")).status, 400);
    delete process.env.PETS_GB_SHIPPING_PENCE;
    delete process.env.PETS_ORDERS_SHEET_URL;

    for (let attempt = 0; attempt < 10; attempt++) assert.equal((await submit({}, "192.0.2.2")).status, 400);
    const limited = await submit({ items: [item] }, "192.0.2.2");
    assert.equal(limited.status, 429);
    assert.ok(Number(limited.headers.get("retry-after")) > 0);
  });

  await test("Stripe route uses the form, masks private fields, logs a paid order, and ignores webhook retries", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_fixture";
    process.env.STRIPE_WEBHOOK_SECRET = secret;
    process.env.PETS_ORDERS_SHEET_URL = "https://sheet.invalid/orders";
    const sessionId = "cs_live_fixture";
    const checkoutUrl = "https://checkout.stripe.com/c/pay/cs_live_fixture";
    const sessionUrl = `https://api.stripe.com/v1/checkout/sessions/${sessionId}`;
    const cart = {
      deliveryPostcode: "n101pu",
      items: [{ ...namedItem, designId: "patchwork", colorway: "sage-olive", note: "item note" }],
      acceptedPersonalisedTerms: true, orderNote: "private note",
    };
    let createdForm;
    let sheetWrites = 0;
    const failedResponses = [Response.json({ ok: false }), new Response("<html>Error</html>"), Response.json({})];
    let sessionReads = 0;
    let lineReads = 0;
    const stripeLines = [{ description: "Patchwork Quilt surround · Milo", quantity: 1, amount_total: 31400, price: { product: "prod_fixture" } }];
    globalThis.fetch = async (url, init) => {
      if (url === "https://api.stripe.com/v1/checkout/sessions") {
        assert.equal(init.method, "POST");
        assert.equal(init.headers.Authorization, "Bearer sk_test_fixture");
        createdForm = init.body;
        return Response.json({ id: sessionId, url: checkoutUrl });
      }
      if (url === `${sessionUrl}?expand[]=line_items.data.price.product&expand[]=payment_intent`) {
        sessionReads++;
        return Response.json({
          id: sessionId, status: "complete", payment_status: "paid", amount_subtotal: 31400, amount_total: 33900, currency: "gbp", created: 1_700_000_000,
          total_details: { amount_shipping: 2500 },
          custom_fields: [{ key: "petnameconfirm", text: { value: "Mylo" } }],
          metadata: Object.fromEntries([...createdForm].filter(([key]) => key.startsWith("metadata[")).map(([key, value]) => [key.slice(9, -1), value])),
          customer_details: { name: "Ava Example", email: "ava@example.test", phone: "07700 900123" },
          payment_intent: { shipping: { name: "Sam Example", address: { line1: "1 Private Street", city: "London", postal_code: "N10 1PU", country: "GB" } } },
          line_items: { data: [], has_more: true },
        });
      }
      if (url === `${sessionUrl}/line_items?limit=20&expand[]=data.price.product`) {
        lineReads++;
        return Response.json({ data: stripeLines, has_more: false });
      }
      if (url === process.env.PETS_ORDERS_SHEET_URL) {
        assert.equal(init.method, "POST");
        const row = JSON.parse(init.body);
        assert.equal(row.sessionId, sessionId);
        assert.equal(row.orderRef, "LIVE_FIXTURE");
        assert.equal(row.customerEmail, "ava@example.test");
        assert.equal(row.shippingName, "Sam Example");
        assert.equal(row.shippingAddress, "1 Private Street, GB");
        assert.equal(row.phone, "07700 900123");
        assert.equal(row.orderNotes, "Order: private note | Item 1: item note");
        assert.equal(row.amountTotalGbp, 339);
        assert.equal(row.items[0].petName, "Mylo");
        assert.equal(row.items[0].colorway, "sage-olive");
        assert.equal(row.items[0].colorwayLabel, "Forest Sage & Olive");
        assert.equal(row.items[0].unitAmountPence, 31400);
        if (failedResponses.length) return failedResponses.shift();
        sheetWrites++;
        return Response.json({ ok: true });
      }
      assert.fail(`Unexpected outbound request to ${url}`);
    };

    const retiredCheckout = await submit({ items: [{ ...item, designId: "tinned-fish" }] });
    assert.equal(retiredCheckout.status, 400);
    assert.deepEqual(await retiredCheckout.json(), { error: "Choose an available design and size." });
    assert.equal(createdForm, undefined);
    assert.deepEqual(await (await submit(cart)).json(), { sessionId, url: checkoutUrl, mode: "stripe" });
    assert.equal(createdForm.get("payment_intent_data[shipping][address][postal_code]"), "N10 1PU");
    assert.equal(createdForm.get("line_items[0][price_data][unit_amount]"), "31400");
    const summaryResponse = await lookup(sessionId);
    const summary = await summaryResponse.text();
    assert.equal(summaryResponse.status, 200);
    assert.equal(JSON.parse(summary).customerEmail, "a***@example.test");
    assert.equal(JSON.parse(summary).customerName, "Ava");
    assert.equal(JSON.parse(summary).shippingName, "Sam");
    assert.equal(JSON.parse(summary).shippingPostcode, "N10 1PU");
    assert.equal(JSON.parse(summary).items[0].petName, "Mylo");
    assert.equal(JSON.parse(summary).items[0].colorwayLabel, "Forest Sage & Olive");
    for (const value of ["Private Street", "07700", "private note", "item note", "Example"]) assert.ok(!summary.includes(value));

    const deliver = (id, payment_status = "paid", age = 0, handler = webhook, type = "checkout.session.completed") => {
      const event = { id, type, data: { object: { id: sessionId, payment_status } } };
      const timestamp = Math.floor(Date.now() / 1000) - age;
      return handler.POST(post("stripe-webhook", event, { "Stripe-Signature": `t=${timestamp},v1=${sign(JSON.stringify(event), timestamp)}` }));
    };
    assert.equal((await deliver("evt_expired", "paid", 301)).status, 400);
    assert.equal((await deliver("evt_unpaid", "unpaid")).status, 200);
    assert.equal(sessionReads, 1);
    const originalError = console.error;
    try {
      console.error = (message) => assert.equal(message, "Pets order fulfilment failed");
      for (let i = 0; i < 3; i++) assert.equal((await deliver("evt_paid")).status, 500);
    } finally {
      console.error = originalError;
    }
    const replies = await Promise.all([
      deliver("evt_paid"), deliver("evt_async", "paid", 0, webhook, "checkout.session.async_payment_succeeded"),
    ]);
    for (const reply of replies) assert.deepEqual(await reply.json(), { received: true });
    await deliver("evt_new", "paid", 0, sourceLoader()("app/api/stripe-webhook/route"));
    assert.equal(lineReads, sessionReads);
    assert.equal(sheetWrites, 1);
    const orders = (await readFile(".data/pets-orders.jsonl", "utf8")).trimEnd().split("\n").map(JSON.parse);
    assert.equal(orders.filter((order) => order.sessionId === sessionId).length, 1);
  });

  await test("Stripe order history preserves retired labels and applies numbered name corrections", async () => {
    const cart = validateCheckout({
      items: [{ ...namedItem, designId: "patchwork" }, item, { ...namedItem, designId: "patchwork", sizeId: "threshold", petName: "Luna" }],
      acceptedPersonalisedTerms: true,
    });
    const form = stripeCheckoutForm(cart, base, { ...delivery, postcode: "SW1A 1AA" });
    assert.equal(form.has("custom_fields[0][text][default_value]"), false);
    assert.match(form.get("line_items[2][price_data][product_data][name]"), /^Item 3.*\(The Divider\) · Luna$/);
    assert.equal(form.get("line_items[2][price_data][product_data][metadata][size_id]"), "threshold");
    const compact = JSON.parse(form.get("metadata[items_compact_json]"));
    compact[0][8] = retiredPatchwork[0][0];
    compact[1][0] = "tinned-fish";
    compact[2][8] = retiredPatchwork[1][0];
    form.set("metadata[items_compact_json]", JSON.stringify(compact));
    let correction = "3: Loona";
    globalThis.fetch = async () => Response.json({
      id: "cs_test_multiple", status: "complete", payment_status: "paid", currency: "gbp", created: 1_700_000_000,
      metadata: Object.fromEntries([...form].filter(([key]) => key.startsWith("metadata[")).map(([key, value]) => [key.slice(9, -1), value])),
      custom_fields: [{ key: "petnameconfirm", text: { value: correction } }],
    });
    const confirmed = await getStripeOrder("cs_test_multiple");
    assert.deepEqual(confirmed.order.items.map(({ petName }) => petName), ["Milo", "", "Loona"]);
    assert.equal(confirmed.order.items[1].designName, "Tinned Fish");
    assert.equal(confirmed.order.items[1].description, "Screenery Pet Surround — Tinned Fish (The Alcove)");
    for (const [index, [id, label]] of retiredPatchwork.entries()) {
      const line = confirmed.order.items[index * 2];
      assert.equal(line.colorway, id);
      assert.equal(line.colorwayLabel, label);
      assert.ok(line.description.includes(label));
    }
    correction = "2: Buddy";
    const unmatched = await getStripeOrder("cs_test_multiple");
    assert.deepEqual(unmatched.order.items.map(({ petName }) => petName), ["Milo", "", "Luna"]);
    assert.equal(unmatched.details.petNameReview, "2: Buddy");
  });

  await test("a Resend outage still logs the order to the sheet and supports multiple alert recipients", async () => {
    process.env.RESEND_API_KEY = "re_test_fixture";
    process.env.PETS_ORDERS_NOTIFY_EMAIL = "alicia@wanderland.london, saar.shai@gmail.com";
    process.env.PETS_ORDERS_SHEET_URL = "https://sheet.invalid/orders";
    let emailOk = false;
    let emailBatch;
    const sheetRows = [];
    globalThis.fetch = async (url, init) => {
      if (String(url).startsWith("https://api.resend.com/")) {
        emailBatch = JSON.parse(init.body);
        return emailOk ? Response.json({ data: [{ id: "email_1" }, { id: "email_2" }] })
          : Response.json({ name: "application_error", message: "Resend outage", statusCode: 500 }, { status: 500 });
      }
      if (url === process.env.PETS_ORDERS_SHEET_URL) {
        sheetRows.push(JSON.parse(init.body).sessionId);
        return Response.json({ ok: true });
      }
      assert.fail(`Unexpected outbound request to ${url}`);
    };
    const order = {
      sessionId: "cs_live_resend_outage", mode: "stripe", status: "complete", paymentStatus: "paid", currency: "gbp",
      customerEmail: "ava@example.test", customerName: "Ava Example", shippingName: "Ava Example", shippingCity: "London", shippingPostcode: "N10 1PU",
      amountSubtotalPence: 24900, amountShippingPence: 0, amountTotalPence: 24900, hasPersonalisedItems: false,
      items: [{ description: "Screenery Pet Surround — Toile (The Alcove)", quantity: 1, unitAmountPence: 24900, amountTotalPence: 24900, personalised: false }],
      createdIso: new Date(0).toISOString(),
    };
    try {
      await assert.rejects(fulfillOrder(order), /Order email delivery failed/);
      assert.deepEqual(emailBatch[0].to, ["alicia@wanderland.london", "saar.shai@gmail.com"]);
      assert.deepEqual(sheetRows, [order.sessionId]);
      emailOk = true;
      await fulfillOrder(order);
      assert.equal(sheetRows.length, 2);
      await fulfillOrder({ ...order, sessionId: "cs_test_hold", shippingPostcode: "BT1 1AA" });
      assert.match(emailBatch[0].html, /HOLD before production/);
      assert.match(emailBatch[1].html, /check your delivery address/);
      process.env.VERCEL_ENV = "preview";
      process.env.PETS_PREVIEW_TEST = "1";
      const preview = stripeCheckoutForm(validateCheckout({ items: [item] }), base, { ...delivery, postcode: "SW1A 1AA" });
      assert.equal(preview.get("customer_email"), "alicia@wanderland.london");
      assert.equal(preview.get("metadata[source]"), "screenery_pets_home_preview");
      await assert.rejects(fulfillOrder(order), /test orders only/);
      await fulfillOrder({ ...order, sessionId: "cs_test_preview" });
      assert.equal(emailBatch.length, 2);
      for (const message of emailBatch) {
        assert.equal(message.to, "alicia@wanderland.london");
        assert.match(message.subject, /^\[TEST/);
        assert.match(message.html, /TEST ONLY/);
      }
      const breedLine = { ...order.items[0], breed: "Pug" };
      const printedLine = { ...breedLine, personalised: true, petName: "Milo" };
      for (const [suffix, items] of [["breed", [breedLine]], ["name", [printedLine]], ["mixed", [printedLine, breedLine]]]) {
        await fulfillOrder({ ...order, sessionId: "cs_test_" + suffix, items, hasPersonalisedItems: suffix !== "breed" });
        const customer = emailBatch[1].html;
        assert.equal(customer.includes("Optional cancellation form"), suffix !== "name");
        assert.equal(customer.includes("£29.95"), suffix !== "name");
        assert.equal(customer.includes("when production begins"), suffix !== "breed");
        assert.match(customer, /VAT invoice/);
        assert.match(customer, /reasonable return costs/);
        assert.doesNotMatch(customer, /RRP|% off|Personalised · Custom breed/);
      }
      process.env.VERCEL_ENV = "production";
      assert.equal(checkoutMode(), null);
    } finally {
      delete process.env.VERCEL_ENV;
      delete process.env.PETS_PREVIEW_TEST;
      process.env.RESEND_API_KEY = "re_dummy";
      delete process.env.PETS_ORDERS_NOTIFY_EMAIL;
      delete process.env.PETS_ORDERS_SHEET_URL;
    }
  });

  await test("the interest endpoint preserves the owner form and ignores honeypot input", async () => {
    globalThis.fetch = async () => assert.fail("Interest-only tests do not use the network");
    assert.equal((await interest.POST(post("pets-interest", { website: "bot" }))).status, 200);
    assert.equal((await interest.POST(post("pets-interest", { email: "invalid" }))).status, 400);
    const body = { email: "dog@example.test", pet: "Dog", bed: "Small", model: "The Alcove", design: "toile", for: "Home", pet_name: "Milo", notes: "Bespoke size", updates: true, utm_source: "example" };
    assert.deepEqual(await (await interest.POST(post("pets-interest", body))).json(), { ok: true });
    const log = JSON.parse(await readFile(".data/pets-interest.jsonl", "utf8"));
    assert.deepEqual(Object.fromEntries(Object.keys(body).map((key) => [key, log[key]])), { ...body, updates: "true" });
  });
} finally {
  globalThis.fetch = originalFetch;
  process.chdir(originalCwd);
  await rm(scratch, { recursive: true, force: true });
}

test("shop measurement requires consent, excludes personal fields and counts each paid live checkout once per tab", async () => {
  const { measureCart, measurePaidOrder } = load("lib/pets-shop/measurement");
  const { saveConsent, clearFallback } = load("lib/pets-shop/consent");
  const original = globalThis.window;
  const events = [];
  const storage = new Map();
  const session = new Map();
  const adapter = map => ({ getItem: k => map.get(k), setItem: (k,v) => map.set(k,v) });
  globalThis.window = {
    localStorage: adapter(storage), sessionStorage: adapter(session),
    dispatchEvent: e => events.push(e.detail),
  };
  const order = {
    sessionId: "cs_live_syntheticOnly", mode: "stripe", paymentStatus: "paid", status: "complete",
    currency: "gbp", customerEmail: "private@example.invalid", shippingPostcode: "SW1A 1AA",
    items: [{ designName: "Toile de Jouy", sizeName: "The Alcove", quantity: 2,
      unitAmountPence: 31400, petName: "Milo", description: "Private message" }],
  };
  try {
    measureCart("add_to_cart", [item]);
    await measurePaidOrder(order);
    assert.equal(events.length, 0);
    assert.equal(session.size, 0);
    saveConsent("all");
    for (const override of [{ mode: "demo" }, { sessionId: "cs_test_synthetic" },
      { paymentStatus: "unpaid" }, { status: "expired" }, { currency: "usd" }]) {
      await measurePaidOrder({ ...order, ...override });
    }
    measureCart("add_to_cart", [namedItem]);
    measureCart("begin_checkout", [item, namedItem]);
    await Promise.all([measurePaidOrder(order), measurePaidOrder(order)]);
    await measurePaidOrder(order);
    assert.deepEqual(events.map(e => [e.event, e.ecommerce.value]), [
      ["add_to_cart", 314], ["begin_checkout", 563], ["purchase", 628],
    ]);
    assert.match(events[2].ecommerce.transaction_id, /^[a-f0-9]{32}$/);
    assert.doesNotMatch(JSON.stringify(events), /Milo|private|SW1A|cs_live|@/i);
    saveConsent("essential");
    measureCart("add_to_cart", [item]);
    saveConsent("all");
    window.localStorage.setItem = () => { throw Error("blocked"); };
    saveConsent("essential");
    measureCart("add_to_cart", [item]);
    assert.equal(events.length, 3);
  } finally {
    clearFallback();
    if (original === undefined) delete globalThis.window;
    else globalThis.window = original;
  }
});

test("measurement URLs exclude checkout secrets, arbitrary inputs and unconsented ad click IDs", () => {
  const { cleanLanding } = load("lib/pets-shop/google");
  const url = new URL("https://www.screenery.design/pets/home?session_id=cs_live_ignore&email=private@example.org&utm_term=private&utm_source=google&gclid=abc-123#private");
  assert.equal(cleanLanding(url, false), "https://www.screenery.design/pets/home?utm_source=google");
  assert.equal(cleanLanding(url, true), "https://www.screenery.design/pets/home?utm_source=google&gclid=abc-123");
  url.pathname += "/order-confirmed";
  assert.equal(cleanLanding(url, true), "https://www.screenery.design/pets/home/order-confirmed");
});

test("measurement frame only permits GA collect, excluding the Ads beacon that reads parent URLs", () => {
  const response = load("app/api/pets-metrics/route").GET();
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
  const csp = response.headers.get("content-security-policy");
  for (const directive of ["connect-src", "img-src"]) {
    const sources = csp.split("; ").find(rule => rule.startsWith(directive)).split(" ").slice(1);
    assert.deepEqual(sources, ["https://*.google-analytics.com/g/collect", "https://*.analytics.google.com/g/collect"]);
  }
});

test("city styles remain distinct and historical orders retain the original poster", () => {
  const read = sourceLoader();
  const shop = read("data/pets-shop");
  const stripe = read("lib/pets-shop/stripe");
  for (const design of shop.PETS_SHOP_DESIGNS.filter(d => d.collection === "cities")) {
    const line = { ...item, designId: design.id };
    const items = [line, ...design.colorways.map(c => ({ ...line, colorway: c.id }))];
    const cart = stripe.validateCheckout({ items });
    assert.deepEqual(stripe.cartItems(cart).map(i => i.colorwayLabel), [undefined, "Storybook", "Geometric", "After Rain", "Screenprint"]);
    assert.equal(new Set(items.map(i => shop.getFormatImage(design, "alcove", false, "", i.colorway))).size, 5);
    assert.throws(() => stripe.validateCheckout({ items: [{ ...line, colorway: "missing" }] }));
  }
});

test("Novelty uses a distinct home photograph for every shared format and breed", () => {
  const { roomImage } = load("data/pets-rooms");
  const homes = new Set();
  for (const design of PETS_SHOP_DESIGNS.filter(d => d.collection === "novelties" && !d.artworkPair)) {
    for (const breed of ["", ...Object.keys(design.breedImages ?? {})]) {
      for (const size of getAvailableSizes(design)) {
        const studio = getFormatImage(design, size, false, breed);
        const home = roomImage(studio, "home");
        assert.ok(home && home !== roomImage(studio, "hotel"), studio);
        assert.match(home, /-home(-v2)?\.webp$/);
        assert.ok(readFileSync(join(root, "public", home)).length > 0);
        assert.ok(!homes.has(home), home);
        homes.add(home);
      }
    }
  }
  assert.equal(homes.size, 24);
});

test("room views match the selected format, breed and skyline in both catalogues", () => {
  const { roomImage } = sourceLoader()("data/pets-rooms");
  for (const setting of ["home", "hotel"]) {
    const check = (studio, base) => {
      const src = roomImage(studio, setting);
      const latest = existsSync(join(root, "public", base + "-v2.webp")) ? "-v2" : "";
      assert.equal(src, base + latest + ".webp");
      assert.ok(readFileSync(join(root, "public", src)).length > 0);
    };
    for (const city of ["london", "paris", "berlin", "new-york", "sydney", "zurich"]) {
      for (const style of ["storybook", "geometric", "after-rain", "screenprint"]) {
        check(`/pets/cities/styles/${city}/${style}.webp`, `/pets/rooms/${city}/${style}-${setting}`);
      }
    }
    for (const stem of ["16-out-of-office-divider", "04-whole-pug-suite", "05-whole-retriever-pantry", "34-garden-pavilion-alcove", "26-patchwork-claret-rose", "03-whole-hound-suite"]) {
      check(`/pets/${stem}.jpg`, `/pets/rooms/${stem}-${setting}`);
    }
    assert.equal(roomImage("/pets/04-whole-pug-divider.jpg", setting), undefined);
  }
});

test("Marine and Cabana Club match each room to its studio without replacing existing Alcoves", () => {
  const shop = sourceLoader()("data/pets-shop");
  const seen = new Set();
  for (const [id, stem] of [["marine", "17-marine"], ["cabana-club", "15-cabana-club"]]) {
    const design = shop.getDesignById(id);
    assert.equal(design.images.alcove, `${finalCatalog}/${stem}-alcove.jpg`);
    assert.equal(design.roomImages.alcove, `${finalCatalog}/${stem}-room-alcove.jpg`);
    for (const [size, format] of [["suite", "suite"], ["pantry", "pantry"], ["threshold", "divider"]]) {
      const base = `/pets/rooms/${stem}-${format}`;
      assert.equal(shop.getFormatImage(design, size), `${base}-studio${id === "marine" ? "-v2" : ""}.webp`);
      assert.equal(design.roomImages[size], `${base}-home${id === "marine" && format === "divider" ? "-v2" : ""}.webp`);
      for (const src of [design.images[size], design.roomImages[size]]) {
        const file = readFileSync(join(root, "public", src));
        assert.equal(file.toString("ascii", 8, 12), "WEBP");
        seen.add(createHash("sha256").update(file).digest("hex"));
      }
    }
  }
  assert.equal(seen.size, 12);
});
