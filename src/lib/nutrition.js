export const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
export const UNITS = ['g', 'oz', 'ml', 'cup', 'tbsp', 'tsp', 'piece', 'serving'];

export const defaultMealType = () => {
  const h = new Date().getHours();
  return h < 11 ? 'Breakfast' : h < 16 ? 'Lunch' : h < 21 ? 'Dinner' : 'Snack';
};

const num = (v) => Number(v) || 0;
const r1 = (x) => Math.round(x * 10) / 10;

export const totals = (foods) => {
  const t = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  for (const f of foods) for (const k of Object.keys(t)) t[k] += num(f[k]);
  return { kcal: Math.round(t.kcal), protein: r1(t.protein), carbs: r1(t.carbs), fat: r1(t.fat) };
};
