import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Bell, Trophy, UserRound } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import type { Exercise, WorkoutSet } from '../../types';
import { avatarFromFile, emptyState, getFriendRecords, observeSession, readDevice, rpc, social, writeDevice, passwordRecovery, clearPasswordRecovery,
  type Contact, type Person, type SocialState } from './client';
import { allowsZero, comparedWeight, estimated1RM, identifyExercise, metricValue, rankedPRs, recordsFor, type Metric, type SocialPR } from './records';

type TrainingData = { exercises: Exercise[]; sets: WorkoutSet[] };
const format = (number: number) => new Intl.NumberFormat('de-DE',{maximumFractionDigits:2}).format(number);
const kg = (number: number) => format(number)+' kg';
const estimateText = (r:{weight:number;reps:number}) => r.weight===0 ? 'nicht auswertbar ohne Zusatzgewicht' : kg(estimated1RM(r.weight,r.reps));
const date = (timestamp: string) => new Date(timestamp).toLocaleDateString('de-DE',{timeZone:'UTC'});
const statusText = {friend:'Befreundet',incoming:'Eingehende Anfrage',outgoing:'Gesendet'};
const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Ein Fehler ist aufgetreten.';

function useSocialSession() {
  const [session,setSession] = useState<Session|null>(null);
  const [recovering,setRecovering] = useState(false);
  useEffect(()=>{
    const dispose=observeSession(session=>{
      setSession(session);
      setRecovering(!!session && passwordRecovery(session.user.id));
    });
    return dispose;
  },[]);
  return {session,recovering,clearRecovery:()=>{clearPasswordRecovery();setRecovering(false);}};
}

export function FriendSync({ exercises,sets }: TrainingData) {
  const {session}=useSocialSession();
  const user=session?.user;
  const [revision,setRevision]=useState(0);
  const [notice,setNotice]=useState('');
  const signatures=useRef(new Map<string,string>());
  const seen=useRef(new Set<string>());
  useEffect(()=>{
    const changed=()=>setRevision(x=>x+1);
    window.addEventListener('gym-social-configuration',changed);
    window.addEventListener('online',changed);
    const timer=window.setInterval(changed,30000);
    return ()=>{ window.clearInterval(timer);window.removeEventListener('gym-social-configuration',changed);window.removeEventListener('online',changed); };
  },[]);
  useEffect(()=>{
    if (!user || !navigator.onLine) {setNotice('');seen.current.clear();signatures.current.clear();return;}
    let stopped=false;
    const timeout=window.setTimeout(async()=>{
      try {
        const config=readDevice(user);
        const snapshot=await rpc<SocialState>('gym_social_state');
        if(stopped) return;
        const incoming=snapshot.connections.filter(c=>c.status==='incoming');
        const newItems=incoming.filter(c=>!seen.current.has(c.id));
        seen.current=new Set(incoming.map(c=>c.id));
        if(newItems.length) setNotice(newItems.length===1 ? 'Neue Freundschaftsanfrage: '+newItems[0].username : newItems.length+' neue Freundschaftsanfragen');
        for(const share of config.shares) {
          if(stopped) return;
          const state=snapshot.sharing.find(s=>s.key===share.key && s.device===config.device);
          if(!state) continue;
          const rows=exercises.some(e=>e.id===share.exerciseId) ? recordsFor(sets,share.exerciseId,allowsZero(share.key)) : [];
          const digest=JSON.stringify(rows);
          const signatureKey=user.id+':'+share.key;
          if(signatures.current.get(signatureKey)===digest) continue;
          const written=await rpc<boolean>('gym_pr_publish',{p_key:share.key,p_label:share.label,p_device:config.device,p_records:rows,p_enable:false});
          if(!stopped && written) signatures.current.set(signatureKey,digest);
        }
      } catch { /* Offline/retry: no actions or raw training records are queued. */ }
    },750);
    return ()=>{ stopped=true;window.clearTimeout(timeout); };
  },[user,exercises,sets,revision]);
  return notice ? <div role="status" className="fixed top-20 left-3 right-3 z-50 mx-auto max-w-lg flex items-center justify-between gap-2 panel shadow-xl">
    <span><Bell className="inline mr-2" size={16}/>{notice}</span><button className="btn-muted !py-1" onClick={()=>setNotice('')}>Schließen</button>
  </div> : null;
}

