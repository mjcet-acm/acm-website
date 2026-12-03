import { test, expect } from '@playwright/test'

test.describe('Frontend', () => {
  test('home page loads with the chapter title', async ({ page }) => {
    const res = await page.goto('http://localhost:3000')
    expect(res?.status()).toBe(200)
    await expect(page).toHaveTitle(/MJCET ACM Student Chapter/)
    await expect(page.locator('h1').first()).toBeVisible()
  })

  test('events and team pages render even when empty', async ({ page }) => {
    for (const path of ['/events', '/team', '/posts']) {
      const res = await page.goto(`http://localhost:3000${path}`)
      expect(res?.status(), path).toBe(200)
    }
  })

  test('sends the security headers', async ({ request }) => {
    const res = await request.get('http://localhost:3000/')
    expect(res.headers()['x-content-type-options']).toBe('nosniff')
    expect(res.headers()['x-frame-options']).toBe('SAMEORIGIN')
  })

  test('home and contact are real pages with chapter branding', async ({ page }) => {
    await page.goto('http://localhost:3000/')
    await expect(page).not.toHaveTitle(/Payload/)
    const og = await page.locator('meta[property="og:image"]').getAttribute('content')
    expect(og).toContain('/og-image.png')

    await page.goto('http://localhost:3000/contact')
    await expect(page).toHaveTitle(/Contact \| MJCET ACM/)
    await expect(page.locator('form input[name="email"]')).toBeVisible()
    await expect(page.locator('form textarea[name="message"]')).toBeVisible()
  })

  test('the contact form rejects bots and accepts people', async ({ page, request }) => {
    await page.goto('http://localhost:3000/contact')
    const form = await page.locator('form').getAttribute('id')
    const data = (website: string) => ({
      form: Number(form),
      submissionData: [
        { field: 'name', value: 'E2E Visitor' },
        { field: 'email', value: 'e2e@example.com' },
        { field: 'message', value: 'Hello from the browser tests' },
        { field: 'website', value: website },
      ],
    })
    const headers = { 'x-forwarded-for': `203.0.113.${Date.now() % 250}` }
    const bot = await request.post('http://localhost:3000/api/form-submissions', { data: data('http://spam'), headers })
    expect(bot.status()).toBe(400)
    const person = await request.post('http://localhost:3000/api/form-submissions', { data: data(''), headers })
    expect(person.status()).toBe(201)
  })

  test('does not expose the removed seed route', async ({ request }) => {
    const res = await request.post('http://localhost:3000/next/seed')
    expect(res.status()).toBe(404)
  })
})
