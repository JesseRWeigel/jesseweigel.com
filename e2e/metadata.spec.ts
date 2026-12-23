import { test, expect } from '@playwright/test'

const site = 'https://jesseweigel.com'

// Read the server response as a social/search crawler, not the client DOM.
const routes = [
  '/resume',
  '/workshop',
  '/about',
  '/archive',
  '/contact',
  '/log',
  '/transmissions',
  '/minecraft-advancements',
  '/workshop/minecraft-agent-swarm',
  '/workshop/toryo',
  '/log/2026-12-12-the-second-way-to-call-a-skill',
]

function content(html: string, attribute: 'name' | 'property', key: string) {
  return html.match(new RegExp(`<meta ${attribute}="${key}" content="([^"]+)"`))?.[1]
}

for (const route of routes) {
  test(`${route} advertises its own title, description and URL`, async ({ request }) => {
    const response = await request.get(route, { headers: { 'User-Agent': 'Twitterbot' } })
    expect(response.ok()).toBeTruthy()
    const html = await response.text()
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
    const description = content(html, 'name', 'description')
    expect(title).toBeTruthy()
    expect(description).toBeTruthy()
    expect(html).toContain(`<link rel="canonical" href="${site}${route}"`)
    expect(content(html, 'property', 'og:url')).toBe(`${site}${route}`)
    expect(content(html, 'property', 'og:title')).toBe(title)
    expect(content(html, 'property', 'og:description')).toBe(description)
    expect(content(html, 'name', 'twitter:title')).toBe(title)
    expect(content(html, 'name', 'twitter:description')).toBe(description)
    const ogImage = content(html, 'property', 'og:image')
    expect(ogImage).toBeTruthy()
    expect(content(html, 'name', 'twitter:image')).toBe(ogImage)
    if (route === '/workshop/minecraft-agent-swarm') {
      expect(ogImage).toBe(`${site}/projects/mineflayer-mission-control.png`)
    } else if (route === '/workshop/toryo') {
      expect(ogImage).toBe(`${site}/workshop/toryo/opengraph-image`)
    }
  })
}

test('the publicly linked Swarm advancement ledger is in the sitemap', async ({ request }) => {
  const response = await request.get('/sitemap.xml')
  expect(response.ok()).toBeTruthy()
  expect(await response.text()).toContain(`<loc>${site}/minecraft-advancements</loc>`)
})
