// Exact studio filenames shared between the two catalogues. Never substitute a different format.
const pairedStudios = new Set([
  "01-pick-and-mix-divider.jpg",
  "01-pick-and-mix-pantry.jpg",
  "01-pick-and-mix-suite.jpg",
  "03-whole-hound-pantry.jpg",
  "03-whole-hound-suite.jpg",
  "04-whole-pug-pantry.jpg",
  "04-whole-pug-suite.jpg",
  "05-whole-retriever-pantry.jpg",
  "05-whole-retriever-suite.jpg",
  "06-whole-collie-pantry.jpg",
  "06-whole-collie-suite.jpg",
  "16-out-of-office-divider.jpg",
  "16-out-of-office-pantry.jpg",
  "16-out-of-office-suite.jpg",
  "18-dogs-at-the-seaside-divider.jpg",
  "26-patchwork-claret-rose.jpg",
  "26-patchwork-sage-olive.jpg",
  "26-patchwork-terracotta-ochre.jpg",
  "34-garden-pavilion-alcove.jpg",
  "34-garden-pavilion-divider.jpg",
  "34-garden-pavilion-pantry.jpg",
  "34-garden-pavilion-suite.jpg",
  "35-library-cat-alcove.jpg",
]);

const revisedCities = new Set([
  "paris/geometric-hotel",
  "sydney/screenprint-hotel",
  "berlin/screenprint-home",
]);

const revisedSettings = new Set([
  "03-whole-hound-suite-hotel",
  "26-patchwork-claret-rose-hotel",
  "01-pick-and-mix-suite-home",
  "05-whole-retriever-pantry-home",
  "05-whole-retriever-pantry-hotel",
  "06-whole-collie-pantry-home",
  "16-out-of-office-pantry-home",
  "34-garden-pavilion-suite-hotel",
]);

