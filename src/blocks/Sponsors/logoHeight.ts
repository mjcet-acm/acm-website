// Wide wordmarks show shorter and compact marks taller, so each logo carries a similar visual weight.
export const logoHeight = (width?: number | null, height?: number | null): number => {
  if (!width || !height) return 40
  return Math.round(Math.min(46, Math.max(24, Math.sqrt(8000 / (width / height)))))
}

const HEX = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i

// Only a hex colour reaches the inline style; anything else falls back to ACM blue.
export const brandColor = (color?: string | null): string =>
  color && HEX.test(color.trim()) ? color.trim() : 'var(--primary)'
