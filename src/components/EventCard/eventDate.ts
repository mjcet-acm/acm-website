const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

// Events whose start time is unknown are stored at midnight Asia/Kolkata (no DST there).
export const isDateOnly = (iso: string): boolean => (Date.parse(iso) + IST_OFFSET_MS) % DAY_MS === 0

const day = {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Kolkata',
} as const
const dateFormat = new Intl.DateTimeFormat('en-GB', day)
const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  ...day,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})
const isoDayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' })

// "Mon, 17 Nov 2025" for date-only events, otherwise with the time in IST.
export const formatEventDate = (iso: string): string =>
  (isDateOnly(iso) ? dateFormat : dateTimeFormat).format(new Date(iso))

// schema.org date: "2025-11-17" for date-only events, otherwise the full ISO timestamp.
export const schemaDate = (iso: string): string =>
  isDateOnly(iso) ? isoDayFormat.format(new Date(iso)) : new Date(iso).toISOString()
