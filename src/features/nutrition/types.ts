export const meals = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export type Meal = typeof meals[number];
export const mealLabels: Record<Meal, string> = { breakfast: 'Frühstück', lunch: 'Mittagessen', dinner: 'Abendessen', snack: 'Snacks' };
export const units = ['g', 'ml', 'portion'] as const;
export type Unit = typeof units[number];
export const unitLabels: Record<Unit, string> = {g: 'g', ml: 'ml', portion: 'Portion(en)'};
export const nutrientKeys = ['kcal', 'protein', 'carbs', 'fat'] as const;
export type Nutrient = typeof nutrientKeys[number];
export type Nutrients = Record<Nutrient, number | null>;
export const nutrientLabels: Record<Nutrient, string> = { kcal: 'Kalorien', protein: 'Protein', carbs: 'Kohlenhydrate', fat: 'Fett' };

export type Food = {
  id: string;
  name: string;
  barcode?: string;
  source: 'manual' | 'openfoodfacts';
  // Nutrients are per 100 g/ml, or per portion when basis is 'portion'.
  basis: Unit;
  // Actual portion size in the basis unit, never an assumed g/ml conversion.
  portionSize?: number;
  nutrients: Nutrients;
  favorite: 0 | 1;
  lastUsedAt?: number;
};
export type Ingredient = { food: Food; amount: number; unit: Unit };
export type FoodEntry = Ingredient & { id: string; day: string; meal: Meal; group?: string };
export type Recipe = { id: string; name: string; ingredients: Ingredient[] };
export type NutritionGoal = { id: 'default'; kcal: number };

const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const string = (v: unknown, max = 180): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const number = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const oneOf = <T>(v: unknown, values: readonly T[]): v is T => values.includes(v as T);
export function isFood(v: unknown): v is Food {
  return record(v) && string(v.id) && string(v.name) && oneOf(v.source, ['manual', 'openfoodfacts'] as const) && oneOf(v.basis, units) && (v.barcode === undefined || typeof v.barcode === 'string' && /^\d{4,20}$/.test(v.barcode)) && (v.portionSize === undefined || v.basis !== 'portion' && number(v.portionSize, 0.001, 100000)) && record(v.nutrients) && (v.favorite === 0 || v.favorite === 1) && (v.lastUsedAt === undefined || number(v.lastUsedAt, 0, 8.64e15)) &&
    nutrientKeys.every(key => (v.nutrients as Record<string, unknown>)[key] === null || number((v.nutrients as Record<string, unknown>)[key], 0, 100000));
}
export function isIngredient(v: unknown): v is Ingredient {
  return record(v) && isFood(v.food) && number(v.amount, 0.001, 100000) && (v.unit === v.food.basis || v.unit === 'portion' && v.food.portionSize !== undefined);
}
function validDay(v: unknown) {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const dt = new Date(`${v}T00:00:00Z`);
  return Number.isFinite(dt.valueOf()) && dt.toISOString().slice(0, 10) === v;
}
export function isFoodEntry(v: unknown): v is FoodEntry {
  return record(v) && string(v.id) && validDay(v.day) && oneOf(v.meal, meals) && (v.group === undefined || string(v.group)) && isIngredient(v);
}
export function isRecipe(v: unknown): v is Recipe {
  return record(v) && string(v.id) && string(v.name) && Array.isArray(v.ingredients) && v.ingredients.length > 0 && v.ingredients.length <= 200 && v.ingredients.every(isIngredient);
}
export function isNutritionGoal(v: unknown): v is NutritionGoal {
  return record(v) && v.id === 'default' && number(v.kcal, 1, 15000);
}
