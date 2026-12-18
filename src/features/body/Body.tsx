import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, uid } from '../../lib/db';
import {
  isBodyCategory, isBodyMeasurement, maxCategoryLabel, maxCategoryUnit, maxNotesLength,
  photoAngles, standardCategories, type BodyCategory, type BodyMeasurement, type PhotoAngle,
} from './types';
import { localDateTime, measures, movingMean, parseMeasurement, periodBounds, periods, series, type Period, type Point } from './model';
import { makePrivatePhoto } from './photos';

const format = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const dateLabel = (t: number) => new Date(t).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' });
const angles = Object.keys(photoAngles) as PhotoAngle[];
const errorMessage = (e: unknown, fallback: string) => e instanceof Error ? e.message : fallback;

export default function Body() {
  const measurements = useLiveQuery(() => db.bodyMeasurements.orderBy('takenAt').reverse().toArray(), [], []);
  const custom = useLiveQuery(() => db.bodyCategories.toArray(), [], []);
  const categories = [...standardCategories, ...custom];
  const [editing, setEditing] = useState<BodyMeasurement | 'new' | null>(null);
  const [error, setError] = useState('');
  async function remove(row: BodyMeasurement) {
    if (!window.confirm('Messung inklusive aller zugehörigen Fotos auf diesem Gerät löschen?')) return;
    try {
      await db.bodyMeasurements.delete(row.id);
      if (typeof editing === 'object' && editing?.id === row.id) setEditing(null);
      setError('');
    } catch { setError('Der Eintrag konnte nicht gelöscht werden.'); }
  }

  return <section className="space-y-4">
    <div className="flex items-start justify-between gap-3">
      <div><p className="tiny text-accent">Privates Tagebuch</p><h2 className="heading">Körperwerte</h2></div>
      {!editing && <button className="btn-primary" onClick={() => setEditing('new')}>Messung hinzufügen</button>}
    </div>
    <p className="subtle">Messwerte und Fotos werden lokal gespeichert und nicht mit Freunden geteilt. Bewahre exportierte JSON-Sicherungen privat auf, da sie diese Daten enthalten.</p>
    {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
    {editing && <EditMeasurement key={editing === 'new' ? 'new' : editing.id}
      row={editing === 'new' ? undefined : editing} categories={categories}
      onClose={() => setEditing(null)} />}
    {!editing && <CategoryForm categories={categories} />}
    <MeasurementsChart rows={measurements} categories={categories} />
    <PhotoComparison rows={measurements} />
    <section className="panel space-y-3">
      <h3 className="font-bold">Verlauf</h3>
      {measurements.length === 0 && <p className="subtle">Noch keine Messungen vorhanden.</p>}
      {measurements.map(row => <article key={row.id} className="panel2 space-y-2">
        <time dateTime={new Date(row.takenAt).toISOString()} className="font-semibold">{dateLabel(row.takenAt)}</time>
        <dl className="flex flex-wrap gap-x-4 gap-y-1">
          {categories.filter(c => row.values[c.id] !== undefined).map(c => <div key={c.id} className="flex gap-1 text-sm">
            <dt className="text-subdued">{c.label}:</dt><dd>{format.format(row.values[c.id])} {c.unit}</dd>
          </div>)}
        </dl>
        {row.notes && <p className="subtle break-words whitespace-pre-wrap">{row.notes}</p>}
        {!!Object.keys(row.photos ?? {}).length && <details>
          <summary className="cursor-pointer text-sm">Private Bilder ansehen</summary>
          <div className="grid grid-cols-3 gap-2 mt-2">{angles.map(angle => row.photos?.[angle] &&
            <figure key={angle}><img loading="lazy" src={row.photos[angle]} alt={photoAngles[angle]} className="rounded-lg w-full" />
              <figcaption className="tiny mt-1">{photoAngles[angle]}</figcaption></figure>)}</div>
        </details>}
        <div className="flex flex-wrap gap-2">
          <button className="btn-muted !py-2" onClick={() => setEditing(row)}>Bearbeiten</button>
          <button className="btn-plain !py-2" onClick={() => void remove(row)}>Löschen</button>
        </div>
      </article>)}
    </section>
  </section>;
}

function EditMeasurement({ row, categories, onClose }: { row?: BodyMeasurement; categories: BodyCategory[]; onClose: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({preventScroll:true});
    heading.current?.scrollIntoView({block:'start'});
  }, []);
  const [time, setTime] = useState(localDateTime(row?.takenAt ?? Date.now()));
  const [notes, setNotes] = useState(row?.notes ?? '');
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(row?.values ?? {}).map(([k, v]) => [k, String(v)])));
  const [photos, setPhotos] = useState<BodyMeasurement['photos']>(row?.photos ?? {});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function addPhoto(angle: PhotoAngle, file?: File) {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const photo = await makePrivatePhoto(file);
      setPhotos(old => ({ ...old, [angle]: photo }));
    } catch (e) { setError(errorMessage(e, 'Das Bild konnte nicht gespeichert werden.')); }
    finally { setBusy(false); }
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError('');
    try {
      const parsed = Object.fromEntries(Object.entries(values).flatMap(([key, raw]) => {
        try {
          const value = parseMeasurement(raw, key);
          return value === undefined ? [] : [[key, value]];
        } catch { throw new Error('Ungültiger Wert für „' + (categories.find(c => c.id === key)?.label ?? key) + '“.'); }
      }));
      const entry: BodyMeasurement = {
        id: row?.id ?? uid(), takenAt: new Date(time).getTime(), values: parsed, notes: notes.trim(), photos,
      };
      if (!isBodyMeasurement(entry)) throw new Error('Bitte prüfe Datum, Uhrzeit und Eingaben.');
      if (!Object.keys(parsed).length && !entry.notes && !Object.keys(photos ?? {}).length) throw new Error('Erfasse mindestens einen Messwert, eine Notiz oder ein Foto.');
      setBusy(true);
      await db.bodyMeasurements.put(entry);
      onClose();
    } catch (e) { setError(errorMessage(e, 'Die Messung konnte nicht gespeichert werden.')); }
    finally { setBusy(false); }
  }

  return <form className="panel space-y-4" onSubmit={save}>
    <h3 className="font-bold scroll-mt-24 outline-none" ref={heading} tabIndex={-1}>{row ? 'Messung bearbeiten' : 'Neue Messung'}</h3>
    <label className="block"><span className="tiny block mb-1">Datum und Uhrzeit</span>
      <input className="field" type="datetime-local" value={time} onChange={e => setTime(e.target.value)} required min="1900-01-01T00:00" max="9999-12-31T23:59" />
    </label>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{categories.map(c =>
      <label key={c.id} className="block min-w-0">
        <span className="tiny block mb-1 break-words">{c.label} ({c.unit})</span>
        <input className="field" inputMode="decimal" maxLength={24} value={values[c.id] ?? ''}
          onChange={e => setValues(old => ({...old, [c.id]: e.target.value}))} />
      </label>)}</div>
    <label className="block"><span className="tiny block mb-1">Notizen</span>
      <textarea className="field resize-y" rows={3} value={notes} onChange={e => setNotes(e.target.value)} maxLength={maxNotesLength} />
    </label>
    <fieldset className="panel2 space-y-2">
      <legend className="tiny px-1">Fortschrittsbilder (optional)</legend>
      <p className="subtle">JPG, PNG oder WebP. Die App speichert eine verkleinerte Kopie ohne Original-Metadaten.</p>
      <div className="grid sm:grid-cols-3 gap-3">{angles.map(angle => <div key={angle} className="min-w-0 space-y-2">
        {photos?.[angle] && <img src={photos[angle]} alt={photoAngles[angle]} className="w-full max-h-40 object-contain rounded-md" />}
        <label className="block"><span className="tiny block mb-1">{photoAngles[angle]}</span>
          <input type="file" className="w-full text-xs" accept="image/jpeg,image/png,image/webp" disabled={busy}
            onChange={e => {const file = e.currentTarget.files?.[0]; e.currentTarget.value = ''; void addPhoto(angle, file);}} />
        </label>
        {photos?.[angle] && <button type="button" className="btn-muted !py-2" disabled={busy}
          onClick={() => setPhotos(old => Object.fromEntries(Object.entries(old ?? {}).filter(([key]) => key !== angle)))}>Foto entfernen</button>}
      </div>)}</div>
    </fieldset>
    {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
    <div className="flex flex-wrap gap-2">
      <button className="btn-primary" type="submit" disabled={busy}>{busy ? 'Bitte warten …' : 'Speichern'}</button>
      <button className="btn-muted" type="button" disabled={busy} onClick={onClose}>Abbrechen</button>
    </div>
  </form>;
}

