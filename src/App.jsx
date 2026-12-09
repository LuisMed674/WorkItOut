import { useMemo, useState } from 'react';
import { Offcanvas } from 'react-bootstrap';
import useLocalStorage from './hooks/useLocalStorage';
import { todayStr, weekRangeFor } from './lib/dates';
import { normalizeSessions, legacyToSessions, latestSession } from './lib/sessions';
import Sidebar from './components/Sidebar';
import Home from './components/Home';
import History from './components/History';
import SessionDetail from './components/SessionDetail';
import LogWorkout from './components/LogWorkout';
import MealPage from './components/MealPage';
import DayView from './components/DayView';
import CatalogPage from './components/CatalogPage';
import WeightPage from './components/WeightPage';

const Brand = ({ size = 17 }) => (
  <><i className="bi bi-lightning-fill" style={{ fontSize: size, verticalAlign: 'middle', marginRight: 4 }} />IRON LOG</>
);

// Storage (all in this browser's localStorage):
//   ironlog_sessions_v2 { 'YYYY-MM-DD': [ { id, name, duration, notes, exercises: [ { id, name, muscle, sets: [ { reps, weight } ] } ] } ] }
//   ironlog_meals_v1    { 'YYYY-MM-DD': [ { id, name, type, foods: [ ... ], notes } ] }
//   ironlog_weight_v1   [ { date, valueLbs } ]
// Old data in `ironlog_v1` is converted into sessions the first time this version loads.
const addIds = (data) => {
  const out = {};
  for (const [d, list] of Object.entries(data || {}))
    out[d] = list.map((x) => ({ ...x, id: x.id ?? crypto.randomUUID() }));
  return out;
};

// Copy of a { date: [items] } store with one item removed (drops empty dates).
const without = (store, dateStr, id) => {
  const { [dateStr]: list = [], ...rest } = store;
  const next = list.filter((x) => x.id !== id);
  return next.length ? { ...rest, [dateStr]: next } : rest;
};

