import { test, expect } from '@playwright/test'

for (const width of [320, 390, 1280]) {
  test('switch languages on a feature page at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (msg) => {
      if (/hydration/i.test(msg.text())) errors.push(msg.text())
    })
    await page.goto('./features/git/?source=docs#main')
    const button = page.locator('.locale summary')
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
    await button.click()
    await page.keyboard.press('Escape')
    await expect(button).toBeFocused()
    for (const language of ['en', 'es', 'ru']) {
      await button.click()
      await page.locator('.locale a[lang="' + language + '"]').click()
      await expect(page.locator('html')).toHaveAttribute('lang', language)
      await expect(page).toHaveURL(/features\/git\/\?source=docs#main$/)
      await expect(page.locator('h1')).toContainText(
        { en: 'Git history', es: 'Historial', ru: 'История' }[language]!,
      )
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
        'href',
        'https://qiwe-code.ru/' + (language === 'ru' ? '' : language + '/') + 'features/git/',
      )
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      )
    }
    expect(errors).toEqual([])
  })
}

test('language links keep the release version and translated documentation paths', async ({
  page,
}) => {
  await page.goto('./es/docs/release-notes/1.5.0/')
  await page.locator('.locale summary').click()
  await page.locator('.locale a[lang=en]').click()
  await expect(page).toHaveURL(/\/en\/docs\/release-notes\/1\.5\.0\/$/)
  await expect(page.locator('.version-back')).toHaveText(/All versions/)
  await page.goto('./es/docs/package-authors/')
  await expect(page.locator('h1')).toHaveText('Publica un paquete')
  await page.locator('.locale summary').click()
  await page.locator('.locale a[lang=ru]').click()
  await expect(page.locator('h1')).toHaveText('Публикация пакета')
})
