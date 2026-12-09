// A session = one workout: { id, name, duration (min|null), notes, exercises: [ { id, name, muscle, sets: [ { reps, weight } ] } ] }
// Stored as { 'YYYY-MM-DD': [session] } under localStorage key `ironlog_sessions_v2`.
const uid = () => crypto.randomUUID();

export const normalizeSessions = (data) => {
  const out = {};
  for (const [d, list] of Object.entries(data || {}))
    out[d] = list.map((s) => ({
      duration: null, notes: '', ...s, id: s.id ?? uid(),
      exercises: (s.exercises || []).map((e) => ({ ...e, id: e.id ?? uid() })),
    }));
  return out;
};

// One-time upgrade of the old per-exercise data (`ironlog_v1`): each day becomes one session.
export const legacyToSessions = () => {
  let old = {};
  try { old = JSON.parse(localStorage.getItem('ironlog_v1')) || {}; } catch { /* ignore */ }
  const out = {};
  for (const [d, list] of Object.entries(old)) {
    if (!list?.length) continue;
    out[d] = [{
      id: uid(), name: 'Workout', duration: null, notes: '',
      exercises: list.map((e) => ({ id: e.id ?? uid(), name: e.name, muscle: e.muscle || '', sets: e.sets || [] })),
    }];
  }
  return out;
};

export const exVolume = (e) => e.sets.reduce((a, s) => a + (s.weight > 0 ? (Number(s.reps) || 0) * s.weight : 0), 0);
export const sessionStats = (s) => ({
  exercises: s.exercises.length,
  sets: s.exercises.reduce((a, e) => a + e.sets.length, 0),
  reps: s.exercises.reduce((a, e) => a + e.sets.reduce((b, x) => b + (Number(x.reps) || 0), 0), 0),
  volume: s.exercises.reduce((a, e) => a + exVolume(e), 0),
});
export const fmtNum = (n) => (Math.round(n * 10) / 10).toLocaleString('en-US');
export const muscleSet = (s) => [...new Set(s.exercises.map((e) => e.muscle).filter(Boolean))];

export const latestSession = (sessions) => {
  const dates = Object.keys(sessions).filter((d) => sessions[d].length).sort();
  if (!dates.length) return null;
  const d = dates[dates.length - 1], list = sessions[d];
  return { dateStr: d, id: list[list.length - 1].id };
};
