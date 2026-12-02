import { expect, test } from '@playwright/test'

test('mobile navigation opens, responds to Escape and closes on selection', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  const toggle = page.locator('.mobile-menu summary')
  await toggle.focus()
  await page.keyboard.press('Enter')
  const navigation = page.locator('.mobile-menu nav')
  await expect(navigation).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(navigation).toBeHidden()
  await expect(toggle).toBeFocused()
  await toggle.click()
  await navigation.getByRole('link', { name: 'Workflow' }).click()
  await expect(page).toHaveURL(/#workflow$/)
  await expect(navigation).toBeHidden()
})

test('each workflow step shows its matching screenshot and caption', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./#workflow')
  const buttons = page.locator('#workflow .step')
  for (const [index, file] of ['search', 'workspace', 'comparison'].entries()) {
    await buttons.nth(index).click()
    await expect(buttons.nth(index)).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#workflow .step[aria-pressed=true]')).toHaveCount(1)
    await expect(page.locator('#workflow-preview img')).toHaveAttribute(
      'src',
      new RegExp(file + '-en\\.webp$'),
    )
    await expect(page.locator('#workflow-preview figcaption')).toContainText(
      ['Project search', 'Code editor', 'Side-by-side comparison'][index]!,
    )
  }
})
