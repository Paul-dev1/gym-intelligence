import Dexie, { type EntityTable } from 'dexie';
import type { Exercise, Plan, Session, WorkoutSet, Preference } from '../types';
import { library } from '../data/library';

class GymDatabase extends Dexie {
  exercises!: EntityTable<Exercise, 'id'>;
  plans!: EntityTable<Plan, 'id'>;
  sessions!: EntityTable<Session, 'id'>;
  sets!: EntityTable<WorkoutSet, 'id'>;
  preferences!: EntityTable<Preference, 'key'>;
  constructor() {
    super('gym-intelligence');
    // Increment the version and add migrations before changing a deployed schema.
    this.version(1).stores({
      exercises: 'id, name, muscle, equipment, custom',
      plans: 'id, updatedAt',
      sessions: 'id, planId, dayId, startedAt, endedAt',
      sets: 'id, sessionId, exerciseId, planExerciseId, completedAt',
      preferences: 'key'
    });
  }
}
export const db = new GymDatabase();
export const uid = () => crypto.randomUUID();
export async function initializeDatabase() {
  const initialized = await db.preferences.get('initialized');
  if (initialized) return;
  await db.transaction('rw', db.exercises, db.plans, db.preferences, async () => {
    if (await db.preferences.get('initialized')) return;
    await db.exercises.bulkPut(library);
    const timestamp = Date.now();
    const dayId = uid();
    const defaultPlan: Plan = { id: uid(), name: 'Mein Trainingsplan', createdAt: timestamp, updatedAt: timestamp, days: [{ id: dayId, name: 'Training A', exercises: [] }] };
    await db.plans.add(defaultPlan);
    await db.preferences.put({ key: 'initialized', value: new Date(timestamp).toISOString() });
  });
}
export async function updatePlan(plan: Plan) {
  await db.plans.put({ ...plan, updatedAt: Date.now() });
}
