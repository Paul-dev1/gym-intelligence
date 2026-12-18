import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, describe, expect, it } from 'vitest';
import { db, initializeDatabase } from '../db';
import { collectBackup, restoreBackup, validateBackup } from '../backup';
import type { ExportV1 } from '../../types';

const legacy: ExportV1 = {
  app: 'gym-intelligence', schemaVersion: 1, exportedAt: '2026-01-01T00:00:00Z',
  exercises: [{id:'ex',name:'Bankdrücken',nameEn:'Bench Press',muscle:'Brust',secondary:[],equipment:'Langhantel',instructions:'',mistake:'',alternatives:'',range:'',custom:true}],
  plans: [{id:'plan',name:'Vorhanden',createdAt:1,updatedAt:2,days:[{id:'day',name:'A',exercises:[{id:'pe',exerciseId:'ex',sets:3,minReps:8,maxReps:12,restSeconds:90,notes:''}]}]}],
  sessions: [{id:'session',planId:'plan',dayId:'day',dayName:'A',startedAt:10,endedAt:100,note:''}],
  sets: [{id:'set',sessionId:'session',planExerciseId:'pe',exerciseId:'ex',weight:30,reps:8,rir:2,kind:'work',completedAt:50}],
  preferences: [{key:'initialized',value:'2026-01-01T00:00:00Z'}]
};

afterEach(async()=>{ await db.delete(); });
describe('Abwärtskompatible Sicherung',()=>{
  it('migriert eine echte v1-IndexedDB ohne Sätze, Pläne, Vorlieben oder Übungen zu verlieren', async()=>{
    const old = new Dexie('gym-intelligence');
    old.version(1).stores({exercises:'id, name, muscle, equipment, custom',plans:'id, updatedAt',sessions:'id, planId, dayId, startedAt, endedAt',sets:'id, sessionId, exerciseId, planExerciseId, completedAt',preferences:'key'});
    await old.open();
    for(const key of ['exercises','plans','sessions','sets','preferences'] as const) {
      await old.table(key).bulkAdd(legacy[key]);
    }
    old.close();
    await initializeDatabase();
    const upgraded = await collectBackup();
    expect(upgraded.schemaVersion).toBe(2);
    for(const key of ['exercises','plans','sessions','sets','preferences'] as const) expect(upgraded[key]).toEqual(legacy[key]);
    expect(upgraded.bodyMeasurements).toEqual([]);
  });

  it('lässt beim Import einer alten Datei die neuen privaten Bereiche unangetastet', async()=>{
    await db.open();
    await db.nutritionGoals.put({id:'default',kcal:2200});
    await db.bodyMeasurements.put({id:'m1',takenAt:1,values:{weight:73},notes:'privat'});
    await restoreBackup(legacy);
    const data = await collectBackup();
    expect(data.nutritionGoals[0].kcal).toBe(2200);
    expect(data.bodyMeasurements[0].values.weight).toBe(73);
    expect(data.sets).toEqual(legacy.sets);
  });

  it('speichert und importiert Schema 2 atomar und lässt keine externen Fotoadressen zu', async()=>{
    await db.open();
    await restoreBackup(legacy);
    await db.foods.put({id:'oats',name:'Hafer',source:'manual',basis:'g',nutrients:{kcal:380,protein:12,carbs:58,fat:null},favorite:1});
    await db.bodyMeasurements.put({id:'m1',takenAt:1,values:{weight:73},notes:'privat',photos:{front:'data:image/jpeg;base64,/9j/AAAA'}});
    const snapshot = await collectBackup();
    expect(validateBackup(snapshot)).toEqual(snapshot);
    await db.foods.clear();
    await db.bodyMeasurements.clear();
    await restoreBackup(snapshot);
    expect((await collectBackup()).foods).toEqual(snapshot.foods);
    expect((await collectBackup()).bodyMeasurements).toEqual(snapshot.bodyMeasurements);
    await expect(restoreBackup({...snapshot,bodyMeasurements:[{...snapshot.bodyMeasurements[0],photos:{front:'https://example.com/image.jpg'}}]})).rejects.toThrow();
    expect((await collectBackup()).bodyMeasurements).toEqual(snapshot.bodyMeasurements);
  });
});