function CategoryForm({categories}: {categories: BodyCategory[]}) {
  const [label, setLabel] = useState('');
  const [unit, setUnit] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function save(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const c = {id: uid(), label: label.trim(), unit: unit.trim()};
    if (!isBodyCategory(c)) {setMessage('Bitte gib einen Namen und eine Einheit ein.'); return;}
    if (categories.some(old => old.label.toLocaleLowerCase('de-DE') === c.label.toLocaleLowerCase('de-DE'))) {
      setMessage('Diese Kategorie gibt es bereits.'); return;
    }
    setBusy(true);
    try { await db.bodyCategories.add(c); setLabel(''); setUnit(''); setMessage('Kategorie gespeichert.'); }
    catch { setMessage('Kategorie konnte nicht gespeichert werden.'); }
    finally { setBusy(false); }
  }
  return <details className="panel">
    <summary className="cursor-pointer font-semibold">Eigene Messkategorie erstellen</summary>
    <form className="space-y-2 mt-3" onSubmit={save}>
      <div className="grid grid-cols-2 gap-3">
        <label className="block"><span className="tiny block mb-1">Name</span>
          <input className="field" value={label} onChange={e => setLabel(e.target.value)} maxLength={maxCategoryLabel} required /></label>
        <label className="block"><span className="tiny block mb-1">Einheit</span>
          <input className="field" value={unit} onChange={e => setUnit(e.target.value)} maxLength={maxCategoryUnit} required /></label>
      </div>
      <button className="btn-muted" disabled={busy}>Kategorie speichern</button>
      {message && <p className="subtle" role="status">{message}</p>}
    </form>
  </details>;
}

