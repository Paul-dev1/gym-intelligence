import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { CalendarDays, ChevronLeft, ChevronRight, Plus, ScanBarcode, Search as SearchIcon, Star } from 'lucide-react';
import { db, uid } from '../../lib/db';
import BarcodeCamera, { cameraSupported } from './BarcodeCamera';
import { barcodeIsValid, getFoodByBarcode, searchFood, type ProductHit } from './openfoodfacts';
import { availableUnits, averagedDaily, blankNutrients, copyEntries, dateFromDay, localDay, moveDay, parseNumber, periodDays, scaleNutrients, summarize, type Summary } from './model';
import { isFood, isFoodEntry, isNutritionGoal, isRecipe, mealLabels, meals, nutrientKeys, nutrientLabels, unitLabels, type Food, type FoodEntry, type Meal, type Nutrient, type NutritionGoal, type Recipe, type Unit } from './types';

const fmt = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 1});
const displayDay = (day: string) => dateFromDay(day).toLocaleDateString('de-DE', {day:'2-digit', month:'2-digit', year:'numeric'});
const shortDay = (day: string) => dateFromDay(day).toLocaleDateString('de-DE', {day:'2-digit', month:'2-digit'});
const unitFor = (key: Nutrient) => key === 'kcal' ? 'kcal' : 'g';
const today = () => localDay();
const dateSupported = (day: string) => /^\d{4}-\d{2}-\d{2}$/.test(day) && localDay(dateFromDay(day)) === day;
function errorText(err: unknown) {
  if (err instanceof TypeError || err instanceof DOMException && err.name === 'AbortError') return 'Online-Suche gerade nicht erreichbar. Die manuelle Eingabe bleibt verfügbar.';
  if (err instanceof Error && /^(Open Food Facts|Bitte warte|Gib mindestens|Der Barcode)/.test(err.message)) return err.message;
  return 'Das hat nicht geklappt. Prüfe den freien Gerätespeicher und versuche es noch einmal.';
}
function totalText(row: Summary[Nutrient], key: Nutrient) {
  return row.unknown && !row.known ? 'Unbekannt' : `${row.unknown ? 'Mind. ' : ''}${fmt.format(row.value)} ${unitFor(key)}`;
}

