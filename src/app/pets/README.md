# Updating the hotel lineup

1. Edit `src/data/pets-hotel.json`. Add or reorder entries in `designs` with a unique `id`, a `name`, a short `text` description and a `suits` line describing the rooms the design suits.
2. Put the two 3:2 product renders in `public/pets/hotel/` as `bespoke-<id>-alcove.jpg` and `bespoke-<id>-suite.jpg`. To use other files, set `"images": { "alcove": "/pets/hotel/example.jpg", "suite": "/pets/hotel/example-suite.jpg" }`. Each side can fall back to its default filename independently. Add a `badge` string only when a card needs a label such as “Sample”.
3. Edit `heroSlides` to change the room scenes. Give each scene a caption (`name`), `alt` text, a desktop crop position (`pos`) and `wide` and `tall` images with their `src`, `width` and `height`. Use a distinct wide image per scene. The first wide image also becomes the link preview.

The collection count updates from `designs`. The annotated construction photos and name-topper preview use fixed Toile de Jouy artwork to keep their overlays aligned.
