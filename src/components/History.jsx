import { useMemo, useState } from 'react';
import { DAYS, MONTHS, longDate, parse } from '../lib/dates';
import { sessionStats, fmtNum } from '../lib/sessions';
import { totals } from '../lib/nutrition';

const PAGE = 10;
const EMPTY = { q: '', from: '', to: '' };
const CHIPS = [['all', 'All records'], ['workout', 'Workouts'], ['meal', 'Meals']];

export default function History({ sessions, meals, onOpenSession, onOpenMeal, onExport }) {
  const [draft, setDraft] = useState(EMPTY);
  const [applied, setApplied] = useState(EMPTY);
  const [type, setType] = useState('all');
  const [sort, setSort] = useState('desc');
  const [page, setPage] = useState(1);
  const [selId, setSelId] = useState(null);

  const records = useMemo(() => {
    const out = [];
    for (const [date, list] of Object.entries(sessions))
      for (const s of list) out.push({ kind: 'workout', date, id: s.id, item: s, hay: [s.name, s.notes, ...s.exercises.flatMap((e) => [e.name, e.muscle])] });
    for (const [date, list] of Object.entries(meals))
      for (const m of list) out.push({ kind: 'meal', date, id: m.id, item: m, hay: [m.name, m.type, m.notes, ...m.foods.map((f) => f.food)] });
    return out;
  }, [sessions, meals]);

  const filtered = useMemo(() => {
    const q = applied.q.trim().toLowerCase();
    const rows = records.filter((r) =>
      (type === 'all' || r.kind === type) &&
      (!applied.from || r.date >= applied.from) &&
      (!applied.to || r.date <= applied.to) &&
      (!q || r.hay.some((h) => (h || '').toLowerCase().includes(q))));
    rows.sort((a, b) => (a.date === b.date ? 0 : (a.date < b.date ? 1 : -1) * (sort === 'desc' ? 1 : -1)));
    return rows;
  }, [records, applied, type, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const cur = Math.min(page, pages);
  const slice = filtered.slice((cur - 1) * PAGE, cur * PAGE);
  const groups = [];
  for (const r of slice) {
    const g = groups[groups.length - 1];
    if (g && g.date === r.date) g.rows.push(r); else groups.push({ date: r.date, rows: [r] });
  }
  const workouts = filtered.filter((r) => r.kind === 'workout');
  const sel = workouts.find((r) => r.id === selId) || workouts[0];
  const selStats = sel && sessionStats(sel.item);
  const selDate = sel && parse(sel.date);

  const apply = () => { setApplied(draft); setPage(1); };
  const clear = () => { setDraft(EMPTY); setApplied(EMPTY); setType('all'); setPage(1); };
  const onKey = (e) => { if (e.key === 'Enter') apply(); };
  const set = (k) => (e) => setDraft({ ...draft, [k]: e.target.value });

  return (
    <main className="page wide">
      <div className="page-header">
        <div className="title-block"><h2>History</h2><p>Browse workout sessions and meals by date.</p></div>
        <button className="btn-ghost" onClick={onExport}>Export records</button>
      </div>

      <div className="panel">
        <div className="panel-head"><h3>Find records</h3></div>
        <div className="panel-body">
          <div className="filter-row">
            <div className="grow"><label className="form-label">Search</label>
              <input className="form-control" placeholder="Search workouts or foods…" value={draft.q} onChange={set('q')} onKeyDown={onKey} /></div>
            <div><label className="form-label">From</label><input type="date" className="form-control" value={draft.from} onChange={set('from')} /></div>
            <div><label className="form-label">To</label><input type="date" className="form-control" value={draft.to} onChange={set('to')} /></div>
            <button className="btn-gold" onClick={apply}>Apply</button>
          </div>
          <div className="chip-row">
            <div className="chips">
              {CHIPS.map(([k, l]) => (
                <button key={k} className={`filter-tab${type === k ? ' active' : ''}`} onClick={() => { setType(k); setPage(1); }}>{l}</button>
              ))}
            </div>
            <button className="link-btn" onClick={clear}>Clear filters</button>
          </div>
        </div>
      </div>

      <div className="hist-layout">
        <div>
          <div className="panel-title-row">
            <h3>{filtered.length} record{filtered.length === 1 ? '' : 's'}</h3>
            <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort order">
              <option value="desc">Newest first</option><option value="asc">Oldest first</option>
            </select>
          </div>

          {groups.length === 0 && <div className="dashed-box mb-3"><b>No records found</b>Try clearing the filters, or log a workout or meal.</div>}

          {groups.map((g) => {
            const nw = g.rows.filter((r) => r.kind === 'workout').length, nm = g.rows.length - nw;
            return (
              <div className="panel" key={g.date}>
                <div className="panel-head">
                  <h3>{longDate(g.date)}</h3>
                  <p>{[nw && `${nw} workout session${nw > 1 ? 's' : ''}`, nm && `${nm} meal${nm > 1 ? 's' : ''}`].filter(Boolean).join(' · ')}</p>
                </div>
                <div className="panel-body">
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead><tr><th>Type</th><th>Entry</th><th>Summary</th><th>Action</th></tr></thead>
                      <tbody>
                        {g.rows.map((r) => {
                          if (r.kind === 'workout') {
                            const st = sessionStats(r.item), isSel = sel && sel.id === r.id;
                            return (
                              <tr key={r.id} className={isSel ? 'sel' : ''} style={{ cursor: 'pointer' }} onClick={() => setSelId(r.id)}>
                                <td>Workout</td><td>{r.item.name}</td>
                                <td>{st.exercises} exercises · {st.sets} sets{r.item.duration ? <span className="dim">{r.item.duration} min</span> : null}</td>
                                <td>{isSel ? 'Selected →' : <button className="link-btn">Select</button>}</td>
                              </tr>
                            );
                          }
                          const t = totals(r.item.foods);
                          return (
                            <tr key={r.id}>
                              <td>Meal</td><td>{r.item.type}<span className="dim">{r.item.name}</span></td>
                              <td>{t.kcal} kcal<span className="dim">{t.protein} g protein</span></td>
                              <td><button className="link-btn" onClick={() => onOpenMeal(r.date, r.item)}>View meal</button></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })}

          {filtered.length > 0 && (
            <div className="pager">
              <span>Showing {(cur - 1) * PAGE + 1}–{(cur - 1) * PAGE + slice.length} of {filtered.length}</span>
              <span className="d-flex gap-3 align-items-center">
                <button disabled={cur <= 1} onClick={() => setPage(cur - 1)}>‹ Previous</button>
                <b style={{ color: 'var(--text)' }}>Page {cur} of {pages}</b>
                <button disabled={cur >= pages} onClick={() => setPage(cur + 1)}>Next ›</button>
              </span>
            </div>
          )}
          <div className="dashed-box"><b>Missing a record?</b>Choose Log Workout or Log Meal to add an entry for a past date.</div>
        </div>

        <div className="panel">
          <div className="panel-head"><h3>Selected workout</h3><p>Session preview</p></div>
          <div className="panel-body">
            {!sel ? <p className="food-note" style={{ margin: 0 }}>No workout to preview.</p> : (
              <>
                <h4 className="block-title">{sel.item.name}</h4>
                <p className="block-sub">{DAYS[selDate.getDay()]}, {MONTHS[selDate.getMonth()]} {selDate.getDate()}, {selDate.getFullYear()}{sel.item.duration ? ` · ${sel.item.duration} min` : ''}</p>
                <div className="preview-list">{sel.item.exercises.map((e) => <div key={e.id}>{e.name}</div>)}</div>
                <p className="block-sub mb-3">{selStats.sets} sets · {selStats.reps} reps<br />{fmtNum(selStats.volume)} lbs total volume</p>
                <button className="btn-ghost w-100" onClick={() => onOpenSession(sel.date, sel.id)}>Open Session Detail</button>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