export default function Nutrition() {
  const [day, setDay] = useState(today);
  const [mode, setMode] = useState<'journal' | 'foods' | 'stats'>('journal');
  const [calendar, setCalendar] = useState(false);
  const [showGoal, setShowGoal] = useState(false);
  const [meal, setMeal] = useState<Meal>('breakfast');
  const [selected, setSelected] = useState<Food>();
  const [editing, setEditing] = useState<FoodEntry>();
  const [status, setStatus] = useState('');
  const entries = useLiveQuery(() => db.foodEntries.where('day').equals(day).toArray(), [day]);
  const allFoods = useLiveQuery(() => db.foods.toArray(), [], []);
  const recipes = useLiveQuery(() => db.recipes.orderBy('name').toArray(), [], []);
  const goal = useLiveQuery(() => db.nutritionGoals.get('default'));
  const [entryRecipe, setEntryRecipe] = useState<Recipe>();
  const entryPanel = useRef<HTMLDivElement>(null);
  useEffect(() => { if (selected || entryRecipe) entryPanel.current?.scrollIntoView?.({block:'start'}); }, [selected, entryRecipe, editing]);
  const summary = summarize(entries ?? []);
  const pickFood = (food: Food) => { setSelected(food); setEditing(undefined); setEntryRecipe(undefined); };
  const cancel = () => { setSelected(undefined); setEditing(undefined); setEntryRecipe(undefined); };
  function chooseDay(value: string) {
    if (!dateSupported(value)) return;
    setDay(value); cancel();
  }
  async function action(run: () => Promise<void>, success?: string) {
    try { setStatus(''); await run(); if (success) setStatus(success); }
    catch (err) { setStatus(errorText(err)); }
  }
  const addEntry = (amount: number, unit: Unit, target: Meal) => {
    if (!selected) return;
    const entry: FoodEntry = { food:selected, amount, unit, day, meal:target, id:editing?.id ?? uid(), group: editing?.meal === target ? editing?.group : undefined };
    if (!isFoodEntry(entry)) { setStatus('Prüfe die Menge und Einheit.'); return; }
    void action(async () => {
      await db.transaction('rw', db.foodEntries, db.foods, async () => {
        await db.foodEntries.put(entry);
        // Editing a historical snapshot must not recreate a removed product or overwrite a revised product.
        const current = await db.foods.get(selected.id);
        if (current) await db.foods.update(selected.id, {lastUsedAt: Date.now()});
        else if (!editing) await db.foods.put({...selected,lastUsedAt:Date.now()});
      });
      setMeal(target); cancel(); setMode('journal');
    }, 'Eintrag gespeichert.');
  };
  return <section className="space-y-4" aria-label="Ernährung">
    <div><p className="tiny text-accent">Dein Tagebuch</p><h2 className="heading">Ernährung</h2><p className="subtle">Deine Einträge bleiben auf diesem Gerät. Nur bei der Online-Suche werden der Suchbegriff oder Barcode an Open Food Facts gesendet.</p></div>
    <div className="flex flex-wrap gap-2" aria-label="Ernährungsansichten">
      <button type="button" className={mode==='journal'?'btn-primary':'btn-muted'} aria-pressed={mode==='journal'} onClick={()=>{setMode('journal');cancel();}}>Tagebuch</button>
      <button type="button" className={mode==='foods'?'btn-primary':'btn-muted'} aria-pressed={mode==='foods'} onClick={()=>{setMode('foods');cancel();}}>Lebensmittel</button>
      <button type="button" className={mode==='stats'?'btn-primary':'btn-muted'} aria-pressed={mode==='stats'} onClick={()=>{setMode('stats');cancel();}}>Statistik</button>
    </div>
    {status && <p role="status" className="panel2">{status}</p>}
    {(mode!=='foods' || selected || entryRecipe) && <DateControls day={day} choose={chooseDay} calendar={calendar} toggle={()=>setCalendar(x=>!x)} />}
    {mode==='journal' && <>
      <div className="panel space-y-3">
        <h3 className="heading">Tagesübersicht</h3>
        <SummaryGrid summary={summary}/>
        {goal && <div>
          <p className="subtle">{totalText(summary.kcal,'kcal')} erfasst / {fmt.format(goal.kcal)} kcal Ziel</p>
          <progress className="w-full accent-accent" aria-label="Erfasste Kalorien im Verhältnis zum Ziel" max={goal.kcal} value={Math.min(summary.kcal.value,goal.kcal)} />
        </div>}
        <button type="button" className="btn-muted" aria-expanded={showGoal} onClick={()=>setShowGoal(x=>!x)}>{goal?'Ziel ändern':'Optionales Kalorienziel'}</button>
        {showGoal && <GoalForm goal={goal} save={(value)=>{void action(async()=>{if (value) await db.nutritionGoals.put(value); else await db.nutritionGoals.delete('default'); setShowGoal(false);}, 'Ziel aktualisiert.');}} />}
      </div>
      {(selected || entryRecipe) && <div className="panel scroll-mt-24" ref={entryPanel}>
       {selected && <EntryForm key={editing?.id ?? selected.id} food={selected} entry={editing} meal={meal} cancel={cancel} save={addEntry} />}
       {entryRecipe && <RecipeEntry key={entryRecipe.id} recipe={entryRecipe} meal={meal} cancel={cancel} save={(target, multiplier)=>void action(async()=>{
         const rows = copyEntries(entryRecipe.ingredients.map(ingredient=>({...ingredient, amount: ingredient.amount * multiplier})),day,target,uid,entryRecipe.name);
         if (!rows.every(isFoodEntry)) { setStatus('Die gewählte Menge ist zu groß.'); return; }
         await db.foodEntries.bulkAdd(rows); setMeal(target); cancel(); setMode('journal');
       },'Rezept eingetragen.')} />}
      </div>}
      {entries === undefined ? <p role="status" className="subtle">Einträge werden geladen.</p> : meals.map(target => <MealCard key={target} meal={target} entries={entries.filter(e=>e.meal===target)} day={day}
        add={()=>{setMeal(target);setMode('foods');cancel();}}
        edit={entry=>{setMeal(entry.meal);setSelected(entry.food);setEditing(entry);setEntryRecipe(undefined);}}
        remove={entry=>void action(async()=>{await db.foodEntries.delete(entry.id); if (editing?.id===entry.id) cancel();}, 'Eintrag gelöscht.')}
        copy={(rows, destination)=>void action(async()=>{await db.foodEntries.bulkAdd(rows.map(row=>({...row, day:destination, id:uid()})));},`Mahlzeit nach ${displayDay(destination)} kopiert.`)}
        combine={(rows, name, createRecipe)=>void action(async()=>{
          await db.transaction('rw',db.recipes,db.foodEntries,async()=>{
            if (createRecipe) {
              const recipe: Recipe = {id:uid(), name, ingredients:rows.map(({food, amount, unit})=>({food,amount,unit}))};
              if (!isRecipe(recipe)) throw new Error('Ungültiges Rezept');
              await db.recipes.add(recipe);
            }
            await db.foodEntries.bulkPut(rows.map(row=>({...row,group:name})));
          });
        }, createRecipe?'Mahlzeit zusammengefasst und Rezept gespeichert.':'Mahlzeit zusammengefasst.')}
      />)}
    </>}
    {mode==='foods' && <FoodCatalog foods={allFoods} recipes={recipes} choose={food=>{pickFood(food);setMode('journal');}} chooseRecipe={recipe=>{cancel();setEntryRecipe(recipe);setMode('journal');}}
      remove={food=>action(async()=>{await db.foods.delete(food.id);},'Lebensmittel aus der Auswahl gelöscht. Das Tagebuch bleibt unverändert.')}
      favorite={food=>void action(async()=>{await db.foods.update(food.id,{favorite:food.favorite ? 0 : 1});})}
      removeRecipe={recipe=>void action(async()=>{await db.recipes.delete(recipe.id);},'Rezept gelöscht.')} />}
    {mode==='stats' && <NutritionStats day={day}/>}
  </section>;
}

