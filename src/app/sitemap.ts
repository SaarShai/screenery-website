import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/events", "/festive", "/ramadan", "/equiphotel", "/equiphotel/fr", "/pets"].map((path) => ({ url: `https://www.screenery.design${path}` }));
}
