import { test, expect } from '@playwright/test'
import { getPayload } from 'payload'

import config from '../../src/payload.config.js'

const base = 'http://localhost:3000'
const publicPages = ['/', '/about', '/initiatives', '/events', '/team', '/gallery', '/contact', '/posts', '/search']

test.describe('Redesigned public site', () => {
  test('every public page has one main, a heading and no sideways scroll on a phone', async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width: 375, height: 800 } })
    for (const path of publicPages) {
      const res = await page.goto(`${base}${path}`)
      expect(res?.status(), path).toBe(200)
      await expect(page.locator('main#main-content'), path).toHaveCount(1)
      await expect(page.locator('h1').first(), path).toBeVisible()
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect(overflow, path).toBeLessThanOrEqual(0)
    }
    await page.close()
  })

  test('the site stays light on a device set to dark', async ({ browser }) => {
    const page = await browser.newPage({ colorScheme: 'dark' })
    // A choice saved by the old theme switcher must not bring dark mode back.
    await page.addInitScript(() => localStorage.setItem('payload-theme', 'dark'))
    await page.goto(`${base}/about`)
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    await expect(page.getByLabel('Select a theme')).toHaveCount(0)
    await page.close()
  })

  test('files in public/ are served from the packaged release', async ({ request }) => {
    for (const file of ['/logo-white.png', '/logo-navy.png', '/favicon.ico', '/hero/banner.webp']) {
      expect((await request.get(`${base}${file}`)).status(), file).toBe(200)
    }
  })

  test('search finds a published event', async ({ page }) => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'events',
      where: { _status: { equals: 'published' } },
      limit: 1,
    })
    test.skip(!docs[0], 'no published event in this database')
    await page.goto(`${base}/search?q=${encodeURIComponent(docs[0].title)}`)
    // The whole card is the link, so look for the title inside it.
    const title = page.getByRole('heading', { name: docs[0].title, exact: true })
    await expect(page.locator(`a[href="/events/${docs[0].slug}"]`).filter({ has: title })).toBeVisible()
  })

  test('the mobile menu opens, closes with Escape and lists the main pages', async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width: 375, height: 800 } })
    await page.goto(`${base}/about`)
    const toggle = page.getByRole('button', { name: 'Menu', exact: true })
    const menu = page.getByRole('dialog', { name: 'Menu' })
    await toggle.click()
    await expect(menu).toBeVisible()
    for (const name of ['About', 'Events', 'Team', 'Gallery', 'Initiatives', 'Contact']) {
      await expect(menu.getByRole('link', { name })).toBeVisible()
    }
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(toggle).toBeFocused()
    await page.close()
  })

  test('the gallery opens a photo, moves on with the arrow key and closes', async ({ page }) => {
    await page.goto(`${base}/gallery`)
    await page.getByRole('button', { name: /^Open photo/ }).first().click()
    const viewer = page.getByRole('dialog', { name: 'Photo viewer' })
    await expect(viewer).toBeVisible()
    const first = await viewer.locator('p').innerText()
    await page.keyboard.press('ArrowRight')
    await expect(viewer.locator('p')).not.toHaveText(first)
    await page.keyboard.press('Escape')
    await expect(viewer).toBeHidden()
  })

  test('the team accordion works from the keyboard', async ({ page }) => {
    await page.goto(`${base}/team`)
    const triggers = page.locator('.team-accordion-trigger')
    await expect(triggers.first()).toHaveAttribute('aria-expanded', 'true')
    const second = triggers.nth(1)
    await second.focus()
    await page.keyboard.press('Enter')
    await expect(second).toHaveAttribute('aria-expanded', 'true')
  })

  test('home shows the hero, event strip and calls to action without dead links', async ({
    page,
  }) => {
    await page.goto(base)
    await expect(page.locator('.hero-home h1')).toBeVisible()
    await expect(page.locator('.l-showcase')).toHaveCount(1)
    await expect(page.getByRole('region', { name: 'About the chapter' })).toHaveCount(1)
    await expect(page.getByRole('heading', { name: 'Recent events' })).toBeVisible()
    for (const name of ['Join the mailing list', 'Join the community chat']) {
      await expect(page.getByRole('link', { name }).first()).toHaveAttribute('href', '/contact')
    }
  })
})

test.describe('Drafts stay private', () => {
  const marker = `e2e-draft-${Date.now()}`
  let ids: { page?: number | string; event?: number | string } = {}
  // Outside a Next request there is no cache to revalidate.
  const context = { disableRevalidate: true }

  test.beforeAll(async () => {
    const payload = await getPayload({ config })
    const media = await payload.find({ collection: 'media', limit: 1, depth: 0 })
    const page = await payload.create({
      collection: 'pages',
      context,
      draft: true,
      data: { title: marker, slug: marker, _status: 'draft', hero: { type: 'lowImpact' }, layout: [] },
    })
    const event = await payload.create({
      collection: 'events',
      context,
      draft: true,
      data: {
        title: marker,
        slug: marker,
        _status: 'draft',
        eventType: 'workshop',
        startDate: new Date(Date.now() + 7 * 864e5).toISOString(),
        bannerImage: media.docs[0]?.id as number,
        summary: marker,
      },
    })
    ids = { page: page.id, event: event.id }
  })

  test.afterAll(async () => {
    const payload = await getPayload({ config })
    if (ids.page) await payload.delete({ collection: 'pages', id: ids.page, context })
    if (ids.event) await payload.delete({ collection: 'events', id: ids.event, context })
  })

  test('draft pages and events are not served, listed or found', async ({ request }) => {
    expect((await request.get(`${base}/${marker}`)).status()).toBe(404)
    expect((await request.get(`${base}/events/${marker}`)).status()).toBe(404)
    for (const path of ['/', '/events', '/pages-sitemap.xml', '/api/pages?limit=100', '/api/events?limit=100']) {
      const body = await (await request.get(`${base}${path}`)).text()
      expect(body, path).not.toContain(marker)
    }
  })
})
