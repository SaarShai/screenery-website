# Updating the hotel lineup

Place approved 1600 × 1067 hotel JPEGs in `public/pets/hotel/ornamental/`, `public/pets/hotel/hero/`, and `public/pets/hotel/details/`.

1. Edit `collections` in `src/data/pets-hotel.json` to add or reorder collection sections and their designs. Each collection and design has a unique `id` and a `name`. Give each design a short description in `text`.
2. List each design's 1600 × 1067 JPEGs under `images`. For a design with a `breeds` list, put `images` under each breed and list the default breed first. The Alcove image is required. The quote tag shows the formats with images for the current selection.

   | Format | Image key | Price per set, ex VAT |
   | --- | --- | ---: |
   | Alcove | `alcove` | £495 |
   | Suite | `suite` | £595 |
   | Pantry | `pantry` | £295 |
   | The Divider | `threshold` | £895 |

   When a format changes, update its `models`, `size` and `price` entries together. The `image` entry under each model controls the photo in the Formats section.
3. Edit `heroSlides` to change the hero room scenes. Give each scene a caption (`name`), `alt` text, crop positions for wide (`pos`) and narrow (`portraitPos`) viewports, and an image `src`, `width` and `height`. The first image also becomes the link preview. Edit `roomGallery` to change the three images and captions in “In the room.”

The annotated construction diagram uses fixed Toile de Jouy artwork to keep its overlays aligned.
