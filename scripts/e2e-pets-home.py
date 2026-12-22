#!/usr/bin/env python3
"""End-to-end launch check for /pets/home on a production build.

Run after `npx next build`:
    python3 scripts/e2e-pets-home.py [--port 3293] [--out review-launch-audit]

Starts `next start` in demo checkout mode, checks the product ladder, Novelty editions,
the +£65 name option, bag maths, checkout validation, share tags and the 390×844 first view,
saves full-resolution screenshots, then stops the server.
"""
import argparse
import json
import os
import re
import signal
import socket
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ORIGIN = "https://www.screenery.design"
LADDER = {"Alcove": "£249", "Suite": "£295", "Pantry": "£195", "Divider": "£495"}
CUTOFF = "Order by Monday 14 December, 4pm UK time"


def novelty_names():
    """Novelty design names, read from the catalog so the test follows the data file."""
    source = (ROOT / "src/data/pets-shop.ts").read_text()
    return re.findall(r'name: "([^"]+)",\s*collection: "novelties"', source)


def cutoff_enabled():
    """Whether pre-Christmas cutoff copy is enabled in pets-shop.ts."""
    source = (ROOT / "src/data/pets-shop.ts").read_text()
    match = re.search(r"export const CHRISTMAS_CUTOFF\s*=\s*\{\s*enabled:\s*(true|false)", source)
    return bool(match and match.group(1) == "true")


def wait_for_port(port, server, timeout=60):
    deadline = time.time() + timeout
    while time.time() < deadline:
        if server.poll() is not None:
            sys.exit(f"next start exited early with code {server.returncode}")
        with socket.socket() as probe:
            if probe.connect_ex(("127.0.0.1", port)) == 0:
                return
        time.sleep(0.5)
    sys.exit(f"Server did not open port {port}")


def launch_chromium(p):
    """Use Playwright's own Chromium; fall back to the newest cached headless shell when the revision differs."""
    try:
        return p.chromium.launch()
    except Exception:
        shells = sorted(Path.home().glob("Library/Caches/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell"))
        if not shells:
            raise
        return p.chromium.launch(executable_path=str(shells[-1]))


def price(form):
    return form.locator("span.font-display.tabular-nums").first


def check_share_tags(page, failures):
    meta = page.evaluate("""() => Object.fromEntries([...document.querySelectorAll('meta[property], meta[name]')]
        .map((m) => [m.getAttribute('property') || m.getAttribute('name'), m.content]))""")
    canonical = page.locator('link[rel="canonical"]').get_attribute("href")
    expected = {
        "og:url": f"{ORIGIN}/pets/home",
        "og:locale": "en_GB",
        "og:type": "website",
        "og:image": f"{ORIGIN}/pets/home/lifestyle/01-toile-alcove-home.jpg",
        "og:image:width": "1536",
        "og:image:height": "1024",
        "twitter:card": "summary_large_image",
        "twitter:image": f"{ORIGIN}/pets/home/lifestyle/01-toile-alcove-home.jpg",
    }
    for key, value in expected.items():
        if meta.get(key) != value:
            failures.append(f"{key} is {meta.get(key)!r}, expected {value!r}")
    for key in ("og:title", "og:description", "twitter:title", "twitter:description", "description"):
        if not meta.get(key):
            failures.append(f"{key} is missing")
    if "Screenery Pets" not in (meta.get("og:title") or ""):
        failures.append("og:title does not name Screenery Pets")
    if canonical != f"{ORIGIN}/pets/home":
        failures.append(f"canonical is {canonical!r}")
    return meta


