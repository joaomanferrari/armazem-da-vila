import { expect, test } from '@playwright/test';

test('catálogo responsivo carrega as fotos localmente e permite filtrar', async ({ page, request, baseURL }) => {
  const pageErrors: string[] = [];
  const externalRequests: string[] = [];
  const origin = new URL(baseURL!).origin;
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error' && /hydrat/i.test(message.text())) pageErrors.push(message.text());
  });
  page.on('request', req => {
    const url = new URL(req.url());
    if (/^https?:$/.test(url.protocol) && url.origin !== origin) externalRequests.push(req.url());
  });
  await page.goto('/');

  const products = page.getByRole('article');
  await expect(products).toHaveCount(12);
  const columns = () => page.locator('.products').evaluate(grid => getComputedStyle(grid).gridTemplateColumns.split(' ').length);
  expect(await columns()).toBe(3);
  await expect(page.getByRole('complementary', { name: 'Sua cesta' })).toBeVisible();

  const images = await page.locator('main img').evaluateAll(elements => elements.map(image => image.getAttribute('src')));
  expect(new Set(images).size).toBe(13);
  for (const src of images) {
    expect(src).toMatch(/^\/img\/[a-z]+\.jpg$/);
    const response = await request.get(src!);
    expect(response.ok()).toBeTruthy();
    expect(response.headers()['content-type']).toContain('image/jpeg');
  }

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await columns()).toBe(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.getByRole('button', { name: 'Frescos', exact: true }).click();
  await expect(products).toHaveCount(1);
  await expect(products.first()).toHaveAccessibleName('Banana prata');
  await page.getByRole('searchbox').fill('cafe');
  await expect(page.getByText('Nenhum produto encontrado.')).toBeVisible();
  await page.getByRole('button', { name: 'Limpar filtros' }).click();
  await page.getByRole('searchbox').fill('cafe');
  await expect(products.first()).toHaveAccessibleName('Café torrado');
  await page.getByRole('link', { name: 'Sua cesta, 0 itens' }).click();
  await expect(page.getByRole('button', { name: 'Fechar cesta' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Fechar cesta' })).toBeHidden();
  expect(pageErrors).toEqual([]);
  expect(externalRequests).toEqual([]);
});
