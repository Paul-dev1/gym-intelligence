import type { WorkoutSet, Session } from '../types';
export function volume(sets: WorkoutSet[]) { return sets.filter(s => s.kind !== 'warmup').reduce((v,s) => v + s.weight * s.reps, 0); }
export function durationMs(session: Session, now = Date.now()) { return Math.max(0, (session.endedAt ?? now) - session.startedAt); }
export function formatDuration(ms: number) { const m = Math.floor(ms / 60000); return `${Math.floor(m/60) ? Math.floor(m/60) + ' h ' : ''}${m%60} min`; }
export function formatWeight(num: number) { return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 }).format(num); }
export function bestWeight(sets: WorkoutSet[], exerciseId: string) { return Math.max(0, ...sets.filter(s => s.exerciseId === exerciseId && s.kind !== 'warmup').map(s => s.weight)); }
export function lastLoggedSet(sets: WorkoutSet[], exerciseId: string, sessionId: string) { return sets.filter(s => s.exerciseId === exerciseId && s.sessionId !== sessionId && s.kind === 'work').sort((a,b) => b.completedAt - a.completedAt)[0]; }

const compactVolumeNumber = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });
export function formatVolume(value: number) {
  const magnitude = Math.abs(value);
  for (const [divisor, suffix] of [[1e12, 'Bio.'], [1e9, 'Mrd.'], [1e6, 'Mio.'], [1e3, 'Tsd.']] as const) {
    if (magnitude >= (divisor === 1e3 ? 10_000 : divisor * 0.99995)) {
      return `${compactVolumeNumber.format(value / divisor)} ${suffix}`;
    }
  }
  return formatWeight(value);
}