function Panel({title,children}:{title:string;children:ReactNode}) {
  return <section className="panel space-y-3"><h3 className="heading">{title}</h3>{children}</section>;
}
function ProfileBadge({person}:{person:Person}) {
  return <span className="inline-flex items-center gap-2 min-w-0">
    {person.avatar ? <img alt="" src={person.avatar} className="w-9 h-9 rounded-full object-cover"/>
      : <span aria-hidden className="rounded-full bg-panel2 p-2"><UserRound size={17}/></span>}
    <span className="break-all">{person.username}</span>
  </span>;
}
const Button = ({children,onClick,disabled=false}:{children:ReactNode;onClick:()=>void;disabled?:boolean}) =>
  <button type="button" className="btn-muted !py-2 !px-3" onClick={onClick} disabled={disabled}>{children}</button>;

function Auth({recovering,done}:{recovering?:boolean;done?:()=>void}) {
  const [mode,setMode]=useState<'login'|'register'|'forgot'>('login');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(event:FormEvent) {
    event.preventDefault();
    if (!social || busy) return;
    setBusy(true);setMessage('');
    const returnTo=new URL(window.location.pathname,window.location.origin);
    returnTo.searchParams.set('bereich','freunde');
    const redirect=returnTo.href;
    try {
      if (recovering) {
        const result=await social.auth.updateUser({password});
        if(result.error) throw Error('Das Passwort konnte nicht geändert werden.');
        setPassword('');done?.();return;
      }
      if(mode==='forgot') {
        const result=await social.auth.resetPasswordForEmail(email.trim(),{redirectTo:redirect});
        if(result.error) throw Error('Die Anfrage konnte nicht verarbeitet werden.');
        setMessage('Wenn ein Konto zu dieser Adresse gehört, erhältst du einen Link.');
        return;
      }
      const result=mode==='register'
        ? await social.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:redirect}})
        : await social.auth.signInWithPassword({email:email.trim(),password});
      if(result.error) throw Error(mode==='register'?'Registrierung nicht möglich. Prüfe E-Mail und Passwort.':'Anmeldung fehlgeschlagen. Prüfe deine Zugangsdaten und E-Mail-Bestätigung.');
      if(mode==='register' && !result.data.session) setMessage('Schau in dein Postfach und bestätige deine E-Mail-Adresse.');
      setPassword('');
    } catch (error) {setMessage(errorMessage(error));}
    finally {setBusy(false);}
  }
  return <Panel title={recovering?'Neues Passwort':mode==='register'?'Freundeskonto erstellen':mode==='forgot'?'Passwort zurücksetzen':'Freundeskonto anmelden'}>
    <p className="subtle">Das Konto ist nur für Freunde und ausdrücklich geteilte Bestleistungen. Training, Ernährung, Körperwerte und Fortschrittsbilder werden dadurch nicht synchronisiert.</p>
    <form className="space-y-2" onSubmit={submit}>
      {!recovering && <label className="block">E-Mail<input className="field mt-1" type="email" autoComplete="email" required value={email} onChange={event=>setEmail(event.target.value)}/></label>}
      {(recovering || mode!=='forgot') && <label className="block">Passwort<input className="field mt-1" type="password" autoComplete={recovering||mode==='register'?'new-password':'current-password'} required minLength={recovering||mode==='register'?8:undefined} value={password} onChange={event=>setPassword(event.target.value)}/></label>}
      <button className="btn-primary" disabled={busy}>{recovering?'Passwort speichern':mode==='register'?'Registrieren':mode==='forgot'?'Link anfordern':'Anmelden'}</button>
    </form>
    {message && <p role="status">{message}</p>}
    {!recovering && <div className="flex flex-wrap gap-2">
      {mode!=='login' && <Button onClick={()=>{setMode('login');setMessage('');}}>Zur Anmeldung</Button>}
      {mode!=='register' && <Button onClick={()=>{setMode('register');setMessage('');}}>Konto erstellen</Button>}
      {mode!=='forgot' && <Button onClick={()=>{setMode('forgot');setMessage('');}}>Passwort vergessen</Button>}
    </div>}
  </Panel>;
}

