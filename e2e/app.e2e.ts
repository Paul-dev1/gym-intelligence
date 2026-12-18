import { expect, test } from '@playwright/test';

test('Trainingsplan bearbeiten, Satz erfassen und PWA offline wieder öffnen', async ({page, context}) => {
  const unexpected: string[] = [];
  page.on('pageerror', err => unexpected.push(err.message));
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Hauptnavigation' });
  await expect(nav.getByRole('button', {name:'Coach'})).toHaveCount(0);
  await nav.getByRole('button', {name:'Training',exact:true}).click();
  await page.getByRole('button',{name:'Pläne',exact:true}).click();
  await page.getByRole('button',{name:'Übung zu Training A hinzufügen'}).click();
  await page.getByPlaceholder('Übung suchen ...').fill('Bankdrücken');
  await page.getByRole('button',{name:/^Bankdrücken/}).first().click();
  await page.getByRole('button',{name:'Zurück zur Trainingauswahl'}).click();
  await page.getByRole('button',{name:/^Training A/}).click();
  await page.getByRole('button',{name:'Satz speichern'}).click();
  await expect(page.getByText('Satz gespeichert.')).toBeVisible();
  page.once('dialog', d=>d.accept());
  await page.getByRole('button',{name:'Training abschließen'}).click();
  await expect(page.getByText('Training A',{exact:true})).toBeVisible();

  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await nav.getByRole('button',{name:'Fortschritt',exact:true}).click();
  await expect(page.getByText('Training A',{exact:true})).toBeVisible();
  await nav.getByRole('button',{name:'Mehr',exact:true}).click();
  await expect(page.getByRole('button',{name:/^Ernährung/})).toBeVisible();
  await expect(page.getByRole('button',{name:/^Freunde/})).toBeVisible();
  await expect(page.getByRole('button',{name:/^Körperwerte/})).toBeVisible();
  expect(unexpected).toEqual([]);
});
