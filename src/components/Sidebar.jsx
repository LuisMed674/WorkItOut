import { useEffect, useState } from 'react';
import { MONTHS, parse, weeksOfMonth, daysBetween } from '../lib/dates';

// Edit these two links to change the "About Me!" dropdown.
const ABOUT_LINKS = [
  { label: 'Luis Medina', href: 'https://www.linkedin.com/in/luisamedinapozo/', icon: 'person-badge' },
  { label: 'Alissa De La Rosa', href: 'https://www.linkedin.com/in/alissa-de-la-rosa-aa7556354/', icon: 'github' },
];
const NAV = [
  ['home', 'house', 'Home'],
  ['workout', 'clipboard-check', 'Log Workout'],
  ['meal', 'egg-fried', 'Log Meal'],
  ['history', 'clock-history', 'History'],
];

// Shared by the desktop sidebar and the mobile offcanvas.
export default function Sidebar({ view, range, years, sessions, onNav, onSelectWeek, onOpenCatalog, onOpenWeight }) {
  const rd = parse(range.from);
  const [year, setYear] = useState(rd.getFullYear());
  const [openMonth, setOpenMonth] = useState(rd.getMonth());
  const [toolsOpen, setToolsOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  // Follow the selected week (e.g. when it is chosen from the Hub or after saving a log).
  useEffect(() => { setYear(rd.getFullYear()); setOpenMonth(rd.getMonth()); }, [range.from]); // eslint-disable-line react-hooks/exhaustive-deps

  const changeYear = (y) => { setYear(y); setOpenMonth(y === rd.getFullYear() ? rd.getMonth() : 0); };

  return (
      <div className="sidebar-body">
          <div className="nav-section">
              {NAV.map(([k, icon, label]) => (
                  <div key={k} className={`nav-link-item${view === k ? ' active' : ''}`} onClick={() => onNav(k)}>
                      <i className={`bi bi-${icon}`}/> {label}
                  </div>
              ))}
              <div className={`nav-link-item sub${view === 'session' ? ' active' : ''}`}
                   onClick={() => onNav('session')}>
                  <i className="bi bi-card-checklist"/> Session Detail
              </div>
          </div>
          <div className="sidebar-section">
              <div className={`month-header${toolsOpen ? ' open' : ''}`} onClick={() => setToolsOpen(!toolsOpen)}>
                  <span><i className="bi bi-journal-bookmark me-2"/>Additional Tools</span>
                  <i className="bi bi-chevron-right chevron"/>
              </div>
              {toolsOpen && (
                  <div className="week-list">
                      <div className="week-item" onClick={onOpenCatalog}>
                          <i className="bi bi-grid" style={{fontSize: 12}}/><span>Exercise Catalog</span>
                          <i className="bi bi-arrow-right arrow"/>
                      </div>
                      <div className="week-item" onClick={onOpenWeight}>
                          <i className="bi bi-graph-up-arrow" style={{fontSize: 12}}/><span>Weight Tracker</span>
                          <i className="bi bi-arrow-right arrow"/>
                      </div>
                      <div className="week-item" onClick={() => setAboutOpen(!aboutOpen)}>
                          <i className="bi bi-person-circle" style={{fontSize: 12}}/><span>About Me!</span>
                          <i className={`bi bi-chevron-${aboutOpen ? 'up' : 'down'} arrow`}/>
                      </div>
                      {aboutOpen && ABOUT_LINKS.map((l) => (
                          <a key={l.label} className="week-item sub" href={l.href} target="_blank"
                             rel="noopener noreferrer">
                              <i className={`bi bi-${l.icon}`} style={{fontSize: 12}}/><span>{l.label}</span>
                              <i className="bi bi-box-arrow-up-right arrow"/>
                          </a>
                      ))}
                  </div>
              )}
          </div>

          <div className="cal-head">
              <span className="cal-title">Workout calendar</span>
              <select className="year-select" value={year} onChange={(e) => changeYear(Number(e.target.value))}
                      aria-label="Year">
                  {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
          </div>

          <div className="month-nav">
              {MONTHS.map((name, m) => {
                  const open = openMonth === m;
                  const active = year === rd.getFullYear() && m === rd.getMonth();
                  return (
                      <div key={name}>
                          <div className={`month-header${open ? ' open' : ''}${active ? ' active' : ''}`}
                               onClick={() => setOpenMonth(open ? null : m)}>
                              <span>{name} {year}</span><i className="bi bi-chevron-right chevron"/>
                          </div>
                          {open && (
                              <div className="week-list">
                                  {weeksOfMonth(year, m).map((w) => {
                                      const a = parse(w.from), b = parse(w.to);
                                      const n = daysBetween(w.from, w.to).reduce((c, d) => c + (sessions[d]?.length || 0), 0);
                                      return (
                                          <div key={w.from}
                                               className={`week-item${w.from === range.from && w.to === range.to ? ' active' : ''}`}
                                               onClick={() => onSelectWeek(w)}>
                                              <span>{MONTHS[m].slice(0, 3)} {a.getDate()}{b.getDate() !== a.getDate() && ` – ${b.getDate()}`}</span>
                                              {n > 0 && <span className="week-badge">{n}</span>}
                                          </div>
                                      );
                                  })}
                              </div>
                          )}
                      </div>
                  );
              })}
          </div>

      </div>
  );
}