function RecordChart({series,selected,metric}:{series:SocialPR[];selected:string[];metric:Metric}) {
  const daily = new Map<string,SocialPR>();
  for (const x of series) {
    if(!selected.includes(x.owner)) continue;
    const day=x.owner+':'+x.recorded_at.slice(0,10);
    const previous=daily.get(day);
    if (!previous || metricValue(x,metric)>metricValue(previous,metric)) daily.set(day,x);
  }
  const items=[...daily.values()].sort((a,b)=>Date.parse(a.recorded_at)-Date.parse(b.recorded_at));
  const [point,setPoint]=useState<SocialPR|null>(null);
  if (!items.length) return null;
  const times=items.map(x=>Date.parse(x.recorded_at));
  const values=items.map(x=>metricValue(x,metric));
  const first=Math.min(...times),last=Math.max(...times),low=Math.min(...values),high=Math.max(...values);
  const x=(r:SocialPR)=>15+270*(Date.parse(r.recorded_at)-first)/Math.max(1,last-first);
  const y=(r:SocialPR)=>110-90*(metricValue(r,metric)-low)/Math.max(1,high-low);
  const colors=['#f87171','#60a5fa'];
  const active=point && items.includes(point) ? point : items.at(-1)!;
  return <div className="panel2">
    <h4 className="font-semibold">Verlauf der Tagesbestleistungen</h4>
    <svg viewBox="0 0 300 130" className="w-full max-h-56" role="img" aria-label="Zeitverlauf der ausgewählten Tagesbestleistungen">
      <path d="M15 12V110H285" stroke="#52525b" fill="none"/>
      {selected.map((id,index)=>{
        const list=items.filter(r=>r.owner===id);
        return <g key={id}><polyline points={list.map(r=>x(r)+','+y(r)).join(' ')} fill="none" stroke={colors[index]} strokeWidth="2"/>
          {list.map((r,i)=><circle key={i} cx={x(r)} cy={y(r)} r="4" fill={colors[index]} onClick={()=>setPoint(r)}><title>{r.username}: {kg(metricValue(r,metric))}, {date(r.recorded_at)}</title></circle>)}</g>;
      })}
    </svg>
    <label className="block text-sm">Rekord anzeigen<select className="field mt-1" value={items.indexOf(active)} onChange={e=>setPoint(items[Number(e.target.value)])}>
      {items.map((r,i)=><option key={i} value={i}>{date(r.recorded_at)} · {r.username} · {kg(metricValue(r,metric))}</option>)}
    </select></label>
    <p className="subtle mt-2">{active.username}: {kg(active.weight)} × {active.reps}, geschätztes 1RM: {estimateText(active)}</p>
  </div>;
}

