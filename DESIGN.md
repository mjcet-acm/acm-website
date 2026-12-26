# Design

Pinned brief: Lucenta's design ported directly in ACM blue and navy (`lucenta.css`, `src/components/lucenta/`), with Galley editorial's statement, split and chapters on About (`galley.css`) and Structa-style sliding text, scattered photos, pinned panels and footer name. See `docs/THIRD_PARTY.md`. Keep the home hero, the thesis sentence and the team accordion from the earlier "website2026" design.

## Type
- Display: Instrument Serif 400 (`--font-instrument-serif`), tight tracking (-0.035 to -0.05em) for headings, hero and thesis.
- Geist Mono for small uppercase labels and the hero glyphs.

- Body: Mona Sans.
- Heavy display: Epilogue 800 (`--font-heavy`) for section headings, page titles, event cards and pages, initiative rows, quotes and the footer. Instrument Serif stays on the hero, thesis, team list and the About sections.

## Colour (tokens in `src/app/(frontend)/globals.css`)
The site is light only, whatever the visitor's device prefers. The second column is for text over a dark photo.

| Token | Light | On dark | Use |
|---|---|---|---|
| `--primary` | #1360e8 (5.4:1 on white) | #6ea2ff | links, accents, buttons |
| `--primary-deep` | #0b4fc4 | #9dc0ff | hover, link text |
| `--navy` | #0b1a33 | #070e1c | dark bands, footer |
| `--acm-blue` | #1a6dff | | logo blue, decorative only (4.49:1, below AA for text) |
| `--foreground` / `--muted-foreground` | #0b1220 / #556179 | #eef2f8 / #9fadc4 | text |

## Layout and components (`src/app/(frontend)/site.css`)
- `.container-wide`: min(1180px, 100% - 40px). `.section`: clamp(3.5rem, 6vw, 5.25rem) block padding.
- Fixed `.site-header` whose `data-tone` (overlay / dark / light) follows the `data-header-tone` of the section beneath it. It starts as `overlay`, because every page opens on a hero, so the first paint and no-JS view match. Mobile menu below 720px.
- `.page-hero` dark photo band on inner pages; `.dark-band` navy sections; patterned navy `.site-footer`.
- Pill `.button`, `.button-light`, `.button-outline-light`; `.text-link`.
- Sections are Payload blocks in `src/blocks/`; each block keeps its styles beside it. Placeholders use one look: navy tiles showing the name for a missing logo, or "Replace photo", (`src/blocks/ImagePlaceholder.tsx`) and initials when a person has no photo.
- Images go through `src/components/Media` at the default quality; `fill` images get a positioned wrapper.

## Motion
The home hero (photo-filled ACM letters, WebGL glyphs) opens; the expanding photo, sliding line and drifting photos follow it, driven by CSS scroll timelines. The glyphs fade out under the header so its links stay legible; without WebGL the plain photo shows. The About statement fills in on scroll and event cards pin as they stack, both in CSS only. Everything else is small hover/reveal transitions. `prefers-reduced-motion` stops animation (one still photo per letter, a scrollable event strip); the marquee and hero pause off screen and in hidden tabs.
