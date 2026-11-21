import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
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
const { checkoutMode, encodeStripeForm, gbShippingPence, stripeCheckoutForm, validateCheckout, verifyStripeWebhookSignature } = load("lib/pets-shop/stripe");
const checkout = load("app/api/pets-checkout/route");
const webhook = load("app/api/stripe-webhook/route");
const interest = load("app/api/pets-interest/route");
const base = "http://localhost:3000";
const item = { designId: "toile", sizeId: "alcove", quantity: 1, petName: "" };
const secret = "whsec_fixture_value";
const sign = (body, timestamp, key = secret) => createHmac("sha256", key).update(`${timestamp}.${body}`, "utf8").digest("hex");
const post = (path, body, headers = {}) => new Request(`${base}/api/${path}`, {
  method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body),
});
const submit = (cart, ip = "192.0.2.1") => checkout.POST(post("pets-checkout", cart, { "x-forwarded-for": ip }));
const lookup = (id, handler = checkout) => handler.GET(new Request(`${base}/api/pets-checkout?session_id=${id}`));

process.env.RESEND_API_KEY = "re_dummy";
delete process.env.STRIPE_SECRET_KEY;
delete process.env.STRIPE_WEBHOOK_SECRET;
delete process.env.PETS_ORDERS_SHEET_URL;
delete process.env.PETS_SHEET_URL;
delete process.env.PETS_DEMO_CHECKOUT;
delete process.env.PETS_GB_SHIPPING_PENCE;
delete process.env.VERCEL;
delete process.env.VERCEL_ENV;
process.env.NODE_ENV = "development";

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

await test("checkout validates the shared catalog, consent and quantities and ignores client price overrides", () => {
  for (const invalid of [
    { items: [{ ...item, designId: "not-in-the-catalog" }] },
    { items: [{ ...item, sizeId: "constructor" }] },
    { items: [{ ...item, designId: "lounging-hound" }], acceptedPersonalisedTerms: true },
    { items: [{ ...item, breed: "Unknown breed" }], acceptedPersonalisedTerms: true },
    { items: [{ ...item, petName: "Milo" }] },
    { items: [{ ...item, petName: "Milo" }], acceptedPersonalisedTerms: "true" },
    { items: [{ ...item, breed: "Dachshund" }] },
    ...[0, 11, 1.5, "2"].map((quantity) => ({ items: [{ ...item, quantity }] })),
    { items: [{ ...item, quantity: 10 }, { ...item, quantity: 10 }, item] },
  ]) assert.throws(() => validateCheckout(invalid));

  const cart = validateCheckout({
    acceptedPersonalisedTerms: true, amountTotalPence: 1, orderNote: "Call before delivery",
    items: [{ ...item, pricePence: 1 }, { ...item, sizeId: "compact", designId: "lounging-hound", petName: "<Milo>", breed: "Dachshund", unit_amount: 1 }],
  });
  const form = stripeCheckoutForm(cart, "https://www.screenery.design", 0);
  assert.equal(form.get("line_items[0][price_data][unit_amount]"), "39500");
  assert.equal(form.get("line_items[1][price_data][unit_amount]"), "29500");
  assert.equal(form.get("line_items[1][price_data][product_data][metadata][pet_name]"), "Milo");
  assert.equal(form.get("line_items[1][price_data][product_data][metadata][breed]"), "Dachshund");
  assert.equal(form.get("shipping_address_collection[allowed_countries][0]"), "GB");
  assert.equal(form.get("phone_number_collection[enabled]"), "true");
  assert.equal(form.get("shipping_options[0][shipping_rate_data][fixed_amount][amount]"), "0");
  assert.equal(form.get("shipping_options[0][shipping_rate_data][delivery_estimate][minimum][value]"), "10");
  assert.equal(form.get("shipping_options[0][shipping_rate_data][delivery_estimate][maximum][value]"), "15");
  assert.equal(form.get("success_url"), "https://www.screenery.design/pets/home/order-confirmed?session_id={CHECKOUT_SESSION_ID}");
  assert.equal(form.get("cancel_url"), "https://www.screenery.design/pets/home#personalise");
  assert.equal([...form.keys()].some((key) => key.startsWith("payment_method_types")), false);

  const largeCart = validateCheckout({ acceptedPersonalisedTerms: true, items: Array.from({ length: 20 }, (_, index) => ({
    ...item, petName: `Milo ${index}`, note: '"'.repeat(160),
  })) });
  const chunks = [...stripeCheckoutForm(largeCart, base, 2500)].filter(([key]) => key.startsWith("metadata[items_compact_json"));
  assert.ok(chunks.every(([, value]) => value.length <= 490));
  assert.deepEqual(chunks.flatMap(([, value]) => JSON.parse(value)).map((entry) => entry[4]), largeCart.items.map((entry) => entry.petName));
});