const existingRooms: Record<string, string> = {
  "01-pet-shop-non-named-v3.jpg": "/pets/home/catalog/final/01-pet-shop-room-alcove.jpg",
  "03-lounging-hound-pantry.jpg": "/pets/home/catalog/final/03-lounging-hound-room-pantry.jpg",
  "03-whole-hound-v4.jpg": "/pets/home/catalog/final/03-lounging-hound-room-alcove.jpg",
  "04-whole-pug-v4.jpg": "/pets/home/catalog/final/04-pug-room-alcove.jpg",
  "05-whole-retriever-v4.jpg": "/pets/home/catalog/final/05-golden-retriever-room-alcove.jpg",
  "06-whole-collie-v4.jpg": "/pets/home/catalog/final/06-border-collie-room-alcove.jpg",
  "09-nutcracker-theatre-alcove.jpg": "/pets/home/catalog/final/09-nutcracker-theatre-room-alcove.jpg",
  "10-christmas-jumper-alcove.jpg": "/pets/home/catalog/final/10-christmas-jumper-room-alcove.jpg",
  "13-raked-sand-alcove.jpg": "/pets/home/catalog/final/13-raked-sand-room-alcove.jpg",
  "14-moon-gate-alcove.jpg": "/pets/home/catalog/final/14-moon-gate-room-alcove.jpg",
  "15-cabana-club-alcove.jpg": "/pets/home/catalog/final/15-cabana-club-room-alcove.jpg",
  "16-beach-wave-clean-v2.jpg": "/pets/home/catalog/final/16-beach-wave-room-alcove.jpg",
  "17-marine-alcove.jpg": "/pets/home/catalog/final/17-marine-room-alcove.jpg",
  "18-dogs-at-the-seaside-pantry.jpg": "/pets/home/catalog/final/18-dogs-at-the-seaside-room-pantry.jpg",
  "18-dogs-at-the-seaside-suite.jpg": "/pets/home/catalog/final/18-dogs-at-the-seaside-room-suite.jpg",
  "18-dogs-seaside-alcove.jpg": "/pets/home/catalog/final/18-dogs-at-the-seaside-room-alcove.jpg",
  "20-toile-alcove.jpg": "/pets/home/lifestyle/01-toile-alcove-home.jpg",
  "20-toile-divider.jpg": "/pets/home/catalog/ornamental/20-toile-room-divider.jpg",
  "20-toile-pantry.jpg": "/pets/home/catalog/ornamental/20-toile-room-pantry.jpg",
  "20-toile-suite.jpg": "/pets/home/catalog/ornamental/20-toile-room-suite.jpg",
  "21-chinoiserie-alcove.jpg": "/pets/home/catalog/ornamental/21-chinoiserie-room-alcove.jpg",
  "21-chinoiserie-divider.jpg": "/pets/home/catalog/ornamental/21-chinoiserie-room-divider.jpg",
  "21-chinoiserie-pantry.jpg": "/pets/home/catalog/ornamental/21-chinoiserie-room-pantry.jpg",
  "21-chinoiserie-suite.jpg": "/pets/home/lifestyle/02-chinoiserie-suite-home.jpg",
  "22-linocut-alcove.jpg": "/pets/home/catalog/ornamental/22-linocut-room-alcove.jpg",
  "22-linocut-divider.jpg": "/pets/home/catalog/ornamental/22-linocut-room-divider.jpg",
  "22-linocut-pantry.jpg": "/pets/home/lifestyle/03-linocut-pantry-home.jpg",
  "22-linocut-suite.jpg": "/pets/home/catalog/ornamental/22-linocut-room-suite.jpg",
  "23-verdure-alcove.jpg": "/pets/home/catalog/ornamental/23-verdure-room-alcove.jpg",
  "23-verdure-divider.jpg": "/pets/home/lifestyle/04-verdure-divider-home.jpg",
  "23-verdure-pantry.jpg": "/pets/home/catalog/ornamental/23-verdure-room-pantry.jpg",
  "23-verdure-suite.jpg": "/pets/home/catalog/ornamental/23-verdure-room-suite.jpg",
  "24-modern-graphic-alcove.jpg": "/pets/home/catalog/ornamental/24-modern-graphic-room-alcove.jpg",
  "24-modern-graphic-divider.jpg": "/pets/home/catalog/ornamental/24-modern-graphic-room-divider.jpg",
  "24-modern-graphic-pantry.jpg": "/pets/home/catalog/ornamental/24-modern-graphic-room-pantry.jpg",
  "24-modern-graphic-suite.jpg": "/pets/home/catalog/ornamental/24-modern-graphic-room-suite.jpg",
  "25-botanical-alcove.jpg": "/pets/home/catalog/ornamental/25-botanical-room-alcove.jpg",
  "25-botanical-divider.jpg": "/pets/home/catalog/ornamental/25-botanical-room-divider.jpg",
  "25-botanical-pantry.jpg": "/pets/home/catalog/ornamental/25-botanical-room-pantry.jpg",
  "25-botanical-suite.jpg": "/pets/home/catalog/ornamental/25-botanical-room-suite.jpg",
  "26-patchwork-divider.jpg": "/pets/home/catalog/final/26-patchwork-room-divider.jpg",
  "26-patchwork-indigo-default.jpg": "/pets/home/catalog/final/26-patchwork-room-alcove.jpg",
  "26-patchwork-pantry.jpg": "/pets/rooms/26-patchwork-room-pantry.webp",
  "26-patchwork-suite.jpg": "/pets/home/catalog/final/26-patchwork-room-suite.jpg",
  "27-azulejo-alcove.jpg": "/pets/home/catalog/ornamental/27-azulejo-room-alcove.jpg",
  "27-azulejo-divider.jpg": "/pets/home/catalog/ornamental/27-azulejo-room-divider.jpg",
  "27-azulejo-pantry.jpg": "/pets/home/catalog/ornamental/27-azulejo-room-pantry.jpg",
  "27-azulejo-perspective-fixed-v3.jpg": "/pets/home/catalog/ornamental/27-azulejo-room-alcove.jpg",
  "27-azulejo-suite.jpg": "/pets/home/catalog/ornamental/27-azulejo-room-suite.jpg",
  "28-cane-alcove.jpg": "/pets/home/catalog/ornamental/28-cane-room-alcove.jpg",
  "28-cane-divider.jpg": "/pets/home/catalog/ornamental/28-cane-room-divider.jpg",
  "28-cane-pantry.jpg": "/pets/home/catalog/ornamental/28-cane-room-pantry.jpg",
  "28-cane-suite.jpg": "/pets/home/catalog/ornamental/28-cane-room-suite.jpg",
  "29-japanese-woodblock-alcove.jpg": "/pets/home/catalog/final/29-japanese-woodblock-room-alcove.jpg",
  "29-japanese-woodblock-divider.jpg": "/pets/home/catalog/final/29-japanese-woodblock-room-divider.jpg",
  "29-japanese-woodblock-pantry.jpg": "/pets/home/catalog/final/29-japanese-woodblock-room-pantry.jpg",
  "29-japanese-woodblock-suite.jpg": "/pets/home/catalog/final/29-japanese-woodblock-room-suite.jpg",
  "30-grand-tour-alcove.jpg": "/pets/home/catalog/final/30-grand-tour-room-alcove.jpg",
  "30-grand-tour-divider.jpg": "/pets/home/catalog/final/30-grand-tour-room-divider.jpg",
  "30-grand-tour-pantry.jpg": "/pets/home/catalog/final/30-grand-tour-room-pantry.jpg",
  "30-grand-tour-suite.jpg": "/pets/home/catalog/final/30-grand-tour-room-suite.jpg",
  "35-library-cat-divider.jpg": "/pets/home/catalog/final/35-library-cat-room-divider.jpg",
  "35-library-cat-pantry.jpg": "/pets/home/catalog/final/35-library-cat-room-pantry.jpg",
  "35-library-cat-suite.jpg": "/pets/home/catalog/final/35-library-cat-room-suite.jpg",
  "36-night-train-alcove.jpg": "/pets/home/catalog/final/36-night-train-room-alcove.jpg",
  "36-night-train-divider.jpg": "/pets/home/catalog/final/36-night-train-room-divider.jpg",
  "36-night-train-pantry.jpg": "/pets/home/catalog/final/36-night-train-room-pantry.jpg",
  "36-night-train-suite.jpg": "/pets/home/catalog/final/36-night-train-room-suite.jpg",
  "43D-fireplace-cottage-oak-beam.jpg": "/pets/rooms/43-fireplace-room-alcove.webp",
};

