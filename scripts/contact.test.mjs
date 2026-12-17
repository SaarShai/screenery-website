import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { contactFillTime } from "../src/lib/enquiry.ts";

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "next/server") return next("next/server.js", context);
    if (specifier === "./signals") return next("./signals.ts", context);
    return next(specifier, context);
  },
});

test("contact drops and delivery (offline)", async (t) => {
  process.env.RESEND_API_KEY = "mock";
  const send = t.mock.method(globalThis, "fetch", async () => Response.json({ id: "mock" }));
  const warn = t.mock.method(console, "warn", () => {});
  const { POST } = await import("../src/app/api/contact/route.ts");
  async function check(fields, reason, headers = {}) {
    send.mock.resetCalls();
    warn.mock.resetCalls();
    const response = await POST(new Request("https://example.invalid/api/contact", {
      method: "POST", headers,
      body: JSON.stringify({ email: "fixture@example.invalid", fillMs: 3000, ...fields }),
    }));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { success: true });
    assert.equal(send.mock.callCount(), reason ? 0 : 1);
    assert.deepEqual(warn.mock.calls.map((c) => c.arguments), reason ? [[reason]] : []);
  }
  const links = ["catalog", "doors", "prices", "offers", "delivery"].map((path) => `https://profildoors-center.ru/${path}`);
  for (const [message, reason] of [
    [`Здравствуйте! Посмотрите наши предложения: ${links.join(" ")}`, "blocked_link"],
    [`Посмотрите наше предложение: ${links[0]}`, "blocked_link"],
    ["Купить двери со скидкой 40%", "promo"],
    ["Page: Pets\n\nПредлагаем раскрутку сайта", "promo"],
    ["SEO продвижение и обратные ссылки", "promo"],
    ["Бонусы онлайн казино", "promo"],
    ["Микрозайм для отеля", "promo"],
    ["Услуги СЕО", "promo"],
    ["Ваши backlinks", "promo"],
    ["Продвижение сайта", "promo"],
    ["Наше предложение https://shop.example/catalog", "promo"],
    ["Заходите на www.akvil.net", "blocked_link"],
    ["one.example two.example three.example", "too_many_links"],
  ]) await check({ message }, reason);
  for (const fields of [
    { message: "Хотим купить перегородки оптом, есть ли скидки?" },
    { message: "Предлагаем сотрудничество — наш отель хочет купить Screenery для детского клуба" },
    { message: "Закажите, пожалуйста, расчёт для отеля на 120 номеров, интересует скидка" },
    { message: "Мы агентство мероприятий, предлагаем сотрудничество. Хотим купить детский уголок: https://agency.example" },
    { message: "Нужен расчёт для музея Paseo и пансиона Всеобщий" },
    { email: "fixture@mail.ru", message: "Хотим купить перегородки со скидкой для детского клуба" },
    { email: "fixture@list.ru", message: "Какая цена для отеля? https://hotel.example" },
    { message: "Можно заказать Screenery для гостиницы?" },
    { message: "Page: Pets\n\nЕсть лежанки для собак?" },
    { message: "Was kostet ein Divider für unser Hotel?" },
    { message: "Can you quote for our kids’ club?" },
    { message: "Our two venues: one.example two.example" },
  ]) await check(fields);
  await check({ website: "bot" }, "honeypot");
  await check({ fillMs: 2999 }, "fill_time");
  const restored = contactFillTime(performance.now());
  await check({ message: "Restored quote request", fillMs: await restored });
  await check({ fillMs: null }, "fill_time");
  await check({ fillMs: undefined, message: "Какая цена для отеля?" });
  await check({ fillMs: undefined, message: "Предлагаем раскрутку сайта" }, "promo");
  await check({ fillMs: undefined, message: "akvil.net" }, "blocked_link");
  await check({ fillMs: undefined, website: "bot" }, "honeypot");
  const headers = { "x-vercel-forwarded-for": "192.0.2.1" };
  for (let i = 0; i < 6; i++) await check({}, i === 5 ? "rate_limit" : undefined, headers);
});
