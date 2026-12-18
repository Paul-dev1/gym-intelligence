import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Activity, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BarChart3, BookOpen, Check, CheckCircle2, ChevronDown, ChevronUp, Download, Dumbbell, FileText, HardDriveDownload, Info, LayoutDashboard, Pencil, Play, Plus, Save, Search, Settings2, ShieldCheck, Ellipsis, Users, Utensils, Ruler, Trash2, Upload, X } from 'lucide-react';
import { db, uid, updatePlan } from './lib/db';
import { exportBackup, exportCsv, exportLegacyTrainingBackup, importBackup } from './lib/backup';
import { bestWeight, durationMs, formatDuration, formatVolume, formatWeight, lastLoggedSet, volume } from './lib/stats';
import type { Exercise, Muscle, Plan, PlanDay, PlanExercise, Session, SetKind, WorkoutSet } from './types';
import { MUSCLES } from './types';

import Nutrition from './features/nutrition/Nutrition';
import Body from './features/body/Body';
import Friends, { FriendSync } from './features/friends/Friends';

type Tab = 'dashboard'|'training'|'library'|'progress'|'more'|'friends'|'nutrition'|'body';
const MORE = [
  { id: 'friends', label: 'Freunde', Icon: Users, note: 'Freundschaften und geteilte Bestleistungen' },
  { id: 'nutrition', label: 'Ernährung', Icon: Utensils, note: 'Mahlzeiten und Nährwerte' },
  { id: 'body', label: 'Körperwerte', Icon: Ruler, note: 'Private Messwerte und Fortschrittsbilder' }
] as const;
const NAV: {id:Tab; label:string; Icon: typeof Activity}[] = [
  {id:'dashboard',label:'Start',Icon:LayoutDashboard}, {id:'training',label:'Training',Icon:Dumbbell},
  {id:'library',label:'Übungen',Icon:BookOpen}, {id:'progress',label:'Fortschritt',Icon:BarChart3},
  {id:'more',label:'Mehr',Icon:Ellipsis}
];
const dateStr = (n: number) => new Date(n).toLocaleDateString('de-DE', {day:'2-digit',month:'short',year:'numeric'});
const timeStr = (n: number) => new Date(n).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
function Head({tag,title,action}: {tag:string;title:string;action?:ReactNode}) {return <div className="flex items-end justify-between gap-3 mb-4"><div><p className="tiny text-accent mb-1">{tag}</p><h2 className="heading">{title}</h2></div>{action}</div>}
function Empty({children}:{children:ReactNode}) {return <div className="rounded-xl border border-dashed border-line p-6 text-subdued text-center text-sm">{children}</div>}
function Status({message, onClose}:{message:string;onClose:()=>void}) {return <div role="status" className="fixed top-4 left-4 right-4 z-[100] mx-auto max-w-lg bg-panel2 border border-accent/50 text-white rounded-xl shadow-2xl p-4 flex items-center justify-between gap-3"><span className="text-sm">{message}</span><button aria-label="Schließen" onClick={onClose}><X size={18}/></button></div>}