const scratch = await mkdtemp(join(root, ".pets-commerce-test-"));
const originalCwd = process.cwd();
const originalFetch = globalThis.fetch;
try {
  process.chdir(scratch);
  globalThis.fetch = async () => assert.fail("Unexpected outbound request");

  await test("production fails closed and local demo persists across a fresh route instance", async () => {
    process.env.VERCEL_ENV = "production";
    assert.equal(checkoutMode(), null);
    const guarded = await submit({ items: [item] });
    assert.equal(guarded.status, 503);
    assert.deepEqual(await guarded.json(), { error: "Online ordering is opening shortly." });
    process.env.PETS_DEMO_CHECKOUT = "1";
    assert.equal(checkoutMode(), "demo");
    process.env.STRIPE_SECRET_KEY = "sk_test_fixture";
    assert.equal(checkoutMode(), "stripe");
    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.PETS_DEMO_CHECKOUT;
    process.env.VERCEL_ENV = "preview";
    process.env.VERCEL = "1";
    assert.equal(checkoutMode(), null);
    delete process.env.VERCEL;
    delete process.env.VERCEL_ENV;
    assert.equal(checkoutMode(), "demo");

    process.env.PETS_GB_SHIPPING_PENCE = "-1";
    assert.equal(gbShippingPence(), 2500);
    process.env.PETS_GB_SHIPPING_PENCE = "0";
    assert.equal(gbShippingPence(), 0);
    process.env.PETS_ORDERS_SHEET_URL = "https://sheet.invalid/orders";
    assert.equal((await submit({ items: [{ ...item, petName: "Milo" }] })).status, 400);
    const result = await submit({ items: [{ ...item, pricePence: 1 }, { ...item, sizeId: "compact", quantity: 2 }] });
    assert.equal(result.status, 200);
    const { url, sessionId, mode } = await result.json();
    assert.equal(mode, "demo");
    assert.equal(url, `${base}/pets/home/order-confirmed?session_id=${sessionId}`);
    const persisted = await lookup(sessionId, sourceLoader()("app/api/pets-checkout/route"));
    assert.equal(persisted.status, 200);
    assert.equal(persisted.headers.get("cache-control"), "no-store");
    const order = await persisted.json();
    assert.equal(order.amountTotalPence, 98_500);
    assert.equal(order.amountShippingPence, 0);
    assert.equal(order.paymentStatus, "paid");
    assert.equal(order.customerEmail, null);
    assert.equal(order.items.length, 2);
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
    const cart = { items: [{ ...item, petName: "Milo", note: "item note" }], acceptedPersonalisedTerms: true, orderNote: "private note" };
    let createdForm;
    let sheetWrites = 0;
    let failSheet = true;
    let sessionReads = 0;
    let lineReads = 0;
    const stripeLines = [{ description: "Toile de Jouy surround", quantity: 1, amount_total: 39500, price: { product: "prod_fixture" } }];
    globalThis.fetch = async (url, init) => {
      if (url === "https://api.stripe.com/v1/checkout/sessions") {
        assert.equal(init.method, "POST");
        assert.equal(init.headers.Authorization, "Bearer sk_test_fixture");
        createdForm = init.body;
        return Response.json({ id: sessionId, url: checkoutUrl });
      }
      if (url === `${sessionUrl}?expand[]=line_items.data.price.product`) {
        sessionReads++;
        return Response.json({
          id: sessionId, status: "complete", payment_status: "paid", amount_subtotal: 39500, amount_total: 42000, currency: "gbp", created: 1_700_000_000,
          total_details: { amount_shipping: 2500 },
          metadata: Object.fromEntries([...createdForm].filter(([key]) => key.startsWith("metadata[")).map(([key, value]) => [key.slice(9, -1), value])),
          customer_details: { name: "Ava Example", email: "ava@example.test", phone: "07700 900123" },
          collected_information: { shipping_details: { name: "Sam Example", address: { line1: "1 Private Street", city: "London", postal_code: "N10 1PU", country: "GB" } } },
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
        assert.equal(row.customerEmail, "ava@example.test");
        assert.equal(row.amountTotalGbp, 420);
        assert.equal(row.items[0].petName, "Milo");
        assert.equal(init.body.includes("Private Street"), false);
        if (failSheet) {
          failSheet = false;
          return Response.json({ ok: false });
        }
        sheetWrites++;
        return Response.json({ ok: true });
      }
      assert.fail(`Unexpected outbound request to ${url}`);
    };

    assert.deepEqual(await (await submit(cart)).json(), { sessionId, url: checkoutUrl, mode: "stripe" });
    assert.equal(createdForm.get("line_items[0][price_data][unit_amount]"), "39500");
    const summaryResponse = await lookup(sessionId);
    const summary = await summaryResponse.text();
    assert.equal(summaryResponse.status, 200);
    assert.equal(JSON.parse(summary).customerEmail, "a***@example.test");
    assert.equal(JSON.parse(summary).customerName, "Ava");
    assert.equal(JSON.parse(summary).shippingName, "Sam");
    assert.equal(JSON.parse(summary).shippingPostcode, "N10 1PU");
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
      assert.equal((await deliver("evt_paid")).status, 500);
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
