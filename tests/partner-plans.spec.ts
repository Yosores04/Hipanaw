import { test, expect } from '@playwright/test';

test('partner plans upgrade, persist and downgrade without losing listings', async ({ page }) => {
  await page.goto('/partner/plans');
  await expect(page.getByRole('heading', { name: 'Room for your next chapter.' })).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Your subscription' }).getByTestId('current-partner-plan')
  ).toContainText('Free');
  await expect(page.getByRole('button', { name: 'Current plan', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Preview Partner Plus' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('₱799');
  await expect(dialog).toContainText('No payment today');
  await page.keyboard.press('Escape');
  await expect(
    page.getByRole('region', { name: 'Your subscription' }).getByTestId('current-partner-plan')
  ).toContainText('Free');
  await page.getByRole('button', { name: 'Preview Partner Plus' }).click();
  await dialog.getByRole('button', { name: 'Activate Plus demo' }).click();
  await expect(
    page.getByRole('region', { name: 'Your subscription' }).getByTestId('current-partner-plan')
  ).toContainText('Partner Plus');
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem('hipanaw-demo-v1')!).partnerPlan)
    )
    .toBe('plus');
  const listings = await page.evaluate(
    () => JSON.parse(localStorage.getItem('hipanaw-demo-v1')!).partnerListings
  );
  await page.reload();
  await expect(
    page.getByRole('region', { name: 'Your subscription' }).getByTestId('current-partner-plan')
  ).toContainText('Partner Plus');
  await page.getByRole('button', { name: 'Switch to Free' }).click();
  await dialog.getByRole('button', { name: 'Keep Partner Plus' }).click();
  await expect(
    page.getByRole('region', { name: 'Your subscription' }).getByTestId('current-partner-plan')
  ).toContainText('Partner Plus');
  await page.getByRole('button', { name: 'Switch to Free' }).click();
  await dialog.getByRole('button', { name: 'Confirm Free plan' }).click();
  await expect(
    page.getByRole('region', { name: 'Your subscription' }).getByTestId('current-partner-plan')
  ).toContainText('Free');
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem('hipanaw-demo-v1')!).partnerPlan)
    )
    .toBe('free');
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('hipanaw-demo-v1')!).partnerListings)
  ).toEqual(listings);
  await page.reload();
  await expect(
    page.getByRole('region', { name: 'Your subscription' }).getByTestId('current-partner-plan')
  ).toContainText('Free');
});

test('partner plans are discoverable and fit desktop and mobile', async ({ page }) => {
  await page.goto('/partner');
  await page.getByRole('button', { name: 'View partner plans' }).click();
  await expect(page.getByRole('heading', { name: 'Room for your next chapter.' })).toBeVisible();
  await expect(
    page
      .getByRole('navigation', { name: 'Partner dashboard' })
      .getByRole('button', { name: 'Plans', exact: true })
  ).toHaveClass('active');
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true
    );
    await page.screenshot({ path: `artifacts/partner-plans-${width}.png`, fullPage: true });
  }
  await page.getByRole('button', { name: 'Preview Partner Plus' }).click();
  await expect(
    page.getByRole('dialog').getByRole('button', { name: 'Activate Plus demo' })
  ).toBeInViewport();
  await page.keyboard.press('Escape');
  await page.goto('/');
  await page.getByRole('link', { name: 'Partner plans', exact: true }).click();
  await expect(page).toHaveURL('/partner/plans');
});

test('legacy sessions start free and resetting demo data clears a Plus selection', async ({
  page,
}) => {
  await page.goto('/partner/plans');
  await expect(page.getByRole('button', { name: 'Preview Partner Plus' })).toBeEnabled();
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('hipanaw-demo-v1')!);
    delete saved.partnerPlan;
    saved.favorites = ['communal-ranch'];
    localStorage.setItem('hipanaw-demo-v1', JSON.stringify(saved));
  });
  await page.reload();
  await expect(
    page.getByRole('region', { name: 'Your subscription' }).getByTestId('current-partner-plan')
  ).toContainText('Free');
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('hipanaw-demo-v1')!).favorites))
    .toEqual(['communal-ranch']);
  await page.getByRole('button', { name: 'Preview Partner Plus' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Activate Plus demo' }).click();
  await expect(
    page.getByRole('region', { name: 'Your subscription' }).getByTestId('current-partner-plan')
  ).toContainText('Partner Plus');
  await page.goto('/profile');
  await page
    .getByRole('navigation', { name: 'Profile settings' })
    .getByRole('button', { name: 'Security' })
    .click();
  await page.getByRole('button', { name: 'Reset demo data' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset local demo' }).click();
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem('hipanaw-demo-v1')!).partnerPlan)
    )
    .toBe('free');
  await page.goto('/partner/plans');
  await expect(
    page.getByRole('region', { name: 'Your subscription' }).getByTestId('current-partner-plan')
  ).toContainText('Free');
});
