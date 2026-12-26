'use client'

import React, { useEffect, useState } from 'react'

import { timeLeft } from '@/utilities/timeLeft'

// `now` comes from the server so the first paint matches; it then ticks in the browser.
export function Countdown({ to, now, daysOnly }: { to: string; now: number; daysOnly: boolean }) {
  const [time, setTime] = useState(now)
  useEffect(() => {
    const timer = setInterval(() => setTime(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const left = timeLeft(Date.parse(to) - time)
  if (!left) return <p className="l-display l-display-md">Happening now</p>
  const parts = daysOnly ? left.slice(0, 1) : left

  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-4" role="timer" aria-label="Time until the event">
      {parts.map(({ label, value }) => (
        <div className="flex flex-col-reverse" key={label}>
          <dt className="l-meta">{label}</dt>
          <dd className="l-display l-display-lg tabular-nums">{String(value).padStart(2, '0')}</dd>
        </div>
      ))}
    </dl>
  )
}