function MeasurementsChart({rows, categories}: {rows: BodyMeasurement[]; categories: BodyCategory[]}) {
  const [categoryId, setCategory] = useState('weight');
  const [period, setPeriod] = useState<Period>('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [average, setAverage] = useState(false);
  const c = categories.find(v => v.id === categoryId) ?? categories[0];
  const points = series(rows, c.id, periodBounds(period, from, to));
  const summary = measures(points);
  return <section className="panel space-y-3">
    <h3 className="font-bold">Entwicklung</h3>
    <div className="grid grid-cols-2 gap-3">
      <label className="min-w-0"><span className="tiny block mb-1">Messwert</span>
        <select className="field" value={c.id} onChange={e => setCategory(e.target.value)}>
          {categories.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}
        </select>
      </label>
      <label className="min-w-0"><span className="tiny block mb-1">Zeitraum</span>
        <select className="field" value={period} onChange={e => setPeriod(e.target.value as Period)}>
          {Object.entries(periods).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        </select>
      </label>
      {period === 'custom' && <>
        <label className="min-w-0"><span className="tiny block mb-1">Von</span>
          <input type="date" className="field" value={from} onChange={e => setFrom(e.target.value)} />
        </label>
        <label className="min-w-0"><span className="tiny block mb-1">Bis einschließlich</span>
          <input type="date" className="field" value={to} onChange={e => setTo(e.target.value)} />
        </label>
      </>}
    </div>
    {!summary && <p className="subtle">{period === 'custom' && from && to && from > to
      ? 'Das Enddatum muss am oder nach dem Startdatum liegen.' : 'Keine Werte im ausgewählten Zeitraum.'}</p>}
    {summary && <>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={average} onChange={e => setAverage(e.target.checked)} />
        Gleitender Durchschnitt (bis zu 3 Messungen)</label>
      <Chart key={c.id} points={points} average={average} c={c} />
      <dl className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {[
          ['Startwert', format.format(summary.start) + ' ' + c.unit],
          ['Aktueller Wert', format.format(summary.last) + ' ' + c.unit],
          ['Veränderung', (summary.delta > 0 ? '+' : '') + format.format(summary.delta) + ' ' + c.unit],
          ['Prozentual', summary.percent === undefined ? '–' : (summary.percent > 0 ? '+' : '') + format.format(summary.percent) + ' %'],
          ['Durchschnitt', format.format(summary.mean) + ' ' + c.unit],
        ].map(([label, value]) => <div key={label} className="panel2"><dt className="tiny">{label}</dt><dd className="mt-1 break-words">{value}</dd></div>)}
      </dl>
    </>}
  </section>;
}

function Chart({points, average, c}: {points: Point[]; average: boolean; c: BodyCategory}) {
  const [selected, select] = useState<string>();
  const target = points.find(p => p.id === selected) ?? points[points.length - 1];
  const minTime = points[0].time;
  const maxTime = points[points.length - 1].time;
  const [min, max] = points.reduce(([lo, hi], p) => [Math.min(lo, p.value), Math.max(hi, p.value)], [Infinity, -Infinity]);
  const x = (ts: number) => minTime === maxTime ? 175 : 10 + (ts - minTime) / (maxTime - minTime) * 330;
  const y = (v: number) => min === max ? 66 : 112 - (v - min) / (max - min) * 92;
  const line = (values: Point[]) => values.map(p => x(p.time) + ',' + y(p.value)).join(' ');
  return <div className="panel2 space-y-2">
    <svg viewBox="0 0 350 126" className="w-full max-h-64" role="img" aria-label={'Verlauf: ' + c.label}>
      <line x1="10" y1="112" x2="340" y2="112" stroke="#52525b" />
      <line x1={x(target.time)} y1="12" x2={x(target.time)} y2="112" stroke="#71717a" strokeDasharray="2 3" />
      <polyline fill="none" className="stroke-accent" strokeWidth="2" points={line(points)} />
      {average && <polyline fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 4" points={line(movingMean(points))} />}
      {points.map(p => <circle key={p.id} cx={x(p.time)} cy={y(p.value)} r={target.id === p.id ? '5' : '3'} className={target.id === p.id ? 'fill-white' : 'fill-accent'}
        onPointerEnter={() => select(p.id)} onClick={() => select(p.id)} />)}
    </svg>
    <label className="flex flex-col gap-1">
      <span className="tiny">Messpunkt auswählen</span>
      <select className="field" value={target.id} onChange={e => select(e.target.value)}>
        {points.map(p => <option key={p.id} value={p.id}>{dateLabel(p.time)} · {format.format(p.value)} {c.unit}</option>)}
      </select>
    </label>
    {average && <p className="subtle"><span className="text-amber-300">Gestrichelt:</span> gleitender Durchschnitt.</p>}
  </div>;
}

function PhotoComparison({rows}: {rows: BodyMeasurement[]}) {
  const [angle, setAngle] = useState<PhotoAngle>('front');
  const [leftId, setLeft] = useState('');
  const [rightId, setRight] = useState('');
  const byAngle = rows.filter(row => row.photos?.[angle]);
  const left = byAngle.find(row => row.id === leftId) ?? byAngle[byAngle.length - 1];
  const right = byAngle.find(row => row.id === rightId && row.id !== left?.id) ?? byAngle.find(row => row.id !== left?.id);
  if (!rows.some(row => Object.keys(row.photos ?? {}).length)) return null;
  return <section className="panel space-y-3">
    <h3 className="font-bold">Fotos vergleichen</h3>
    <label className="block"><span className="tiny block mb-1">Ansicht</span>
      <select className="field" value={angle} onChange={e => {setAngle(e.target.value as PhotoAngle); setLeft(''); setRight('');}}>
        {angles.map(a => <option key={a} value={a}>{photoAngles[a]}</option>)}
      </select>
    </label>
    {byAngle.length < 2 ? <p className="subtle">Für diese Ansicht brauchst du Fotos aus zwei Einträgen.</p> :
      <div className="grid grid-cols-2 gap-3">
        {([['Erstes Foto', left, setLeft], ['Zweites Foto', right, setRight]] as const).map(([label, row, change]) =>
          <figure key={label} className="min-w-0 space-y-2">
            <label className="block"><span className="tiny block mb-1">{label}</span>
              <select className="field" value={row?.id ?? ''} onChange={e => change(e.target.value)}>
                {byAngle.map(item => <option key={item.id} value={item.id} disabled={label === 'Zweites Foto' && item.id === left?.id}>{dateLabel(item.takenAt)}</option>)}
              </select>
            </label>
            {row?.photos?.[angle] && <img className="w-full bg-panel2 rounded-lg aspect-[3/4] object-contain"
              src={row.photos[angle]} alt={photoAngles[angle] + ', ' + dateLabel(row.takenAt)} />}
          </figure>)}
      </div>}
  </section>;
}
