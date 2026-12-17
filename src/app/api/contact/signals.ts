const blockedHosts = ["akvil.net", "profildoors-center.ru"];
const strongPromo = /(?<![\p{L}\p{N}_])(?:seo|сео)(?![\p{L}\p{N}_])|продвижени[еяю]\s+сайт|раскрутк|обратн\p{L}* ссыл|беклинк|backlinks?|казино|микрозайм|кредит онлайн/iu;
const promoSignals: [RegExp, number][] = [
  [/предлагаем|наш[ие] предложени|спецпредложени|увеличим продаж|распродаж|оптом/iu, 2],
  [/купить|закажите|приобретайте|продвиж/iu, 1],
  [/скидк|акци[яию]|дешевле/iu, 2],
];
const enquiry = /screenery|divider|pets|отел|гостиниц|детск|клуб|перегород|ширм|питомц|лежанк/iu;

export function contentReason(text: string) {
  const normalized = text.normalize("NFKC").replace(/[\u200b-\u200d\ufeff]/g, "");
  const candidates = normalized.matchAll(/(?<![\p{L}\p{N}_@.-])(?:https?:\/\/[^\s<>"'`]+|(?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,63}(?![a-z0-9-])(?::\d+)?(?:[/?#][^\s<>"'`]*)?)/giu);
  let links = 0;
  for (const [candidate] of candidates) {
    const value = candidate.replace(/[.,;!?)\]}]+$/, "");
    let host;
    try {
      host = new URL(/^https?:\/\//i.test(value) ? value : `https://${value.replace(/^\/\//, "")}`).hostname.replace(/\.$/, "");
    } catch {
      continue;
    }
    if (blockedHosts.some((domain) => host === domain || host.endsWith(`.${domain}`))) return "blocked_link";
    if (++links > 2) return "too_many_links";
  }
  if (!/\p{Script=Cyrillic}/u.test(normalized)) return;
  const strong = strongPromo.test(normalized);
  const relevant = enquiry.test(normalized.replace(/Page: Pets/g, ""));
  const score = strong ? 3 : promoSignals.reduce((sum, [pattern, weight]) => sum + (pattern.test(normalized) ? weight : 0), 0);
  const linkBonus = !relevant && links ? 1 : 0;
  if (score + linkBonus >= (relevant && !strong ? 5 : 3)) return "promo";
}