function Leaderboard({records,myId,friends}:{records:SocialPR[];myId:string;friends:Contact[]}) {
  const [key,setKey]=useState('');
  const [friend,setFriend]=useState('');
  const [metric,setMetric]=useState<Metric>('weight');
  const [days,setDays]=useState(0);
  const keys=[...new Map(records.map(r=>[r.exercise_key,r.label])).entries()].sort((a,b)=>a[1].localeCompare(b[1]));
  const current=keys.some(row=>row[0]===key)?key:keys[0]?.[0];
  const now=new Date();
  const cutoff=days ? Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()-(days-1)) : 0;
  const ranked=rankedPRs(records,current??'',metric,cutoff);
  const bodyRanks=rankedPRs(records,current??'','weight',cutoff);
  const me=bodyRanks.find(r=>r.pr.owner===myId);
  const other=bodyRanks.find(r=>r.pr.owner===friend);
  const diff=me && other ? comparedWeight(me.pr,other.pr) : null;
  function variantLabel(value:string) {
    try {const key=JSON.parse(value) as string[];return key.at(-3)+' · '+({'total':'gesamt','per-implement':'je Hantel','stack':'Gewichtsstapel','added':'Zusatzgewicht'}[key.at(-2)??'']??'kg');} catch{return '';}
  }
  return <Panel title="Bestleistungen in deinem Freundeskreis">
    {!keys.length ? <p className="subtle">Noch keine Bestleistungen für dich sichtbar. Gib eine Übung frei oder lass einen bestätigten Freund eine Übung teilen.</p> : <>
      <div className="grid gap-2 sm:grid-cols-2">
        <label>Übung und Variante<select className="field" value={current} onChange={e=>setKey(e.target.value)}>{keys.map(([id,label])=><option key={id} value={id}>{label} ({variantLabel(id)})</option>)}</select></label>
        <label>Zeitraum<select className="field" value={days} onChange={e=>setDays(Number(e.target.value))}><option value={0}>Gesamter Zeitraum</option><option value={7}>7 Tage</option><option value={30}>30 Tage</option><option value={90}>90 Tage</option><option value={365}>1 Jahr</option></select></label>
        <label>Sortierung<select className="field" value={metric} onChange={e=>setMetric(e.target.value as Metric)}><option value="weight">Höchstes Gewicht</option><option value="e1rm">Geschätztes 1RM</option></select></label>
        <label>Direktvergleich<select className="field" value={friend} onChange={e=>setFriend(e.target.value)}><option value="">Freund auswählen</option>{friends.map(f=><option key={f.id} value={f.id}>{f.username}</option>)}</select></label>
      </div>
      <p className="subtle">Bestes Gewicht und bestes geschätztes 1RM pro Trainingstag im Zeitraum. Geteilt werden höchstens die letzten 249 Trainingstage je Übung plus die beiden Allzeitbestwerte. 1RM ist eine Epley-Schätzung; bei einer Wiederholung zählt das tatsächliche Gewicht. Bei 0 kg Zusatzgewicht entscheidet die Wiederholungszahl; ein absolutes 1RM wird nicht angegeben.</p>
      <p className="font-semibold">Deine Platzierung: {ranked.find(r=>r.pr.owner===myId)?.rank??'keine Platzierung'}</p>
      {!ranked.length && <p className="subtle">Keine passenden Rekorde im Zeitraum.</p>}
      <ol className="space-y-2">{ranked.map(({pr,rank})=><li key={pr.owner} className={'panel2 '+(rank<=3?'!border-accent/70':'')}>
        <div className="flex items-center gap-2 font-semibold">{rank<=3&&<Trophy aria-hidden size={15}/>} #{rank} {pr.username}{pr.owner===myId?' (du)':''}</div>
        <p>{kg(pr.weight)} × {pr.reps} · {date(pr.recorded_at)}</p><p className="subtle">Geschätztes 1RM: {estimateText(pr)}</p>
      </li>)}</ol>
      {friend && <p className="panel2">{diff ? <>Dein Gewichts-PR minus Freundes-PR: <strong>{diff.kg>0?'+':''}{kg(diff.kg)}</strong>{diff.pct!==null&&<> ({diff.pct>0?'+':''}{format(diff.pct)} % gegenüber dem Freund)</>}</>: 'Kein Direktvergleich: Für diese Variante und diesen Zeitraum fehlen passende freigegebene Rekorde.'}</p>}
      <RecordChart series={records.filter(r=>r.exercise_key===current&&Date.parse(r.recorded_at)>=cutoff)} selected={[myId,...(friend?[friend]:[])]} metric={metric}/>
    </>}
  </Panel>;
}

