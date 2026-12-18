import { expect, test } from '@playwright/test';

test('Private Körperwerte und Fotos speichern, vergleichen und offline ändern', async ({page, context}) => {
  const unexpected: string[] = [];
  const externalRequests: string[] = [];
  page.on('pageerror', error => unexpected.push(error.message));
  page.on('request', request => {
    const url = new URL(request.url());
    if (['http:', 'https:'].includes(url.protocol) && !['localhost','127.0.0.1'].includes(url.hostname)) externalRequests.push(url.origin);
  });
  const openBody = async () => {
    await page.getByRole('navigation', {name:'Hauptnavigation'}).getByRole('button', {name:'Mehr', exact:true}).click();
    await page.getByRole('button', {name:/^Körperwerte/}).click();
    await expect(page.getByRole('heading', {name:'Körperwerte', exact:true})).toBeVisible();
  };
  await page.goto('/');
  await openBody();
  await page.getByText('Eigene Messkategorie erstellen').click();
  await page.getByLabel('Name',{exact:true}).fill('Handgelenkumfang');
  await page.getByLabel('Einheit',{exact:true}).fill('cm');
  await page.getByRole('button',{name:'Kategorie speichern'}).click();
  await expect(page.getByText('Kategorie gespeichert.')).toBeVisible();

  const image = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 8;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#224498';
    ctx.fillRect(0,0,8,8);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  const makeEntry = async (time: string, weight: string, comment: string) => {
    await page.getByRole('button',{name:'Messung hinzufügen'}).click();
    await page.getByLabel('Datum und Uhrzeit').fill(time);
    await page.getByLabel('Körpergewicht (kg)',{exact:true}).fill(weight);
    await page.getByLabel('Handgelenkumfang (cm)').fill('18,1');
    await page.getByLabel('Notizen').fill(comment);
    await page.getByLabel('Vorne',{exact:true}).setInputFiles({mimeType:'image/png',name:'test.png',buffer:Buffer.from(image,'base64')});
    await expect(page.getByRole('button',{name:'Foto entfernen'})).toBeVisible();
    await page.getByRole('button',{name:'Speichern',exact:true}).click();
    await expect(page.getByLabel('Notizen')).toHaveCount(0);
    await expect(page.getByRole('article').getByText(comment,{exact:true})).toBeVisible();
  };
  await makeEntry('2026-12-15T08:30', '73,1', 'Erste Messung');
  await makeEntry('2026-12-15T19:00', '73,3', 'Zweite Messung');
  await expect(page.getByRole('img',{name:/^Vorne, /})).toHaveCount(2);
  const current = page.getByText('Aktueller Wert',{exact:true}).locator('..');
  await expect(current).toContainText('73,3 kg');
  await page.getByLabel('Messpunkt auswählen').selectOption({index:0});
  await expect(page.getByLabel('Messpunkt auswählen').locator('option:checked')).toContainText('73,1 kg');
  await page.getByLabel('Zeitraum').selectOption('custom');
  await page.getByLabel('Von',{exact:true}).fill('2026-12-15');
  await page.getByLabel('Bis einschließlich').fill('2026-12-15');
  await expect(page.getByLabel('Messpunkt auswählen').locator('option')).toHaveCount(2);
  await page.getByLabel('Von',{exact:true}).fill('2026-12-16');
  await expect(page.getByText('Das Enddatum muss am oder nach dem Startdatum liegen.')).toBeVisible();

  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await openBody();
  const second = page.getByRole('article').filter({hasText:'Zweite Messung'});
  await second.getByRole('button',{name:'Bearbeiten'}).click();
  await page.getByLabel('Körpergewicht (kg)',{exact:true}).fill('73,4');
  await page.getByRole('button',{name:'Foto entfernen'}).click();
  await page.getByRole('button',{name:'Speichern',exact:true}).click();
  await expect(page.getByText('Für diese Ansicht brauchst du Fotos aus zwei Einträgen.')).toBeVisible();
  await expect(current).toContainText('73,4 kg');
  page.once('dialog', d=>d.accept());
  await second.getByRole('button',{name:'Löschen'}).click();
  await expect(second).toHaveCount(0);
  await expect(current).toContainText('73,1 kg');

  const saved = await page.evaluate(() => new Promise<unknown>((resolve,reject) => {
    const open = indexedDB.open('gym-intelligence');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const conn = open.result;
      const req = conn.transaction('bodyMeasurements').objectStore('bodyMeasurements').getAll();
      req.onerror = () => {conn.close(); reject(req.error);};
      req.onsuccess = () => {
        conn.close();
        resolve(req.result.map(r => [r.notes, r.photos?.front?.startsWith('data:image/jpeg;base64,')]));
      };
    };
  }));
  expect(saved).toEqual([['Erste Messung',true]]);
  expect(unexpected).toEqual([]);
  expect(externalRequests).toEqual([]);
});