export default function App() {
  const [sessions, setSessions] = useLocalStorage('ironlog_sessions_v2', legacyToSessions, normalizeSessions);
  const [meals, setMeals] = useLocalStorage('ironlog_meals_v1', {}, addIds);
  const [weights, setWeights] = useLocalStorage('ironlog_weight_v1', []);

  // 'home' | 'workout' | 'meal' | 'history' | 'session' | 'week' | 'catalog' | 'weight'
  const [view, setView] = useState('home');
  const [range, setRange] = useState(() => weekRangeFor(todayStr()));
  const [menuOpen, setMenuOpen] = useState(false);
  const [workoutTarget, setWorkoutTarget] = useState({ dateStr: todayStr(), session: null });
  const [mealTarget, setMealTarget] = useState({ dateStr: todayStr(), meal: null });
  const [sessionTarget, setSessionTarget] = useState(null); // { dateStr, id }

  // Years offered in the calendar: last year, this year, next year, plus any year that has data.
  const years = useMemo(() => {
    const cy = new Date().getFullYear();
    const set = new Set([cy - 1, cy, cy + 1]);
    for (const k of [...Object.keys(sessions), ...Object.keys(meals)]) set.add(Number(k.slice(0, 4)));
    return [...set].sort((a, b) => b - a);
  }, [sessions, meals]);

  const go = (v) => { setView(v); setMenuOpen(false); };
  const openWeek = (dateStr) => { setRange(weekRangeFor(dateStr)); go('week'); };
  const openWorkout = (dateStr, session = null) => { setWorkoutTarget({ dateStr, session }); go('workout'); };
  const openMeal = (dateStr, meal = null) => { setMealTarget({ dateStr, meal }); go('meal'); };
  const openSession = (dateStr, id) => { setSessionTarget({ dateStr, id }); go('session'); };

  const onNav = (k) => {
    if (k === 'workout') return openWorkout(todayStr());
    if (k === 'meal') return openMeal(todayStr());
    if (k === 'session') {
      const ok = sessionTarget && (sessions[sessionTarget.dateStr] || []).some((s) => s.id === sessionTarget.id);
      if (!ok) setSessionTarget(latestSession(sessions));
      return go('session');
    }
    return go(k);
  };

  /* ── sessions ── */
  const curSession = sessionTarget ? (sessions[sessionTarget.dateStr] || []).find((s) => s.id === sessionTarget.id) : null;

  const saveSession = (newDate, existing, data) => {
    const base = existing ? without(sessions, workoutTarget.dateStr, existing.id) : sessions;
    const id = existing?.id ?? crypto.randomUUID();
    setSessions({ ...base, [newDate]: [...(base[newDate] || []), { id, ...data }] });
    setSessionTarget({ dateStr: newDate, id });
    setRange(weekRangeFor(newDate));
    go('session');
  };

  const deleteSessionAt = (dateStr, s) => {
    if (!window.confirm(`Delete "${s.name}" and all its exercises?`)) return false;
    setSessions(without(sessions, dateStr, s.id));
    if (sessionTarget?.id === s.id) setSessionTarget(null);
    return true;
  };

  const patchCurrent = (fn) => setSessions({
    ...sessions,
    [sessionTarget.dateStr]: sessions[sessionTarget.dateStr].map((s) => (s.id === sessionTarget.id ? fn(s) : s)),
  });
  const saveExercise = (existing, data) => patchCurrent((s) => ({
    ...s,
    exercises: existing
      ? s.exercises.map((e) => (e.id === existing.id ? { ...e, ...data } : e))
      : [...s.exercises, { id: crypto.randomUUID(), ...data }],
  }));
  const deleteExercise = (ex) => {
    if (curSession.exercises.length === 1) return alert('A session needs at least one exercise. Delete the session instead.');
    if (window.confirm(`Delete "${ex.name}"?`)) patchCurrent((s) => ({ ...s, exercises: s.exercises.filter((e) => e.id !== ex.id) }));
  };

  /* ── meals ── */
  const saveMeal = (newDate, existing, data) => {
    const base = existing ? without(meals, mealTarget.dateStr, existing.id) : meals;
    setMeals({ ...base, [newDate]: [...(base[newDate] || []), { id: existing?.id ?? crypto.randomUUID(), ...data }] });
    openWeek(newDate);
  };
  const deleteMeal = (dateStr, m) => {
    if (window.confirm(`Delete "${m.name}"?`)) setMeals(without(meals, dateStr, m.id));
  };

  const exportRecords = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), sessions, meals, weights }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `iron-log-export-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const sidebar = (
    <Sidebar view={view} range={range} years={years} sessions={sessions} onNav={onNav}
      onSelectWeek={(w) => { setRange(w); go('week'); }}
      onOpenCatalog={() => go('catalog')} onOpenWeight={() => go('weight')} />
  );

  return (
    <>
      <div className="mobile-topbar">
        <span className="brand-name"><Brand /></span>
        <button className="hamburger-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu"><i className="bi bi-list" /></button>
      </div>

      <Offcanvas show={menuOpen} onHide={() => setMenuOpen(false)} placement="start">
        <Offcanvas.Header closeButton><Offcanvas.Title><Brand /></Offcanvas.Title></Offcanvas.Header>
        <Offcanvas.Body>{sidebar}</Offcanvas.Body>
      </Offcanvas>

      <div id="app">
        <nav id="sidebar">
          <div className="sidebar-brand">
            <h1><Brand size={20} /></h1>
            <span>Your private workout tracker</span>
          </div>
          {sidebar}
        </nav>

        {view === 'home' && (
          <Home sessions={sessions} meals={meals}
            onLogWorkout={() => openWorkout(todayStr())} onLogMeal={() => openMeal(todayStr())}
            onOpenSession={openSession} onOpenWeek={openWeek}
            onHistory={() => go('history')} onProgress={() => go('weight')} />
        )}
        {view === 'workout' && (
          <LogWorkout key={workoutTarget.session?.id ?? `new-${workoutTarget.dateStr}`}
            dateStr={workoutTarget.dateStr} session={workoutTarget.session}
            onSave={saveSession} onBack={() => go('home')} />
        )}
        {view === 'meal' && (
          <MealPage key={mealTarget.meal?.id ?? `new-${mealTarget.dateStr}`}
            dateStr={mealTarget.dateStr} meal={mealTarget.meal}
            onSave={saveMeal} onBack={() => go('home')} />
        )}
        {view === 'history' && (
          <History sessions={sessions} meals={meals} onOpenSession={openSession} onOpenMeal={openMeal} onExport={exportRecords} />
        )}
        {view === 'session' && (
          <SessionDetail key={curSession?.id ?? 'none'} dateStr={sessionTarget?.dateStr} session={curSession}
            onBack={() => go('history')} onLogWorkout={() => openWorkout(todayStr())}
            onEditSession={() => openWorkout(sessionTarget.dateStr, curSession)}
            onSaveExercise={saveExercise} onDeleteExercise={deleteExercise}
            onSaveNotes={(notes) => patchCurrent((s) => ({ ...s, notes }))}
            onDeleteSession={() => { if (deleteSessionAt(sessionTarget.dateStr, curSession)) go('history'); }} />
        )}
        {view === 'week' && (
          <DayView range={range} sessions={sessions} meals={meals}
            onLogWorkout={(ds) => openWorkout(ds)} onOpenSession={openSession}
            onEditSession={(ds, s) => openWorkout(ds, s)} onDeleteSession={deleteSessionAt}
            onLogMeal={(ds) => openMeal(ds)} onEditMeal={openMeal} onDeleteMeal={deleteMeal} />
        )}
        {view === 'catalog' && <CatalogPage onBack={() => go('home')} />}
        {view === 'weight' && <WeightPage entries={weights} setEntries={setWeights} onBack={() => go('home')} />}
      </div>
    </>
  );
}
