import { useState } from 'react';
import WorkoutModal from './WorkoutModal';

// `session` = existing session when editing, null for a new one. `dateStr` defaults to today (editable).
export default function LogWorkout({ dateStr, session, onSave, onBack }) {
  const [name, setName] = useState(session?.name ?? '');
  const [date, setDate] = useState(dateStr);
  const [duration, setDuration] = useState(session?.duration ?? '');
  const [notes, setNotes] = useState(session?.notes ?? '');
  const [exercises, setExercises] = useState(session?.exercises ?? []);
  const [modal, setModal] = useState({ show: false, ex: null });
  const closeModal = () => setModal((m) => ({ ...m, show: false }));

  const saveEx = (_, ex, data) => {
    setExercises(ex ? exercises.map((e) => (e.id === ex.id ? { ...e, ...data } : e)) : [...exercises, { id: crypto.randomUUID(), ...data }]);
    closeModal();
  };

  const save = () => {
    if (!date) return alert('Please choose a date.');
    if (!exercises.length) return alert('Add at least one exercise.');
    onSave(date, session, {
      name: name.trim() || 'Workout',
      duration: duration === '' ? null : Number(duration),
      notes: notes.trim(),
      exercises,
    });
  };

  return (
    <main className="page">
      <div className="page-header">
        <div className="title-block">
          <h2><i className="bi bi-clipboard-check me-2" style={{ color: 'var(--accent)' }} />{session ? 'Edit Session' : 'Log Workout'}</h2>
          <p>Record a workout session and the exercises in it.</p>
        </div>
        <button className="back-btn" onClick={onBack}><i className="bi bi-arrow-left" /> Back</button>
      </div>

      <div className="panel">
        <div className="panel-head"><h3>Session details</h3><p>The date defaults to today. Change it to log a workout for another day.</p></div>
        <div className="panel-body">
          <div className="row g-3">
            <div className="col-md-5"><label className="form-label">Session name</label>
              <input className="form-control" placeholder="e.g. Upper body" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div className="col-md-4"><label className="form-label">Date</label>
              <input type="date" className="form-control" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div className="col-md-3"><label className="form-label">Duration (min)</label>
              <input type="number" min="0" className="form-control" placeholder="45" value={duration} onChange={(e) => setDuration(e.target.value)} /></div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div className="row-between">
            <div><h3>Exercises &amp; sets</h3><p>{exercises.length} exercise{exercises.length === 1 ? '' : 's'} in this session</p></div>
            <button className="btn-ghost sm" onClick={() => setModal({ show: true, ex: null })}>+ Add Exercise</button>
          </div>
        </div>
        <div className="panel-body">
          {exercises.length === 0 && <div className="empty-day">No exercises yet. Add the first one.</div>}
          {exercises.map((e) => (
            <div className="workout-entry" key={e.id}>
              <div className="workout-entry-header" style={{ marginBottom: 6 }}>
                <span className="w-name">{e.name}</span>
                {e.muscle && <span className="w-muscle">{e.muscle}</span>}
                <div className="workout-action-btns">
                  <button className="edit-workout-btn" title="Edit" onClick={() => setModal({ show: true, ex: e })}><i className="bi bi-pencil" /></button>
                  <button className="delete-workout-btn" title="Remove" onClick={() => setExercises(exercises.filter((x) => x.id !== e.id))}><i className="bi bi-trash" /></button>
                </div>
              </div>
              <div className="meal-summary">{e.sets.length} sets · {e.sets.reduce((a, s) => a + (Number(s.reps) || 0), 0)} reps</div>
            </div>
          ))}
        </div>
      </div>

      <div className="meal-footer">
        <div className="grow"><label className="form-label">Session notes (optional)</label>
          <input className="form-control" placeholder="e.g. Felt strong, rested 90 seconds between sets" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
        <button className="btn-ghost" onClick={onBack}>Cancel</button>
        <button className="btn-gold" onClick={save}><i className="bi bi-check2 me-1" /> Save Session</button>
      </div>

      <WorkoutModal show={modal.show} workout={modal.ex} onClose={closeModal} onSave={saveEx} />
    </main>
  );
}
