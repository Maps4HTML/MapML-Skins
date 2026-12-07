import { expect, test } from '@playwright/test';

test('The page loads MapML.js and the viewer becomes ready', async ({
  page
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('index.html', { waitUntil: 'networkidle' });
  await page.waitForLoadState('load');
  await page.evaluate(() => document.querySelector('mapml-viewer').whenReady());
  expect(errors).toEqual([]);
});
