import { describe, expect, it } from 'vitest';
import { bestWeight, durationMs, formatDuration, formatVolume, lastLoggedSet, volume } from '../stats';
import type { WorkoutSet } from '../../types';
const sets: WorkoutSet[] = [
 {id:'1',sessionId:'old',planExerciseId:'p',exerciseId:'bench',weight:20,reps:10,rir:2,kind:'warmup',completedAt:1},
 {id:'2',sessionId:'old',planExerciseId:'p',exerciseId:'bench',weight:40,reps:10,rir:2,kind:'work',completedAt:2},
 {id:'3',sessionId:'new',planExerciseId:'p',exerciseId:'bench',weight:35,reps:8,rir:1,kind:'drop',completedAt:3}
];
describe('Trainingsstatistik',()=>{
 it('kürzt große Volumenwerte mit deutschem Zahlenformat',()=>expect([0,9999,12345,1234567,999999].map(formatVolume)).toEqual(['0','9.999','12,3 Tsd.','1,2 Mio.','1 Mio.']));
 it('Warm-ups zählen nicht zum Trainingsvolumen',()=>expect(volume(sets)).toBe(680));
 it('berechnet das höchste Arbeitsgewicht',()=>expect(bestWeight(sets,'bench')).toBe(40));
 it('liefert den letzten Arbeitssatz einer anderen Session',()=>expect(lastLoggedSet(sets,'bench','new')?.id).toBe('2'));
 it('gibt die Zeitdauer verständlich aus',()=>{expect(formatDuration(77*60000)).toBe('1 h 17 min');expect(durationMs({id:'s',planId:'p',dayId:'d',dayName:'Test',startedAt:1000,endedAt:61000,note:''})).toBe(60000)});
});
