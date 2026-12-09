import { useState } from 'react';
import { DAYS, MONTHS, parse, daysBetween, rangeLabel, todayStr } from '../lib/dates';
import { totals } from '../lib/nutrition';
import { sessionStats, fmtNum, muscleSet } from '../lib/sessions';

const Actions = ({ onView, onEdit, onDelete }) => (
  <div className="workout-action-btns">
    {onView && <button className="edit-workout-btn" title="View session" onClick={onView}><i className="bi bi-eye" /></button>}
    <button className="edit-workout-btn" title="Edit" onClick={onEdit}><i className="bi bi-pencil" /></button>
    <button className="delete-workout-btn" title="Delete" onClick={onDelete}><i className="bi bi-trash" /></button>
  </div>
);

function SessionEntry({ s, onOpen, onEdit, onDelete }) {
  const st = sessionStats(s);
  return (
    <div className="workout-entry">
      <div className="workout-entry-header" style={{ flexWrap: 'wrap' }}>
        <span className="w-name" style={{ cursor: 'pointer' }} onClick={onOpen}>{s.name}</span>
        {muscleSet(s).map((m) => <span key={m} className="w-muscle">{m}</span>)}
        <Actions onView={onOpen} onEdit={onEdit} onDelete={onDelete} />
      </div>
      <div className="meal-summary">
        <b>{st.exercises}</b> exercises · <b>{st.sets}</b> sets{s.duration ? <> · <b>{s.duration}</b> min</> : null} · <b>{fmtNum(st.volume)}</b> lbs
      </div>
      <div className="meal-foods">{s.exercises.map((e) => e.name).join(', ')}</div>
    </div>
  );
}

function MealEntry({ m, onEdit, onDelete }) {
  const t = totals(m.foods);
  return (
    <div className="workout-entry">
      <div className="workout-entry-header">
        <span className="w-name">{m.name}</span>
        <span className="w-muscle">{m.type}</span>
        <Actions onEdit={onEdit} onDelete={onDelete} />
      </div>
      <div className="meal-summary">
        <b>{t.kcal}</b> kcal · P <b>{t.protein}</b>g · C <b>{t.carbs}</b>g · F <b>{t.fat}</b>g
      </div>
      <div className="meal-foods">
        {m.foods.map((f) => `${f.food}${f.portion != null ? ` (${f.portion}${f.unit})` : ''}`).join(', ')}
      </div>
      {m.notes && <div className="meal-foods"><em>{m.notes}</em></div>}
    </div>
  );
}

export default function DayView({ range, sessions, meals, onLogWorkout, onOpenSession, onEditSession, onDeleteSession, onLogMeal, onEditMeal, onDeleteMeal }) {
  const [open, setOpen] = useState({});
  const today = todayStr();
  const days = daysBetween(range.from, range.to);

  return (
    <main className="page">
      <div className="page-header">
        <div className="title-block">
          <h2>{rangeLabel(range.from, range.to)}</h2>
          <p>{parse(range.from).getFullYear()} · Workouts and meals by day</p>
        </div>
      </div>

      {days.map((ds) => {
        const d = parse(ds);
        const sList = sessions[ds] || [];
        const mList = meals[ds] || [];
        const isToday = ds === today;
        const isOpen = open[ds] ?? isToday;
        const muscles = [...new Set(sList.flatMap(muscleSet))];
        const counts = [
          sList.length && `${sList.length} workout${sList.length > 1 ? 's' : ''}`,
          mList.length && `${mList.length} meal${mList.length > 1 ? 's' : ''}`,
        ].filter(Boolean);
        return (
          <div key={ds} className={`day-card${isToday ? ' today' : ''}`}>
            <div className="day-card-header" onClick={() => setOpen({ ...open, [ds]: !isOpen })}>
              <div className="day-num">{d.getDate()}</div>
              <div className="day-label">
                <div className="name">{isToday && <span className="today-dot" />}{DAYS[d.getDay()]}</div>
                <div className="sub">{MONTHS[d.getMonth()]} {d.getDate()}{counts.length > 0 && ` · ${counts.join(' · ')}`}</div>
              </div>
              <div className="day-pill-group">{muscles.map((m) => <span key={m} className="muscle-pill">{m}</span>)}</div>
              <button className={`day-toggle-btn${isOpen ? ' open' : ''}`}><i className="bi bi-plus-lg" /></button>
            </div>
            {isOpen && (
              <div className="day-body">
                {sList.length + mList.length === 0 && <div className="empty-day">Nothing logged.</div>}
                {sList.map((s) => (
                  <SessionEntry key={s.id} s={s} onOpen={() => onOpenSession(ds, s.id)}
                    onEdit={() => onEditSession(ds, s)} onDelete={() => onDeleteSession(ds, s)} />
                ))}
                {mList.length > 0 && <div className="section-label">Meals</div>}
                {mList.map((m) => <MealEntry key={m.id} m={m} onEdit={() => onEditMeal(ds, m)} onDelete={() => onDeleteMeal(ds, m)} />)}
                <div className="log-row">
                  <button className="log-btn" onClick={() => onLogWorkout(ds)}><i className="bi bi-plus-lg me-1" /> Log Workout</button>
                  <button className="log-btn" onClick={() => onLogMeal(ds)}><i className="bi bi-plus-lg me-1" /> Log Meal</button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </main>
  );
}
