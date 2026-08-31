import { expect, test } from '@playwright/test';

test('completes the seeded evidence-to-plan workflow', async ({ page }) => {
  await page.goto('/demo');

  await expect(page.getByRole('heading', { name: 'NEMA 17: holding torque but poor speed' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Device canvas' })).toBeVisible();

  await page.getByRole('textbox', { name: 'Coil A' }).fill('32.1');
  await page.getByRole('button', { name: 'Record coil A resistance' }).click();
  await expect(page.getByText('Recorded 32.1 ohm with power disconnected.')).toBeVisible();

  await page.getByRole('textbox', { name: 'Coil B' }).fill('31.8');
  await page.getByRole('button', { name: 'Record coil B resistance' }).click();
  await expect(page.getByText('Recorded 31.8 ohm with power disconnected.')).toBeVisible();

  const ratingCard = page.getByRole('article').filter({ hasText: 'Motor rating or expectation mismatch' });
  const windingCard = page.getByRole('article').filter({ hasText: 'Fault isolated to one winding' });
  await expect(ratingCard.getByText('high', { exact: true })).toBeVisible();
  await expect(windingCard.getByText('low', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Draft cautious plan' }).click();
  await expect(page.getByText('Proposal inbox')).toBeVisible();
  await page.getByRole('button', { name: 'Accept', exact: true }).click();
  await expect(page.getByText('Use disconnected winding evidence, then record identity and configuration before drawing a conclusion.')).toBeVisible();

  await page.getByRole('link', { name: 'Report' }).click();
  await expect(page.getByText('BenchPilot diagnostic report')).toBeVisible();
  await expect(page.getByText('32.1 ohm')).toBeVisible();
  await expect(page.getByText('31.8 ohm')).toBeVisible();
});

test('refuses unsafe energized resistance data at the API boundary', async ({ request }) => {
  const seeded = await request.get('/api/demo');
  const { state } = await seeded.json();
  const response = await request.post('/api/demo', {
    data: {
      expectedRevision: state.revision,
      command: {
        type: 'record_measurement',
        payload: {
          componentId: 'cmp-motor',
          measurementType: 'resistance',
          pointA: 'Coil A1',
          pointB: 'Coil A2',
          value: 32.1,
          unit: 'ohm',
          powerState: 'on',
          source: 'human_reported',
          method: 'Unsafe test attempt',
        },
      },
    },
  });

  expect(response.status()).toBe(400);
  const body = await response.json();
  expect(body.ok).toBe(false);
});
