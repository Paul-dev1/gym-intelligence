import { db } from './db';
import type { ExportV1, Exercise, Plan, Session, WorkoutSet, Preference } from '../types';
import { MUSCLES } from '../types';

const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown, max = 2000): v is string => typeof v === 'string' && v.length <= max;
const id = (v: unknown): v is string => str(v, 120) && v.length > 0;
const num = (v: unknown, max = 1e15): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max;
const unique = (items: {id: string}[]) => new Set(items.map(i => i.id)).size === items.length;
const validExercise = (v: unknown): v is Exercise => object(v) && id(v.id) && str(v.name, 150) && !!v.name && str(v.nameEn, 150) && MUSCLES.includes(v.muscle as typeof MUSCLES[number]) && Array.isArray(v.secondary) && v.secondary.every(s => str(s,80)) && str(v.equipment, 250) && str(v.instructions) && str(v.mistake) && str(v.alternatives) && str(v.range,150);
const validPlan = (v: unknown): v is Plan => object(v) && id(v.id) && str(v.name,150) && !!v.name && num(v.createdAt) && num(v.updatedAt) && Array.isArray(v.days) && v.days.length <= 60 && v.days.every(day => object(day) && id(day.id) && str(day.name,150) && Array.isArray(day.exercises) && day.exercises.length <= 100 && day.exercises.every(ex => object(ex) && id(ex.id) && id(ex.exerciseId) && typeof ex.sets === 'number' && Number.isInteger(ex.sets) && (ex.sets as number)>=1 && (ex.sets as number)<=20 && typeof ex.minReps === 'number' && Number.isInteger(ex.minReps) && (ex.minReps as number)>=1 && (ex.minReps as number)<=1000 && typeof ex.maxReps === 'number' && Number.isInteger(ex.maxReps) && (ex.maxReps as number)>=(ex.minReps as number) && (ex.maxReps as number)<=1000 && num(ex.restSeconds,1800) && str(ex.notes,2000)));
const validSession = (v: unknown): v is Session => object(v) && id(v.id) && id(v.planId) && id(v.dayId) && str(v.dayName,150) && num(v.startedAt) && (v.endedAt === undefined || num(v.endedAt)) && str(v.note,3000);
const validSet = (v: unknown): v is WorkoutSet => object(v) && id(v.id) && id(v.sessionId) && id(v.planExerciseId) && id(v.exerciseId) && num(v.weight,2000) && typeof v.reps === 'number' && Number.isInteger(v.reps) && (v.reps as number)>=0 && (v.reps as number)<=1000 && (v.rir === null || typeof v.rir === 'number' && Number.isInteger(v.rir) && (v.rir as number)>=0 && (v.rir as number)<=10) && ['work','warmup','drop'].includes(v.kind as string) && num(v.completedAt);
const validPref = (v: unknown): v is Preference => object(v) && id(v.key) && str(v.value,3000);

export function validateBackup(value: unknown): ExportV1 {
  if (!object(value) || value.app !== 'gym-intelligence' || value.schemaVersion !== 1) throw new Error('Datei ist kein unterstütztes GYM-INTELLIGENCE-Backup (Schema 1).');
  const buckets: [string, unknown, (v:unknown)=>boolean][] = [
    ['exercises', value.exercises, validExercise], ['plans',value.plans,validPlan],
    ['sessions',value.sessions,validSession], ['sets',value.sets,validSet], ['preferences',value.preferences,validPref]
  ];
  for (const [name, arr, predicate] of buckets) {
    if (!Array.isArray(arr) || arr.length > 100000 || !arr.every(predicate)) throw new Error(`Ungültige Daten im Bereich ${name}.`);
  }
  const b = value as unknown as ExportV1;
  if (!unique(b.exercises) || !unique(b.plans) || !unique(b.sessions) || !unique(b.sets) || new Set(b.preferences.map(p=>p.key)).size !== b.preferences.length) throw new Error('Doppelte Datensatz-IDs im Backup.');
  const exerciseIds = new Set(b.exercises.map(e=>e.id));
  const sessionIds = new Set(b.sessions.map(s=>s.id));
  if (b.plans.some(p=>p.days.some(d=>d.exercises.some(e=>!exerciseIds.has(e.exerciseId))))) throw new Error('Trainingsplan verweist auf unbekannte Übung.');
  if (b.sets.some(s=>!exerciseIds.has(s.exerciseId) || !sessionIds.has(s.sessionId))) throw new Error('Satz verweist auf unbekannte Einheit oder Übung.');
  return b;
}

export function saveFile(contents: BlobPart, name: string, mime: string) {
  const url = URL.createObjectURL(new Blob([contents], {type: mime}));
  const a = document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
export async function exportBackup() {
  const [exercises,plans,sessions,sets,preferences] = await db.transaction('r',db.exercises,db.plans,db.sessions,db.sets,db.preferences,async()=>Promise.all([
    db.exercises.toArray(), db.plans.toArray(), db.sessions.toArray(), db.sets.toArray(), db.preferences.toArray()
  ]));
  const data: ExportV1 = {app:'gym-intelligence',schemaVersion:1,exportedAt:new Date().toISOString(),exercises,plans,sessions,sets,preferences};
  saveFile(JSON.stringify(data,null,2),`gym-backup-${new Date().toISOString().slice(0,10)}.json`,'application/json');
  await db.preferences.put({key:'lastBackup',value:new Date().toISOString()});
}
export async function importBackup(file: File) {
  if (file.size > 20_000_000) throw new Error('Die Datei ist größer als 20 MB.');
  const data = validateBackup(JSON.parse(await file.text()) as unknown);
  await db.transaction('rw',db.exercises,db.plans,db.sessions,db.sets,db.preferences,async()=>{
    await Promise.all([db.exercises.clear(),db.plans.clear(),db.sessions.clear(),db.sets.clear(),db.preferences.clear()]);
    await db.exercises.bulkAdd(data.exercises);
    await db.plans.bulkAdd(data.plans);
    await db.sessions.bulkAdd(data.sessions);
    await db.sets.bulkAdd(data.sets);
    await db.preferences.bulkAdd(data.preferences);
    await db.preferences.put({key:'initialized',value:new Date().toISOString()});
  });
}
export async function exportCsv() {
  const [sessions,sets,exercises] = await Promise.all([db.sessions.toArray(),db.sets.toArray(),db.exercises.toArray()]);
  const names = new Map(exercises.map(e=>[e.id,e.name])); const sessionMap = new Map(sessions.map(s=>[s.id,s]));
  const cell=(v: unknown) => '"'+String(v ?? '').replaceAll('"','""').replace(/^[=+@\-\t\r]/, match => "'" + match)+'"';
  const rows = [['Datum','Training','Übung','Art','Gewicht (kg)','Wiederholungen','RIR','Uhrzeit'],...sets.sort((a,b)=>a.completedAt-b.completedAt).map(s=>[
    new Date(s.completedAt).toLocaleDateString('de-DE'),sessionMap.get(s.sessionId)?.dayName ?? '',names.get(s.exerciseId) ?? '',s.kind,String(s.weight),String(s.reps),s.rir===null?'':String(s.rir),new Date(s.completedAt).toLocaleTimeString('de-DE')])];
  saveFile('\uFEFF'+rows.map(row=>row.map(cell).join(';')).join('\r\n'),'gym-training.csv','text/csv;charset=utf-8');
}
