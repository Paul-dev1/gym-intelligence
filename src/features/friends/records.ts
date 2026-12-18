import type { Exercise, WorkoutSet } from '../../types';

export type LocalSharing = { exerciseId: string; key: string; label: string };
export type PublishedPR = { recorded_at: string; weight: number; reps: number };
export type SocialPR = PublishedPR & { owner: string; username: string; exercise_key: string; label: string };
export type Metric = 'weight' | 'e1rm';

export function estimated1RM(weight: number, reps: number) {
  return reps === 1 ? weight : weight * (1 + reps / 30);
}

const compact = (value: string) => value.normalize('NFKC').toLowerCase().trim().replace(/\s+/gu, ' ');
export function identifyExercise(exercise: Exercise, variant: string, basis: string): LocalSharing | null {
  const cleanVariant = compact(variant);
  const equipment = compact(exercise.equipment);
  const name = compact(exercise.name);
  if (!cleanVariant || cleanVariant.length > 50 || !equipment || (!name && exercise.custom) ||
      !['total', 'per-implement', 'stack', 'added'].includes(basis)) return null;
  const catalog = exercise.custom ? ['custom',name] : ['catalog',exercise.id];
  const key = JSON.stringify([...catalog,equipment,cleanVariant,basis,'kg']);
  return key.length <= 200 ? {exerciseId:exercise.id,key,label:exercise.name.slice(0,100)} : null;
}

function trainingDay(timestamp: number) {
  const local = new Date(timestamp);
  return [local.getFullYear(),String(local.getMonth()+1).padStart(2,'0'),String(local.getDate()).padStart(2,'0')].join('-');
}

export function recordsFor(sets: readonly WorkoutSet[], exerciseId: string, allowZero=false): PublishedPR[] {
  const candidates = sets.filter(s => s.exerciseId === exerciseId && s.kind !== 'warmup'
    && Number.isFinite(s.weight) && (s.weight >= 0.001 || (allowZero && s.weight===0)) && s.weight <= 5000 && Number.isInteger(s.reps)
    && s.reps >= 1 && s.reps <= 100 && Number.isFinite(s.completedAt)
    && s.completedAt >= -2208988800000 && s.completedAt <= Date.now()+86400000);
  const daily = new Map<string,{weight:WorkoutSet;estimate:WorkoutSet}>();
  for (const s of candidates) {
    const day = trainingDay(s.completedAt);
    const previous = daily.get(day);
    if (!previous) { daily.set(day,{weight:s,estimate:s}); continue; }
    if (s.weight>previous.weight.weight || (s.weight===previous.weight.weight&&s.reps>previous.weight.reps)) previous.weight=s;
    const estimate=estimated1RM(s.weight,s.reps), old=estimated1RM(previous.estimate.weight,previous.estimate.reps);
    if (estimate>old || (estimate===old && s.weight>previous.estimate.weight)) previous.estimate=s;
  }
  // At most two records per day, newest 249 full days. The two all-time
  // best lifts are preserved as well, even when older than that window.
  const sorted=[...daily.entries()].sort(([a],[b])=>a.localeCompare(b));
  const recent=sorted.slice(-249);
  const best = (fn:(r:{weight:WorkoutSet;estimate:WorkoutSet})=>number) =>
    sorted.reduce<(typeof sorted)[number]|undefined>((top,row)=>!top||fn(row[1])>fn(top[1])?row:top,undefined);
  const rows:PublishedPR[]=[];
  const add=(day:string,s:WorkoutSet)=> {
    const recorded_at=day+'T00:00:00.000Z';
    const weight=Math.round(s.weight*1000)/1000;
    if(!rows.some(row=>row.recorded_at===recorded_at && row.weight===weight && row.reps===s.reps)) rows.push({recorded_at,weight,reps:s.reps});
  };
  recent.forEach(([day,row])=>{add(day,row.weight); add(day,row.estimate);});
  const allWeight=best(r=>r.weight.weight || r.weight.reps/1000000), allEstimate=best(r=>estimated1RM(r.estimate.weight,r.estimate.reps) || r.estimate.reps/1000000);
  if(allWeight) add(allWeight[0],allWeight[1].weight);
  if(allEstimate) add(allEstimate[0],allEstimate[1].estimate);
  return rows.sort((a,b)=>a.recorded_at.localeCompare(b.recorded_at)||b.weight-a.weight||b.reps-a.reps);
}

export function allowsZero(key: string) {
  try { return (JSON.parse(key) as string[]).at(-2)==='added'; } catch { return false; }
}

export const metricValue = (pr: PublishedPR, metric: Metric) => metric === 'weight' ? pr.weight : estimated1RM(pr.weight,pr.reps);

export function rankedPRs(records: SocialPR[], key: string, metric: Metric, cutoff = 0) {
  const list = records.filter(r=>r.exercise_key===key && Date.parse(r.recorded_at)>=cutoff)
    .sort((a,b) => metricValue(b,metric)-metricValue(a,metric) || (a.weight===0&&b.weight===0 ? b.reps-a.reps : 0) || Date.parse(a.recorded_at)-Date.parse(b.recorded_at));
  const seen = new Set<string>();
  let rank = 1;
  let previous: number | undefined;
  const result: {pr:SocialPR;rank:number}[] = [];
  for (const pr of list) {
    if (seen.has(pr.owner)) continue;
    seen.add(pr.owner);
    const value = metricValue(pr,metric) || -pr.reps;
    if (previous !== value) rank = result.length + 1;
    previous = value;
    result.push({pr,rank});
  }
  return result;
}

export function comparedWeight(me: PublishedPR, friend: PublishedPR) {
  return {kg:me.weight - friend.weight,pct:friend.weight ? (me.weight / friend.weight - 1)*100 : null};
}
