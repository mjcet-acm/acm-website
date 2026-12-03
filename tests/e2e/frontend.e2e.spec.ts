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

  test('does not expose the removed seed route', async ({ request }) => {
    const res = await request.post('http://localhost:3000/next/seed')
    expect(res.status()).toBe(404)
  })
})
