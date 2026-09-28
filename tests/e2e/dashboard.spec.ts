import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

async function expectNoHorizontalPageOverflow(page: import('@playwright/test').Page) {
  const overflow = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }));

  expect(overflow.document).toBeLessThanOrEqual(overflow.viewport);
  expect(overflow.body).toBeLessThanOrEqual(overflow.viewport);
}

async function expectNoA11yViolations(page: import('@playwright/test').Page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  expect(
    result.violations,
    result.violations
      .map(
        (violation) =>
          violation.id +
          ': ' +
          violation.help +
          ' (' +
          violation.nodes.map((node) => node.target.join(' ')).join(', ') +
          ')'
      )
      .join('\n')
  ).toEqual([]);
}

test('desktop shell supports keyboard navigation without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'No projects registered yet' })).toBeVisible();

  await expectNoHorizontalPageOverflow(page);
  await expectNoA11yViolations(page);

  await page.keyboard.press('Control+k');
  const palette = page.getByRole('dialog', { name: 'Command palette' });
  await expect(palette).toBeVisible();
  await expect(page.getByRole('searchbox', { name: 'Search command palette' })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(palette).toBeHidden();
});

test('mobile navigation traps focus, closes with Escape, and does not overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'No projects registered yet' })).toBeVisible();

  await expectNoHorizontalPageOverflow(page);

  const menuButton = page.getByRole('button', { name: 'Open navigation menu' });
  await menuButton.click();

  const navigation = page.getByRole('dialog', { name: 'Primary navigation' });
  await expect(navigation).toBeVisible();
  await expect(navigation.getByRole('button', { name: 'Close menu' })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(navigation).toBeHidden();
  await expect(menuButton).toBeFocused();
});

test('project create and archive flow uses explicit dialogs and persists state', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  await page.getByRole('button', { name: 'Open Project Registry' }).click();
  await page.getByRole('button', { name: 'New Project' }).click();

  const projectDialog = page.getByRole('dialog', { name: 'Create Project' });
  await expect(projectDialog).toBeVisible();
  await projectDialog.getByLabel('Name').fill('E2E Project');
  await projectDialog.getByLabel('Repository').fill('github.com/example/e2e-project');
  await projectDialog.getByRole('button', { name: 'Create Project' }).click();
  await expect(projectDialog).toBeHidden();

  const row = page.getByRole('row').filter({ hasText: 'E2E Project' });
  await expect(row).toBeVisible();

  await row.getByRole('button', { name: 'Archive E2E Project' }).click();
  const archiveDialog = page.getByRole('dialog', { name: 'Archive project' });
  await expect(archiveDialog).toContainText('No project data is permanently deleted');
  await archiveDialog.getByRole('button', { name: 'Archive Project' }).click();
  await expect(archiveDialog).toBeHidden();
  await expect(row).toContainText('ARCHIVED');

  await page.reload();
  await page.getByRole('button', { name: 'Projects' }).click();
  await expect(page.getByRole('row').filter({ hasText: 'E2E Project' })).toContainText('ARCHIVED');
});

test('failed project submission preserves operator input and exposes a persistent error', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.route('**/api/projects', async (route) => {
    if (route.request().method() === 'POST') {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Synthetic persistence failure' }),
      });
      return;
    }
    await route.continue();
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Open Project Registry' }).click();
  await page.getByRole('button', { name: 'New Project' }).click();

  const dialog = page.getByRole('dialog', { name: 'Create Project' });
  const name = dialog.getByLabel('Name');
  await name.fill('Preserve This Input');
  await dialog.getByRole('button', { name: 'Create Project' }).click();

  await expect(dialog.getByRole('alert')).toContainText('Synthetic persistence failure');
  await expect(name).toHaveValue('Preserve This Input');
});
