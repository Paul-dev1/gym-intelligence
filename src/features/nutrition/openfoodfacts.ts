import { isFood, type Food, type Unit } from './types';

const agent = 'GymIntelligence/0.1 (https://github.com/Paul-dev1/gym-intelligence)';
const fields = 'code,product_name,product_name_de,brands,nutriments,nutrition_data_per,serving_size,no_nutrition_data';
const lastCall: Partial<Record<'search' | 'product', number>> = {};
export const barcodeIsValid = (code: string) => /^\d{4,20}$/.test(code);
export type ProductHit = { code: string; name: string };
const asObject = (value: unknown): Record<string, unknown> => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
const plain = (value: unknown) => typeof value === 'string' ? value.trim() : '';
function productName(row: Record<string, unknown>) { return (plain(row.product_name_de) || plain(row.product_name)).slice(0, 130); }
function numeric(value: unknown): number | null {
  if (typeof value !== 'number' && (typeof value !== 'string' || value.trim() === '')) return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 100000 ? n : null;
}

async function get(url: URL, lane: 'search' | 'product') {
  // Requests only follow deliberate button presses; cooldown also applies across views.
  const now = Date.now();
  if (now - (lastCall[lane] ?? 0) < (lane === 'search' ? 6500 : 4500)) {
    throw new Error('Bitte warte ein paar Sekunden vor der nächsten Online-Abfrage.');
  }
  lastCall[lane] = now;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    // Chromium can strip User-Agent set by script; X-User-Agent preserves identification.
    const response = await fetch(url, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'User-Agent': agent, 'X-User-Agent': agent } });
    if (response.status === 404) return null;
    if (response.status === 429) throw new Error('Open Food Facts begrenzt gerade Abfragen. Versuch es später erneut.');
    if (!response.ok) throw new Error('Open Food Facts ist gerade nicht erreichbar.');
    return await response.json() as unknown;
  } finally { clearTimeout(timeout); }
}
export async function searchFood(query: string): Promise<ProductHit[]> {
  const clean = query.trim().slice(0, 100);
  if (clean.length < 2) throw new Error('Gib mindestens zwei Zeichen ein.');
  const url = new URL('https://search.openfoodfacts.org/search');
  url.search = new URLSearchParams({ q: clean, page_size: '10', langs: 'de,en', fields: 'code,product_name,product_name_de,brands' }).toString();
  const rows = asObject(await get(url, 'search')).hits;
  if (!Array.isArray(rows)) return [];
  return rows.flatMap(value => {
    const row = asObject(value);
    const code = plain(row.code);
    const name = productName(row);
    const brand = plain(row.brands).slice(0, 45);
    return barcodeIsValid(code) && name ? [{code, name: brand ? `${name} (${brand})` : name}] : [];
  });
}
export function normalizeProduct(value: unknown, code: string): Food | null {
  const row = asObject(value);
  const title = productName(row);
  if (!title) return null;
  const serving = plain(row.serving_size).match(/^([\d.,]+)\s*(ml|g)$/i);
  const servingUnit = serving?.[2].toLowerCase();
  const per = plain(row.nutrition_data_per).toLowerCase();
  const n = row.no_nutrition_data === true || row.no_nutrition_data === 1 || row.no_nutrition_data === '1' || row.no_nutrition_data === 'on' ? {} : asObject(row.nutriments);
  // A package size or portion labeled ml does not make a per-100g value a per-100ml value.
  const explicitMl = ['energy-kcal','energy-kj','proteins','carbohydrates','fat'].some(key => numeric(n[key + '_100ml']) !== null);
  const basis: Unit = per === 'serving' ? 'portion' : per === '100ml' || (per !== '100g' && explicitMl) ? 'ml' : 'g';
  const amount = serving ? numeric(serving[1].replace(',', '.')) : null;
  const direct = (key: string) => basis === 'portion' ? numeric(n[key + '_serving']) :
    basis === 'ml' ? numeric(n[key + '_100ml']) ?? (per === '100ml' ? numeric(n[key + '_100g']) : null) :
    numeric(n[key + '_100g']);
  const kj = direct('energy-kj');
  const food: Food = {
    id: 'off:' + code, source: 'openfoodfacts', barcode: code, name: title,
    basis, favorite: 0,
    ...(amount && amount >= 0.001 && servingUnit === basis ? {portionSize: amount} : {}),
    nutrients: { kcal: direct('energy-kcal') ?? (kj === null ? null : kj / 4.184), protein: direct('proteins'), carbs: direct('carbohydrates'), fat: direct('fat') }
  };
  return isFood(food) ? food : null;
}
export async function getFoodByBarcode(code: string): Promise<Food | null> {
  if (!barcodeIsValid(code)) throw new Error('Der Barcode muss aus 4 bis 20 Ziffern bestehen.');
  const url = new URL(`https://world.openfoodfacts.org/api/v3/product/${code}`);
  url.search = new URLSearchParams({ fields }).toString();
  return normalizeProduct(asObject(await get(url, 'product')).product, code);
}
