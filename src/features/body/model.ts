import { validValue, type BodyMeasurement } from './types';

export type Period = '7d' | '30d' | '3m' | '6m' | '1y' | 'all' | 'custom';
export const periods: Record<Period, string> = {
  '7d': '7 Tage', '30d': '30 Tage', '3m': '3 Monate', '6m': '6 Monate', '1y': '1 Jahr', all: 'Gesamt', custom: 'Benutzerdefiniert',
};

const pad = (n: number) => String(n).padStart(2, '0');
export const localDate = (d: Date) => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-');
export const localDateTime = (ts: number) => {
  const d = new Date(ts);
  return localDate(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
};

export function periodBounds(period: Period, from = '', to = '', now = new Date()): [number, number] {
  if (period === 'all') return [-Infinity, Infinity];
  if (period === 'custom') {
    const start = from ? new Date(from + 'T00:00') : undefined;
    const end = to ? new Date(to + 'T00:00') : undefined;
    if (end) end.setDate(end.getDate() + 1);
    return [start?.getTime() ?? -Infinity, end?.getTime() ?? Infinity];
  }
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (period === '7d' || period === '30d') {
    start.setDate(start.getDate() - (period === '7d' ? 6 : 29));
  } else {
    const day = start.getDate();
    const months = { '3m': 3, '6m': 6, '1y': 12 }[period];
    start.setDate(1);
    start.setMonth(start.getMonth() - months);
    const last = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
    start.setDate(Math.min(day, last));
  }
  const end = new Date(now);
  end.setHours(0, 0, 0, 0);
  end.setDate(end.getDate() + 1);
  return [start.getTime(), end.getTime()];
}

export function parseMeasurement(raw: string, categoryId: string): number | undefined {
  if (!raw.trim()) return undefined;
  const text = raw.trim().replace(',', '.');
  if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(text)) throw new Error('Messwerte müssen positive Zahlen sein.');
  const value = Number(text);
  if (!validValue(value, categoryId)) {
    throw new Error('Bitte prüfe den Messwert. Prozentwerte dürfen höchstens 100 sein.');
  }
  return value;
}

export type Point = { id: string; time: number; value: number };
export function series(rows: BodyMeasurement[], key: string, [from, to]: [number, number]): Point[] {
  return rows.flatMap(row => {
    const value = row.values[key];
    return Number.isFinite(value) && row.takenAt >= from && row.takenAt < to
      ? [{ id: row.id, time: row.takenAt, value }] : [];
  }).sort((a, b) => a.time - b.time);
}
export function measures(points: Point[]) {
  if (!points.length) return undefined;
  const start = points[0].value;
  const last = points[points.length - 1].value;
  const delta = last - start;
  return { start, last, delta, percent: start === 0 ? undefined : delta / start * 100,
    mean: points.reduce((sum, p) => sum + p.value / points.length, 0) };
}
export function movingMean(points: Point[], width = 3) {
  return points.map((p, index) => {
    const window = points.slice(Math.max(0, index - width + 1), index + 1);
    return { ...p, value: window.reduce((sum, v) => sum + v.value / window.length, 0) };
  });
}
