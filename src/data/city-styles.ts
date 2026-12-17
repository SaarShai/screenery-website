// Keep the poster edition active until every studio image is approved.
const styles = [
  ["storybook", "Storybook", "#bc4531"],
  ["geometric", "Geometric", "#236466"],
  ["after-rain", "After Rain", "#34385c"],
  ["screenprint", "Screenprint", "#bb7866"],
] as const;

export function cityStyles(city: string) {
  if (process.env.NEXT_PUBLIC_PETS_CITY_STYLES !== "preview") return undefined;
  return styles.map(([id, label, swatchHex]) => {
    const base = `/pets/cities/styles/${city}/${id}`;
    return { id, label, swatchHex, thumbnail: `${base}-thumb.webp`, studioAlcove: `${base}.webp` };
  });
}