// Keep legacy room photos available to Hotels. These replacements are for Owners only.
const residentialStudios = new Set<string>([
  "01-pet-shop-non-named-v3.jpg",
  "03-lounging-hound-pantry.jpg",
  "03-whole-hound-v4.jpg",
  "04-whole-pug-v4.jpg",
  "05-whole-retriever-v4.jpg",
  "06-whole-collie-v4.jpg",
  "13-raked-sand-alcove.jpg",
  "14-moon-gate-alcove.jpg",
  "15-cabana-club-alcove.jpg",
  "16-beach-wave-clean-v2.jpg",
  "17-marine-alcove.jpg",
  "18-dogs-at-the-seaside-pantry.jpg",
  "18-dogs-at-the-seaside-suite.jpg",
  "18-dogs-seaside-alcove.jpg",
  "20-toile-pantry.jpg",
  "20-toile-suite.jpg",
  "21-chinoiserie-alcove.jpg",
  "21-chinoiserie-pantry.jpg",
  "22-linocut-alcove.jpg",
  "23-verdure-suite.jpg",
  "24-modern-graphic-alcove.jpg",
  "25-botanical-alcove.jpg",
  "25-botanical-suite.jpg",
  "26-patchwork-indigo-default.jpg",
  "26-patchwork-suite.jpg",
  "27-azulejo-pantry.jpg",
  "27-azulejo-perspective-fixed-v3.jpg",
  "27-azulejo-suite.jpg",
  "28-cane-alcove.jpg",
  "28-cane-pantry.jpg",
  "28-cane-suite.jpg",
  "29-japanese-woodblock-alcove.jpg",
  "29-japanese-woodblock-suite.jpg",
  "30-grand-tour-alcove.jpg",
  "30-grand-tour-pantry.jpg",
  "30-grand-tour-suite.jpg",
  "35-library-cat-suite.jpg",
  "36-night-train-alcove.jpg",
  "36-night-train-pantry.jpg",
  "36-night-train-suite.jpg",
  "43D-fireplace-cottage-oak-beam.jpg",
]);

