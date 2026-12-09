import { addDays, fmt, longDate, parse, rangeLabel, sundayOf, todayStr, DAYS } from '../lib/dates';
import { sessionStats, fmtNum } from '../lib/sessions';
import { MEAL_TYPES, totals } from '../lib/nutrition';

const setsReps = (ex) => {
  const reps = [...new Set(ex.sets.map((s) => s.reps))];
  return reps.length === 1 ? `${ex.sets.length} × ${reps[0]}` : `${ex.sets.length} sets`;
};
const weightLabel = (ex) => {
  const w = ex.sets.map((s) => s.weight).filter((x) => x > 0);
  if (!w.length) return '—';
  const lo = Math.min(...w), hi = Math.max(...w);
  return lo === hi ? `${lo} lbs` : `${lo}–${hi} lbs`;
};

const Stat = ({ label, value, sub }) => (
  <div className="wt-stat">
    <div className="wt-stat-label">{label}</div>
    <div className="wt-stat-value">{value}</div>
    <div className="wt-stat-sub">{sub}</div>
  </div>
);

export default function Home({ sessions, meals, onLogWorkout, onLogMeal, onOpenSession, onOpenWeek, onHistory, onProgress }) {
  const today = todayStr();
  const ts = sessions[today] || [];
  const tm = meals[today] || [];
  const agg = ts.reduce((a, s) => {
    const x = sessionStats(s);
    return { exercises: a.exercises + x.exercises, sets: a.sets + x.sets, reps: a.reps + x.reps };
  }, { exercises: 0, sets: 0, reps: 0 });
  const nut = totals(tm.flatMap((m) => m.foods));
  const foodCount = tm.reduce((a, m) => a + m.foods.length, 0);

  const sun = sundayOf(new Date());
  const week = Array.from({ length: 7 }, (_, i) => fmt(addDays(sun, i)));

  const missing = MEAL_TYPES.filter((t) => !tm.some((m) => m.type === t)).map((t) => (t === 'Snack' ? 'snacks' : t.toLowerCase()));
  const missingText = !tm.length ? 'No meals logged today.'
    : !missing.length ? ''
    : `No ${missing.length > 1 ? `${missing.slice(0, -1).join(', ')} or ${missing[missing.length - 1]}` : missing[0]}.`;

  return (
    <main className="page wide">
      <div className="page-header">
        <div className="title-block">
          <h2>Home</h2>
          <p>{longDate(today)} · Your day at a glance</p>
        </div>
        <div className="header-actions">
          <button className="btn-gold" onClick={onLogWorkout}>+ Log Workout</button>
          <button className="btn-ghost" onClick={onLogMeal}>+ Log Meal</button>
        </div>
      </div>

      <div className="wt-stats">
        <Stat label="Workouts today" value={ts.length}
          sub={ts.length ? ts.map((s) => s.name + (s.duration ? ` · ${s.duration} min` : '')).join(', ') : 'Nothing logged yet'} />
        <Stat label="Sets completed" value={agg.sets} sub={`${agg.exercises} exercises · ${agg.reps} reps`} />
        <Stat label="Meals today" value={tm.length}
          sub={tm.length ? `${tm.map((m) => m.type).join(', ')} · ${foodCount} food entries` : 'Nothing logged yet'} />
        <Stat label="Nutrition today" value={`${nut.kcal} kcal`} sub={`${nut.protein} g protein · total`} />
      </div>

      <div className="two-col">
        <div className="panel">
          <div className="panel-head"><h3>Today’s workout</h3><p>Session · {DAYS[parse(today).getDay()]}, {longDate(today).split(', ')[1]}</p></div>
          <div className="panel-body">
            {ts.length === 0 && (
              <button className="dashed-box" onClick={onLogWorkout}>+ Log Workout</button>
            )}
            {ts.map((s, i) => {
              const st = sessionStats(s);
              return (
                <div key={s.id} style={i ? { marginTop: 22 } : undefined}>
                  <div className="row-between mb-3">
                    <div>
                      <h4 className="block-title">{s.name}</h4>
                      <p className="block-sub">{s.duration ? `${s.duration} min · ` : ''}{st.sets} sets · {fmtNum(st.volume)} lbs volume</p>
                    </div>
                    <button className="btn-ghost sm" onClick={() => onOpenSession(today, s.id)}>View Session</button>
                  </div>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead><tr><th>Exercise</th><th>Sets × reps</th><th>Weight</th></tr></thead>
                      <tbody>
                        {s.exercises.map((e) => <tr key={e.id}><td>{e.name}</td><td>{setsReps(e)}</td><td>{weightLabel(e)}</td></tr>)}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head"><h3>Today’s meals</h3><p>Nutrition · No daily goal set</p></div>
          <div className="panel-body">
            {tm.map((m, i) => {
              const t = totals(m.foods);
              return (
                <div key={m.id} style={i ? { marginTop: 18 } : undefined}>
                  <div className="row-between"><h4 className="block-title">{m.type}</h4><span>{t.kcal} kcal</span></div>
                  <p className="block-sub mb-3">{m.name}</p>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead><tr><th>Protein</th><th>Carbs</th><th>Fat</th></tr></thead>
                      <tbody><tr><td>{t.protein} g</td><td>{t.carbs} g</td><td>{t.fat} g</td></tr></tbody>
                    </table>
                  </div>
                </div>
              );
            })}
            {missingText && <p className="food-note">{missingText}</p>}
            <button className="dashed-box mt-3" onClick={onLogMeal}>+ Log Meal</button>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head"><h3>This week</h3><p>{rangeLabel(week[0], week[6])} · Activity</p></div>
        <div className="panel-body">
          <div className="week-tiles">
            {week.map((ds) => {
              const w = sessions[ds]?.length || 0, m = meals[ds]?.length || 0;
              const d = parse(ds);
              return (
                <div key={ds} className={`week-tile${w + m ? ' has' : ''}${ds === today ? ' today' : ''}`} onClick={() => onOpenWeek(ds)}>
                  <b>{DAYS[d.getDay()].slice(0, 3)} {d.getDate()}</b>
                  {w + m === 0 ? 'No entries' : <>
                    {w > 0 && <div>{w} workout{w > 1 ? 's' : ''}</div>}
                    {m > 0 && <div>{m} meal{m > 1 ? 's' : ''}</div>}
                  </>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="footnote-row">
        <span>Keep a simple record of your training, meals and body weight.</span>
        <span className="d-flex gap-3">
          <button className="link-btn" onClick={onHistory}>Browse History</button>
          <button className="link-btn" onClick={onProgress}>View Progress</button>
        </span>
      </div>
    </main>
  );
}
