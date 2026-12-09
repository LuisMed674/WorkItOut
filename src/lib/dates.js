export const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
export const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const pad = (n) => String(n).padStart(2, '0');
export const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const sundayOf = (d) => addDays(d, -d.getDay());
export const todayStr = () => fmt(new Date());
export const short = (d) => `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
export const longDate = (s) => { const d = parse(s); return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`; };

// Sunday–Saturday weeks clipped to the month: [{ from, to }] as 'YYYY-MM-DD'.
export const weeksOfMonth = (y, m) => {
  const last = new Date(y, m + 1, 0), out = [];
  let from = new Date(y, m, 1);
  while (from <= last) {
    const sat = addDays(from, 6 - from.getDay());
    const to = sat < last ? sat : last;
    out.push({ from: fmt(from), to: fmt(to) });
    from = addDays(to, 1);
  }
  return out;
};
export const weekRangeFor = (ds) => {
  const d = parse(ds);
  return weeksOfMonth(d.getFullYear(), d.getMonth()).find((w) => w.from <= ds && ds <= w.to);
};
export const daysBetween = (from, to) => {
  const out = [];
  for (let d = parse(from); fmt(d) <= to; d = addDays(d, 1)) out.push(fmt(d));
  return out;
};
export const rangeLabel = (from, to) => {
  const a = parse(from), b = parse(to), mon = (d) => MONTHS[d.getMonth()].slice(0, 3);
  if (from === to) return `${mon(a)} ${a.getDate()}`;
  return a.getMonth() === b.getMonth() ? `${mon(a)} ${a.getDate()} – ${b.getDate()}` : `${mon(a)} ${a.getDate()} – ${mon(b)} ${b.getDate()}`;
};