const homeDividers = new Set([
  "20-toile-divider.jpg",
  "21-chinoiserie-divider.jpg",
  "22-linocut-divider.jpg",
  "24-modern-graphic-divider.jpg",
  "25-botanical-divider.jpg",
  "26-patchwork-divider.jpg",
  "27-azulejo-divider.jpg",
  "28-cane-divider.jpg",
  "29-japanese-woodblock-divider.jpg",
  "30-grand-tour-divider.jpg",
  "35-library-cat-divider.jpg",
  "36-night-train-divider.jpg",
]);

const hotelOverrides: Record<string, string> = {
  "20-toile-alcove.jpg": "/pets/hotel/hero/01-mayfair-toile-alcove.jpg",
  "21-chinoiserie-pantry.jpg": "/pets/hotel/hero/03-paris-chinoiserie-pantry.jpg",
  "21-chinoiserie-suite.jpg": "/pets/hotel/ornamental/21-chinoiserie-room-suite.jpg",
  "22-linocut-pantry.jpg": "/pets/home/catalog/ornamental/22-linocut-room-pantry.jpg",
  "23-verdure-divider.jpg": "/pets/hotel/hero/05-cotswolds-verdure-divider.jpg",
  "24-modern-graphic-divider.jpg": "/pets/hotel/hero/06-design-loft-modern-divider.jpg",
  "25-botanical-alcove.jpg": "/pets/hotel/ornamental/25-botanical-room-alcove.jpg",
  "28-cane-pantry.jpg": "/pets/hotel/hero/04-mediterranean-cane-pantry.jpg",
  "28-cane-suite.jpg": "/pets/hotel/ornamental/28-cane-room-suite.jpg",
  "36-night-train-suite.jpg": "/pets/hotel/hero/02-alpine-night-train-suite.jpg",
};

export function roomImage(studioSrc: string, setting: "home" | "hotel"): string | undefined {
  const city = studioSrc.match(/^\/pets\/cities\/styles\/(london|paris|berlin|new-york|sydney|zurich)\/(storybook|geometric|after-rain|screenprint)\.webp$/);
  if (city) {
    const id = `${city[1]}/${city[2]}-${setting}`;
    return `/pets/rooms/${id}${revisedCities.has(id) ? "-v2" : ""}.webp`;
  }
  const key = studioSrc.split("/").pop();
  if (!key || !key.endsWith(".jpg")) return undefined;
  if (setting === "home" && homeDividers.has(key)) {
    return `/pets/home/dividers/${key.slice(0, -4)}-home.webp`;
  }
  if (setting === "home" && residentialStudios.has(key)) {
    return `/pets/home/novelty/${key.slice(0, -4)}-home.webp`;
  }
  if (pairedStudios.has(key)) {
    const stem = `${key.slice(0, -4)}-${setting}`;
    return `/pets/rooms/${stem}${revisedSettings.has(stem) ? "-v2" : ""}.webp`;
  }
  return (setting === "hotel" && hotelOverrides[key]) || existingRooms[key];
}