def first_name_interaction(browser, base, mobile, out):
    """Hold external scripts until after the first real click/tap and keystrokes."""
    label = "mobile" if mobile else "desktop"
    page = browser.new_page(viewport={"width": 390 if mobile else 1440, "height": 844 if mobile else 900},
                            device_scale_factor=3 if mobile else 2, is_mobile=mobile, has_touch=mobile)
    held = []
    errors = []
    page.on("pageerror", lambda error: errors.append(error.name))
    page.route("**/*.js*", lambda route: held.append(route))
    try:
        page.goto(f"{base}/pets/home", wait_until="commit")
        form = page.locator("#novelties-collection-panel form")
        toggle = form.get_by_role("button", name="Add pet’s name (+£65)")
        toggle.evaluate("el => el.scrollIntoView({block:'center',behavior:'instant'})")
        assert held, "Test must start before shop scripts run"
        (toggle.tap if mobile else toggle.click)()
        name = form.get_by_role("textbox", name=re.compile("^Pet's name for"))
        expect(name).to_be_visible(timeout=1500)
        name.fill("Milo")
        add = form.get_by_role("button", name="Add to bag")
        expect(add).to_be_disabled()
        for route in held:
            route.continue_()
        page.unroute("**/*.js*")
        expect(add).to_be_enabled()
        expect(name).to_have_value("Milo")
        expect(price(form)).to_have_text("£314")
        expect(form.get_by_role("button", name="Remove pet’s name (+£65)")).to_be_visible()
        page.wait_for_load_state("networkidle")
        page.get_by_role("button", name="Essential only").click()
        form.evaluate("el => el.scrollIntoView({block:'center',behavior:'instant'})")
        page.screenshot(path=str(out / f"{34 if mobile else 33}-{label}-first-name.png"), animations="disabled")
        add.click()
        bag = page.get_by_role("dialog", name="Your shopping bag")
        expect(bag.get_by_role("textbox", name=re.compile("Pet.s name to print"))).to_have_value("Milo")
        expect(bag.get_by_text("Total (inc. VAT)").locator("xpath=..")).to_contain_text("£314")
        assert not errors, errors
    finally:
        page.close()


