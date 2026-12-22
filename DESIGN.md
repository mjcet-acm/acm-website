# Design

Pinned brief: the "website2026" design, ported faithfully and recoloured to ACM blue and navy. Do not invent a different visual world.

## Type
- Display: Instrument Serif 400 (`--font-instrument-serif`), tight tracking (-0.035 to -0.05em) for headings, hero and thesis.
- Body and UI: Geist Sans; Geist Mono for small uppercase labels and the hero glyphs.

## Colour (tokens in `src/app/(frontend)/globals.css`)
| Token | Light | Dark | Use |
|---|---|---|---|
| `--primary` | #1360e8 (5.4:1 on white) | #6ea2ff | links, accents, buttons |
| `--primary-deep` | #0b4fc4 | #9dc0ff | hover, link text |
| `--navy` | #0b1a33 | #070e1c | dark bands, footer |
| `--acm-blue` | #1a6dff | | logo blue, decorative only (4.49:1, below AA for text) |
| `--foreground` / `--muted-foreground` | #0b1220 / #556179 | #eef2f8 / #9fadc4 | text |

## Layout and components (`src/app/(frontend)/site.css`)
- `.container-wide`: min(1180px, 100% - 40px). `.section`: clamp(3.5rem, 6vw, 5.25rem) block padding.
- Fixed `.site-header` whose `data-tone` (overlay / dark / light) follows the `data-header-tone` of the section beneath it; mobile menu below 720px.
- `.page-hero` dark photo band on inner pages; `.dark-band` navy sections; patterned navy `.site-footer`.
- Pill `.button`, `.button-light`, `.button-outline-light`; `.text-link`.

## Motion
One authored moment: the home hero (photo-filled ACM letters, WebGL glyphs). Everything else is small hover/reveal transitions. `prefers-reduced-motion` collapses animation; marquee and hero pause off screen.
