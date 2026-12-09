import { useEffect, useState } from 'react';

// useState that persists to localStorage.
// `initial` may be a value or a function (used only when nothing is stored yet).
// `normalize` runs once on whatever value is loaded.
export default function useLocalStorage(key, initial, normalize = (v) => v) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return normalize(JSON.parse(raw));
    } catch { /* fall through to initial */ }
    try { return normalize(typeof initial === 'function' ? initial() : initial); }
    catch { return normalize({}); }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.warn('Could not save', key, e); }
  }, [key, value]);
  return [value, setValue];
}