def run(base, out):
    out.mkdir(parents=True, exist_ok=True)
    failures = []
    captured = []

    with sync_playwright() as p:
        browser = launch_chromium(p)

        for mobile in (False, True):
            first_name_interaction(browser, base, mobile, out)

        # ---------- Desktop: share tags, ladder, Novelty, name option, bag maths, checkout ----------
        desktop = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2, locale="en-GB")
        page = desktop.new_page()
        page.goto(f"{base}/pets/home", wait_until="networkidle")
        meta = check_share_tags(page, failures)
        image = page.request.get(f"{base}/pets/home/lifestyle/01-toile-alcove-home.jpg")
        if image.status != 200 or not image.headers.get("content-type", "").startswith("image/"):
            failures.append(f"og:image file returned {image.status}")
        expect(page.get_by_text("From £195 inc. VAT")).to_be_visible()
        page.screenshot(path=str(out / "01-desktop-hero.png"))
        page.get_by_role("button", name="Essential only").click()

        expect(page.locator("#festive-collection-panel")).to_have_count(0)
        novelty = page.locator("#novelties-collection-panel")
        novelty.scroll_into_view_if_needed()
        expect(novelty.get_by_role("heading", name="Novelty")).to_be_visible()
        has_cutoff = cutoff_enabled()
        if has_cutoff:
            expect(page.get_by_text(CUTOFF).first).to_be_visible()
        else:
            expect(page.get_by_text(CUTOFF)).to_have_count(0)
            expect(page.get_by_text("will it arrive for Christmas")).to_have_count(0)
        names = novelty_names()
        if len(names) < 1:
            failures.append("No Novelty designs in the catalog")
        for name in names:
            expect(novelty.get_by_role("button", name=f"Show {name}", exact=True)).to_have_count(1 if len(names) > 1 else 0)
        novelty_form = novelty.locator("form")
        expect(novelty_form.get_by_role("group", name=re.compile("^Formats for")).get_by_role("button")).to_have_count(1)
        expect(price(novelty_form)).to_have_text("£249")
        page.set_viewport_size({"width": 1440, "height": 1200})
        page.wait_for_load_state("networkidle")
        sizes = page.locator("#sizes")
        expect(sizes.get_by_text("up to 59.5 cm", exact=True)).to_have_count(2)
        sizes.locator("article").first.scroll_into_view_if_needed()
        sizes.evaluate("el => Promise.all([...el.querySelectorAll('img')].map(img => {img.loading='eager'; return img.decode()}))")
        sizes.screenshot(path=str(out / "29-desktop-formats.png"), animations="disabled")
        novelty.get_by_role("button", name="Show Reservoir Dogs", exact=True).click()
        expect(novelty_form.get_by_role("group", name="Formats for Reservoir Dogs")).to_be_visible()
        novelty.screenshot(path=str(out / "02-desktop-novelty.png"))
        novelty_form.get_by_role("button", name="Add to bag").click()
        bag = page.get_by_role("dialog", name="Your shopping bag")
        expect(bag).to_be_visible()
        bag.get_by_role("button", name="Close panel").click()

        ornamental = page.locator("#ornamental-collection-panel")
        ornamental.scroll_into_view_if_needed()
        # Choose the exact design under test, independent of the carousel's scroll position.
        toile_button = ornamental.get_by_role("button", name="Show Toile de Jouy", exact=True)
        toile_button.click()
        expect(toile_button).to_have_attribute("aria-current", "true")
        form = ornamental.locator("form")
        expect(form.get_by_text("Toile de Jouy", exact=True)).to_be_visible()
        formats = form.get_by_role("group", name=re.compile("^Formats for"))
        for label, amount in LADDER.items():
            formats.get_by_role("button", name=label, exact=True).click()
            expect(price(form)).to_have_text(amount)
        form.evaluate("el => el.scrollIntoView({block:'center', behavior:'instant'})")
        page.wait_for_load_state("networkidle")
        ornamental.screenshot(path=str(out / "03-desktop-ladder-divider.png"))

        formats.get_by_role("button", name="Pantry", exact=True).click()
        form.get_by_role("button", name="Add pet’s name (+£65)").click()
        expect(price(form)).to_have_text("£260")
        expect(page.locator("body")).not_to_contain_text(re.compile(r"\bRRP\b|\d+% off|introductory launch", re.I))
        form.get_by_role("textbox", name=re.compile("^Pet's name for")).fill("Biscuit")
        ornamental.screenshot(path=str(out / "04-desktop-name-option.png"))
        page.set_viewport_size({"width": 1440, "height": 900})
        form.get_by_role("button", name="Remove pet’s name (+£65)").click()
        expect(price(form)).to_have_text("£195")
        form.get_by_role("button", name="Add pet’s name (+£65)").click()
        expect(price(form)).to_have_text("£260")
        form.get_by_role("textbox", name=re.compile("^Pet's name for")).fill("Biscuit")
        form.get_by_role("button", name="Add to bag").click()
        expect(bag).to_be_visible()
        bag.get_by_role("button", name="Close panel").click()

        form.get_by_role("button", name="Remove pet’s name (+£65)").click()
        formats.get_by_role("button", name="Divider", exact=True).click()
        form.get_by_role("button", name="Add to bag").click()
        expect(bag).to_be_visible()

        # Bag: Novelty Alcove £249 + named Pantry × 2 (£260 each) + Divider £495 = £1,264.
        bag.get_by_role("button", name="Increase quantity").nth(1).click()
        expect(bag.get_by_text("Items subtotal (inc. 20% UK VAT)").locator("xpath=..")).to_contain_text("£1,264")
        expect(bag.get_by_text("Pet-name personalisation included above").locator("xpath=..")).to_contain_text("+£130")
        expect(bag.get_by_text("Total (inc. VAT)").locator("xpath=..")).to_contain_text("£1,264")
        if has_cutoff:
            expect(bag.get_by_text(CUTOFF)).to_be_visible()
        else:
            expect(bag.get_by_text(CUTOFF)).to_have_count(0)
        submit = bag.get_by_role("button", name="Proceed to secure checkout")
        expect(submit).to_be_disabled()
        def fill_delivery(bag, city):
            bag.get_by_label("Recipient’s full name").fill("Screenery Sandbox")
            bag.get_by_label("House number and street").fill("1 Test Street")
            bag.get_by_label("Town or city").fill(city)
        fill_delivery(bag, "London")
        bag.get_by_placeholder("SW1A 1AA").fill("SW1A 1AA")
        bag.get_by_placeholder("SW1A 1AA").blur()
        bag.locator("fieldset").evaluate("el => el.scrollIntoView({block:'start'})")
        page.screenshot(path=str(out / "27-desktop-delivery.png"), animations="disabled")
        bag.locator("#bag-personalised-terms").scroll_into_view_if_needed()
        bag.screenshot(path=str(out / "05-desktop-bag-before-consent.png"))
        bag.locator("#bag-personalised-terms").check()
        expect(submit).to_be_enabled()

        def intercept(route):
            body = json.loads(route.request.post_data or "{}")
            captured.append(body)
            response = route.fetch()
            route.fulfill(response=response)

        page.route("**/api/pets-checkout", intercept)
        with page.expect_navigation(url=re.compile(r"/pets/home/order-confirmed\?session_id=demo_")):
            submit.click()
        page.unroute("**/api/pets-checkout")
        page.wait_for_load_state("networkidle")
        expect(page.get_by_text("£1,264").first).to_be_visible()
        page.screenshot(path=str(out / "06-desktop-order-confirmed.png"), full_page=True)

        if len(captured) != 1:
            failures.append(f"Expected one checkout POST, saw {len(captured)}")
        else:
            body = captured[0]
            items = body.get("items", [])
            summary = sorted((i["designId"], i["sizeId"], i["quantity"], i["personalised"], i["petName"]) for i in items)
            expected = sorted([
                ("reservoir-dogs", "alcove", 1, False, ""),
                ("toile", "pantry", 2, True, "Biscuit"),
                ("toile", "threshold", 1, False, ""),
            ])
            if summary != expected:
                failures.append(f"Checkout items {summary} != {expected}")
            if body.get("acceptedPersonalisedTerms") is not True:
                failures.append("Checkout POST did not send acceptedPersonalisedTerms: true")
            if any("pricePence" in i or "unitAmountPence" in i for i in items):
                failures.append("Checkout POST sends client prices")

        # ---------- Server-side validation of tampered checkout posts ----------
        def post(payload, ip, raw=None):
            return page.request.post(
                f"{base}/api/pets-checkout",
                data=(raw if raw is not None else json.dumps(payload)).encode(),
                headers={"Content-Type": "application/json", "x-forwarded-for": ip},
            )

        toile = {"designId": "toile", "sizeId": "alcove", "quantity": 1, "personalised": False, "petName": ""}
        cases = [
            ("malformed JSON", None, "{", 400, "could not be read"),
            ("excluded postcode", {"items": [toile], "deliveryPostcode": "BT1 1AA"}, None, 400, "mainland"),
            ("empty bag", {"items": []}, None, 400, "between 1 and 20"),
            ("Retired seasonal design", {"items": [{**toile, "designId": "christmas-jumper", "sizeId": "alcove"}]}, None, 400, "available design and size"),
            ("retired design", {"items": [{**toile, "designId": "gingerbread"}]}, None, 400, "available design and size"),
            ("name without terms", {"items": [{**toile, "personalised": True, "petName": "Milo"}]}, None, 400, "personalised item terms"),
            ("quantity 11", {"items": [{**toile, "quantity": 11}]}, None, 400, "between 1 and 10"),
        ]
        for index, (label, payload, raw, status, message) in enumerate(cases):
            response = post(payload, f"198.51.100.{index + 10}", raw)
            text = response.text()
            if response.status != status or message not in text:
                failures.append(f"{label}: {response.status} {text}")
        # A client price override is ignored: the server prices from the catalog.
        response = post({"delivery": {"name":"Screenery Sandbox","line1":"1 Test Street","city":"Manchester"}, "deliveryPostcode": "M1 1AE", "items": [{**toile, "pricePence": 1}]}, "198.51.100.40")
        result = response.json()
        lookup = page.request.get(f"{base}/api/pets-checkout?session_id={result.get('sessionId', '')}").json()
        if response.status != 200 or lookup.get("amountTotalPence") != 24900:
            failures.append(f"Price override check: {response.status} {lookup}")
        for number, path in enumerate(["terms", "delivery-returns", "home/privacy"], 16):
            response = page.goto(f"{base}/pets/{path}", wait_until="networkidle")
            if response.status != 200 or page.evaluate("document.documentElement.scrollWidth") > 1440:
                failures.append(f"Desktop policy page failed: {path}")
            page.screenshot(path=str(out / f"{number}-desktop-{path.split('/')[-1]}.png"), full_page=True)
        desktop.close()

        # ---------- Mobile 390×844: first view CTA, no sideways scroll, bag drawer ----------
        mobile = browser.new_context(
            viewport={"width": 390, "height": 844}, device_scale_factor=3, is_mobile=True, has_touch=True, locale="en-GB",
            user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
        )
        page = mobile.new_page()
        page.goto(f"{base}/pets/home", wait_until="networkidle")
        page.screenshot(path=str(out / "07-mobile-first-view-with-cookie-banner.png"))
        cta = page.get_by_role("link", name="Shop all designs")
        box = cta.bounding_box()
        if not box or box["y"] + box["height"] > 844:
            failures.append(f"Mobile Shop all designs CTA is below the fold: {box}")
        covered = page.evaluate("""() => {
            const cta = [...document.querySelectorAll('a')].find((a) => a.textContent.trim() === 'Shop all designs');
            const r = cta.getBoundingClientRect();
            const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return !(hit && (hit === cta || cta.contains(hit)));
        }""")
        if covered:
            failures.append("Mobile Shop all designs CTA is covered on first view (cookie banner or overlay)")
        expect(page.get_by_role("heading", level=1)).to_be_in_viewport()
        expect(page.get_by_role("button", name=re.compile(r"^Bag \(\d+\)$"))).to_be_in_viewport()
        page.get_by_role("button", name="Essential only").click()
        page.screenshot(path=str(out / "08-mobile-first-view.png"))
        width = page.evaluate("document.documentElement.scrollWidth")
        if width > 390:
            failures.append(f"Mobile page scrolls sideways: scrollWidth {width}")
        sizes = page.locator("#sizes")
        expect(sizes.get_by_text("up to 59.5 cm", exact=True)).to_have_count(2)
        sizes.locator("article").first.scroll_into_view_if_needed()
        sizes.evaluate("el => Promise.all([...el.querySelectorAll('img')].map(img => {img.loading='eager'; return img.decode()}))")
        sizes.screenshot(path=str(out / "30-mobile-formats.png"), animations="disabled")
        cta.tap()
        expect(page.locator("#festive-collection-panel")).to_have_count(0)
        novelty = page.locator("#novelties-collection-panel")
        if has_cutoff:
            expect(page.get_by_text(CUTOFF).first).to_be_visible()
        else:
            expect(page.get_by_text(CUTOFF).first).to_have_count(0)
        novelty_form = novelty.locator("form")
        novelty_form.scroll_into_view_if_needed()
        novelty_form.get_by_role("button", name="Add pet’s name (+£65)").click()
        expect(price(novelty_form)).to_have_text("£314")
        novelty_form.get_by_role("textbox", name=re.compile("^Pet's name for")).fill("Pippin")
        expect(page.locator("body")).not_to_contain_text(re.compile(r"\bRRP\b|\d+% off|introductory launch", re.I))
        novelty_form.screenshot(path=str(out / "09-mobile-novelty-name.png"))
        novelty_form.get_by_role("button", name="Add to bag").click()
        bag = page.get_by_role("dialog", name="Your shopping bag")
        expect(bag.get_by_text("Total (inc. VAT)").locator("xpath=..")).to_contain_text("£314")
        fill_delivery(bag, "Manchester")
        postcode = bag.get_by_placeholder("SW1A 1AA")
        postcode.fill("BT1 1AA")
        expect(postcode).to_have_js_property("validationMessage", "We only deliver to mainland Great Britain. Please use a mainland delivery address.")
        postcode.fill("M1 1AE")
        postcode.blur()
        bag.locator("fieldset").evaluate("el => el.scrollIntoView({block:'start'})")
        page.screenshot(path=str(out / "28-mobile-delivery.png"), animations="disabled")
        bag.get_by_text("Items subtotal (inc. 20% UK VAT)").scroll_into_view_if_needed()
        page.screenshot(path=str(out / "10-mobile-bag.png"), animations="disabled")
        width = page.evaluate("document.documentElement.scrollWidth")
        if width > 390:
            failures.append(f"Mobile page scrolls sideways after bag opens: scrollWidth {width}")
        bag.locator("#bag-personalised-terms").check()
        page.screenshot(path=str(out / "11-mobile-consent.png"), animations="disabled")
        bag.get_by_role("button", name="Proceed to secure checkout").click()
        page.wait_for_url(re.compile(r"/pets/home/order-confirmed\?session_id=demo_"))
        expect(page.get_by_text("Total paid (inc. VAT)").locator("xpath=..")).to_contain_text("£314")
        expect(page.get_by_text(re.compile("Pet’s name to print: Pippin"))).to_be_visible()
        page.screenshot(path=str(out / "12-mobile-confirmation.png"), full_page=True)
        for number, path in enumerate(["terms", "delivery-returns", "home/privacy"], 13):
            response = page.goto(f"{base}/pets/{path}", wait_until="networkidle")
            if response.status != 200 or page.evaluate("document.documentElement.scrollWidth") > 390:
                failures.append(f"Mobile policy page failed: {path}")
            page.screenshot(path=str(out / f"{number}-mobile-{path.split('/')[-1]}.png"), full_page=True)
        mobile.close()
        for number, (width, height) in enumerate([(320, 568), (1280, 720)], 19):
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=2)
            page.goto(f"{base}/pets/home", wait_until="networkidle")
            cta = page.get_by_role("link", name="Shop all designs")
            if not cta.evaluate("""a => {
                const r = a.getBoundingClientRect();
                return a.contains(document.elementFromPoint(r.left + 8, r.bottom - 2));
            }"""):
                failures.append(f"Cookie banner covers shopping link at {width}×{height}")
            price_label = page.get_by_text("From £195 inc. VAT")
            if price_label.bounding_box()["y"] + price_label.bounding_box()["height"] > page.locator('[aria-labelledby="pets-cookie-title"]').bounding_box()["y"]:
                failures.append(f"Cookie banner covers the price at {width}×{height}")
            page.screenshot(path=str(out / f"{number}-short-screen-{width}.png"))
            page.close()
        browser.close()

    return failures, meta


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=3293)
    parser.add_argument("--out", default="review-launch-audit")
    args = parser.parse_args()
    with socket.socket() as probe:
        if probe.connect_ex(("127.0.0.1", args.port)) == 0:
            sys.exit(f"Port {args.port} is in use. Choose another with --port.")

    env = {k: v for k, v in os.environ.items() if not k.startswith(("STRIPE_", "RESEND_", "PETS_", "VERCEL"))}
    env.update(PETS_DEMO_CHECKOUT="1", STRIPE_SECRET_KEY="", RESEND_API_KEY="re_dummy",
               PETS_ORDERS_SHEET_URL="", PETS_SHEET_URL="")
    server = subprocess.Popen(
        ["npx", "next", "start", "-p", str(args.port)], cwd=ROOT, env=env,
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True,
    )
    try:
        wait_for_port(args.port, server)
        failures, meta = run(f"http://localhost:{args.port}", ROOT / args.out)
    finally:
        os.killpg(server.pid, signal.SIGTERM)
        server.wait(timeout=20)

    print(f"og:title       {meta.get('og:title')}")
    print(f"og:description {meta.get('og:description')}")
    print(f"og:image       {meta.get('og:image')}")
    if failures:
        print("FAIL")
        for failure in failures:
            print(f"  - {failure}")
        sys.exit(1)
    print(f"PASS: /pets/home E2E. Screenshots in {args.out}/")


if __name__ == "__main__":
    main()
