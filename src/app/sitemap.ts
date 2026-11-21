import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "", "/festive", "/equiphotel", "/equiphotel/fr", "/pets", "/pets/home",
    "/pets/terms", "/pets/delivery-returns", "/pets/home/privacy",
  ].map((path) => ({ url: `https://www.screenery.design${path}` }));
}
