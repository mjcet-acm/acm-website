// @vitest-environment node
import { describe, expect, it } from 'vitest'

import { initials } from '@/blocks/initials'
import { brandColor, logoHeight } from '@/blocks/Sponsors/logoHeight'

describe('initials', () => {
  it('takes the first and last words', () => {
    expect(initials('Syeda Afifah Altaf')).toBe('SA')
    expect(initials('Dr. Gouri R Patil')).toBe('DP')
    expect(initials('  luqman  ')).toBe('L')
  })

  it('skips punctuation such as placeholder brackets', () => {
    expect(initials('[Speaker name]')).toBe('SN')
    expect(initials('')).toBe('')
  })
})

describe('sponsor logos', () => {
  it('keeps every logo between 24 and 46 px tall, shorter when wider', () => {
    expect(logoHeight(1438, 178)).toBeLessThan(logoHeight(748, 200))
    expect(logoHeight(100, 1000)).toBe(46)
    expect(logoHeight(5000, 100)).toBe(24)
    expect(logoHeight(null, 200)).toBe(40)
  })

  it('only lets a hex colour into the inline style', () => {
    expect(brandColor('#0b419e')).toBe('#0b419e')
    expect(brandColor(' #FFF ')).toBe('#FFF')
    expect(brandColor('red; background: url(x)')).toBe('var(--primary)')
    expect(brandColor(null)).toBe('var(--primary)')
  })
})
