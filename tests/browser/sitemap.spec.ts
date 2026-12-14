import { test, expect } from '@playwright/test'
for (const [width, locale] of [
  [320, ''],
  [1280, 'en/'],
  [390, 'es/'],
] as const) {
  test('browse and filter the sitemap at ' + width, async ({ page, baseURL }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('./' + locale + 'sitemap/')
    const input = page.getByRole('searchbox')
    await expect(input).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    await input.fill('sFtP')
    const target = page.locator('.features a[href$="/features/sftp/"]')
    await expect(target).toBeVisible()
    await expect(page.locator('.versions')).toHaveCount(0)
    await input.fill('nonexistenttopic')
    await expect(page.locator('.groups p')).toBeVisible()
    await page.locator('.search button').click()
    await expect(input).toBeFocused()
    await expect(page.locator('.versions')).toBeVisible()
    await target.click()
    await expect(page).toHaveURL(new URL(locale + 'features/sftp/', baseURL).href)
  })
}
