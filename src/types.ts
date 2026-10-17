export const MUSCLES = ['Brust','Rücken','Schultern','Bizeps','Trizeps','Quadrizeps','Beinbeuger','Gesäß','Waden','Bauch','Unterarme'] as const;
export type Muscle = typeof MUSCLES[number];
export type SetKind = 'warmup' | 'work' | 'drop';
export type Exercise = {
  id: string; name: string; nameEn: string; muscle: Muscle; secondary: string[];
  equipment: string; instructions: string; mistake: string; alternatives: string;
  range: string; custom?: boolean;
};
export type PlanExercise = { id: string; exerciseId: string; sets: number; minReps: number; maxReps: number; restSeconds: number; notes: string };
export type PlanDay = { id: string; name: string; exercises: PlanExercise[] };
export type Plan = { id: string; name: string; days: PlanDay[]; createdAt: number; updatedAt: number };
export type Session = { id: string; planId: string; dayId: string; dayName: string; startedAt: number; endedAt?: number; note: string };
export type WorkoutSet = { id: string; sessionId: string; planExerciseId: string; exerciseId: string; weight: number; reps: number; rir: number | null; kind: SetKind; completedAt: number };
export type Preference = { key: string; value: string };
export type ExportV1 = { app: 'gym-intelligence'; schemaVersion: 1; exportedAt: string; exercises: Exercise[]; plans: Plan[]; sessions: Session[]; sets: WorkoutSet[]; preferences: Preference[] };
