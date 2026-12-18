import { describe, expect, it } from 'vitest';
import { localDateTime, measures, movingMean, parseMeasurement, periodBounds, series } from './model';
import { isBodyCategory, isBodyMeasurement, standardCategories, type BodyMeasurement } from './types';

const at = (day: number, hour = 12) => new Date(2027, 0, day, hour).getTime();
const row = (id: string, takenAt: number, value: number): BodyMeasurement =>
  ({ id, takenAt, values: { weight: value }, notes: '' });

describe('body tracker model', () => {
  it('keeps multiple same-day entries in timestamp order and includes the end date', () => {
    const points = series([
      row('early', at(20, 8), 70), row('evening', at(20, 20), 72),
      row('later', at(21), 80), row('morning', at(20, 7), 68),
    ], 'weight', periodBounds('custom', '2027-01-20', '2027-01-20'));
    expect(points.map(p => p.id)).toEqual(['morning','early','evening']);
    expect(measures(points)).toMatchObject({ start: 68, last: 72, delta: 4, mean: 70 });
    expect(measures(points)?.percent).toBeCloseTo(400 / 68);
    expect(movingMean(points).map(p => p.value)).toEqual([68, 69, 70]);
  });

  it('does not convert local time strings to UTC', () => {
    expect(localDateTime(at(9, 3))).toBe('2027-01-09T03:00');
    expect(periodBounds('7d', '', '', new Date(at(20)))).toEqual([at(14, 0), at(21, 0)]);
    expect(periodBounds('3m', '', '', new Date(2027, 4, 31))[0]).toBe(new Date(2027, 1, 28).getTime());
  });

  it('accepts German decimals and excludes malformed, out-of-range or omitted inputs', () => {
    expect(parseMeasurement('72,5', 'weight')).toBe(72.5);
    expect(parseMeasurement('', 'weight')).toBeUndefined();
    expect(() => parseMeasurement('10abc', 'weight')).toThrow();
    expect(() => parseMeasurement('100,5', 'body-fat')).toThrow();
    expect(() => parseMeasurement('0', 'height')).toThrow();
  });

  it('validates new entries, private photo payloads and categories for backup', () => {
    const entry = row('safe_id', at(1), 71);
    expect(isBodyMeasurement(entry)).toBe(true);
    expect(isBodyMeasurement({...entry, values: {'body-fat': 101}})).toBe(false);
    expect(isBodyMeasurement({...entry, photos: {front: 'https://example.com/image.jpg'}})).toBe(false);
    expect(isBodyMeasurement({...entry, photos: {side: 'data:image/svg+xml;base64,abc'}})).toBe(false);
    expect(isBodyMeasurement({...entry, photos: {back: 'data:image/jpeg;base64,/9j/4AAQSkZJRg=='}})).toBe(true);
    expect(isBodyMeasurement({...entry, photos: {back: 'data:image/jpeg;base64,/9j/' + 'a'.repeat(400000)}})).toBe(false);
    expect(isBodyCategory({id:'custom-1', label:'Handgelenk', unit:'cm'})).toBe(true);
    expect(isBodyCategory({id:'weight', label:'Gewicht', unit:'kg'})).toBe(false);
    expect(isBodyCategory({id:'custom-1', label:'', unit:'kg'})).toBe(false);
    expect(new Set(standardCategories.map(c => c.id)).size).toBe(standardCategories.length);
  });
});