function SummaryGrid({summary}: {summary: Summary}) {
  return <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{nutrientKeys.map(key=><div key={key} className="panel2">
    <p className="tiny tracking-normal">{nutrientLabels[key]}</p>
    <p className="font-bold">{totalText(summary[key],key)}</p>
    {summary[key].unknown>0 && <p className="text-xs text-subdued">{summary[key].unknown} Einträge ohne Angabe</p>}
  </div>)}</div>;
}

function DateControls({day,choose,calendar,toggle}:{day:string;choose:(day:string)=>void;calendar:boolean;toggle:()=>void}) {
  const [calendarMonth,setCalendarMonth]=useState(day.slice(0,7));
  const monthDay=calendarMonth+'-01';
  return <div className="panel space-y-2">
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className="btn-muted !px-2" aria-label="Vorheriger Tag" onClick={()=>choose(moveDay(day,-1))}><ChevronLeft size={18}/></button>
      <input className="field-sm max-w-full" type="date" aria-label="Tag im Ernährungstagebuch" value={day} onChange={event=>choose(event.target.value)}/>
      <button type="button" className="btn-muted !px-2" aria-label="Nächster Tag" onClick={()=>choose(moveDay(day,1))}><ChevronRight size={18}/></button>
      <button type="button" className="btn-muted !px-2" aria-expanded={calendar} onClick={()=>{setCalendarMonth(day.slice(0,7));toggle();}}><CalendarDays size={18}/> Kalender</button>
      {day!==today() && <button type="button" className="btn-plain !px-2" onClick={()=>choose(today())}>Heute</button>}
    </div>
    {calendar&&<div className="max-w-sm">
      <div className="flex justify-between items-center py-2">
        <button aria-label="Vorheriger Monat" className="btn-muted !p-2" type="button" onClick={()=>setCalendarMonth(moveDay(monthDay,-1).slice(0,7))}><ChevronLeft size={16}/></button>
        <p className="font-bold">{dateFromDay(monthDay).toLocaleDateString('de-DE',{month:'long',year:'numeric'})}</p>
        <button aria-label="Nächster Monat" className="btn-muted !p-2" type="button" onClick={()=>setCalendarMonth(moveDay(monthDay,32).slice(0,7))}><ChevronRight size={16}/></button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {['Mo','Di','Mi','Do','Fr','Sa','So'].map(x=><span key={x} className="text-center text-sm text-subdued">{x}</span>)}
        {Array.from({length:(dateFromDay(monthDay).getDay()+6)%7},(_,i)=><span key={i}/>)}
        {periodDays(monthDay,'month').map(x=><button type="button" aria-pressed={x===day} key={x} aria-label={displayDay(x)} className={`rounded-lg text-sm min-h-9 ${x===day?'bg-accent text-accent-ink':'bg-panel2 hover:bg-line'}`} onClick={()=>{choose(x);toggle();}}>{Number(x.slice(8))}</button>)}
      </div>
    </div>}
  </div>;
}

function GoalForm({goal,save}:{goal?:NutritionGoal;save:(value:NutritionGoal|null)=>void}) {
  const [text,setText]=useState(goal?String(goal.kcal):'');
  const value = {id:'default', kcal:parseNumber(text)} as const;
  const valid = isNutritionGoal(value);
  return <form className="flex flex-wrap items-end gap-2" onSubmit={e=>{e.preventDefault();if(valid)save(value);}}>
    <label className="grid gap-1">Eigenes Kalorienziel (kcal)<input className="field" inputMode="decimal" value={text} onChange={e=>setText(e.target.value)}/></label>
    <button className="btn-primary" disabled={!valid}>Speichern</button>
    {goal&&<button className="btn-muted" type="button" onClick={()=>save(null)}>Ziel entfernen</button>}
  </form>;
}

function MealSelect({meal,change}:{meal:Meal;change:(meal:Meal)=>void}) {
  return <label className="grid gap-1">Mahlzeit<select className="field" aria-label="Mahlzeit" value={meal} onChange={e=>change(e.target.value as Meal)}>{meals.map(x=><option key={x} value={x}>{mealLabels[x]}</option>)}</select></label>;
}

