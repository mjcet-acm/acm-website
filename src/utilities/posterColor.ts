import path from 'path'
import sharp from 'sharp'

import type { Media } from '@/payload-types'

export type PosterColor = { color: string; ink: 'light' | 'dark' }

const fallback: PosterColor = { color: '#0b1a33', ink: 'light' }
const known = new Map<string, Promise<PosterColor>>()

// WCAG relative luminance; above 0.18 dark text has the better contrast.
export const inkFor = (r: number, g: number, b: number): PosterColor['ink'] => {
  const [R, G, B] = [r, g, b].map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * R + 0.7152 * G + 0.0722 * B > 0.18 ? 'dark' : 'light'
}

// The poster's own dominant colour, used to paint its event page.
export function posterColor(poster?: Media | number | null): Promise<PosterColor> {
  if (!poster || typeof poster !== 'object' || !poster.filename) return Promise.resolve(fallback)
  const key = `${poster.filename}:${poster.updatedAt}`
  const dir = process.env.MEDIA_DIR || path.resolve(process.cwd(), 'public/media')
  const found =
    known.get(key) ??
    sharp(path.join(dir, path.basename(poster.filename)))
      .stats()
      .then(({ dominant: { r, g, b } }) => ({ color: `rgb(${r} ${g} ${b})`, ink: inkFor(r, g, b) }))
      .catch((error) => {
        console.warn('[posterColor] Could not read poster:', error)
        known.delete(key)
        return fallback
      })
  known.set(key, found)
  return found
}
