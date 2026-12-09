import { useState } from 'react';
import WorkoutModal from './WorkoutModal';
import { longDate } from '../lib/dates';
import { sessionStats, exVolume, fmtNum } from '../lib/sessions';

export default function SessionDetail({ dateStr, session, onBack, onLogWorkout, onEditSession, onSaveExercise, onDeleteExercise, onSaveNotes, onDeleteSession }) {
  const [modal, setModal] = useState({ show: false, ex: null });
  const [editNotes, setEditNotes] = useState(false);
  const [draft, setDraft] = useState('');

  if (!session) {
    return (
      <main className="page wide">
        <div className="page-header">
          <div className="title-block"><h2>Session Detail</h2><p>No workout session selected.</p></div>
          <div className="header-actions">
            <button className="btn-ghost" onClick={onBack}>← History</button>
            <button className="btn-gold" onClick={onLogWorkout}>+ Log Workout</button>
          </div>
        </div>
        <div className="dashed-box"><b>Nothing to show yet</b>Log a workout, or pick one from History, to see its overview here.</div>
      </main>
    );
  }

  const st = sessionStats(session);
  const closeModal = () => setModal((m) => ({ ...m, show: false }));

  return (
    <main className="page wide">
      <div className="page-header">
        <div className="title-block"><h2>{session.name}</h2><p>Session Detail · {longDate(dateStr)} · Workout</p></div>
        <div className="header-actions">
          <button className="btn-ghost" onClick={onBack}>← History</button>
          <button className="btn-gold" onClick={onEditSession}>Edit Session</button>
        </div>
      </div>

      <div className="wt-stats">
        <div className="wt-stat"><div className="wt-stat-label">Duration</div><div className="wt-stat-value">{session.duration ? `${session.duration} min` : '—'}</div></div>
        <div className="wt-stat"><div className="wt-stat-label">Exercises / sets</div><div className="wt-stat-value">{st.exercises} / {st.sets}</div></div>
        <div className="wt-stat"><div className="wt-stat-label">Total reps</div><div className="wt-stat-value">{st.reps}</div></div>
        <div className="wt-stat"><div className="wt-stat-label">Volume</div><div className="wt-stat-value">{fmtNum(st.volume)} lbs</div></div>
      </div>

      <div className="panel-title-row">
        <h3>Exercises &amp; sets</h3>
        <button className="btn-ghost sm" onClick={() => setModal({ show: true, ex: null })}>+ Add Exercise</button>
      </div>
      <div className="ex-grid">
        {session.exercises.map((e) => (
          <div className="ex-card" key={e.id}>
            <h4>{e.name}</h4>
            {e.muscle && <span className="tag">{e.muscle}</span>}
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Set</th><th>Reps</th><th>Weight (lbs)</th></tr></thead>
                <tbody>
                  {e.sets.map((s, i) => <tr key={i}><td>{i + 1}</td><td>{s.reps}</td><td>{s.weight != null ? s.weight : '—'}</td></tr>)}
                  {e.sets.length === 0 && <tr><td colSpan="3" className="text-center">No sets</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="meta">{fmtNum(exVolume(e))} lbs volume · {e.sets.length} working set{e.sets.length === 1 ? '' : 's'}</div>
            <div className="foot">
              <button className="link-btn" style={{ color: 'var(--text)' }} onClick={() => setModal({ show: true, ex: e })}>Edit exercise</button>
              <button className="link-btn danger" onClick={() => onDeleteExercise(e)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      <div className="panel">
        <div className="panel-head"><h3>Session notes</h3></div>
        <div className="panel-body row-body">
          {editNotes ? (
            <>
              <textarea className="form-control" rows="3" value={draft} onChange={(e) => setDraft(e.target.value)} />
              <span className="d-flex gap-2">
                <button className="btn-ghost sm" onClick={() => setEditNotes(false)}>Cancel</button>
                <button className="btn-gold" style={{ fontSize: 14, padding: '6px 16px' }} onClick={() => { onSaveNotes(draft.trim()); setEditNotes(false); }}>Save</button>
              </span>
            </>
          ) : (
            <>
              <p className="notes-text">{session.notes || 'No notes yet.'}</p>
              <button className="btn-ghost sm" onClick={() => { setDraft(session.notes || ''); setEditNotes(true); }}>Edit Notes</button>
            </>
          )}
        </div>
      </div>

      <div className="footnote-row">
        <span>Volume = reps × weight across all sets. Bodyweight-only sets are excluded from weight volume.</span>
        <button className="link-btn danger" onClick={onDeleteSession}>Delete Session</button>
      </div>

      <WorkoutModal show={modal.show} workout={modal.ex} onClose={closeModal}
        onSave={(_, ex, data) => { onSaveExercise(ex, data); closeModal(); }} />
    </main>
  );
}
