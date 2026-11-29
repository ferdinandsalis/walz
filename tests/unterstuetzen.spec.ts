import { test, expect } from '@playwright/test'
import { boxesPastTheRightEdge } from './aufnahme-helpers.ts'

test.beforeEach(async ({ page }) => {
  await page.goto('/unterstuetzen')
})

test('shows how to donate', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  const account = page.locator('#ehrensache')
  await expect(account.getByText('AT47 1200 0094 3508 9999')).toBeVisible()
  await expect(account.getByText('Walz Wiener Lernzentrum')).toBeVisible()
  // The reference, not the heading of the same name
  await expect(
    account.getByRole('definition').filter({ hasText: /^Ehrensache Walz$/ }),
  ).toBeVisible()
  await expect(page.getByRole('img', { name: /GiroCode/ })).toBeVisible()
})

test('thanks the funders', async ({ page }) => {
  for (const name of ['BMBF Logo', 'Stadt Wien Logo', 'OeAD Logo']) {
    await expect(page.getByRole('img', { name })).toBeVisible()
  }
})

test('puts the IBAN first on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const iban = page.getByText('AT47 1200 0094 3508 9999')
  await expect(iban).toBeVisible()
  // A phone can't scan its own screen, so the code steps aside there
  await expect(page.getByRole('img', { name: /GiroCode/ })).toBeHidden()
  expect(await boxesPastTheRightEdge(page)).toEqual([])
})

test('the old supporters address moves here for good', async ({ page }) => {
  const response = await page.request.get('/unterstuetzende', {
    maxRedirects: 0,
  })
  expect(response.status()).toBe(301)
  expect(response.headers()['location']).toMatch(/\/unterstuetzen$/)
})

test('an old link to the appeal on Alumni lands on its way here', async ({
  page,
}) => {
  await page.goto('/alumni#ehrensache')
  const appeal = page.locator('#ehrensache')
  await expect(appeal).toBeInViewport()
  await expect(
    appeal.getByRole('link', { name: /Spendenseite/ }),
  ).toHaveAttribute('href', '/unterstuetzen')
})
