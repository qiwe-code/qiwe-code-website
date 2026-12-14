import { expect, test } from '@playwright/test'

test('Metrika counts the initial view and client navigation once each', async ({
  page,
  baseURL,
}) => {
  const origin = 'https://qiwe-code.ru'
  const path = new URL(baseURL!).pathname
  await page.route(origin + '/**', async (route) => {
    const url = new URL(route.request().url())
    await route.fulfill({
      response: await page.request.get(new URL(url.pathname + url.search, baseURL).href),
    })
  })
  await page.route('https://mc.yandex.ru/**', (route) =>
    route.fulfill({ body: '', contentType: 'text/javascript' }),
  )
  await page.goto(origin + path)
  const calls = () =>
    page.evaluate(() => {
      const { ym } = window as Window & { ym?: { a: ArrayLike<unknown>[] } }
      return ym?.a.map((args) => Array.from(args))
    })
  await expect(
    page.locator('script[src="https://mc.yandex.ru/metrika/tag.js?id=115090319"]'),
  ).toHaveCount(1)
  await expect
    .poll(calls)
    .toEqual([[115090319, 'init', expect.objectContaining({ webvisor: true, url: origin + path })]])
  await page.locator(`a[href="${path}docs/"]`).first().click()
  await expect.poll(calls).toEqual([
    [115090319, 'init', expect.anything()],
    [115090319, 'hit', origin + path + 'docs/', { referer: origin + path }],
  ])
})