function EntryForm({food,entry,meal,cancel,save}: {food:Food;entry?:FoodEntry;meal:Meal;cancel:()=>void;save:(amount:number,unit:Unit,meal:Meal)=>void}) {
  const [text,setText]=useState(entry ? String(entry.amount) : food.basis==='portion'?'1':'100');
  const [unit,setUnit]=useState(entry?.unit ?? food.basis);
  const [target,setTarget]=useState(meal);
  const amount=parseNumber(text);
  const valid=amount!==null && amount>=0.001 && amount<=100000;
  const preview=valid?scaleNutrients({food,amount,unit}):blankNutrients();
  return <form className="space-y-3" onSubmit={e=>{e.preventDefault();if(valid)save(amount,unit,target);}}>
    <h3 className="heading">{entry?'Eintrag bearbeiten':'Lebensmittel eintragen'}</h3>
    <p className="font-bold">{food.name}</p>
    <div className="grid grid-cols-2 gap-2">
      <label className="grid gap-1">Menge<input inputMode="decimal" className="field" value={text} onChange={e=>setText(e.target.value)}/></label>
      <label className="grid gap-1">Einheit<select className="field" aria-label="Einheit" value={unit} onChange={e=>setUnit(e.target.value as Unit)}>{availableUnits(food).map(x=><option key={x} value={x}>{unitLabels[x]}</option>)}</select></label>
    </div>
    {food.portionSize && <p className="subtle">Eine Portion: {fmt.format(food.portionSize)} {food.basis}</p>}
    <MealSelect meal={target} change={setTarget}/>
    <p className="subtle">{nutrientKeys.map(key=>`${nutrientLabels[key]}: ${preview[key]===null?'unbekannt':fmt.format(preview[key])+' '+unitFor(key)}`).join(' · ')}</p>
    <div className="flex flex-wrap gap-2"><button className="btn-primary" disabled={!valid}>Eintrag speichern</button><button type="button" className="btn-muted" onClick={cancel}>Abbrechen</button></div>
  </form>;
}

function RecipeEntry({recipe,meal,cancel,save}:{recipe:Recipe;meal:Meal;cancel:()=>void;save:(meal:Meal,multiplier:number)=>void}) {
  const [target,setTarget]=useState(meal);
  const [multiplier,setMultiplier]=useState('1');
  const amount=parseNumber(multiplier);
  const valid=amount!==null && amount>0 && recipe.ingredients.every(row=>row.amount*amount>=0.001 && row.amount*amount<=100000);
  return <form className="space-y-3" onSubmit={e=>{e.preventDefault();if(valid)save(target,amount);}}>
    <h3 className="heading">{recipe.name} eintragen</h3>
    <p className="subtle">{recipe.ingredients.map(row=>row.food.name).join(', ')}</p>
    <MealSelect meal={target} change={setTarget}/>
    <label className="grid gap-1">Rezeptmenge (1 = wie gespeichert)<input className="field" inputMode="decimal" value={multiplier} onChange={e=>setMultiplier(e.target.value)}/></label>
    <div className="flex flex-wrap gap-2"><button className="btn-primary" disabled={!valid}>Rezept eintragen</button><button className="btn-muted" type="button" onClick={cancel}>Abbrechen</button></div>
  </form>;
}

