import { describe, expect, it } from 'vitest'

import { inkFor, posterColor } from '@/utilities/posterColor'

describe('poster colour', () => {
  it('puts light text on dark colours and dark text on light ones', () => {
    expect(inkFor(11, 26, 51)).toBe('light')
    expect(inkFor(250, 220, 40)).toBe('dark')
  })

  it('falls back to navy without a poster', async () => {
    expect(await posterColor(null)).toEqual({ color: '#0b1a33', ink: 'light' })
  })
})
