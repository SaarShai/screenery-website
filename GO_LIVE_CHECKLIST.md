# 5-Minute Go-Live Flip Checklist — Screenery Pets `/pets/home`

Do the steps in order. Use the Vercel project for `www.screenery.design`, environment **Production**. Never paste key values into chat, docs or commits.

## 1. Stripe (2 min)

1. In the Stripe Dashboard, switch to **Live mode**.
2. **Developers → Webhooks → Add endpoint**
   - URL: `https://www.screenery.design/api/stripe-webhook`
   - Events: `checkout.session.completed` and `checkout.session.async_payment_succeeded`
   - API version: the code pins `2025-09-30.clover` on its own calls. The endpoint version does not change the fields we read.
3. Copy the endpoint **signing secret** (`whsec_…`) for step 2.

## 2. Vercel environment variables (Production) (1 min)

| Name | Required | Value to set |
|---|---|---|
| `STRIPE_SECRET_KEY` | Yes | Live secret key (`sk_live_…`) |
| `STRIPE_WEBHOOK_SECRET` | Yes | Signing secret from step 1.3 |
| `RESEND_API_KEY` | Yes | Live Resend key. If it is missing, the site sends no order emails and shows no error. |
| `RESEND_FROM_EMAIL` | Optional | Sender such as `Screenery <hello@screenery.design>`. The domain must be verified in Resend. |
| `PETS_ORDERS_NOTIFY_EMAIL` | Optional | Internal order inbox. Default: `hello@screenery.design` |
| `PETS_ORDERS_SHEET_URL` | Yes | Apps Script web-app URL for the orders sheet. If it is missing, no sheet row is written. |
| `PETS_SHEET_URL` | Yes | Apps Script URL for the owner interest form. Without it, `/api/pets-interest` returns 503 on Vercel. |

**Must NOT be set in Production:**

- `PETS_DEMO_CHECKOUT`: it switches on fake "paid" orders when there is no Stripe key.
- `PETS_GB_SHIPPING_PENCE`: the bag and all copy say "Free delivery". A non-zero value charges shipping in Stripe that the bag does not show.
- `CONFIGURATOR`: it opens the unfinished `/configurator`.

After you change variables, **redeploy** (Deployments → latest → Redeploy). Variables apply only to new builds.

## 3. Pre-flip checks (1 min)

- Resend → Domains: `screenery.design` shows **Verified** (SPF + DKIM).
- Orders sheet Apps Script: deployed as a web app with access set to "Anyone". It must return `{"ok":true}`. **It must skip a row when its `sessionId` already exists.** Stripe can deliver an event more than once, and a retry after an email failure posts the row again.
- Christmas cutoff: `CHRISTMAS_CUTOFF` in `src/data/pets-shop.ts` (one line). Set `enabled: false` after the date and redeploy.

## 4. Launch verification (1 min)

1. DNS: `dig +short www.screenery.design` → `cname.vercel-dns.com.` and Vercel IPs. `curl -sI https://screenery.design/pets/home` → `307`/`308` with `location: https://www.screenery.design/pets/home`. (Checked on 29 Nov 2026: both correct.)
2. `curl -sI https://www.screenery.design/pets/home` → `200`. (On 29 Nov 2026 it gave `404`, because this branch is not deployed yet.)
3. View the source of `/pets/home` and find `og:title`, `og:image` (absolute `https://www.screenery.design/pets/home/lifestyle/01-toile-alcove-home.jpg`), `twitter:card=summary_large_image`, and `canonical=https://www.screenery.design/pets/home`.
4. Paste the URL in the **Meta Sharing Debugger** (developers.facebook.com/tools/debug) → **Scrape Again**. Do this before the £300 ads go live, so Meta does not show an old cached preview.
5. Place **one real order** with a live card (Alcove, £249). Check that:
   - Stripe → Webhooks → the endpoint shows a `200` delivery
   - the customer email and the internal email arrive
   - the orders sheet has one row
   - `/pets/home/order-confirmed?session_id=…` shows the order
6. Refund that order in Stripe.
7. Phone check (about 390 px wide): the hero shows "Shop Festive" above the fold, and the bag opens and shows the correct total.

## Rollback

Remove `STRIPE_SECRET_KEY` and redeploy. Checkout then shows "Online ordering is opening shortly." (HTTP 503) and takes no payments.
