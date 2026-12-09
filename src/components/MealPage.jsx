import { useState } from 'react';
import { MEAL_TYPES, UNITS, defaultMealType, totals } from '../lib/nutrition';

const blank = () => ({ food: '', portion: '', unit: 'g', kcal: '', protein: '', carbs: '', fat: '' });
const COLS = ['Food', 'Portion', 'Unit', 'kcal', 'Protein (g)', 'Carbs (g)', 'Fat (g)'];

// `meal` = existing meal when editing, null for a new one.
export default function MealPage({ dateStr, meal, onSave, onBack }) {
  const [name, setName] = useState(meal?.name ?? '');
  const [type, setType] = useState(meal?.type ?? defaultMealType());
  const [date, setDate] = useState(dateStr);
  const [notes, setNotes] = useState(meal?.notes ?? '');
  const [foods, setFoods] = useState(
    meal?.foods.length ? meal.foods.map((f) => ({ ...f, portion: f.portion ?? '' })) : [blank()]
  );
  const t = totals(foods);

  const setField = (i, k, v) => setFoods(foods.map((f, j) => (j === i ? { ...f, [k]: v } : f)));
  const removeFood = (i) => { const next = foods.filter((_, j) => j !== i); setFoods(next.length ? next : [blank()]); };

  const save = () => {
    if (!name.trim()) return alert('Please enter a meal name.');
    if (!date) return alert('Please choose a date.');
    const clean = foods.filter((f) => f.food.trim()).map((f) => ({
      food: f.food.trim(),
      portion: f.portion === '' ? null : Number(f.portion),
      unit: f.unit,
      kcal: Number(f.kcal) || 0, protein: Number(f.protein) || 0, carbs: Number(f.carbs) || 0, fat: Number(f.fat) || 0,
    }));
    if (!clean.length) return alert('Add at least one food.');
    onSave(date, meal, { name: name.trim(), type, foods: clean, notes: notes.trim() });
  };

  const num = (i, k, ph) => (
    <input type="number" min="0" step="any" className="form-control" placeholder={ph}
      value={foods[i][k]} onChange={(e) => setField(i, k, e.target.value)} />
  );

  return (
    <section className="page">
      <div className="page-header">
        <div className="title-block">
          <h2><i className="bi bi-egg-fried me-2" style={{ color: 'var(--accent)' }} />{meal ? 'Edit Meal' : 'Log Meal'}</h2>
          <p>Record foods, portions and nutrition for a meal.</p>
        </div>
        <button className="back-btn" onClick={onBack}><i className="bi bi-arrow-left" /> Back to Hub</button>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h3>Meal details</h3>
          <p>{type} · Nutrition values are manually entered</p>
        </div>
        <div className="panel-body">
          <div className="row g-3 mb-4">
            <div className="col-md-5"><label className="form-label">Meal name</label>
              <input className="form-control" placeholder="e.g. Chicken, rice & broccoli" value={name}
                onChange={(e) => setName(e.target.value)} /></div>
            <div className="col-md-3"><label className="form-label">Meal</label>
              <select className="form-select" value={type} onChange={(e) => setType(e.target.value)}>
                {MEAL_TYPES.map((m) => <option key={m}>{m}</option>)}
              </select></div>
            <div className="col-md-4"><label className="form-label">Date</label>
              <input type="date" className="form-control" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          </div>

          <div className="d-flex align-items-center justify-content-between mb-2">
            <span className="wt-log-title mb-0">Food entries</span>
            <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>Nutrition per entered portion</span>
          </div>

          <div className="food-scroll">
            <div className="food-grid">
              <div className="food-row food-head">{COLS.map((c) => <span key={c}>{c}</span>)}<span /></div>
              {foods.map((f, i) => (
                <div className="food-row" key={i}>
                  <input className="form-control" placeholder="e.g. Chicken breast, cooked" value={f.food}
                    onChange={(e) => setField(i, 'food', e.target.value)} />
                  {num(i, 'portion', '0')}
                  <select className="form-select" value={f.unit} onChange={(e) => setField(i, 'unit', e.target.value)}>
                    {UNITS.map((u) => <option key={u}>{u}</option>)}
                  </select>
                  {num(i, 'kcal', '0')}{num(i, 'protein', '0')}{num(i, 'carbs', '0')}{num(i, 'fat', '0')}
                  <button className="remove-set-btn" title="Remove food" onClick={() => removeFood(i)}><i className="bi bi-x-lg" /></button>
                </div>
              ))}
            </div>
          </div>
          <button className="add-set-btn" onClick={() => setFoods([...foods, blank()])}>
            <i className="bi bi-plus-lg me-1" /> Add Food
          </button>
          <p className="food-note">Use package labels or your preferred nutrition reference. Totals may vary due to rounding.</p>
        </div>
      </div>

      <div className="wt-stats">
        <div className="wt-stat"><div className="wt-stat-label">Meal total · calories</div><div className="wt-stat-value">{t.kcal}<span className="wt-stat-unit">kcal</span></div></div>
        <div className="wt-stat"><div className="wt-stat-label">Protein</div><div className="wt-stat-value">{t.protein}<span className="wt-stat-unit">g</span></div></div>
        <div className="wt-stat"><div className="wt-stat-label">Carbs</div><div className="wt-stat-value">{t.carbs}<span className="wt-stat-unit">g</span></div></div>
        <div className="wt-stat"><div className="wt-stat-label">Fat</div><div className="wt-stat-value">{t.fat}<span className="wt-stat-unit">g</span></div></div>
      </div>

      <div className="meal-footer">
        <div className="grow"><label className="form-label">Meal notes (optional)</label>
          <input className="form-control" placeholder="e.g. Post-workout lunch" value={notes}
            onChange={(e) => setNotes(e.target.value)} /></div>
        <button className="btn-ghost" onClick={onBack}>Cancel</button>
        <button className="btn-gold" onClick={save}><i className="bi bi-check2 me-1" /> Save Meal</button>
      </div>
    </section>
  );
}