export default function Friends({exercises,sets}:TrainingData) {
  const {session,recovering,clearRecovery}=useSocialSession();
  const user=session?.user;
  const [state,setState]=useState<SocialState>(emptyState);
  const [records,setRecords]=useState<SocialPR[]>([]);
  const [username,setUsername]=useState('');
  const [avatar,setAvatar]=useState<string|null>(null);
  const [search,setSearch]=useState('');
  const [result,setResult]=useState<Person|null>(null);
  const [looked,setLooked]=useState(false);
  const [exerciseId,setExerciseId]=useState('');
  const [variant,setVariant]=useState('');
  const [basis,setBasis]=useState('total');
  const [confirmed,setConfirmed]=useState(false);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const currentUser=useRef('');
  currentUser.current=user?.id??'';
  const friends=state.connections.filter(c=>c.status==='friend');
  const incoming=state.connections.filter(c=>c.status==='incoming');
  const outgoing=state.connections.filter(c=>c.status==='outgoing');
  const selected=exercises.find(e=>e.id===exerciseId);
  const candidate=selected ? identifyExercise(selected,variant,basis) : null;
  const shareable=useMemo(()=> {
    const ids=new Set(sets.filter(s=>s.kind!=='warmup'&&s.weight>=0).map(s=>s.exerciseId));
    return exercises.filter(e=>ids.has(e.id)).sort((a,b)=>a.name.localeCompare(b.name));
  },[exercises,sets]);

  useEffect(()=>{
    setState(emptyState);setRecords([]);setResult(null);setLooked(false);setLoaded(false);setAvatar(null);setUsername('');setMessage('');
    if(!user) return;
    let alive=true;
    async function refresh(initial=false) {
      try {
        const snapshot=await rpc<SocialState>('gym_social_state');
        if(!alive) return;
        setState(snapshot);setLoaded(true);
        if(initial) {setUsername(snapshot.profile?.username??'');setAvatar(snapshot.profile?.avatar??null);}
        const visible=await getFriendRecords();
        if(alive) setRecords(visible);
      } catch(error) {
        if(alive) {setRecords([]);setMessage(errorMessage(error));}
      }
    }
    void refresh(true);
    const timer=window.setInterval(()=>void refresh(),20000);
    return ()=>{alive=false;window.clearInterval(timer);};
  },[user?.id]);

  async function run(action:()=>Promise<unknown>, success?:string, refresh=true) {
    if(!user || busy) return;
    const id=user.id;
    setBusy(true);setMessage('');
    try {
      await action();
      if(currentUser.current!==id) return;
      if(refresh) {
        const snapshot=await rpc<SocialState>('gym_social_state');
        const visible=await getFriendRecords();
        if(currentUser.current!==id) return;
        setState(snapshot);setRecords(visible);
      }
      if(success) setMessage(success);
    } catch(error) {if(currentUser.current===id) setMessage(errorMessage(error));}
    finally {setBusy(false);}
  }

  const act=(person:Person,action:string,notice:string)=>void run(()=>rpc('gym_connection_change',{p_target:person.id,p_action:action}),notice);
  function showContacts(list:Contact[]) {
    return list.map(c=><div key={c.id} className="panel2 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2"><ProfileBadge person={c}/><span className="subtle">{statusText[c.status]}</span></div>
      <div className="flex flex-wrap gap-2">
        {c.status==='incoming'&&<><Button disabled={busy} onClick={()=>act(c,'accept','Anfrage angenommen.')}>Annehmen</Button><Button disabled={busy} onClick={()=>act(c,'decline','Anfrage abgelehnt.')}>Ablehnen</Button></>}
        {c.status==='outgoing'&&<Button disabled={busy} onClick={()=>act(c,'cancel','Anfrage zurückgezogen.')}>Zurückziehen</Button>}
        {c.status==='friend'&&<Button disabled={busy} onClick={()=>act(c,'remove','Freund entfernt.')}>Entfernen</Button>}
        <Button disabled={busy} onClick={()=>{if(window.confirm(c.username+' blockieren? Damit wird auch die Verbindung aufgehoben.')) act(c,'block','Person blockiert.');}}>Blockieren</Button>
      </div>
    </div>);
  }

  return <div className="space-y-4">
    <header><p className="tiny text-accent mb-1">Zusammen trainieren</p><h2 className="heading">Freunde</h2></header>
    {!social ? <Panel title="Freundeserver noch nicht verbunden"><p>Freundschaften laufen über einen separaten Server. Er muss einmal eingerichtet werden. Dein lokales Training bleibt unabhängig davon verfügbar.</p></Panel>
    : recovering ? <Auth recovering done={clearRecovery}/> : !user ? <Auth/> : <>
      {message && <p role="status" className="panel2">{message}</p>}
      {!loaded && <p className="subtle">Freundesprofil wird geladen …</p>}
      <Panel title="Privates Profil">
        {loaded && <form className="space-y-3" onSubmit={event=>{event.preventDefault();void run(()=>rpc('gym_profile_save',{p_username:username,p_avatar:avatar}),'Profil gespeichert.');}}>
          <p className="subtle">Andere können deinen Benutzernamen oder deine Nutzer-ID nur exakt suchen. Dein Profilbild sehen nur bestätigte Freunde.</p>
          <label className="block">Benutzername<input className="field mt-1" value={username} required minLength={3} maxLength={24} pattern="[a-z0-9_]{3,24}" onChange={event=>setUsername(event.target.value.toLowerCase())}/><span className="subtle">3–24 Zeichen: a–z, 0–9 und Unterstrich.</span></label>
          {avatar&&<ProfileBadge person={{id:user.id,username,avatar}}/>}
          <label className="block">Profilbild (optional)<input className="field mt-1" type="file" accept="image/png,image/jpeg,image/webp" disabled={busy}
            onChange={async event=>{const file=event.target.files?.[0];if(!file)return;try{setAvatar(await avatarFromFile(file));}catch(error){setMessage(errorMessage(error));}}}/></label>
          <div className="flex flex-wrap gap-2"><button className="btn-primary" disabled={busy}>Profil speichern</button>
            {avatar&&<Button onClick={()=>setAvatar(null)} disabled={busy}>Bild entfernen</Button>}</div>
          {state.profile&&<p className="text-sm break-all">Deine Nutzer-ID: <code>{state.profile.id}</code></p>}
        </form>}
        <Button onClick={()=>void run(async()=>{ const {error}=await social!.auth.signOut(); if(error) throw Error('Abmelden fehlgeschlagen.');},undefined,false)} disabled={busy}>Abmelden</Button>
      </Panel>
      {state.profile&&<>
        <Panel title="Freunde finden">
          <form className="flex flex-wrap gap-2" onSubmit={event=>{event.preventDefault();void run(async()=>{setResult(await rpc<Person|null>('gym_profile_lookup',{p_query:search}));setLooked(true);},undefined,false);}}>
            <input aria-label="Exakter Benutzername oder Nutzer-ID" className="field flex-1" placeholder="Benutzername oder Nutzer-ID" required value={search} maxLength={36} onChange={e=>{setSearch(e.target.value);setLooked(false);setResult(null);}}/><button className="btn-primary" disabled={busy}>Suchen</button>
          </form>
          {looked&&!result&&<p className="subtle">Kein verfügbares Profil gefunden.</p>}
          {result&&<div className="panel2 flex items-center justify-between flex-wrap gap-2">
            <ProfileBadge person={result}/>
            {state.connections.some(c=>c.id===result.id) ? <span className="subtle">{statusText[state.connections.find(c=>c.id===result.id)!.status]}</span>
              : <Button onClick={()=>act(result,'request','Freundschaftsanfrage gesendet.')} disabled={busy}>Anfrage senden</Button>}
            <Button onClick={()=>{act(result,'block','Person blockiert.');setResult(null);setLooked(false);}} disabled={busy}>Blockieren</Button>
          </div>}
        </Panel>
        <Panel title={'Anfragen'+(incoming.length?' ('+incoming.length+' neu)':'')}>
          {!incoming.length&&!outgoing.length?<p className="subtle">Keine offenen Anfragen.</p>:showContacts([...incoming,...outgoing])}
        </Panel>
        <Panel title={'Freundesliste ('+friends.length+')'}>
          {friends.length?showContacts(friends):<p className="subtle">Noch keine bestätigten Freunde.</p>}
          {state.blocks.length>0&&<details><summary>Blockierte Personen ({state.blocks.length})</summary><div className="space-y-2 mt-2">
            {state.blocks.map(x=><div key={x.id} className="panel2 flex justify-between items-center gap-2"><ProfileBadge person={x}/><Button disabled={busy} onClick={()=>act(x,'unblock','Blockierung aufgehoben.')}>Entblocken</Button></div>)}
          </div></details>}
        </Panel>
        <Panel title="Welche Bestleistungen teile ich?">
          <p className="subtle">Standardmäßig ist nichts freigegeben. Nur bestätigte Freunde sehen Rekorde ausdrücklich freigegebener Übungen. Pro Übung werden höchstens zwei Tagesbestleistungen mit Gewicht, Wiederholungen und Datum übertragen, ohne Uhrzeit oder Trainingsprotokoll.</p>
          {state.sharing.map(s=><div className="panel2 flex items-center justify-between gap-2" key={s.key}><span>{s.label}</span><Button disabled={busy}
            onClick={()=>void run(async()=>{await rpc('gym_pr_unshare',{p_key:s.key});const config=readDevice(user);writeDevice(user,{...config,shares:config.shares.filter(x=>x.key!==s.key)});},'Freigabe entfernt und veröffentlichte Rekorde gelöscht.')}>Freigabe stoppen</Button></div>)}
          {shareable.length>0?<form className="space-y-2" onSubmit={event=>{
            event.preventDefault();
            if(!candidate||!confirmed)return;
            void run(async()=>{
              const config=readDevice(user);
              const old=config.shares.find(s=>s.exerciseId===candidate.exerciseId && s.key!==candidate.key);
              await rpc('gym_pr_publish',{p_key:candidate.key,p_label:candidate.label,p_device:config.device,p_enable:true,p_records:recordsFor(sets,candidate.exerciseId,allowsZero(candidate.key))});
              if(old) await rpc('gym_pr_unshare',{p_key:old.key});
              writeDevice(user,{...config,shares:[...config.shares.filter(s=>s.exerciseId!==candidate.exerciseId && s.key!==candidate.key),candidate]});
              setConfirmed(false);
            },'Bestleistungen freigegeben.');
          }}>
            <label className="block">Übung<select className="field" required value={exerciseId} onChange={e=>{setExerciseId(e.target.value);setVariant('');setConfirmed(false);}}><option value="">Auswählen</option>{shareable.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
            <label className="block">Ausführung / Gerät<input className="field" required value={variant} maxLength={50} placeholder="z. B. flach mit Pause oder Gerätemodell" onChange={e=>{setVariant(e.target.value);setConfirmed(false);}}/></label>
            <label className="block">Gewichtsangabe in kg<select className="field" value={basis} onChange={e=>{setBasis(e.target.value);setConfirmed(false);}}><option value="total">Gesamtgewicht (z. B. Stange + Scheiben)</option><option value="per-implement">Gewicht je Hantel</option><option value="stack">Gewichtsstapel / Skala</option><option value="added">Zusatzgewicht ohne Körpergewicht</option></select></label>
            <p className="subtle">Für einen Vergleich müssen Übung, Gerät, Ausführung und Gewichtsbasis übereinstimmen. Bei gemischter Ausführung bitte künftig getrennte Übungen verwenden.</p>
            <label className="flex items-start gap-2"><input className="mt-1" type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>Alle Sätze dieser Übung nutzen dieselbe Variante und Gewichtsbasis. Rekorde dieses Geräts mit bestätigten Freunden teilen und bei Änderungen aktualisieren.</label>
            {!candidate&&selected&&variant&&<p className="subtle">Die Angaben zu Übung, Gerät oder Ausführung sind leer oder zu lang.</p>}
            {candidate&&state.sharing.some(s=>s.key===candidate.key)&&<p className="subtle">Erneutes Freigeben ersetzt den bisherigen geteilten Verlauf mit dem Verlauf dieses Geräts.</p>}
            <button className="btn-primary" disabled={!candidate||!confirmed||busy}>Bestleistungen freigeben</button>
          </form>:<p className="subtle">Sobald du einen Trainingssatz erfasst hast, kannst du passende Rekorde teilen.</p>}
        </Panel>
        <Leaderboard records={records} myId={user.id} friends={friends}/>
      </>}
    </>}
  </div>;
}
