import { expect, test } from '@playwright/test'

for (const width of [390, 1280]) {
  test(`CLI explanations appear below their commands at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    await page.goto('./docs/cli/')
    for (const heading of ['Commands', 'Deployment commands']) {
      const section = page.locator('.docs-section').filter({
        has: page.getByRole('heading', { name: heading, exact: true }),
      })
      const pairs = await section.locator('dt').evaluateAll((terms) =>
        terms.map((term) => {
          const description = term.nextElementSibling
          const command = term.getBoundingClientRect()
          const explanation = description?.getBoundingClientRect()
          return {
            startsBelow: explanation && explanation.top >= command.bottom,
            sameColumn: explanation && explanation.left === command.left,
          }
        }),
      )
      expect(pairs.length).toBeGreaterThan(0)
      expect(pairs.every(({ startsBelow, sameColumn }) => startsBelow && sameColumn)).toBe(true)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
  })
}

test('old language URLs recover to their English pages', async ({ page, baseURL }) => {
  for (const [oldPath, newPath] of [
    ['ru/docs/editing/', 'docs/editing/'],
    ['es/docs/package-authors/', 'docs/package-authors/'],
    ['es/docs/release-notes/1.5.0/', 'docs/release-notes/1.5.0/'],
    ['ru/', ''],
    ['es/cli/', 'docs/cli/'],
  ]) {
    const response = await page.goto(`./${oldPath}`)
    expect(response?.status()).toBe(404)
    await expect(page).toHaveURL(new URL(newPath, baseURL).href)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  }
})

test('authors can reach both publication guides from the documentation', async ({ page }) => {
  await page.goto('./docs/')
  await page
    .getByRole('link', { name: 'Package authors', exact: true })
    .filter({ visible: true })
    .click()
  await expect(page.getByRole('heading', { name: 'Publish a package', exact: true })).toBeVisible()
  for (const [name, file] of [
    ['Read the English author guide', 'author-guide.md'],
    ['Руководство для авторов на русском', 'author-guide.ru.md'],
  ] as const) {
    await expect(page.getByRole('link', { name })).toHaveAttribute(
      'href',
      'https://github.com/qiwe-code/qiwe-code-store/blob/main/docs/' + file,
    )
  }
})

test('the home page links to the contributor checks and pull request guide', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 })
  await page.goto('./')
  await page.getByRole('link', { name: 'Read the contributor guide' }).click()
  await expect(page).toHaveURL(/\/docs\/contributing\/$/)
  await expect(page.getByRole('heading', { name: 'Required checks' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Optional ways to help reviewers' })).toBeVisible()
  await expect(page.locator('pre').getByText(/make check\s+make build/)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test('the MCP guide includes all 15 tools at a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 })
  await page.goto('./docs/mcp/')
  const terms = page.locator('.docs-table dt')
  await expect(terms).toHaveCount(15)
  for (const name of [
    'get_window_state',
    'list_ci_repositories',
    'list_ci_runs',
    'get_ci_run_jobs',
  ]) {
    await expect(terms.getByText(name, { exact: true })).toBeVisible()
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})

test('manual update instructions open the download section', async ({ page, baseURL }) => {
  await page.goto('./docs/updates/')
  const section = page.locator('.docs-section').filter({
    has: page.getByRole('heading', { name: 'If the update check cannot connect' }),
  })
  await section.getByRole('link', { name: 'Downloads', exact: true }).click()
  await expect(page).toHaveURL(new URL('#download', baseURL).href)
  await expect(page.locator('#download')).toBeInViewport()
  await expect(page.locator('#download a[href*="/releases/download/"]').first()).toBeVisible()
})
