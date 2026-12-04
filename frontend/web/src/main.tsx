import { StrictMode, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { loadSecondaryModule } from './boot.js';
import './index.css';

const CONFIGURED_KEY = 'calc_plus_configured';
const PIN_KEY = 'calc_plus_pin';
const LANG_KEY = 'calc_plus_lang';
const EVENTS_KEY = 'calendar_events';
type CalcLang = 'en' | 'am' | 'om' | 'ti';
type CalendarEvent = { id: string; title: string; dateKey: string; time?: string };

const ETHIOPIC_NUMERALS: Record<number, string> = { 1: '፩', 2: '፪', 3: '፫', 4: '፬', 5: '፭', 6: '፮', 7: '፯', 8: '፰', 9: '፱', 10: '፲', 11: '፲፩', 12: '፲፪', 13: '፲፫', 14: '፲፬', 15: '፲፭', 16: '፲፮', 17: '፲፯', 18: '፲፰', 19: '፲፱', 20: '፳', 21: '፳፩', 22: '፳፪', 23: '፳፫', 24: '፳፬', 25: '፳፭', 26: '፳፮', 27: '፳፯', 28: '፳፰', 29: '፳፱', 30: '፴' };
const AMHARIC_DAY_WORDS: Record<number, string> = { 1: 'አንድ', 2: 'ሁለት', 3: 'ሦስት', 4: 'አራት', 5: 'አምስት', 6: 'ስድስት', 7: 'ሰባት', 8: 'ስምንት', 9: 'ዘጠኝ', 10: 'አስር', 11: 'አስራ አንድ', 12: 'አስራ ሁለት', 13: 'አስራ ሦስት', 14: 'አስራ አራት', 15: 'አስራ አምስት', 16: 'አስራ ስድስት', 17: 'አስራ ሰባት', 18: 'አስራ ስምንት', 19: 'አስራ ዘጠኝ', 20: 'ሃያ', 21: 'ሃያ አንድ', 22: 'ሃያ ሁለት', 23: 'ሃያ ሦስት', 24: 'ሃያ አራት', 25: 'ሃያ አምስት', 26: 'ሃያ ስድስት', 27: 'ሃያ ሰባት', 28: 'ሃያ ስምንት', 29: 'ሃያ ዘጠኝ', 30: 'ሰላሳ' };
const toEthiopicNumerals = (value: number | string) => ETHIOPIC_NUMERALS[Number(value)] ?? String(value);

function getStoredLanguage(): CalcLang {
  try { const value = localStorage.getItem(LANG_KEY); return value === 'am' || value === 'om' || value === 'ti' ? value : 'en'; } catch { return 'en'; }
}
function getStoredPin() { try { return localStorage.getItem(PIN_KEY) || '2580'; } catch { return '2580'; } }
function getStoredEvents(): CalendarEvent[] { try { const value = JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; } }

type CalendarLabels = { appTitle: string; subtitle: string; today: string; previous: string; next: string; options: string; close: string; unlockTitle: string; unlockPrompt: string; unlock: string; cancel: string; wrongPin: string; legend: string; weekdays: string[]; selected: string; };
const labels: Record<'en' | 'am', CalendarLabels> = {
  en: { appTitle: 'Calendar', subtitle: 'Keep track of your days', today: 'Today', previous: 'Previous month', next: 'Next month', options: 'Calendar options', close: 'Close', unlockTitle: 'Calendar options', unlockPrompt: 'Enter your passcode to open options.', unlock: 'Open', cancel: 'Cancel', wrongPin: 'That passcode was not accepted.', legend: 'Standard numerals: 1, 2, 3', weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], selected: 'selected' },
  am: { appTitle: 'የቀን መቁጠሪያ', subtitle: 'የቀን እቅድዎን ይከታተሉ', today: 'ዛሬ', previous: 'ያለፈው ወር', next: 'የሚቀጥለው ወር', options: 'የቀን መቁጠሪያ አማራጮች', close: 'ዝጋ', unlockTitle: 'የቀን መቁጠሪያ አማራጮች', unlockPrompt: 'አማራጮችን ለመክፈት የይለፍ ቃልዎን ያስገቡ።', unlock: 'ክፈት', cancel: 'ሰርዝ', wrongPin: 'የይለፍ ቃሉ አልተቀበለም።', legend: '፩ = አንድ · ፪ = ሁለት · ፫ = ሦስት', weekdays: ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'], selected: 'ተመርጧል' },
};

function LocalizedCalendar({ language, pin, onUnlock }: { language: CalcLang; pin: string; onUnlock: () => void }) {
  const isAmharic = language === 'am';
  const copy = isAmharic ? labels.am : labels.en;
  const [displayDate, setDisplayDate] = useState(() => new Date());
  const today = new Date();
  const todayEthiopicDay = Number(new Intl.DateTimeFormat('en-US-u-ca-ethiopic', { day: 'numeric' }).format(today));
  const [selectedDay, setSelectedDay] = useState(() => isAmharic ? todayEthiopicDay : today.getDate());
  const [unlockOpen, setUnlockOpen] = useState(false);
  const [unlockCode, setUnlockCode] = useState('');
  const [unlockError, setUnlockError] = useState('');
  const [events, setEvents] = useState<CalendarEvent[]>(getStoredEvents);
  const [eventTitle, setEventTitle] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'month' | 'agenda'>('month');
  const [dateCopied, setDateCopied] = useState(false);
  const monthLabel = useMemo(() => isAmharic ? new Intl.DateTimeFormat('am-ET-u-ca-ethiopic', { month: 'long', year: 'numeric' }).format(displayDate) : new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(displayDate), [displayDate, isAmharic]);
  const daysInMonth = new Date(displayDate.getFullYear(), displayDate.getMonth() + 1, 0).getDate();
  const firstDay = isAmharic ? 0 : new Date(displayDate.getFullYear(), displayDate.getMonth(), 1).getDay();
  const days = Array.from({ length: isAmharic ? 30 : daysInMonth }, (_, index) => index + 1);
  const isCurrentMonth = today.getFullYear() === displayDate.getFullYear() && today.getMonth() === displayDate.getMonth();
  const isSameDay = (day: number) => selectedDay === day;
  const isToday = (day: number) => isCurrentMonth && (isAmharic ? day === todayEthiopicDay : day === today.getDate());
  const shiftMonth = (amount: number) => setDisplayDate(new Date(displayDate.getFullYear(), displayDate.getMonth() + amount, 1));
  const chooseDay = (day: number) => setSelectedDay(Math.min(day, isAmharic ? 30 : daysInMonth));
  const selectedDateKey = `${displayDate.getFullYear()}-${displayDate.getMonth()}-${selectedDay}`;
  const selectedEvents = events.filter((event) => event.dateKey === selectedDateKey);
  const monthKey = `${displayDate.getFullYear()}-${displayDate.getMonth()}-`;
  const monthEvents = events.filter((event) => event.dateKey.startsWith(monthKey));
  const matchingEvents = events.filter((event) => event.title.toLowerCase().includes(searchQuery.trim().toLowerCase()));
  const upcomingEvents = [...matchingEvents].filter((event) => event.dateKey >= selectedDateKey).sort((a, b) => a.dateKey.localeCompare(b.dateKey) || (a.time || '').localeCompare(b.time || '')).slice(0, 3);
  const agendaEvents = [...matchingEvents].sort((a, b) => a.dateKey.localeCompare(b.dateKey) || (a.time || '').localeCompare(b.time || ''));
  const gregorianDateLabel = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' }).format(today);
  const ethiopicDateLabel = new Intl.DateTimeFormat('am-ET-u-ca-ethiopic', { dateStyle: 'full' }).format(today);
  const addEvent = () => { const title = eventTitle.trim(); if (!title) return; const next = [...events, { id: `${Date.now()}-${Math.random()}`, title, time: eventTime, dateKey: selectedDateKey }]; setEvents(next); setEventTitle(''); setEventTime(''); try { localStorage.setItem(EVENTS_KEY, JSON.stringify(next)); } catch { /* restricted storage */ } };
  const removeEvent = (id: string) => { const next = events.filter((event) => event.id !== id); setEvents(next); try { localStorage.setItem(EVENTS_KEY, JSON.stringify(next)); } catch { /* restricted storage */ } };
  const exportCalendar = () => { const body = matchingEvents.map((event) => { const dateParts = event.dateKey.split('-').map(Number); const year = dateParts[0] ?? today.getFullYear(); const month = dateParts[1] ?? today.getMonth(); const day = dateParts[2] ?? today.getDate(); const timeParts = (event.time || '09:00').split(':').map(Number); const hour = timeParts[0] ?? 9; const minute = timeParts[1] ?? 0; const start = new Date(year, month, day, hour, minute); const end = new Date(start.getTime() + 60 * 60 * 1000); const format = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z'); return `BEGIN:VEVENT\nUID:${event.id}\nDTSTART:${format(start)}\nDTEND:${format(end)}\nSUMMARY:${event.title.replace(/[\n;]/g, ',')}\nEND:VEVENT`; }).join('\n'); const blob = new Blob([`BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Safe Path//Calendar//EN\n${body}\nEND:VCALENDAR`], { type: 'text/calendar' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'safe-path-calendar.ics'; link.click(); URL.revokeObjectURL(url); };
  const copyDateBridge = async () => { const value = `${gregorianDateLabel} / ${ethiopicDateLabel}`; try { await navigator.clipboard.writeText(value); setDateCopied(true); window.setTimeout(() => setDateCopied(false), 1800); } catch { setDateCopied(false); } };
  const submitUnlock = () => { if (unlockCode === pin) { setUnlockOpen(false); onUnlock(); } else setUnlockError(copy.wrongPin); };
  return <main className="calendar-screen" aria-label={copy.appTitle} lang={isAmharic ? 'am' : 'en'}>
    <header className="calendar-appbar"><div className="calendar-brand"><span className="calendar-brand-mark">4</span><strong>{copy.appTitle}</strong></div><div className="calendar-app-actions"><button className="calendar-today-button" type="button" onClick={() => { setDisplayDate(new Date()); setSelectedDay(isAmharic ? todayEthiopicDay : today.getDate()); }}>{copy.today}</button><button className="calendar-options" type="button" aria-label={copy.options} onClick={() => { setUnlockCode(''); setUnlockError(''); setUnlockOpen(true); }}>⋮</button></div></header>
    <p className="calendar-subtitle">{copy.subtitle}</p>
    <section className="calendar-bridge" aria-label={isAmharic ? 'የዛሬ ቀን በሁለት የቀን አቆጣጠሮች' : 'Today in two calendars'}><div><span>{isAmharic ? 'ዛሬ በግሪጎሪያን' : 'Today · Gregorian'}</span><strong>{gregorianDateLabel}</strong></div><div><span>{isAmharic ? 'ዛሬ በኢትዮጵያዊ' : 'Today · Ethiopian'}</span><strong>{ethiopicDateLabel}</strong></div><button type="button" onClick={copyDateBridge}>{dateCopied ? (isAmharic ? 'ተቀድቷል' : 'Copied') : (isAmharic ? 'ቀኑን ቅዳ' : 'Copy dates')}</button></section>
    <div className="calendar-tools"><input aria-label={isAmharic ? 'ክስተቶችን ፈልግ' : 'Search events'} placeholder={isAmharic ? 'ክስተቶችን ፈልግ...' : 'Search events...'} value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} /><button type="button" onClick={exportCalendar} disabled={matchingEvents.length === 0}>{isAmharic ? 'አውርድ' : 'Export .ics'}</button></div>
    <div className="calendar-summary" aria-label={isAmharic ? 'የቀን መቁጠሪያ ማጠቃለያ' : 'Calendar summary'}><div><strong>{monthEvents.length}</strong><span>{isAmharic ? 'በዚህ ወር' : 'This month'}</span></div><div><strong>{events.length}</strong><span>{isAmharic ? 'ሁሉም ክስተቶች' : 'Saved events'}</span></div><div><strong>{selectedEvents.length}</strong><span>{isAmharic ? 'የተመረጠ ቀን' : 'Selected day'}</span></div></div>
    <section className="calendar-card" aria-label={monthLabel}><div className="calendar-toolbar"><button type="button" aria-label={copy.previous} onClick={() => shiftMonth(-1)}>‹</button><strong>{viewMode === 'month' ? monthLabel : (isAmharic ? 'የክስተቶች ዝርዝር' : 'Agenda')}</strong><button type="button" aria-label={copy.next} onClick={() => shiftMonth(1)}>›</button><button className="calendar-view-toggle" type="button" onClick={() => setViewMode(viewMode === 'month' ? 'agenda' : 'month')}>{viewMode === 'month' ? (isAmharic ? 'ዝርዝር' : 'Agenda') : (isAmharic ? 'ወር' : 'Month')}</button></div>{viewMode === 'month' ? <><div className="calendar-weekdays">{copy.weekdays.map((weekday) => <span key={weekday}>{weekday}</span>)}</div><div className="calendar-grid">{Array.from({ length: firstDay }, (_, index) => <span className="calendar-empty" key={`empty-${index}`} />)}{days.map((day) => <button type="button" className={`calendar-day${isToday(day) ? ' today' : ''}${isSameDay(day) ? ' selected' : ''}`} key={day} aria-pressed={isSameDay(day)} aria-label={`${isAmharic ? `${toEthiopicNumerals(day)}, ${AMHARIC_DAY_WORDS[day]}` : day}${isToday(day) ? `, ${copy.today}` : ''}${isSameDay(day) ? `, ${copy.selected}` : ''}`} onClick={() => chooseDay(day)}><span className="calendar-day-number">{isAmharic ? toEthiopicNumerals(day) : day}</span>{isAmharic && <small className="calendar-day-word">{AMHARIC_DAY_WORDS[day]}</small>}{events.some((event) => event.dateKey === `${displayDate.getFullYear()}-${displayDate.getMonth()}-${day}`) && <span className="calendar-event-dot" aria-hidden="true" />}</button>)}</div><div className="calendar-legend"><span className="today-dot" />{copy.today}<span className="amharic-number">{copy.legend}</span></div></> : <div className="calendar-agenda">{agendaEvents.length > 0 ? agendaEvents.map((event) => <button type="button" key={event.id} onClick={() => { const parts = event.dateKey.split('-'); setDisplayDate(new Date(Number(parts[0]), Number(parts[1]), 1)); setSelectedDay(Number(parts[2])); setViewMode('month'); }}><span>{event.time || '—'}</span><strong>{event.title}</strong><small>{event.dateKey}</small></button>) : <p className="calendar-no-events">{isAmharic ? 'ምንም ክስተት የለም።' : 'No events yet.'}</p>}</div>}<div className="calendar-events"><h2>{isAmharic ? 'የተመረጠው ቀን ክስተቶች' : 'Events for selected day'}</h2><div className="calendar-event-form"><input aria-label={isAmharic ? 'የክስተት ስም' : 'Event title'} placeholder={isAmharic ? 'የክስተት ስም ያስገቡ' : 'Add an event'} value={eventTitle} onChange={(event) => setEventTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') addEvent(); }} /><input aria-label={isAmharic ? 'ሰዓት' : 'Event time'} type="time" value={eventTime} onChange={(event) => setEventTime(event.target.value)} /><button type="button" onClick={addEvent}>{isAmharic ? 'ጨምር' : 'Add'}</button></div>{selectedEvents.length > 0 ? <ul>{selectedEvents.map((event) => <li key={event.id}><span>{event.time ? `${event.time} · ` : ''}{event.title}</span><button type="button" aria-label={`${isAmharic ? 'አስወግድ' : 'Remove'} ${event.title}`} onClick={() => removeEvent(event.id)}>×</button></li>)}</ul> : <p className="calendar-no-events">{isAmharic ? 'ለዚህ ቀን ክስተት የለም።' : 'No events for this day.'}</p>}</div>{upcomingEvents.length > 0 && <div className="calendar-upcoming"><h2>{isAmharic ? 'ቀጣይ ክስተቶች' : 'Coming up'}</h2>{upcomingEvents.map((event) => <button type="button" key={event.id} onClick={() => { const parts = event.dateKey.split('-'); setDisplayDate(new Date(Number(parts[0]), Number(parts[1]), 1)); setSelectedDay(Number(parts[2])); }}><span>{event.time || '—'}</span><strong>{event.title}</strong><small>{event.dateKey}</small></button>)}</div>}</section>
    {unlockOpen && <div className="calendar-unlock-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setUnlockOpen(false); }}><section className="calendar-unlock-dialog" role="dialog" aria-modal="true" aria-labelledby="unlock-title"><button className="calendar-unlock-close" type="button" aria-label={copy.close} onClick={() => setUnlockOpen(false)}>×</button><h2 id="unlock-title">{copy.unlockTitle}</h2><p>{copy.unlockPrompt}</p><input autoFocus type="password" inputMode="numeric" maxLength={4} value={unlockCode} onChange={(event) => { setUnlockCode(event.target.value.replace(/\D/g, '').slice(0, 4)); setUnlockError(''); }} onKeyDown={(event) => { if (event.key === 'Enter') submitUnlock(); }} /><div className="calendar-unlock-actions"><button type="button" onClick={() => setUnlockOpen(false)}>{copy.cancel}</button><button type="button" className="calendar-unlock-submit" onClick={submitUnlock}>{copy.unlock}</button></div>{unlockError && <p className="setup-error" role="alert">{unlockError}</p>}</section></div>}
  </main>;
}

const LANG_OPTIONS: Array<{ code: CalcLang; label: string }> = [{ code: 'en', label: 'English' }, { code: 'am', label: 'አማርኛ (Amharic)' }, { code: 'om', label: 'Afaan Oromoo' }, { code: 'ti', label: 'ትግርኛ (Tigrinya)' }];

export function CalcRoot() {
  const [configured, setConfigured] = useState(() => { try { return localStorage.getItem(CONFIGURED_KEY) === '1'; } catch { return true; } });
  const [setupPin, setSetupPin] = useState('');
  const [setupLang, setSetupLang] = useState<CalcLang>('en');
  const [setupError, setSetupError] = useState('');
  const completeSetup = () => { if (!/^\d{4}$/.test(setupPin)) { setSetupError(setupLang === 'am' ? 'ባለ 4 አሃዝ የይለፍ ቃል ያስገቡ።' : 'Enter a 4-digit passcode.'); return; } try { localStorage.setItem(PIN_KEY, setupPin); localStorage.setItem(LANG_KEY, setupLang); localStorage.setItem(CONFIGURED_KEY, '1'); } catch { /* restricted storage */ } setSetupError(''); setConfigured(true); };
  const openProtected = () => { window.history.replaceState(null, '', window.location.pathname + window.location.search); void loadSecondaryModule(); };
  if (!configured) { const am = setupLang === 'am'; return <main className="calculator" aria-label="Calendar setup"><h1>{am ? 'Calc Plus ማዘጋጃ' : 'Calc Plus'}</h1><p className="hint">{am ? 'ቋንቋዎን እና ባለ 4 አሃዝ የይለፍ ቃልዎን ይምረጡ።' : 'Choose your language and a 4-digit passcode.'}</p><div className="setup-card"><label htmlFor="setup-lang">{am ? 'ቋንቋ' : 'Language'}</label><select id="setup-lang" value={setupLang} onChange={(event) => setSetupLang(event.target.value as CalcLang)}>{LANG_OPTIONS.map((option) => <option key={option.code} value={option.code}>{option.label}</option>)}</select><label htmlFor="setup-pin">{am ? 'ባለ 4 አሃዝ የይለፍ ቃል' : '4-digit passcode'}</label><input id="setup-pin" type="password" inputMode="numeric" maxLength={4} placeholder={am ? 'ለምሳሌ 2580' : 'e.g. 2580'} value={setupPin} onChange={(event) => setSetupPin(event.target.value.replace(/\D/g, '').slice(0, 4))} />{setupError && <p className="setup-error">{setupError}</p>}<button type="button" onClick={completeSetup}>{am ? 'አስቀምጥ እና ቀን መቁጠሪያውን ክፈት' : 'Save and open calendar'}</button></div></main>; }
  return <LocalizedCalendar language={getStoredLanguage()} pin={getStoredPin()} onUnlock={openProtected} />;
}

const rootEl = document.getElementById('root');
if (rootEl) createRoot(rootEl).render(<StrictMode><CalcRoot /></StrictMode>);
