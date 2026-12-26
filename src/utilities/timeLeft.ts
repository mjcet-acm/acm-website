// Days, hours, minutes and seconds until a moment, or null once it has passed.
export function timeLeft(ms: number): { label: string; value: number }[] | null {
  if (ms <= 0) return null
  const seconds = Math.floor(ms / 1000)
  return [
    { label: 'Days', value: Math.floor(seconds / 86400) },
    { label: 'Hours', value: Math.floor(seconds / 3600) % 24 },
    { label: 'Minutes', value: Math.floor(seconds / 60) % 60 },
    { label: 'Seconds', value: seconds % 60 },
  ]
}
