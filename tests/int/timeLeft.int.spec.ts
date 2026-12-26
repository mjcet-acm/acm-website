import { describe, expect, it } from 'vitest'

import { timeLeft } from '@/utilities/timeLeft'

describe('countdown', () => {
  it('splits the time into days, hours, minutes and seconds', () => {
    const ms = ((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000
    expect(timeLeft(ms)?.map(({ value }) => value)).toEqual([2, 3, 4, 5])
  })

  it('ends at the start of the event', () => {
    expect(timeLeft(0)).toBeNull()
    expect(timeLeft(-1000)).toBeNull()
  })
})
