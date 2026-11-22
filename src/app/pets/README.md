# Updating the hotel lineup

1. Edit `src/data/pets-hotel.json`. Add or reorder entries in `designs` with a unique `id`, a `name`, a short `text` description and a `suits` line describing the rooms the design suits.
2. Put the 3:2 product renders in `public/pets/hotel/`. The page picks up these filenames on the next build.
   - The Alcove (£395) fits a bed. Use `bespoke-<id>-alcove.jpg`.
   - The Suite (£475) fits a bed, bowls and a toy. Use `bespoke-<id>-suite.jpg`.
   - The Pantry (£245) is a feeding corner. Use `bespoke-<id>-pantry.jpg`.
   - The Threshold (£545) is a freestanding divider. Use `bespoke-<id>-threshold.jpg`.

   Prices are per set, ex VAT. When a format changes, update its `models`, `size` and `price` entries together. To override a render path, add an `images` entry for that format, such as `"images": { "pantry": "/pets/hotel/example-pantry.jpg" }`. Add a design-level `badge` for labels such as “Sample”.
3. Without a design-specific Pantry or Threshold render, the card uses `structure-pantry.jpg` or `structure-threshold.jpg` with a form-study badge. Both files currently use a temporary Alcove render. When replacing them with the form studies, update `defaultImageAlt` and set `defaultImageNote` to `null` for those formats. A design-specific render removes the badge for that design and format.
4. Edit `heroSlides` to change the room scenes. Give each scene a caption (`name`), `alt` text, a desktop crop position (`pos`) and `wide` and `tall` images with their `src`, `width` and `height`. Use a distinct wide image per scene. The first wide image also becomes the link preview.

The collection count updates from `designs`. The annotated construction photos and name-topper preview use fixed Toile de Jouy artwork to keep their overlays aligned.
