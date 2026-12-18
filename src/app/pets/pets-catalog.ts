import { cityStyles } from "@/data/city-styles";
import data from "@/data/pets-hotel.json";

export type Model = keyof typeof data.models;
export type Colorway = { thumbnail?: string; id: string; name: string; colors: readonly string[]; image: string; detail?: string };
type DesignImages = { alcove: string } & Partial<Record<Model, string>>;
type Breed = { id: string; name: string; images: DesignImages; detail?: string };
export type Design = {
  id: string;
  name: string;
  text: string;
  detail?: string;
  colorwayLabel?: string;
  previewFit?: string;
} & (
  | { images: DesignImages; colorways?: Colorway[]; breeds?: never }
  | { breeds: Breed[]; images?: never; colorways?: never }
);
export type DesignCollection = { id: string; name: string; designs: Design[] };
export type DesignChoice = { studio?: boolean; model: Model; colorway?: Colorway; breed?: Breed };

export const collections: DesignCollection[] = data.collections.map((collection: DesignCollection) => {
  if (collection.id !== "cities") return collection;
  return {
    ...collection,
    designs: collection.designs.map((design) => design.breeds ? design : ({
      ...design,
      colorwayLabel: "Style",
      colorways: cityStyles(design.id)?.map(({ id, label, studioAlcove, thumbnail, swatchHex }) => ({
        id, name: label, colors: [swatchHex], image: studioAlcove, thumbnail,
      })),
    })),
  };
});
export const formats = Object.keys(data.models) as Model[];

export function quoteDesignName(design: Design, option?: Colorway | Breed) {
  return option ? `${design.name} · ${option.name}` : design.name;
}

export function designImages(design: Design, breed?: Breed) {
  return design.images ?? (breed ?? design.breeds[0]).images;
}

export function designDetail(design: Design, { colorway, breed }: DesignChoice) {
  const src = breed?.detail ?? colorway?.detail ?? design.detail;
  if (!src) return null;
  return {
    src,
    alt: `${quoteDesignName(design, breed ?? colorway)} · 24 mm felt bevel close-up`,
  };
}

export function designPreview(design: Design, { model, colorway, breed }: DesignChoice) {
  const images = designImages(design, breed);
  const showsAlcove = model !== "alcove" && !!colorway && colorway.id !== design.colorways?.[0]?.id;
  const shownModel = showsAlcove ? "alcove" : model;
  return {
    src: (shownModel === "alcove" && colorway?.image) || images[shownModel] || images.alcove,
    alt: `${quoteDesignName(design, breed ?? colorway)} · ${data.models[shownModel].shortLabel} studio visualisation`,
    showsAlcove,
    fit: design.previewFit ?? "cover",
  };
}

/** Unique preview image URLs for a design's models, colorways, and breeds (current choice first). */
export function designCandidateSrcs(design: Design, choice?: DesignChoice): string[] {
  const seen = new Set<string>();
  const add = (src?: string) => {
    if (src) seen.add(src);
  };
  const images = designImages(design, choice?.breed);
  for (const format of formats) add(images[format]);
  for (const cw of design.colorways ?? []) add(cw.image);
  for (const breed of design.breeds ?? []) {
    for (const format of formats) add(breed.images[format]);
  }
  return [...seen];
}
