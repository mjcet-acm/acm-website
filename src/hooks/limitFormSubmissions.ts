import { APIError, type CollectionBeforeChangeHook } from 'payload'

import { HONEYPOT_FIELD } from '@/blocks/Form/honeypot'

// Anyone can submit a form, and each submission can send email. The host allows about
// 100 messages an hour for the whole account, so cap submissions per visitor and overall.
// Counters live in memory: the site runs as a single Node process.
const PER_IP = { limit: 5, windowMs: 10 * 60_000 }
const OVERALL = { limit: 40, windowMs: 60 * 60_000 }

const hits = new Map<string, number[]>()

const allow = (key: string, { limit, windowMs }: typeof PER_IP, now: number) => {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= limit) {
    hits.set(key, recent)
    return false
  }
  recent.push(now)
  hits.set(key, recent)
  return true
}

export const limitFormSubmissions: CollectionBeforeChangeHook = ({ data, operation, req }) => {
  if (operation !== 'create' || req.user) return data

  // Bots fill every input, including the hidden one people never see.
  const fields = (data?.submissionData ?? []) as { field: string; value: unknown }[]
  if (fields.some((f) => f.field === HONEYPOT_FIELD && String(f.value ?? '').trim() !== '')) {
    throw new APIError('Submission rejected.', 400, undefined, true)
  }
  data.submissionData = fields.filter((f) => f.field !== HONEYPOT_FIELD)

  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip')
  const now = Date.now()
  // Without a client address, only the overall cap applies.
  if ((ip && !allow(`ip:${ip}`, PER_IP, now)) || !allow('all', OVERALL, now)) {
    throw new APIError('Too many messages. Please try again later.', 429, undefined, true)
  }
  return data
}