export default function App() {
  const [tab,setTab]=useState<Tab>(()=>new URLSearchParams(location.search).get('bereich')==='freunde'?'friends':'dashboard'); const [editing,setEditing]=useState(false);
  const [settings,setSettings]=useState(false); const [message,setMessage]=useState('');
  const plans = useLiveQuery(()=>db.plans.orderBy('updatedAt').reverse().toArray(),[],[]);
  const sessions = useLiveQuery(()=>db.sessions.orderBy('startedAt').reverse().toArray(),[],[]);
  const loadedSets = useLiveQuery(()=>db.sets.toArray());
  const loadedExercises = useLiveQuery(()=>db.exercises.toArray());
  const sets = loadedSets ?? [];
  const exercises = loadedExercises ?? [];
  const moreActive = MORE.some(item=>item.id===tab);
  const prefs = useLiveQuery(()=>db.preferences.toArray(),[],[]);
  const active = sessions.find(s=>!s.endedAt);
  const activeCount = sets.filter(s=>s.sessionId===active?.id).length;
  const toast=(txt:string)=>setMessage(txt);
  const start = async (plan:Plan,day:PlanDay) => {
    if (active) { setTab('training'); setEditing(false); return; }
    if (!day.exercises.length) {setEditing(true);setTab('training');toast('Füge zuerst Übungen zu diesem Trainingstag hinzu.');return;}
    await db.sessions.add({id:uid(),planId:plan.id,dayId:day.id,dayName:day.name,startedAt:Date.now(),note:''});
    setTab('training');setEditing(false);
  };
  const lastBackup = prefs.find(p=>p.key==='lastBackup')?.value;
  const backupDue = sessions.length>=3 && (!lastBackup || Date.now()-new Date(lastBackup).getTime()>7*86400000);
  return <div className="min-h-dvh mx-auto max-w-2xl pb-24 safe-bottom">
    <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-xl border-b border-line/60" style={{paddingTop:'env(safe-area-inset-top, 0px)'}}>
      <div className="px-4 py-4 flex items-center justify-between"><div className="flex gap-3 items-center"><img src={import.meta.env.BASE_URL + 'favicon.svg'} width={40} height={40} alt="" className="rounded-xl"/><div><p className="text-xl font-black tracking-[0.18em] leading-none">STRIVN</p><p className="tiny mt-1">Trainingstagebuch</p></div></div>
      <button className="btn-muted !p-2.5" onClick={()=>setSettings(true)} aria-label="Datensicherung und Einstellungen"><Settings2 size={20}/></button></div>
    </header>
    <main className="px-4 pt-6 space-y-6">
      {backupDue && <button className="w-full text-left rounded-xl px-4 py-3 bg-amber-400/10 text-amber-200 border border-amber-400/30 text-sm flex items-center gap-2" onClick={()=>setSettings(true)}><HardDriveDownload size={19}/> Zeit für ein Trainingsdaten-Backup. Jetzt sichern <ArrowRight size={16}/></button>}
      {tab==='dashboard' && <Dashboard plans={plans} sessions={sessions} sets={sets} exercises={exercises} active={active} onStart={start} openTraining={()=>{setTab('training');setEditing(false)}} openEditor={()=>{setTab('training');setEditing(true)}} openProgress={()=>setTab('progress')}/>}
      {tab==='training' && (editing ? <PlanEditor plans={plans} exercises={exercises} onClose={()=>setEditing(false)} toast={toast}/> : active ? <Workout key={active.id} session={active} plan={plans.find(p=>p.id===active.planId)} sets={sets} exercises={exercises} onEnd={()=>setTab('progress')} onEditor={()=>setEditing(true)} toast={toast}/> : <TrainingPicker plans={plans} sessions={sessions} onStart={start} onEdit={()=>setEditing(true)}/>)}
      {tab==='library' && <Library exercises={exercises} onCreated={toast}/>}
      {tab==='progress' && <Progress sessions={sessions} sets={sets} exercises={exercises} onGoTraining={()=>setTab('training')} toast={toast}/>}
      {tab==='more' && <section><Head tag="Weitere Bereiche" title="Mehr"/><div className="space-y-2">{MORE.map(({id,label,Icon,note})=><button type="button" className="panel w-full text-left flex items-center gap-3 hover:border-accent" key={id} onClick={()=>setTab(id)}><Icon className="text-accent" size={23}/><span><span className="block font-bold">{label}</span><span className="subtle">{note}</span></span><ArrowRight className="ml-auto text-subdued" size={18}/></button>)}</div></section>}
      {moreActive && <div className="flex flex-wrap gap-2" role="group" aria-label="Weitere Bereiche">{MORE.map(({id,label})=><button key={id} type="button" className={tab===id?'btn-primary !py-2':'btn-muted !py-2'} aria-current={tab===id?'page':undefined} onClick={()=>setTab(id)}>{label}</button>)}</div>}
      {tab==='friends' && <Friends exercises={exercises} sets={sets}/>}
      {tab==='nutrition' && <Nutrition/>}
      {tab==='body' && <Body/>}
    </main>
    {loadedSets && loadedExercises && <FriendSync sets={loadedSets} exercises={loadedExercises}/>}
    <nav aria-label="Hauptnavigation" className="nav-bottom fixed z-40 bottom-0 left-0 right-0 bg-panel/95 backdrop-blur-xl border-t border-line"><div className="max-w-2xl mx-auto flex justify-around px-2 py-2">
      {NAV.map(({id,label,Icon})=><button key={id} onClick={()=>{setTab(id);setEditing(false)}} className={`relative flex flex-col items-center gap-1 rounded-xl px-2 py-2 min-w-[58px] ${(tab===id || (id==='more' && moreActive))?'text-accent':'text-subdued'}`} aria-current={(tab===id || (id==='more' && moreActive))?'page':undefined}><Icon size={21} strokeWidth={tab===id?2.6:1.8}/><span className="text-[10px] font-semibold">{label}</span>{id==='training'&&activeCount>0&&<span className="absolute right-0 top-0 bg-accent text-accent-ink text-[10px] rounded-full w-4 h-4">{activeCount}</span>}</button>)}
    </div></nav>
    {settings&&<Settings close={()=>setSettings(false)} toast={toast} sessionsCount={sessions.length}/>}
    {!!message && <Status message={message} onClose={()=>setMessage('')}/>}
  </div>;
}

function Dashboard({plans,sessions,sets,exercises,active,onStart,openTraining,openEditor,openProgress}:{plans:Plan[];sessions:Session[];sets:WorkoutSet[];exercises:Exercise[];active?:Session;onStart:(p:Plan,d:PlanDay)=>void;openTraining:()=>void;openEditor:()=>void;openProgress:()=>void}) {
 const completed=sessions.filter(s=>s.endedAt); const recent=completed[0]; const recentSets=sets.filter(s=>s.sessionId===recent?.id);
 const thisWeek=sessions.filter(s=>s.endedAt && s.startedAt>Date.now()-7*86400000).length;
 const prs = exercises.filter(ex=>bestWeight(sets,ex.id)>0).length;
 return <>
   <div className="rounded-2xl border border-line bg-gradient-to-br from-accent/10 via-panel to-panel p-5 sm:p-7"><p className="tiny text-accent">Dein Fortschritt</p><h1 className="text-3xl sm:text-5xl font-black mt-2 tracking-tight leading-[1.08]">Dein Training.<br/><span className="text-accent">Deine Zahlen.</span></h1><p className="subtle mt-3">Deine Trainingsdaten bleiben lokal. Ein Konto brauchst du nur für den Freundesbereich.</p></div>
   <div className="grid grid-cols-3 gap-2"><Stat label="7 Tage" value={String(thisWeek)} note="Einheiten"/><Stat label="Übungen mit PR" value={String(prs)} note="Gewichtsrekorde"/><Stat label="Bibliothek" value={String(exercises.length)} note="Übungen"/></div>
   {active ? <div className="panel border-accent/50 bg-accent/5"><p className="tiny text-accent">Laufendes Workout</p><h3 className="font-bold text-xl mt-2">{active.dayName}</h3><p className="subtle my-2">Seit {timeStr(active.startedAt)} Uhr · {sets.filter(s=>s.sessionId===active.id).length} Sätze gespeichert</p><button className="btn-primary w-full mt-2" onClick={openTraining}>Training fortsetzen <ArrowRight size={18}/></button></div> : <div className="panel"><Head tag="Bereit, wenn du es bist" title="Training starten" action={<button className="btn-plain !px-2" onClick={openEditor}><Pencil size={16}/> Pläne</button>}/>
     {plans.flatMap(p=>p.days.map(d=><button key={d.id} className="w-full flex justify-between items-center py-3 px-3 mb-2 rounded-xl bg-panel2 text-left" onClick={()=>onStart(p,d)}><div><p className="font-semibold">{d.name}</p><p className="text-xs text-subdued">{p.name} · {d.exercises.length} Übungen</p></div><span className="bg-accent/15 text-accent rounded-lg p-2"><Play size={17}/></span></button>))}
     {plans.length===0&&<Empty>Lege zuerst einen Trainingsplan an.</Empty>}
   </div>}
   <div className="panel"><Head tag="Letztes Training" title={recent?.dayName ?? 'Noch kein Training'} action={recent&&<button className="btn-plain !p-1" onClick={openProgress}><ArrowRight size={18}/></button>}/>{recent ? <div className="flex justify-between gap-3"><p className="subtle">{dateStr(recent.startedAt)} · {formatDuration(durationMs(recent))}</p><p className="font-bold">{recentSets.filter(s=>s.kind==='work').length} Arbeitssätze</p></div>:<p className="subtle">Starte eine Einheit, um deine ersten Werte zu erfassen.</p>}</div>
   <p className="text-xs text-subdued flex gap-2 items-center"><ShieldCheck size={16}/> Keine Trainingsdaten werden automatisch hochgeladen.</p>
 </>;
}
function VolumeValue({value}:{value:number}) {
 const [expanded,setExpanded]=useState(false);
 const compact=formatVolume(value);
 const full=formatWeight(value);
 if (compact===full) return <span>{full}</span>;
 return <button type="button" className="max-w-full break-all text-left underline decoration-accent/50 decoration-dotted underline-offset-4" aria-label={'Volumen: '+full+' kg × Wiederholungen'} aria-pressed={expanded} onClick={()=>setExpanded(!expanded)}>{expanded?full:compact}</button>;
}
function Stat({label,value,note,compact=false}:{label:string;value:ReactNode;note:string;compact?:boolean}) {return <div className="panel min-w-0 !p-2.5 sm:!p-3"><p className="tiny !text-[9px] [overflow-wrap:anywhere]">{label}</p><div className={`mt-2 font-black text-white tabular-nums ${compact?'text-lg sm:text-2xl':'text-2xl sm:text-3xl'}`}>{value}</div><p className="text-[10px] text-subdued mt-1">{note}</p></div>}

