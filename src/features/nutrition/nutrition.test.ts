import { describe, expect, it } from 'vitest';
import { blankNutrients, averagedDaily, availableUnits, copyEntries, moveDay, parseNumber, periodDays, scaleNutrients, summarize } from './model';
import { normalizeProduct } from './openfoodfacts';
import { isFood, isFoodEntry, isNutritionGoal, isRecipe, type Food } from './types';

const sample:Food = {id:'food-1',name:'Haferflocken',source:'manual',basis:'g',portionSize:40,favorite:0,nutrients:{kcal:370,protein:13,carbs:null,fat:7}};

describe('nutrition quantities and summaries',()=>{
  it('scales grams and portions without treating missing nutrients as zero',()=>{
    expect(scaleNutrients({food:sample,amount:50,unit:'g'})).toEqual({kcal:185,protein:6.5,carbs:null,fat:3.5});
    expect(scaleNutrients({food:sample,amount:2,unit:'portion'})).toEqual({kcal:296,protein:10.4,carbs:null,fat:5.6000000000000005});
  });
  it('does not equate mass and volume or invent a portion size',()=>{
    expect(scaleNutrients({food:sample,amount:100,unit:'ml'})).toEqual(blankNutrients());
    expect(availableUnits({...sample,basis:'ml',portionSize:undefined})).toEqual(['ml']);
    expect(scaleNutrients({food:{...sample,basis:'portion',portionSize:undefined},amount:2,unit:'portion'}).kcal).toBe(740);
  });
  it('preserves partial totals and excludes incomplete days from averages',()=>{
    const full=summarize([{food:sample,amount:100,unit:'g'}]);
    const partial=summarize([{food:sample,amount:50,unit:'g'},{food:{...sample,nutrients:blankNutrients()},amount:50,unit:'g'}]);
    expect(partial.kcal).toEqual({value:185,known:1,unknown:1});
    expect(averagedDaily([full,partial,summarize([])],'kcal')).toEqual({value:370,days:1});
    expect(averagedDaily([full,partial,summarize([])],'carbs')).toEqual({value:null,days:0});
  });
  it('uses local calendar days, Monday-based weeks and leap years',()=>{
    expect(moveDay('2028-02-28',2)).toBe('2028-03-01');
    expect(periodDays('2027-01-03','week')).toEqual(['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03']);
    expect(periodDays('2028-02-22','month')).toHaveLength(29);
    expect(parseNumber('1,5')).toBe(1.5);
    expect(parseNumber('0')).toBe(0);
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('1abc')).toBeNull();
  });
  it('copies snapshots with new IDs and retains group label and target date',()=>{
    const entry=copyEntries([{food:sample,amount:50,unit:'g'}],'2026-12-31','breakfast',()=> 'copied','Porridge')[0];
    expect(entry).toMatchObject({id:'copied',day:'2026-12-31',meal:'breakfast',group:'Porridge',food:sample});
    expect(isFoodEntry(entry)).toBe(true);
    expect(isFoodEntry({...entry,day:'2026-02-29'})).toBe(false);
    expect(isFoodEntry({...entry,unit:'ml'})).toBe(false);
    expect(isFood({...sample,nutrients:{...sample.nutrients,kcal:Infinity}})).toBe(false);
    expect(isRecipe({id:'r',name:'Porridge',ingredients:[entry]})).toBe(true);
    expect(isRecipe({id:'r',name:'Porridge',ingredients:[]})).toBe(false);
    expect(isNutritionGoal({id:'default',kcal:2200})).toBe(true);
    expect(isNutritionGoal({id:'default',kcal:0})).toBe(false);
  });
});
describe('Open Food Facts mapping',()=>{
  it('keeps entered zeros and distinguishes absent values for liquids',()=>{
    const food=normalizeProduct({product_name:'Limo',nutrition_data_per:'100ml',serving_size:'250 ml',nutriments:{'energy-kj_100g':41.84,proteins_100g:0,carbohydrates_100g:''}},'4010101010101');
    expect(food).toMatchObject({basis:'ml',portionSize:250,nutrients:{kcal:10,protein:0,carbs:null,fat:null}});
  });
  it('does not reinterpret declared gram values as ml from bottle or serving size',()=>{
    const food=normalizeProduct({product_name:'Limo',product_quantity_unit:'ml',nutrition_data_per:'100g',serving_size:'250 ml',nutriments:{'energy-kcal_100g':44}},'4010101010101');
    expect(food).toMatchObject({basis:'g',nutrients:{kcal:44}});
    expect(food?.portionSize).toBeUndefined();
  });
  it('keeps declared per-serving numbers when no serving mass is known',()=>{
    const food=normalizeProduct({product_name:'Riegel',nutrition_data_per:'serving',serving_size:'1 Riegel',nutriments:{'energy-kcal_serving':123}},'4010101010101');
    expect(food).toMatchObject({basis:'portion',nutrients:{kcal:123}});
    expect(normalizeProduct({nutriments:{}},'4010101010101')).toBeNull();
  });
});
