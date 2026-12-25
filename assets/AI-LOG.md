# AI-assisted imagery log

## Home hero, lobby scene (`public/hero/lobby/`), 10 Dec 2026, WAN-151
- Model: Google Nano Banana 3 (`gemini-nano-banana-3`), Gemini API (Interactions API, v1beta), paid, approved by Saar.
- NB3 made only the environment. The Divider is a real Screenery asset (`public/catalog/standard/fire-station/hero.jpg`),
  cut out on-device (Apple Vision subject lift); its pixels are unchanged.
- `plate.webp`: layer 0 of an NB3 layer decomposition of an NB3 text-to-image lobby plate (5:4, 2K, thinking high).
- `furniture.webp`, `leaves.webp`: layers 1 and 2 of that decomposition (2K, thinking high).
- `divider.webp`: the real Divider plus a contact shadow taken from an NB3 hard-mask pass (mask = floor ring
  around the base only; Divider pixels pasted back from the original).
- Every NB3 image carries SynthID and C2PA; not stripped. Prompts live in the pilot report
  (Web Designer drive, reports/MEMD-64.md).