function MealCard({meal,entries,day,add,edit,remove,copy,combine}:{meal:Meal;entries:FoodEntry[];day:string;add:()=>void;edit:(entry:FoodEntry)=>void;remove:(entry:FoodEntry)=>void;copy:(rows:FoodEntry[],day:string)=>void;combine:(rows:FoodEntry[],name:string,recipe:boolean)=>void}) {
  const [open,setOpen]=useState<'copy'|'group'|null>(null);
  const [target,setTarget]=useState('');
  const [name,setName]=useState('');
  const [asRecipe,setAsRecipe]=useState(true);
  const [excluded,setExcluded]=useState<string[]>([]);
  const groups = new Map<string, FoodEntry[]>();
  for (const entry of entries) {
    const name=entry.group ?? '';
    groups.set(name,[...(groups.get(name)??[]),entry]);
  }
  const selected = entries.filter(row=>!excluded.includes(row.id));
  const close=()=>{setOpen(null);setTarget('');setName('');setExcluded([]);};
  return <article className="panel space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div><h3 className="font-bold">{mealLabels[meal]}</h3><p className="subtle">{totalText(summarize(entries).kcal,'kcal')}</p></div>
      <button className="btn-muted !p-2" type="button" onClick={add}><Plus size={16}/> <span>Hinzufügen</span><span className="sr-only"> zu {mealLabels[meal]}</span></button>
    </div>
    {[...groups].map(([group,rows])=><div className={group?'panel2 space-y-2':'space-y-2'} key={group}>
      {group&&<p className="font-semibold">{group}</p>}
      {rows.map(entry=><div className="flex flex-wrap gap-1 justify-between items-center" key={entry.id}>
        <div className="min-w-0 break-words"><span>{entry.food.name}</span> <span className="subtle">{fmt.format(entry.amount)} {unitLabels[entry.unit]} · {totalText(summarize([entry]).kcal,'kcal')}</span></div>
        <div><button type="button" className="btn-plain !p-2" onClick={()=>edit(entry)}>Bearbeiten</button><button type="button" className="btn-plain !p-2" onClick={()=>{if(window.confirm(`Eintrag „${entry.food.name}“ löschen?`))remove(entry);}}>Löschen</button></div>
      </div>)}
    </div>)}
    {!!entries.length && <div className="flex flex-wrap gap-2"><button className="btn-muted !p-2" type="button" onClick={()=>{close();setOpen('copy');}}>Mahlzeit kopieren</button><button className="btn-muted !p-2" type="button" onClick={()=>{close();setOpen('group');}}>Gruppieren / als Rezept speichern</button></div>}
    {open==='copy' && <form className="panel2 space-y-2" onSubmit={e=>{e.preventDefault();if(dateSupported(target)&&target!==day){copy(entries,target);close();}}}>
       <label className="grid gap-1">Zieldatum<input className="field" type="date" value={target} onChange={e=>setTarget(e.target.value)} required/></label>
       <button className="btn-primary mr-2" disabled={!dateSupported(target)||target===day}>Kopieren</button><button type="button" className="btn-muted" onClick={close}>Abbrechen</button>
    </form>}
    {open==='group' && <form className="panel2 space-y-2" onSubmit={e=>{e.preventDefault();if(name.trim()&&selected.length){combine(selected,name.trim(),asRecipe);close();}}}>
       <label className="grid gap-1">Name<input className="field" value={name} onChange={e=>setName(e.target.value)} maxLength={120} required /></label>
       <fieldset><legend className="subtle">Zutaten auswählen</legend>
       {entries.map(row=><label key={row.id} className="block"><input type="checkbox" checked={!excluded.includes(row.id)} onChange={e=>setExcluded(e.target.checked?excluded.filter(x=>x!==row.id):[...excluded,row.id])}/> {row.food.name} ({fmt.format(row.amount)} {unitLabels[row.unit]})</label>)}
       </fieldset>
       <label className="block"><input type="checkbox" checked={asRecipe} onChange={e=>setAsRecipe(e.target.checked)}/> Auch als wiederverwendbares Rezept speichern</label>
       <button className="btn-primary mr-2" disabled={!name.trim()||!selected.length||(asRecipe&&selected.length>200)}>Speichern</button><button type="button" className="btn-muted" onClick={close}>Abbrechen</button>
    </form>}
  </article>;
}

