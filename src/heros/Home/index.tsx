import Link from 'next/link'
import React from 'react'

import type { Media, Page } from '@/payload-types'

import { resolveHref } from '@/components/Link'
import { fallbackHeroImage } from '@/components/PageHero'
import RichText from '@/components/RichText'
import { getMediaUrl } from '@/utilities/getMediaUrl'

import { HeroGlyphs } from './HeroGlyphs'
import { PauseOffscreen } from './PauseOffscreen'
import styles from './index.module.css'

const letters = ['A', 'C', 'M']
// Each letter cycles through three photo layers (the CSS keyframes assume three).
const layersPerLetter = 3

type Photo = { small: string; large: string }

const photoOf = (media: Media): Photo | null => {
  if (!media.url || !media.mimeType?.startsWith('image/')) return null
  const url = (size: 'medium' | 'large') =>
    getMediaUrl(media.sizes?.[size]?.url || media.url, media.updatedAt)
  return { small: url('medium'), large: url('large') }
}

const cssUrl = (src: string) => `url(${JSON.stringify(src)})`

const ExternalArrow = () => (
  <svg className="external-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M4 12 12 4M5.5 4H12v6.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

// Full-height home hero: the photo, its WebGL glyph redraw, photo-filled "ACM" letters,
// the officer's heading and buttons, and a scroll cue to the next section.
export const HomeHero: React.FC<Page['hero']> = ({ links, media, richText, letterPhotos }) => {
  const background =
    (media && typeof media === 'object' && photoOf(media)) ||
    ({ small: '/hero/banner-800.webp', large: fallbackHeroImage } satisfies Photo)

  const chosen = (letterPhotos ?? [])
    .map((photo) => (typeof photo === 'object' && photo ? photoOf(photo) : null))
    .filter((photo): photo is Photo => Boolean(photo))
  const photos = chosen.length ? chosen : [background]

  return (
    <>
      <section
        className={`hero hero-home ${styles.hero}`}
        data-header-tone="overlay"
        style={
          {
            '--hero-large': cssUrl(background.large),
            '--hero-small': cssUrl(background.small),
          } as React.CSSProperties
        }
      >
        <PauseOffscreen />
        <svg className="photo-letter-filters" aria-hidden="true" focusable="false">
          <defs>
            <filter
              id="photo-letter-glass"
              x="-10%"
              y="-10%"
              width="120%"
              height="120%"
              colorInterpolationFilters="sRGB"
            >
              {/* Extend each photo's edge colors into a softly lit glass rim. */}
              <feMorphology in="SourceGraphic" operator="dilate" radius="4" />
              <feGaussianBlur stdDeviation="0.6" />
              <feComponentTransfer>
                <feFuncR type="linear" slope="0.8" intercept="0.24" />
                <feFuncG type="linear" slope="0.8" intercept="0.24" />
                <feFuncB type="linear" slope="0.8" intercept="0.24" />
              </feComponentTransfer>
              <feMerge>
                <feMergeNode />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
        </svg>
        <HeroGlyphs large={background.large} small={background.small} />
        <div className="photo-monogram" aria-hidden="true">
          {letters.map((letter, index) => (
            <div
              className={`photo-letter-frame photo-letter-${letter.toLowerCase()}`}
              style={{ '--letter-index': index } as React.CSSProperties}
              data-letter={letter}
              key={letter}
            >
              {Array.from({ length: layersPerLetter }, (_, layer) => {
                // shortcut: only the first nine photos show (three per letter); add layers and keyframes if officers need more.
                const photo = photos[(index + layer * letters.length) % photos.length]
                return (
                  <span
                    className="photo-letter-layer"
                    style={
                      {
                        '--photo-delay': `${-(layersPerLetter - layer) * 7 - index * 2.3}s`,
                        '--photo-small': cssUrl(photo.small),
                        '--photo-large': cssUrl(photo.large),
                      } as React.CSSProperties
                    }
                    key={layer}
                  >
                    {letter}
                  </span>
                )
              })}
            </div>
          ))}
        </div>
        <div className={`hero-copy container-wide ${styles.copy}`}>
          {richText && <RichText data={richText} enableGutter={false} enableProse={false} />}
          {links && links.length > 0 && (
            <div className={styles.actions}>
              {links.map(({ link }, i) => {
                const href = resolveHref(link)
                if (!href) return null
                return (
                  <Link
                    className={`button ${link.appearance === 'outline' ? 'button-outline-light' : 'button-light'}`}
                    href={href}
                    key={i}
                    {...(link.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
                  >
                    {link.label}
                    {link.newTab && <ExternalArrow />}
                  </Link>
                )
              })}
            </div>
          )}
        </div>
        <a className="hero-scroll-cue" href="#discover" aria-label="Scroll to discover more">
          <svg className="hero-scroll-arrow" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </a>
      </section>
      {/* The scroll cue lands here, at the end of the hero, whatever block comes next. */}
      <div id="discover" className={styles.discover} />
    </>
  )
}