function TrainingPicker({plans,sessions,onStart,onEdit}:{plans:Plan[];sessions:Session[];onStart:(p:Plan,d:PlanDay)=>void;onEdit:()=>void}) {
 return <><Head tag="Deine Trainingsroutine" title="Training auswählen" action={<button onClick={onEdit} className="btn-muted !py-2"><Pencil size={16}/> Pläne</button>}/>
 {plans.map(p=><div className="panel" key={p.id}><h3 className="font-bold text-lg mb-2">{p.name}</h3>{p.days.map(d=>{const last=sessions.find(s=>s.dayId===d.id&&s.endedAt);return <button key={d.id} onClick={()=>onStart(p,d)} className="w-full py-3 flex items-center justify-between border-b last:border-0 border-line text-left"><span><span className="block font-semibold">{d.name}</span><span className="subtle text-xs">{d.exercises.length} Übungen · {last?'Zuletzt: '+dateStr(last.startedAt):'Noch nicht trainiert'}</span></span><span className="p-3 bg-accent rounded-xl"><Play size={18}/></span></button>})}</div>)}
 {!plans.length&&<Empty>Keine Trainingspläne vorhanden.</Empty>}
 <button className="btn-primary w-full" onClick={onEdit}><Plus size={17}/> Trainingstage bearbeiten</button>
 </>;
}