function FoodCatalog({foods,recipes,choose,chooseRecipe,remove,favorite,removeRecipe}:{foods:Food[];recipes:Recipe[];choose:(food:Food)=>void;chooseRecipe:(recipe:Recipe)=>void;remove:(food:Food)=>Promise<void>;favorite:(food:Food)=>void;removeRecipe:(recipe:Recipe)=>void}) {
  const [query,setQuery]=useState('');
  const [barcode,setBarcode]=useState('');
  const [scanner,setScanner]=useState(false);
  const [form,setForm]=useState<Food|null>(null);
  const [hits,setHits]=useState<ProductHit[]>();
  const [status,setStatus]=useState('');
  const [busy,setBusy]=useState(false);
  const [filter,setFilter]=useState<'all' | 'favorite' | 'recent'>('all');
  const filtered=foods.filter(food=>food.name.toLocaleLowerCase('de-DE').includes(query.trim().toLocaleLowerCase('de-DE')) && (filter==='all'||filter==='favorite'&&food.favorite||filter==='recent'&&food.lastUsedAt));
  filtered.sort(filter==='recent'?(a,b)=>(b.lastUsedAt??0)-(a.lastUsedAt??0):(a,b)=>a.name.localeCompare(b.name,'de'));
  async function online(fn:()=>Promise<void>) {
    if (busy) return;
    try{setBusy(true);setStatus('');await fn();}
    catch(error){setStatus(errorText(error));}
    finally{setBusy(false);}
  }
  async function lookup(code:string) {
    if(!barcodeIsValid(code)){setStatus('Der Barcode muss aus 4 bis 20 Ziffern bestehen.');return;}
    const cached=foods.find(food=>food.barcode===code);
    if(cached){setForm(cached);return;}
    await online(async()=>{
       const food=await getFoodByBarcode(code);
       if(food)setForm(food);
       else setStatus('Nicht in Open Food Facts gefunden. Du kannst das Lebensmittel manuell anlegen.');
    });
  }
  function newFood() {
    return {id:uid(),name:query.trim().slice(0,120),favorite:0,basis:'g',source:'manual',nutrients:blankNutrients(),...(barcodeIsValid(barcode.trim())?{barcode:barcode.trim()}: {})} as const satisfies Food;
  }
  function submitSearch(e:FormEvent) {
    e.preventDefault();
    void online(async()=>setHits(await searchFood(query)));
  }
  return <div className="space-y-4">
    <div className="panel space-y-3">
      <h3 className="heading">Lebensmittel finden</h3>
      <form className="space-y-2" onSubmit={submitSearch}>
        <label className="grid gap-1">Name<input className="field" placeholder="Lokal suchen oder online nachschlagen" value={query} maxLength={100} onChange={e=>{setQuery(e.target.value);setHits(undefined);}}/></label>
        <button className="btn-muted mr-2" disabled={busy||query.trim().length<2}><SearchIcon size={16}/> Online suchen</button>
        <button type="button" className="btn-primary" onClick={()=>setForm(newFood())}><Plus size={16}/> Manuell anlegen</button>
      </form>
      <form onSubmit={e=>{e.preventDefault();void lookup(barcode.trim());}} className="space-y-2">
        <label className="grid gap-1">Barcode<input className="field" inputMode="numeric" value={barcode} onChange={e=>setBarcode(e.target.value.replace(/\D/g,'').slice(0,20))}/></label>
        <button className="btn-muted mr-2" disabled={busy||!barcodeIsValid(barcode)}>Barcode nachschlagen</button>
        {cameraSupported() && <button className="btn-muted" type="button" onClick={()=>setScanner(x=>!x)}><ScanBarcode size={16}/> Barcode scannen</button>}
      </form>
      {scanner&&<BarcodeCamera onRead={code=>{setBarcode(code);setScanner(false);}} onClose={()=>setScanner(false)}/>}
      {busy&&<p role="status" className="subtle">Open Food Facts wird abgefragt.</p>}
      {status&&<p role="status">{status}</p>}
      {hits&&<div className="space-y-2">
        <p className="font-semibold">Online-Ergebnisse</p>
        {!hits.length&&<p className="subtle">Keine passenden Ergebnisse. Du kannst das Lebensmittel manuell anlegen.</p>}
        {hits.map(hit=><button className="btn-muted w-full justify-start text-left" key={hit.code} type="button" disabled={busy} onClick={()=>{setBarcode(hit.code);void lookup(hit.code);}}>{hit.name} · {hit.code}</button>)}
      </div>}
      <p className="subtle">Datenbank: <a className="underline" href="https://world.openfoodfacts.org/" target="_blank" rel="noreferrer">Open Food Facts</a> (<a className="underline" href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">ODbL</a>). Vergleiche Online-Angaben mit dem Etikett.</p>
    </div>
    {form&&<FoodForm key={form.id} value={form} existing={foods.some(x=>x.id===form.id)} cancel={()=>setForm(null)} submit={async (food,add)=>{
      // Only save once validated; on failed local write, keep the form open.
      try { await db.foods.put(food); }
      catch (error) { setStatus(errorText(error)); return; }
      setForm(null);
      if(add)choose(food);
      else setStatus('Lebensmittel gespeichert.');
    }}/>}
    <div className="panel space-y-3">
      <h3 className="heading">Lokal gespeichert</h3>
      <div className="flex flex-wrap gap-2">
        {([['all','Alle'],['favorite','Favoriten'],['recent','Zuletzt verwendet']] as const).map(([id,label])=><button key={id} type="button" className={filter===id?'btn-primary !p-2':'btn-muted !p-2'} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label}</button>)}
      </div>
      {!filtered.length&&<p className="subtle">Keine passenden gespeicherten Lebensmittel.</p>}
      {filtered.map(food=><div key={food.id} className="panel2 space-y-1">
        <p className="font-bold break-words">{food.name}</p>
        <p className="subtle">{food.nutrients.kcal===null?'Kalorien unbekannt':`${fmt.format(food.nutrients.kcal)} kcal`} / {food.basis==='portion'?'Portion':`100 ${food.basis}`}</p>
        <div className="flex flex-wrap gap-1">
          <button type="button" className="btn-primary !p-2" onClick={()=>choose(food)}>Eintragen</button>
          <button type="button" className="btn-muted !p-2" aria-label={`Favorit: ${food.name}`} aria-pressed={!!food.favorite} onClick={()=>favorite(food)}><Star size={16} fill={food.favorite?'currentColor':'none'}/></button>
          <button type="button" className="btn-plain !p-2" onClick={()=>setForm(food)}>Bearbeiten</button>
          <button type="button" className="btn-plain !p-2" onClick={()=>{if(window.confirm(`„${food.name}“ aus der Liste entfernen? Bestehende Einträge bleiben erhalten.`))void remove(food);}}>Löschen</button>
        </div>
      </div>)}
    </div>
    <div className="panel space-y-3">
      <h3 className="heading">Rezepte</h3>
      <p className="subtle">Lege Zutaten im Tagebuch an und speichere sie unter „Gruppieren / als Rezept speichern“ für später.</p>
      {recipes.map(recipe=><div key={recipe.id} className="panel2 space-y-1">
        <p className="font-bold">{recipe.name}</p>
        <p className="subtle">{recipe.ingredients.map(ingredient=>ingredient.food.name).join(', ')}</p>
        <button type="button" className="btn-primary !p-2 mr-2" onClick={()=>chooseRecipe(recipe)}>Rezept eintragen</button>
        <button type="button" className="btn-plain !p-2" onClick={()=>{if(window.confirm(`Rezept „${recipe.name}“ löschen?`))removeRecipe(recipe);}}>Löschen</button>
      </div>)}
    </div>
  </div>;
}

