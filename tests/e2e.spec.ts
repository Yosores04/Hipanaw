import { test, expect } from '@playwright/test';

test('homepage, search and responsive layout', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /HIPANAW.*Explore Bukidnon/ })).toBeVisible();
  await page.screenshot({ path: 'artifacts/home-desktop.png', fullPage: true });
  await page.getByRole('button', { name: 'Search HIPANAW' }).click();
  await page
    .getByRole('textbox', { name: 'Search places, stays, vehicles, or experiences' })
    .fill('Pinehaven');
  await expect(page.getByRole('dialog').getByText('Pinehaven Mountain Cabin')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'artifacts/home-mobile.png', fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  );
});

test('complete trip journey persists through simulated payment', async ({ page }) => {
  await page.goto('/listing/communal-ranch');
  await expect(page.getByRole('heading', { name: 'Communal Ranch', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Add to my trip', exact: true }).first().click();
  for (const id of ['pinehaven-cabin', 'fortuner', 'dahilayan-adventure']) {
    await page.goto(`/listing/${id}`);
    await page.getByRole('button', { name: 'Add to my trip', exact: true }).first().click();
  }
  await page.goto('/planner');
  await expect(page.getByText('Pinehaven Mountain Cabin').first()).toBeVisible();
  await page.getByRole('button', { name: 'Save trip', exact: true }).click();
  await page.getByRole('link', { name: 'Continue to booking' }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByLabel('Full name').fill('Jamie Rivera');
  await page.getByLabel('Email address').fill('jamie@example.com');
  await page.getByLabel('Phone number').fill('09171234567');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByLabel(/I understand this is a simulated/).check();
  await page.getByRole('button', { name: 'Confirm demo booking' }).click();
  await expect(
    page.getByRole('heading', { name: 'Your highland escape is all set.' })
  ).toBeVisible();
  await page.getByRole('link', { name: 'View my trip' }).click();
  await expect(page).toHaveURL(/\/trips$/);
  await expect(page.getByText('Jamie Rivera')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Pinehaven Mountain Cabin').first()).toBeVisible();
  await page.getByRole('button', { name: 'Cancel booking', exact: true }).click();
  await page.getByRole('button', { name: 'Cancel demo booking', exact: true }).click();
  await expect(page.locator('.trip-card .status')).toContainText('Cancelled');
});

test('favorites persist and marketplace filters combine with map discovery', async ({ page }) => {
  await page.goto('/stays');
  await page.getByRole('textbox', { name: 'Search listings' }).fill('Pinehaven');
  await expect(page.locator('.listing-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Save to favorites' }).click();
  await page.goto('/saved');
  await expect(page.getByRole('heading', { name: 'Pinehaven Mountain Cabin' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Pinehaven Mountain Cabin' })).toBeVisible();
  await page.goto('/explore');
  await page.getByRole('button', { name: 'Map view', exact: true }).click();
  await page.getByRole('button', { name: 'Show Lake Apo on map' }).click();
  await expect(page.locator('.map-popup')).toContainText('Lake Apo');
  await page.getByRole('button', { name: 'List view', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search listings' }).fill('no-such-place');
  await expect(page.getByRole('heading', { name: 'A different path, perhaps?' })).toBeVisible();
});

test('partner listing, availability and message edits persist locally', async ({ page }) => {
  await page.goto('/partner');
  await page.getByRole('button', { name: 'Add listing', exact: true }).click();
  await page.getByLabel('Property name').fill('The Bukidnon Test Cabin');
  await page
    .getByLabel('Description', { exact: true })
    .fill('A cozy demonstration cabin with a quiet mountain view.');
  await page.getByRole('button', { name: 'Save listing', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'The Bukidnon Test Cabin' })).toBeVisible();
  const card = page.locator('.partner-listing-card').filter({ hasText: 'The Bukidnon Test Cabin' });
  await card.getByRole('button', { name: 'Edit listing' }).click();
  await page.getByLabel('Price (PHP / night)').fill('2400');
  await page.getByRole('button', { name: 'Save listing', exact: true }).click();
  await expect(card).toContainText('₱2,400');
  await page.reload();
  await page
    .getByRole('navigation', { name: 'Partner dashboard' })
    .getByRole('button', { name: 'Listings', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'The Bukidnon Test Cabin' })).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Partner dashboard' })
    .getByRole('button', { name: 'Calendar', exact: true })
    .click();
  const day = page.locator('.calendar-grid button').first();
  await day.click();
  await expect(day).toHaveAttribute('aria-pressed', 'true');
  await page
    .getByRole('navigation', { name: 'Partner dashboard' })
    .getByRole('button', { name: /Messages/ })
    .click();
  await page
    .getByRole('textbox', { name: 'Your demo reply' })
    .fill('We look forward to your highland weekend.');
  await page.getByRole('button', { name: 'Save demo reply' }).click();
  await expect(page.locator('.message-bubbles')).toContainText(
    'We look forward to your highland weekend.'
  );
});

test('planner generation, date changes, and hydrated checkout profile', async ({ page }) => {
  await page.goto('/profile');
  await page.getByLabel('Full name').fill('Jordan Highland');
  await page.getByLabel('Email address').fill('jordan@example.com');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByRole('status')).toContainText('Profile saved');
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem('hipanaw-demo-v1') || '{}').profile?.name)
    )
    .toBe('Jordan Highland');
  await page.goto('/planner');
  await page.getByRole('button', { name: 'Build my itinerary' }).click();
  await page.getByRole('button', { name: 'Generate sample itinerary' }).click();
  await expect(page.locator('.itinerary-stop')).not.toHaveCount(0);
  await page.getByRole('button', { name: 'Add a stay', exact: true }).click();
  await page
    .getByRole('dialog')
    .locator('.picker-list>div')
    .filter({ hasText: 'Pinehaven Mountain Cabin' })
    .getByRole('button', { name: 'Add', exact: true })
    .click();
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await page.getByRole('button', { name: 'Move Pinehaven Mountain Cabin up' }).click();
  await page.goto('/checkout');
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByLabel('Full name')).toHaveValue('Jordan Highland');
  await expect(page.getByLabel('Email address')).toHaveValue('jordan@example.com');
});

test('corrupt browser state recovers without a crashed page', async ({ page }) => {
  await page.goto('/');
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('hipanaw-demo-v1')))
    .not.toBeNull();
  await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('hipanaw-demo-v1')!);
    saved.reviews = null;
    saved.partnerListings = null;
    localStorage.setItem('hipanaw-demo-v1', JSON.stringify(saved));
  });
  await page.goto('/listing/pinehaven-cabin');
  await expect(
    page.getByRole('heading', { name: 'Pinehaven Mountain Cabin', exact: true })
  ).toBeVisible();
  await expect(page.getByRole('status')).toContainText('fresh session');
});

test('all main routes render on desktop and mobile without page overflow', async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const routes = [
    '/',
    '/explore',
    '/stays',
    '/vehicles',
    '/experiences',
    '/search',
    '/listing/pinehaven-cabin',
    '/listing/fortuner',
    '/listing/dahilayan-adventure',
    '/planner',
    '/checkout',
    '/trips',
    '/saved',
    '/notifications',
    '/profile',
    '/partner',
    '/about',
    '/help',
    '/safety',
    '/contact',
    '/terms',
    '/privacy',
    '/cancellation',
  ];
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await expect(page.getByRole('heading').first()).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `${route} at ${width}px`
      ).toBe(true);
    }
  }
  expect(errors).toEqual([]);
});