function PlanEditor({plans,exercises,onClose,toast}:{plans:Plan[];exercises:Exercise[];onClose:()=>void;toast:(s:string)=>void}) {
 const [planId,setPlanId]=useState(plans[0]?.id??''); const [dayId,setDayId]=useState('');
 const [choose,setChoose]=useState(false); const [q,setQ]=useState(''); const [muscle,setMuscle]=useState<string>('Alle');
 const plan=plans.find(p=>p.id===planId)??plans[0]; const day=plan?.days.find(d=>d.id===dayId)??plan?.days[0];
 const commit=async (draft:Plan)=>{await updatePlan(draft)};
 const addPlan=async()=>{const name=prompt('Name des neuen Trainingsplans:');if(!name?.trim())return;const id=uid(),first=uid();await db.plans.add({id,name:name.trim().slice(0,100),createdAt:Date.now(),updatedAt:Date.now(),days:[{id:first,name:'Training A',exercises:[]}]});setPlanId(id);setDayId(first)};
 const renamePlan=async()=>{if(!plan)return;const name=prompt('Name des Plans:',plan.name);if(name?.trim())await commit({...plan,name:name.trim().slice(0,100)})};
 const removePlan=async()=>{if(!plan||!confirm(`Plan "${plan.name}" löschen? Bereits gespeicherte Trainingseinheiten bleiben erhalten.`))return;await db.plans.delete(plan.id);setPlanId('');setDayId('')};
 const addDay=async()=>{if(!plan)return;const name=prompt('Name des Trainingstags:',`Training ${plan.days.length+1}`);if(!name?.trim())return;const id=uid();await commit({...plan,days:[...plan.days,{id,name:name.trim().slice(0,100),exercises:[]}]});setDayId(id)};
 const renameDay=async()=>{if(!plan||!day)return;const name=prompt('Name des Tages:',day.name);if(name?.trim())await commit({...plan,days:plan.days.map(d=>d.id===day.id?{...d,name:name.trim().slice(0,100)}:d)})};
 const removeDay=async()=>{if(!plan||!day||!confirm(`Trainingstag "${day.name}" wirklich entfernen?`))return;await commit({...plan,days:plan.days.filter(d=>d.id!==day.id)});setDayId('')};
 const changeDay=(next:PlanDay)=>{if(plan)void commit({...plan,days:plan.days.map(d=>d.id===next.id?next:d)})};
 const addExercise=(ex:Exercise)=>{if(!day)return;changeDay({...day,exercises:[...day.exercises,{id:uid(),exerciseId:ex.id,sets:3,minReps:8,maxReps:12,restSeconds:90,notes:''}]});setChoose(false);setQ('');toast(`${ex.name} hinzugefügt.`)};
 const editEx=(id:string,patch:Partial<PlanExercise>)=>{if(day)changeDay({...day,exercises:day.exercises.map(e=>e.id===id?{...e,...patch}:e)})};
 const reorder=(index:number,dir:number)=>{if(!day)return;const newIndex=index+dir;if(newIndex<0||newIndex>=day.exercises.length)return;const arr=[...day.exercises];[arr[index],arr[newIndex]]=[arr[newIndex],arr[index]];changeDay({...day,exercises:arr})};
 const chosen=exercises.filter(e=>(muscle==='Alle'||e.muscle===muscle)&&`${e.name} ${e.nameEn}`.toLowerCase().includes(q.toLowerCase())).slice(0,80);
 return <><button className="btn-plain !px-0" onClick={onClose}><ArrowLeft size={17}/> Zurück zur Trainingauswahl</button><Head tag="Alles anpassbar" title="Trainingsplan-Editor"/>
 <div className="panel space-y-3"><p className="tiny">Aktueller Trainingsplan</p><div className="flex gap-2"><select className="field flex-1" value={plan?.id??''} onChange={e=>{setPlanId(e.target.value);setDayId('')}}>{plans.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><button className="btn-muted !px-3" onClick={addPlan} aria-label="Trainingsplan hinzufügen"><Plus size={18}/></button></div>
 {plan&&<div className="flex gap-2"><button className="btn-muted flex-1 !py-2" onClick={renamePlan}><Pencil size={15}/> Umbenennen</button><button className="btn-muted !py-2 text-red-300" onClick={removePlan}><Trash2 size={15}/> Löschen</button></div>}</div>
 {plan&&<div className="panel"><div className="flex justify-between items-center mb-3"><p className="tiny">Trainingstage</p><button className="btn-muted !py-2" onClick={addDay}><Plus size={15}/> Tag</button></div><div className="flex gap-2 overflow-x-auto pb-2">{plan.days.map(d=><button key={d.id} onClick={()=>setDayId(d.id)} className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-semibold ${day?.id===d.id?'bg-accent text-accent-ink':'bg-panel2 text-subdued'}`}>{d.name}</button>)}</div></div>}
 {day&&<div className="space-y-3"><div className="flex justify-between items-center"><h3 className="font-bold text-xl">{day.name}</h3><div className="flex"><button className="btn-plain !px-2" aria-label="Trainingstag umbenennen" onClick={renameDay}><Pencil size={17}/></button><button className="btn-plain !px-2 text-red-300" aria-label="Trainingstag löschen" onClick={removeDay}><Trash2 size={17}/></button></div></div>
 {day.exercises.map((pe,index)=>{const ex=exercises.find(e=>e.id===pe.exerciseId);return <div className="panel space-y-3" key={pe.id}><div className="flex items-center gap-2"><div className="bg-panel2 text-subdued rounded-lg p-2 font-bold">{index+1}</div><div className="flex-1 min-w-0"><p className="font-bold truncate">{ex?.name??'Übung entfernt'}</p><p className="text-xs text-subdued">{ex?.muscle}</p></div><button aria-label="Nach oben" disabled={!index} className="btn-plain !p-1" onClick={()=>reorder(index,-1)}><ArrowUp size={16}/></button><button aria-label="Nach unten" disabled={index===day.exercises.length-1} className="btn-plain !p-1" onClick={()=>reorder(index,1)}><ArrowDown size={16}/></button><button aria-label="Übung entfernen" className="btn-plain !p-1 text-red-300" onClick={()=>{if(confirm('Übung aus Plan entfernen?'))changeDay({...day,exercises:day.exercises.filter(x=>x.id!==pe.id)})}}><X size={17}/></button></div>
 <div className="grid grid-cols-4 gap-2">{([['Sätze','sets',1,20],['Min. Wdh.','minReps',1,1000],['Max. Wdh.','maxReps',1,1000],['Pause s','restSeconds',0,1800]] as const).map(([label,k,min,max])=><label key={k} className="min-w-0"><span className="text-[10px] text-subdued block pb-1">{label}</span><input type="number" className="field-sm w-full text-sm" min={min} max={max} value={pe[k]} onChange={e=>{const n=Number(e.target.value); if(Number.isInteger(n)&&n>=min&&n<=max)editEx(pe.id,{[k]: k==='minReps'?Math.min(n,pe.maxReps):k==='maxReps'?Math.max(n,pe.minReps):n})}}/></label>)}</div>
 <input className="field !py-2 text-sm" placeholder="Optionale Übungsnotiz" value={pe.notes} maxLength={500} onChange={e=>editEx(pe.id,{notes:e.target.value})}/></div>})}
 <button className="btn-primary w-full" onClick={()=>setChoose(true)}><Plus size={18}/> Übung zu {day.name} hinzufügen</button></div>}
 {!plan&&<button className="btn-primary" onClick={addPlan}>Ersten Trainingsplan erstellen</button>}
 {choose&&<div className="fixed inset-0 z-50 bg-black/90 flex flex-col" style={{paddingTop:'env(safe-area-inset-top)'}}><div className="max-w-2xl mx-auto w-full flex flex-col h-full p-4"><div className="flex justify-between items-center mb-3"><h3 className="heading">Übung auswählen</h3><button className="btn-muted !p-2" onClick={()=>setChoose(false)}><X size={20}/></button></div><input className="field mb-2" value={q} onChange={e=>setQ(e.target.value)} placeholder="Übung suchen ..." autoFocus/><select className="field mb-3" value={muscle} onChange={e=>setMuscle(e.target.value)}><option>Alle</option>{MUSCLES.map(m=><option key={m}>{m}</option>)}</select><div className="overflow-y-auto flex-1 space-y-2 pb-14">{chosen.map(e=><button className="panel w-full text-left flex justify-between items-center" key={e.id} onClick={()=>addExercise(e)}><div><p className="font-semibold">{e.name}</p><p className="subtle text-xs">{e.muscle} · {e.equipment}</p></div><Plus size={20} className="text-accent"/></button>)}{!chosen.length&&<Empty>Keine passende Übung gefunden.</Empty>}</div></div></div>}
 </>;
}

function Workout({session,plan,sets,exercises,onEnd,onEditor,toast}:{session:Session;plan?:Plan;sets:WorkoutSet[];exercises:Exercise[];onEnd:()=>void;onEditor:()=>void;toast:(s:string)=>void}) {
 const day=plan?.days.find(d=>d.id===session.dayId); const related=sets.filter(s=>s.sessionId===session.id).sort((a,b)=>a.completedAt-b.completedAt);
 const restPref=useLiveQuery(()=>db.preferences.get('restUntil'),[],undefined);
 const [now,setNow]=useState(Date.now()); useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer)},[]);
 const remain=Math.max(0,Math.ceil(((restPref?Number(restPref.value):0)-now)/1000));
 const end=async()=>{if(!related.length&&!confirm('Du hast noch keine Sätze gespeichert. Training trotzdem abschließen?'))return;if(related.length&&!confirm('Training abschließen?'))return;await db.sessions.update(session.id,{endedAt:Date.now()});await db.preferences.delete('restUntil');onEnd()};
 return <><div><p className="tiny text-accent">Live Workout</p><div className="flex justify-between items-center gap-2"><h1 className="text-3xl font-black mt-1">{session.dayName}</h1><span className="bg-accent/15 text-accent px-3 py-2 rounded-xl text-sm font-bold">LIVE</span></div><p className="subtle mt-1">Start: {timeStr(session.startedAt)} Uhr · {formatDuration(durationMs(session,now))}</p></div>
 <div className="grid grid-cols-3 gap-2"><Stat label="Gespeichert" value={String(related.length)} note="Sätze"/><Stat label="Arbeitssätze" value={String(related.filter(s=>s.kind==='work').length)} note="Sätze"/><Stat compact label="Volumen" value={<VolumeValue value={volume(related)}/>} note="kg × Wdh."/></div>
 {remain>0&&<div className="sticky top-[75px] z-20 bg-panel2 border border-accent/50 rounded-2xl p-4 flex justify-between items-center"><div><p className="tiny text-accent">Satzpause läuft</p><p className="text-3xl font-black tabular-nums mt-1">{Math.floor(remain/60)}:{String(remain%60).padStart(2,'0')}</p></div><button className="btn-muted" onClick={()=>void db.preferences.delete('restUntil')}><X size={15}/> Beenden</button></div>}
 {day ? day.exercises.map((pe,i)=><WorkoutExercise key={pe.id} index={i} pe={pe} sessionId={session.id} exercise={exercises.find(e=>e.id===pe.exerciseId)} allSets={sets} sessionSets={related.filter(s=>s.planExerciseId===pe.id)} toast={toast}/>):<div className="panel"><p className="font-semibold">Der zugehörige Trainingstag wurde geändert oder gelöscht.</p><p className="subtle mt-2">Gespeicherte Sätze bleiben erhalten. Du kannst das Training abschließen oder den Plan bearbeiten.</p><button className="btn-muted mt-3" onClick={onEditor}><Pencil size={16}/> Plan bearbeiten</button></div>}
 <textarea className="field min-h-[85px]" placeholder="Notizen zu diesem Training" maxLength={3000} value={session.note} onChange={e=>void db.sessions.update(session.id,{note:e.target.value})}/>
 <button className="btn-primary w-full" onClick={end}><CheckCircle2 size={19}/> Training abschließen</button>
 <p className="subtle text-xs text-center">Jeder bestätigte Satz wird sofort lokal gespeichert. Du kannst die App schließen und später fortsetzen.</p></>;
}
function WorkoutExercise({pe,exercise,index,sessionId,allSets,sessionSets,toast}:{pe:PlanExercise;exercise?:Exercise;index:number;sessionId:string;allSets:WorkoutSet[];sessionSets:WorkoutSet[];toast:(s:string)=>void}) {
 const last=lastLoggedSet(allSets,pe.exerciseId,sessionId);
 const [weight,setWeight]=useState(String(last?.weight??0)); const [reps,setReps]=useState(String(last?.reps??pe.minReps));
 const [rir,setRir]=useState('2'); const [kind,setKind]=useState<SetKind>('work'); const [info,setInfo]=useState(false);
 const add=async()=>{const w=Number(weight),r=Number(reps),ri=rir===''?null:Number(rir);
  if(!Number.isFinite(w)||w<0||w>2000||!Number.isInteger(r)||r<0||r>1000||ri!==null&&(!Number.isInteger(ri)||ri<0||ri>10)){toast('Bitte gültiges Gewicht, Wiederholungen und RIR eingeben.');return;}
  await db.transaction('rw',db.sets,db.preferences,async()=>{const now=Date.now();await db.sets.add({id:uid(),sessionId,planExerciseId:pe.id,exerciseId:pe.exerciseId,weight:w,reps:r,rir:ri,kind,completedAt:now});await db.preferences.put({key:'restUntil',value:String(now+pe.restSeconds*1000)})});toast('Satz gespeichert.');
 };
 return <div className="panel space-y-4"><div className="flex gap-3 items-start"><span className="bg-accent text-accent-ink rounded-xl px-3 py-2 font-black">{index+1}</span><div className="flex-1 min-w-0"><h3 className="text-lg font-bold leading-tight">{exercise?.name??'Unbekannte Übung'}</h3><p className="subtle text-xs mt-1">{pe.sets} Sätze · {pe.minReps}–{pe.maxReps} Wdh. · {pe.restSeconds} s Pause</p>{pe.notes&&<p className="text-xs text-amber-200 mt-1">{pe.notes}</p>}</div><button className="btn-plain !p-1" onClick={()=>setInfo(!info)} aria-label="Technikhinweise anzeigen">{info?<ChevronUp size={20}/>:<Info size={20}/>}</button></div>
 {info&&exercise&&<div className="rounded-xl bg-black/30 p-3 space-y-2 text-sm"><p><b className="text-accent">Technik: </b>{exercise.instructions}</p><p><b className="text-amber-200">Vermeiden: </b>{exercise.mistake}</p></div>}
 {last&&<p className="text-subdued text-xs">Letzter Arbeitssatz: {formatWeight(last.weight)} kg × {last.reps} Wdh.{last.rir!==null?` · RIR ${last.rir}`:''}</p>}
 <div className="flex justify-between items-center"><p className="tiny">Gespeicherte Sätze ({sessionSets.length}/{pe.sets})</p>{sessionSets.length>=pe.sets&&<span className="text-emerald-400 text-xs flex gap-1 items-center"><Check size={14}/> Soll erreicht</span>}</div>
 {sessionSets.length>0&&<div className="space-y-1">{sessionSets.map((s,i)=><LoggedSet key={s.id} s={s} index={i+1} toast={toast}/>)}</div>}
 <div className="grid grid-cols-3 gap-2"><label className="text-[11px] text-subdued">Gewicht kg<input className="field-sm block w-full mt-1 text-lg font-bold" type="number" inputMode="decimal" step="0.5" min="0" max="2000" value={weight} onChange={e=>setWeight(e.target.value)}/></label><label className="text-[11px] text-subdued">Wdh.<input className="field-sm block w-full mt-1 text-lg font-bold" type="number" inputMode="numeric" min="0" max="1000" value={reps} onChange={e=>setReps(e.target.value)}/></label><label className="text-[11px] text-subdued">RIR<input className="field-sm block w-full mt-1 text-lg font-bold" type="number" inputMode="numeric" min="0" max="10" placeholder="–" value={rir} onChange={e=>setRir(e.target.value)}/></label></div>
 <div className="flex gap-2"><select className="field !py-2 !w-auto min-w-0 flex-1 text-sm" value={kind} onChange={e=>setKind(e.target.value as SetKind)}><option value="work">Arbeitssatz</option><option value="warmup">Aufwärmsatz</option><option value="drop">Dropsatz</option></select><button className="btn-primary !px-4 flex-[1.2]" onClick={()=>void add()}><Check size={18}/> Satz speichern</button></div></div>;
}
function LoggedSet({s,index,toast}:{s:WorkoutSet;index:number;toast:(s:string)=>void}) {
 const [editing,setEditing]=useState(false),[weight,setWeight]=useState(String(s.weight)),[reps,setReps]=useState(String(s.reps));
 const save=async()=>{const w=Number(weight),r=Number(reps);if(!Number.isFinite(w)||w<0||w>2000||!Number.isInteger(r)||r<0||r>1000){toast('Ungültige Werte.');return;}await db.sets.update(s.id,{weight:w,reps:r});setEditing(false)};
 return <div className="flex justify-between gap-2 items-center bg-panel2 rounded-lg px-3 py-2 text-sm">{editing?<><span className="text-subdued">#{index}</span><input aria-label="Gewicht korrigieren" className="field-sm w-[72px]" type="number" min="0" value={weight} onChange={e=>setWeight(e.target.value)}/><input aria-label="Wiederholungen korrigieren" className="field-sm w-[60px]" type="number" min="0" value={reps} onChange={e=>setReps(e.target.value)}/><button onClick={()=>void save()} className="text-emerald-300" aria-label="Korrektur speichern"><Save size={17}/></button><button onClick={()=>setEditing(false)} aria-label="Abbrechen"><X size={17}/></button></>:<><span className="text-subdued">#{index}</span><span className="font-semibold flex-1">{formatWeight(s.weight)} kg × {s.reps} <span className="text-subdued text-xs">{s.kind==='warmup'?'Warm-up':s.kind==='drop'?'Drop':`RIR ${s.rir??'–'}`}</span></span><button aria-label="Satz bearbeiten" onClick={()=>setEditing(true)}><Pencil size={16}/></button><button aria-label="Satz löschen" className="text-red-300" onClick={()=>{if(confirm('Diesen Satz wirklich löschen?'))void db.sets.delete(s.id)}}><Trash2 size={16}/></button></>}</div>;
}

function Library({exercises,onCreated}:{exercises:Exercise[];onCreated:(s:string)=>void}) {
 const [q,setQ]=useState(''); const [muscle,setMuscle]=useState('Alle');const [selected,setSelected]=useState<string>('');const [create,setCreate]=useState(false);
 const filtered=useMemo(()=>exercises.filter(e=>(muscle==='Alle'||e.muscle===muscle)&&`${e.name} ${e.nameEn} ${e.equipment}`.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>a.name.localeCompare(b.name,'de')),[q,muscle,exercises]);
 return <><Head tag="Deine Übungsdatenbank" title={`${exercises.length} Übungen`} action={<button className="btn-muted !py-2" onClick={()=>setCreate(true)}><Plus size={15}/> Eigenes</button>}/>
 <label className="relative block"><Search size={18} className="absolute left-3 top-3.5 text-subdued"/><input className="field !pl-10" placeholder="Übung oder Gerät suchen" value={q} onChange={e=>setQ(e.target.value)}/></label>
 <div className="flex gap-2 overflow-x-auto py-1">{['Alle',...MUSCLES].map(m=><button key={m} onClick={()=>setMuscle(m)} className={`px-3 py-2 text-xs rounded-xl font-semibold whitespace-nowrap ${muscle===m?'bg-accent':'bg-panel2 text-subdued'}`}>{m}</button>)}</div>
 <p className="subtle text-xs">{filtered.length} passende Übungen · Zum Öffnen antippen</p>
 <div className="space-y-2">{filtered.map(e=><div className="panel !p-0 overflow-hidden" key={e.id}><button className="w-full text-left p-4 flex items-center justify-between" onClick={()=>setSelected(selected===e.id?'':e.id)}><div><h3 className="font-semibold">{e.name}{e.custom&&<span className="text-accent text-xs ml-2">Eigen</span>}</h3><p className="text-xs text-subdued mt-1">{e.muscle} · {e.equipment}</p></div>{selected===e.id?<ChevronUp size={18}/>:<ChevronDown size={18}/>}</button>
 {selected===e.id&&<div className="bg-panel2 p-4 border-t border-line space-y-3 text-sm"><div><p className="tiny">English</p><p>{e.nameEn}</p></div><div><p className="tiny">Ausführung</p><p>{e.instructions}</p></div><div><p className="tiny">Häufiger Fehler</p><p>{e.mistake}</p></div><div><p className="tiny">Alternative</p><p>{e.alternatives}</p></div><div><p className="tiny">Richtwert</p><p>{e.range}</p></div>{e.custom&&<button className="btn-muted text-red-300 !py-2" onClick={async()=>{const used=(await db.plans.toArray()).some(p=>p.days.some(d=>d.exercises.some(x=>x.exerciseId===e.id)))||(await db.sets.where('exerciseId').equals(e.id).count())>0;if(used){onCreated('Diese Übung ist bereits im Plan oder der Historie und kann nicht gelöscht werden.');return;}if(confirm('Eigene Übung löschen?')){await db.exercises.delete(e.id);setSelected('')}}}><Trash2 size={15}/> Eigene Übung löschen</button>}</div>}</div>)}{!filtered.length&&<Empty>Keine Übungen gefunden.</Empty>}</div>
 {create&&<CustomExercise onCancel={()=>setCreate(false)} onDone={name=>{setCreate(false);onCreated(`${name} wurde angelegt.`)}}/>}</>;
}
function CustomExercise({onCancel,onDone}:{onCancel:()=>void;onDone:(name:string)=>void}) {
 const [name,setName]=useState(''); const [muscle,setMuscle]=useState<Muscle>('Brust'); const [equipment,setEquipment]=useState('');const [instructions,setInstructions]=useState(''); const [mistake,setMistake]=useState('');
 const save=async()=>{if(!name.trim()||!instructions.trim()){alert('Bitte einen Namen und eine Ausführungsbeschreibung eingeben.');return;}const ex:Exercise={id:uid(),name:name.trim().slice(0,150),nameEn:name.trim().slice(0,150),muscle,secondary:[],equipment:equipment.trim(),instructions:instructions.trim(),mistake:mistake.trim(),alternatives:'',range:'Individuell festlegen',custom:true};await db.exercises.add(ex);onDone(ex.name)};
 return <div className="fixed z-50 inset-0 bg-black/90 p-4 overflow-y-auto" style={{paddingTop:'calc(env(safe-area-inset-top, 0px) + 24px)'}}><div className="max-w-xl mx-auto space-y-4"><div className="flex justify-between items-center"><h2 className="heading">Eigene Übung anlegen</h2><button className="btn-muted !p-2" onClick={onCancel}><X size={18}/></button></div><label className="block text-sm">Name<input className="field mt-1" value={name} maxLength={150} onChange={e=>setName(e.target.value)} placeholder="z. B. Bizepsmaschine"/></label><label className="block text-sm">Muskelgruppe<select className="field mt-1" value={muscle} onChange={e=>setMuscle(e.target.value as Muscle)}>{MUSCLES.map(m=><option key={m}>{m}</option>)}</select></label><label className="block text-sm">Equipment<input className="field mt-1" value={equipment} maxLength={250} onChange={e=>setEquipment(e.target.value)}/></label><label className="block text-sm">Ausführung<textarea className="field mt-1 min-h-24" maxLength={2000} value={instructions} onChange={e=>setInstructions(e.target.value)}/></label><label className="block text-sm">Typischer Fehler<textarea className="field mt-1 min-h-20" maxLength={2000} value={mistake} onChange={e=>setMistake(e.target.value)}/></label><button className="btn-primary w-full" onClick={()=>void save()}><Save size={18}/> Übung speichern</button></div></div>;
}
function Progress({sessions,sets,exercises,onGoTraining,toast}:{sessions:Session[];sets:WorkoutSet[];exercises:Exercise[];onGoTraining:()=>void;toast:(s:string)=>void}) {
 const completed=sessions.filter(s=>s.endedAt);const [expanded,setExpanded]=useState<string>('');
 const totals=completed.reduce((n,s)=>n+sets.filter(x=>x.sessionId===s.id&&x.kind!=='warmup').length,0);
 return <><Head tag="Dein Trainingstagebuch" title="Fortschritt"/>
 <div className="grid grid-cols-3 gap-2"><Stat label="Einheiten" value={String(completed.length)} note="abgeschlossen"/><Stat label="Sätze" value={String(totals)} note="Arbeit + Drop"/><Stat compact label="Volumen" value={<VolumeValue value={volume(sets.filter(s=>completed.some(c=>c.id===s.sessionId)))}/>} note="kg × Wdh."/></div>
 <div className="panel"><Head tag="Trainingshistorie" title="Letzte Einheiten"/>{completed.length ? completed.map(s=>{const own=sets.filter(x=>x.sessionId===s.id).sort((a,b)=>a.completedAt-b.completedAt);return <div key={s.id} className="border-b last:border-0 border-line py-3"><button onClick={()=>setExpanded(expanded===s.id?'':s.id)} className="w-full flex justify-between items-center text-left"><div><p className="font-bold">{s.dayName}</p><p className="subtle text-xs">{dateStr(s.startedAt)} · {formatDuration(durationMs(s))}</p></div><div className="flex gap-2 items-center"><span className="text-xs font-semibold">{own.length} Sätze</span>{expanded===s.id?<ChevronUp size={16}/>:<ChevronDown size={16}/>}</div></button>{expanded===s.id&&<div className="mt-3 bg-panel2 p-3 rounded-xl space-y-2"><p className="tiny">Trainingsvolumen <VolumeValue value={volume(own)}/> kg × Wdh.</p>{own.map((x,i)=><div key={x.id} className="space-y-1"><p className="text-xs text-subdued">{exercises.find(e=>e.id===x.exerciseId)?.name??'Unbekannt'}</p><LoggedSet s={x} index={i+1} toast={toast}/></div>)}{s.note&&<p className="subtle pt-1">Notiz: {s.note}</p>}</div>}</div>}):<Empty>Es gibt noch keine abgeschlossenen Trainingseinheiten. <button className="underline text-accent" onClick={onGoTraining}>Training starten</button></Empty>}</div>
 <p className="text-xs text-subdued">Erweiterte Diagramme, Trendanalysen und automatische Rekordberichte folgen in Phase 3 bis 5. Die gespeicherten Sätze bilden bereits die Datenbasis.</p></>;
}
function Settings({close,toast,sessionsCount}:{close:()=>void;toast:(s:string)=>void;sessionsCount:number}) {
 const [busy,setBusy]=useState(false);
 const handle=async(fn:()=>Promise<void>,success:string)=>{setBusy(true);try{await fn();toast(success)}catch(err){toast('Fehler: '+(err instanceof Error?err.message:String(err)))}finally{setBusy(false)}};
 const doImport=(file:File|undefined)=>{if(!file)return;if(!confirm('Backup importieren? Die lokalen Bereiche, die das Backup enthält, werden durch den Dateiinhalt ersetzt. Erstelle am besten vorher ein Backup.'))return;void handle(()=>importBackup(file),'Backup importiert.');};
 const wipe=async()=>{if(!confirm('Wirklich ALLE lokalen Trainingsdaten löschen? Das ist ohne Backup nicht rückgängig zu machen.'))return;if(prompt('Zur Bestätigung LÖSCHEN eingeben:')!=='LÖSCHEN')return;await db.transaction('rw',db.tables,async()=>{await Promise.all(db.tables.map(table=>table.clear()))});await db.close();location.reload()};
 return <div className="fixed inset-0 bg-black/90 z-50 overflow-y-auto" style={{paddingTop:'env(safe-area-inset-top, 0px)'}}><div className="max-w-2xl mx-auto p-4 pb-20 space-y-4"><div className="flex justify-between items-center"><div><p className="tiny text-accent">Daten und Privatsphäre</p><h2 className="heading">Einstellungen</h2></div><button className="btn-muted !p-2" onClick={close}><X size={19}/></button></div>
 <div className="panel space-y-3"><h3 className="font-bold">Datensicherung</h3><p className="subtle">Training, Ernährung, Körperwerte und Bilder bleiben in diesem Browser. Die JSON-Datei enthält diese privaten Daten und ist nicht verschlüsselt. iOS kann lokale Daten unter bestimmten Bedingungen löschen. Sichere die JSON-Datei außerhalb des App-Speichers, etwa in der Dateien-App.</p><button disabled={busy} onClick={()=>void handle(exportBackup,'Backup-Datei erstellt. Speichere sie bitte außerhalb der App.')} className="btn-primary w-full"><Download size={18}/> Komplettes JSON-Backup</button><label className="btn-muted w-full cursor-pointer"><Upload size={18}/> JSON-Backup importieren<input type="file" accept=".json,application/json" className="hidden" onChange={e=>{doImport(e.target.files?.[0]);e.target.value=''}}/></label><button disabled={busy} className="btn-muted w-full" onClick={()=>void handle(exportCsv,'CSV-Datei erstellt.')}><FileText size={18}/> Alle Sätze als CSV</button><button disabled={busy} className="btn-muted w-full" onClick={()=>void handle(exportLegacyTrainingBackup,'Trainings-Backup für Version 0.1 erstellt.')}>Trainings-Backup für Version 0.1</button><p className="text-xs text-subdued">{sessionsCount} Trainingseinheiten im lokalen Verlauf. Lokale Daten werden nicht zwischen Geräten synchronisiert. Das Freundeskonto ist nicht Bestandteil des Backups.</p></div>
 <div className="panel space-y-3"><h3 className="font-bold">Installation auf dem iPhone</h3><ol className="text-sm text-subdued list-decimal pl-5 space-y-2"><li>App einmal online per HTTPS öffnen, zum Beispiel auf GitHub Pages.</li><li>In Safari auf „Teilen“ und „Zum Home-Bildschirm“ tippen.</li><li>Die App vom Home-Bildschirm starten und Offlinebetrieb testen.</li><li>Immer wieder ein JSON-Backup in „Auf meinem iPhone“ oder iCloud Drive speichern.</li></ol><p className="text-xs text-subdued">Beim ersten Aufruf müssen Dateien geladen werden. Offline-Nutzung und Datenerhalt sind von den iOS-Speicherregeln abhängig.</p></div>
 <div className="panel"><h3 className="font-bold flex items-center gap-2"><ShieldCheck size={18} className="text-emerald-400"/> Datenschutz</h3><p className="subtle mt-2">Nur der optionale Freundesbereich nutzt ein Online-Konto und nur dort freigegebene Bestleistungen. Körperwerte, Bilder und Mahlzeiten werden nie hochgeladen. Die Online-Lebensmittelsuche sendet nur den eingegebenen Suchbegriff oder Barcode.</p></div>
 <div className="panel space-y-2"><h3 className="font-bold text-red-300">Gefahrenzone</h3><p className="subtle">Löschen entfernt lokale Trainings-, Ernährungs- und Körperdaten samt Bildern, aber nicht dein Online-Konto oder dort bereits freigegebene Rekorde.</p><button disabled={busy} className="btn-muted w-full text-red-300" onClick={()=>void wipe()}><Trash2 size={17}/> Alle lokalen Daten löschen</button></div></div></div>;
}