function FoodForm({value,existing,cancel,submit}:{value:Food;existing:boolean;cancel:()=>void;submit:(value:Food,add:boolean)=>Promise<void>}) {
  const [name,setName]=useState(value.name);
  const [basis,setBasis]=useState(value.basis);
  const [portion,setPortion]=useState(value.portionSize===undefined?'':String(value.portionSize));
  const [fields,setFields]=useState(Object.fromEntries(nutrientKeys.map(key=>[key,value.nutrients[key]===null?'':String(value.nutrients[key])])) as Record<Nutrient,string>);
  const [busy,setBusy]=useState(false);
  const nutrients=Object.fromEntries(nutrientKeys.map(key=>[key,parseNumber(fields[key])])) as Food['nutrients'];
  const food:Food={...value,name:name.trim(),basis,portionSize:basis==='portion'?undefined:parseNumber(portion)??undefined,nutrients};
  const valid=isFood(food)&&nutrientKeys.every(key=>fields[key].trim()===''||nutrients[key]!==null)&&(basis==='portion'||portion.trim()===''||food.portionSize!==undefined);
  async function apply(add:boolean){if(!valid||busy)return;setBusy(true);try{await submit(food,add);}finally{setBusy(false);}}
  return <form className="panel space-y-3" onSubmit={e=>{e.preventDefault();void apply(false);}}>
    <h3 className="heading">{existing?'Lebensmittel bearbeiten':'Lebensmittel anlegen'}</h3>
    {value.source==='openfoodfacts'&&<p className="subtle">Aus Open Food Facts. Prüfe Bezugsmenge und Nährwerte auf dem Etikett. Änderungen bleiben lokal.</p>}
    <label className="grid gap-1">Lebensmittelname<input className="field" value={name} onChange={e=>setName(e.target.value)} maxLength={180} required /></label>
    <label className="grid gap-1">Nährwerte je
      <select className="field" aria-label="Nährwerte je" value={basis} onChange={e=>{setBasis(e.target.value as Unit);setPortion('');}}>
        <option value="g">100 Gramm</option><option value="ml">100 Milliliter</option><option value="portion">Portion</option>
      </select>
    </label>
    {basis!=='portion'&&<label className="grid gap-1">Portionsgröße in {basis} (optional)<input className="field" inputMode="decimal" value={portion} onChange={e=>setPortion(e.target.value)} /></label>}
    <p className="subtle">Lass fehlende Werte leer. Sie werden als unbekannt gespeichert, nicht als Null.</p>
    <div className="grid grid-cols-2 gap-3">
      {nutrientKeys.map(key=><label key={key} className="grid gap-1">{nutrientLabels[key]} ({unitFor(key)})<input className="field" inputMode="decimal" value={fields[key]} onChange={e=>setFields({...fields,[key]:e.target.value})}/></label>)}
    </div>
    <div className="flex flex-wrap gap-2">
      <button className="btn-primary" disabled={!valid||busy}>Speichern</button>
      <button type="button" className="btn-muted" disabled={!valid||busy} onClick={()=>void apply(true)}>Speichern und eintragen</button>
      <button type="button" className="btn-plain" onClick={cancel}>Abbrechen</button>
    </div>
  </form>;
}

