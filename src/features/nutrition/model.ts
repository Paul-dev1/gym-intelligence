import { nutrientKeys, type Food, type Ingredient, type Meal, type FoodEntry, type Nutrient, type Nutrients, type Unit } from './types';

export const blankNutrients = (): Nutrients => ({ kcal: null, protein: null, carbs: null, fat: null });
export function parseNumber(value: string) {
  const clean = value.trim().replace(',', '.');
  return /^\d+(?:\.\d+)?$/.test(clean) && Number.isFinite(Number(clean)) ? Number(clean) : null;
}
export function localDay(date = new Date()): string {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n, i) => String(n).padStart(i ? 2 : 4, '0')).join('-');
}
export function dateFromDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}
export function moveDay(day: string, delta: number): string {
  const dt = dateFromDay(day);
  dt.setDate(dt.getDate() + delta);
  return localDay(dt);
}
export function periodDays(day: string, period: 'day' | 'week' | 'month') {
  if (period === 'day') return [day];
  const dt = dateFromDay(day);
  const first = period === 'week' ? moveDay(day, -(dt.getDay() + 6) % 7) : `${day.slice(0, 7)}-01`;
  const count = period === 'week' ? 7 : new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
  return Array.from({ length: count }, (_, i) => moveDay(first, i));
}
export function availableUnits(food: Food): Unit[] {
  return food.basis === 'portion' || !food.portionSize ? [food.basis] : [food.basis, 'portion'];
}
export function scaleNutrients({food, amount, unit}: Ingredient): Nutrients {
  let factor: number | null = null;
  if (Number.isFinite(amount) && amount > 0) {
    if (food.basis === unit) factor = amount / (unit === 'portion' ? 1 : 100);
    else if (unit === 'portion' && food.portionSize && food.basis !== 'portion') factor = amount * food.portionSize / 100;
  }
  const values = blankNutrients();
  for (const key of nutrientKeys) {
    const value = food.nutrients[key];
    values[key] = value === null || factor === null || !Number.isFinite(value * factor) ? null : value * factor;
  }
  return values;
}
export type Summary = Record<Nutrient, { value: number; known: number; unknown: number }>;
export function summarize(ingredients: Ingredient[]): Summary {
  const summary: Summary = { kcal: {value:0,known:0,unknown:0}, protein: {value:0,known:0,unknown:0}, carbs: {value:0,known:0,unknown:0}, fat: {value:0,known:0,unknown:0} };
  for (const ingredient of ingredients) {
    const scaled = scaleNutrients(ingredient);
    for (const key of nutrientKeys) {
      const field = summary[key];
      const value = scaled[key];
      if (value === null) field.unknown++;
      else { field.known++; field.value += value; }
    }
  }
  return summary;
}
export function averagedDaily(summaries: Summary[], key: Nutrient) {
  const complete = summaries.filter(row => row[key].known > 0 && row[key].unknown === 0);
  return { value: complete.length ? complete.reduce((n, row) => n + row[key].value, 0) / complete.length : null, days: complete.length };
}
export function copyEntries(ingredients: Ingredient[], day: string, meal: Meal, id: () => string, group?: string): FoodEntry[] {
  return ingredients.map(ingredient => ({ ...ingredient, id: id(), day, meal, group }));
}