function NutritionStats({day}:{day:string}) {
  const [period,setPeriod]=useState<'day'|'week'|'month'>('week');
  const [trend,setTrend]=useState<'30'|'90'|'365'>('30');
  const [key,setKey]=useState<Nutrient>('kcal');
  const [selected,setSelected]=useState<string>();
  const days=periodDays(day,period);
  const longDays=Array.from({length:Number(trend)},(_,i)=>moveDay(day,i+1-Number(trend)));
  const from=longDays[0]<days[0]?longDays[0]:days[0];
  const end=days[days.length-1];
  const until=end>day?end:day;
  const entries=useLiveQuery(()=>db.foodEntries.where('day').between(from,until,true,true).toArray(),[from,until],[]);
  const byDay=new Map<string,FoodEntry[]>();
  for (const entry of entries) {
    const rows=byDay.get(entry.day)??[];
    rows.push(entry);
    byDay.set(entry.day,rows);
  }
  const summaries=days.map(x=>summarize(byDay.get(x)??[]));
  const graph=longDays.map(x=>{
    const row=summarize(byDay.get(x)??[])[key];
    return {day:x,value:row.unknown||!row.known?null:row.value};
  });
  const chosen=graph.find(point=>point.day===selected);
  const known=graph.filter(point=>point.value!==null);
  const max=Math.max(1,...known.map(point=>point.value!));
  const svgWidth = 720;
  const svgHeight = 155;
  const coords=(index:number,value:number)=>({x:8+index*(svgWidth-16)/(graph.length-1),y:8+(1-value/max)*(svgHeight-16)});
  const lines=graph.flatMap((point,index)=>{
    const prior=graph[index-1];
    if(point.value===null||prior?.value==null)return [];
    const a=coords(index-1,prior.value),b=coords(index,point.value);
    return [<line key={point.day} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" strokeWidth="2"/>];
  });
  return <div className="space-y-4">
    <div className="panel space-y-3">
      <h3 className="heading">Ernährungsstatistik</h3>
      <div className="flex flex-wrap gap-2">
        {([['day','Tag'],['week','Woche'],['month','Monat']] as const).map(([id,label])=><button key={id} type="button" className={id===period?'btn-primary':'btn-muted'} aria-pressed={id===period} onClick={()=>setPeriod(id)}>{label}</button>)}
      </div>
      <p className="subtle">{displayDay(days[0])}{days.length>1?` bis ${displayDay(end)}`:''}</p>
      <SummaryGrid summary={summarize(entries.filter(row=>row.day>=days[0]&&row.day<=end))}/>
      <h4 className="font-bold">Durchschnitt pro Tag</h4>
      <p className="subtle">Für jeden Wert zählen nur Tage mit Einträgen und vollständigen Angaben zu diesem Wert.</p>
      <div className="grid grid-cols-2 gap-2">{nutrientKeys.map(nutrient=>{
        const stat=averagedDaily(summaries,nutrient);
        return <div className="panel2" key={nutrient}><p>{nutrientLabels[nutrient]}</p><p className="font-bold">{stat.value===null?'Keine vollständigen Tage':`${fmt.format(stat.value)} ${unitFor(nutrient)}`}</p><p className="subtle">{stat.days} von {days.length} Tagen</p></div>;
      })}</div>
    </div>
    <div className="panel space-y-3">
      <h3 className="heading">Verlauf</h3>
      <div className="grid grid-cols-2 gap-2">
        <label className="grid gap-1">Wert<select className="field" value={key} onChange={e=>setKey(e.target.value as Nutrient)}>{nutrientKeys.map(k=><option key={k} value={k}>{nutrientLabels[k]}</option>)}</select></label>
        <label className="grid gap-1">Zeitraum<select className="field" value={trend} onChange={e=>setTrend(e.target.value as typeof trend)}><option value="30">30 Tage</option><option value="90">90 Tage</option><option value="365">1 Jahr</option></select></label>
      </div>
      {!known.length?<p className="subtle">Keine Tage mit vollständigen Angaben zu diesem Wert im Zeitraum.</p>:<>
        <div className="panel2 text-accent">
          <svg width="100%" viewBox={`0 0 ${svgWidth} ${svgHeight}`} role="img" aria-label={`Verlauf: ${nutrientLabels[key]} über ${trend} Tage`}>
            {lines}
            {graph.map((point,index)=>{if(point.value===null)return null;const p=coords(index,point.value);return <circle key={point.day} cx={p.x} cy={p.y} r={point.day===selected?5:3} fill="currentColor"><title>{displayDay(point.day)}: {fmt.format(point.value)} {unitFor(key)}</title></circle>;})}
          </svg>
          <div className="flex justify-between subtle"><span>{shortDay(longDays[0])}</span><span>{shortDay(day)}</span></div>
        </div>
        <label className="grid gap-1">Wert an einem Tag ansehen<select className="field" value={chosen?.value==null?'':selected} onChange={e=>setSelected(e.target.value)}>
          <option value="">Tag auswählen</option>{known.map(point=><option key={point.day} value={point.day}>{displayDay(point.day)}</option>)}
        </select></label>
        {chosen?.value!=null&&<p>{displayDay(chosen.day)}: {fmt.format(chosen.value)} {unitFor(key)}</p>}
      </>}
      <p className="subtle">Fehlende oder unvollständige Tage sind Lücken, keine Nullwerte.</p>
    </div>
  </div>;
}
