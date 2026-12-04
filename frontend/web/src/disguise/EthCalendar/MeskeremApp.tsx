import { useEffect, useMemo, useRef, useState } from 'react';
import {
  addDaysToKey,
  type CalendarMode,
  diffDaysKeys,
  ETHIOPIC_MONTHS_AM,
  ETHIOPIC_MONTHS_EN,
  ethiopianMonthDays,
  formatDualDateSubtitle,
  fromEthiopicDate,
  FULL_WEEKDAYS_AM,
  FULL_WEEKDAYS_EN,
  GREGORIAN_MONTHS_AM,
  GREGORIAN_MONTHS_EN,
  parseDateKey,
  toDateKey,
  toEthiopicDate,
  toEthiopicNumeral,
  type UiLanguage,
  WEEKDAYS_AM,
  WEEKDAYS_EN,
} from './ethiopic.js';
import './meskerem.css';
import {
  analyzeCycles,
  buildSampleState,
  type DayEntry,
  type FlowLevel,
  getDayCycleSummary,
  hasAnyLog,
  isFlowEntry,
  loadTrackerState,
  saveTrackerState,
  type TrackerState,
} from './tracker.js';

type ActiveTab = 'calendar' | 'log' | 'insights';

const FLOW_OPTIONS: Array<{ value: FlowLevel; en: string; am: string }> = [
  { value: 'none', en: 'None', am: 'የለም' },
  { value: 'spotting', en: 'Spotting', am: 'ቀላል ነጠብጣብ' },
  { value: 'light', en: 'Light', am: 'ቀላል' },
  { value: 'medium', en: 'Medium', am: 'መካከለኛ' },
  { value: 'heavy', en: 'Heavy', am: 'ከባድ' },
];

const MOOD_OPTIONS = [
  { id: 'Steady', en: 'Steady', am: 'የተረጋጋ' },
  { id: 'Calm', en: 'Calm', am: 'ሰላማዊ' },
  { id: 'Energized', en: 'Energized', am: 'ንቁ' },
  { id: 'Sensitive', en: 'Sensitive', am: 'ስሜታዊ' },
  { id: 'Tired', en: 'Tired', am: 'ድካም' },
];

const SLEEP_OPTIONS = [
  { id: 'Restful (8h+)', en: 'Restful (8h+)', am: 'ጥሩ እንቅልፍ (8ሰ+)' },
  { id: 'Moderate (6-7h)', en: 'Moderate (6-7h)', am: 'መካከለኛ (6-7ሰ)' },
  { id: 'Short (<6h)', en: 'Short (<6h)', am: 'አጭር (<6ሰ)' },
];

const SYMPTOM_OPTIONS = [
  { id: 'Cramps', en: 'Cramps', am: 'ቁርጠት' },
  { id: 'Headache', en: 'Headache', am: 'ራስ ምታት' },
  { id: 'Bloating', en: 'Bloating', am: 'ሆድ መነፋት' },
  { id: 'Backache', en: 'Backache', am: 'የወገብ ህመም' },
];

const COPY = {
  en: {
    brand: 'Meskerem',
    navCalendar: 'Calendar',
    navLog: 'Log',
    navInsights: 'Insights',
    logToday: 'Log today',
    gregorian: 'Gregorian',
    ethiopian: 'Ethiopian (13 mo)',
    today: 'Today',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    options: 'Calendar options',
    legendPeriod: 'Period',
    legendPredicted: 'Predicted',
    legendFertile: 'Fertile',
    legendOvulation: 'Ovulation',
    sample: 'SAMPLE',
    listen: 'Listen',
    listening: 'Speaking…',
    dayOfCycle: (day: number) => `Day ${day} of your cycle`,
    noCycleYet: 'Log your period start to see cycle predictions',
    nextPeriodIn: (days: number) =>
      days === 0 ? 'Period expected today' : `Period in ${days} ${days === 1 ? 'day' : 'days'}`,
    nightMode: 'Night',
    lightMode: 'Light',
    switchToLight: 'Switch to light mode',
    switchToNight: 'Switch to night mode',
    resetSetup: 'Change passcode or language',
    avgSuffix: (days: number) => `${days}d avg`,
    phases: {
      period: 'Period active',
      fertile: 'Fertile window',
      ovulation: 'Ovulation day',
      follicular: 'Follicular phase',
      luteal: 'Luteal phase',
      untracked: 'Ready to track',
    },
    moodLabel: 'Mood',
    sleepLabel: 'Sleep',
    flowLabel: 'Flow',
    symptomsLabel: 'Symptoms',
    noteLabel: 'Notes',
    noEntry: 'No entry logged for this day.',
    updateEntry: 'Update entry',
    logThisDay: 'Log this day',
    saveEntry: 'Save entry',
    clearDay: 'Clear day',
    savedToast: 'Entry saved',
    insightsTitle: 'Cycle insights',
    avgCycleCard: 'Average cycle',
    avgPeriodCard: 'Average period',
    nextExpectedCard: 'Next expected period',
    recordedCyclesCard: 'Recorded cycles',
    recentLogs: 'Recent entries',
    resetSample: 'Load sample cycle',
    clearAll: 'Clear all logs',
    unlockTitle: 'Calendar options',
    unlockPrompt: 'Enter your passcode to open options.',
    unlock: 'Open',
    cancel: 'Cancel',
    close: 'Close',
    wrongPin: 'That passcode was not accepted.',
  },
  am: {
    brand: 'መስከረም',
    navCalendar: 'ቀን መቁጠሪያ',
    navLog: 'መዝገብ',
    navInsights: 'ግንዛቤዎች',
    logToday: 'ዛሬን መዝግብ',
    gregorian: 'ግሪጎሪያን',
    ethiopian: 'ኢትዮጵያዊ (13 ወር)',
    today: 'ዛሬ',
    prevMonth: 'ያለፈው ወር',
    nextMonth: 'የሚቀጥለው ወር',
    options: 'የቀን መቁጠሪያ አማራጮች',
    legendPeriod: 'የወር አበባ',
    legendPredicted: 'የተገመተ',
    legendFertile: 'ለም ቀናት',
    legendOvulation: 'እንቁላል መውጫ',
    sample: 'ናሙና',
    listen: 'አዳምጥ',
    listening: 'በመናገር ላይ…',
    dayOfCycle: (day: number) => `የዑደትዎ ቀን ${day}`,
    noCycleYet: 'ግምቶችን ለማየት የወር አበባ ቀንዎን ይመዝግቡ',
    nextPeriodIn: (days: number) => (days === 0 ? 'የወር አበባ ዛሬ ይጠበቃል' : `የወር አበባ በ${days} ቀናት ውስጥ`),
    nightMode: 'ማታ',
    lightMode: 'ቀን',
    switchToLight: 'ወደ ቀን ገጽታ ቀይር',
    switchToNight: 'ወደ ማታ ገጽታ ቀይር',
    resetSetup: 'የይለፍ ቃል ወይም ቋንቋ ቀይር',
    avgSuffix: (days: number) => `${days}ቀ አማካይ`,
    phases: {
      period: 'የወር አበባ ቀናት',
      fertile: 'ለም ቀናት',
      ovulation: 'እንቁላል መውጫ ቀን',
      follicular: 'የመጀመሪያ ዑደት',
      luteal: 'የዑደት ሁለተኛ ክፍል',
      untracked: 'ለመመዝገብ ዝግጁ',
    },
    moodLabel: 'ስሜት',
    sleepLabel: 'እንቅልፍ',
    flowLabel: 'ፍሰት',
    symptomsLabel: 'ምልክቶች',
    noteLabel: 'ማስታወሻ',
    noEntry: 'ለዚህ ቀን የተመዘገበ መረጃ የለም።',
    updateEntry: 'መዝገቡን አዘምን',
    logThisDay: 'ይህን ቀን መዝግብ',
    saveEntry: 'መዝገቡን አስቀምጥ',
    clearDay: 'ቀኑን አጽዳ',
    savedToast: 'መዝገቡ ተቀምጧል',
    insightsTitle: 'የዑደት ግንዛቤዎች',
    avgCycleCard: 'አማካይ ዑደት',
    avgPeriodCard: 'አማካይ የወር አበባ',
    nextExpectedCard: 'ቀጣይ የሚጠበቀው',
    recordedCyclesCard: 'የተመዘገቡ ዑደቶች',
    recentLogs: 'የቅርብ ጊዜ መዝገቦች',
    resetSample: 'ናሙና መረጃ ጫን',
    clearAll: 'ሁሉንም አጽዳ',
    unlockTitle: 'የቀን መቁጠሪያ አማራጮች',
    unlockPrompt: 'አማራጮችን ለመክፈት የይለፍ ቃልዎን ያስገቡ።',
    unlock: 'ክፈት',
    cancel: 'ሰርዝ',
    close: 'ዝጋ',
    wrongPin: 'የይለፍ ቃሉ አልተቀበለም።',
  },
};

export function CrescentMark() {
  return (
    <span className="meskerem-logo-ring" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path
          d="M15.5 4.8A7.5 7.5 0 1 0 19.2 16a6.2 6.2 0 0 1-3.7-11.2Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

type DayCell = {
  key: string;
  date: Date;
  primaryNum: string;
  secondaryNum: string;
};

export function MeskeremApp({
  initialLanguage,
  pin,
  onUnlock,
  onResetSetup,
}: {
  initialLanguage: 'en' | 'am' | 'om' | 'ti';
  pin: string;
  onUnlock: () => void;
  onResetSetup?: () => void;
}) {
  const [lang, setLang] = useState<UiLanguage>(initialLanguage === 'am' ? 'am' : 'en');
  const [theme, setTheme] = useState<'night' | 'light'>(() => {
    try {
      return localStorage.getItem('meskerem_theme') === 'light' ? 'light' : 'night';
    } catch {
      return 'night';
    }
  });
  const [calendarMode, setCalendarMode] = useState<CalendarMode>('gregorian');
  const [activeTab, setActiveTab] = useState<ActiveTab>('calendar');
  const [tracker, setTracker] = useState<TrackerState>(() => loadTrackerState());

  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => toDateKey(today), [today]);

  const [selectedKey, setSelectedKey] = useState<string>(todayKey);
  const [gregView, setGregView] = useState<{ year: number; month: number }>({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const [ethView, setEthView] = useState<{ year: number; month: number }>(() => {
    const eth = toEthiopicDate(today);
    return { year: eth.year, month: eth.month };
  });

  // Unlock dialog state
  const [unlockOpen, setUnlockOpen] = useState(false);
  const [unlockCode, setUnlockCode] = useState('');
  const [unlockError, setUnlockError] = useState('');
  const keyBufferRef = useRef('');
  const keyTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const clearBuffer = () => {
      keyBufferRef.current = '';
      if (keyTimerRef.current !== undefined) {
        window.clearTimeout(keyTimerRef.current);
        keyTimerRef.current = undefined;
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (unlockOpen) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (/^[0-9]$/.test(event.key)) {
        const next = (keyBufferRef.current + event.key).slice(-4);
        keyBufferRef.current = next;
        if (keyTimerRef.current !== undefined) window.clearTimeout(keyTimerRef.current);
        keyTimerRef.current = window.setTimeout(clearBuffer, 4000);
        if (next === pin) {
          clearBuffer();
          onUnlock();
        }
        return;
      }
      if (event.key === 'Backspace') {
        keyBufferRef.current = keyBufferRef.current.slice(0, -1);
        return;
      }
      if (event.key === 'Escape') {
        clearBuffer();
      } else if (event.key === 'Enter' && keyBufferRef.current === pin) {
        clearBuffer();
        onUnlock();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearBuffer();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onUnlock, pin, unlockOpen]);

  // Audio readout state
  const [speaking, setSpeaking] = useState(false);

  // Log form draft state
  const [draftEntry, setDraftEntry] = useState<DayEntry>(
    () => tracker.entries[selectedKey] ?? { flow: 'none', moods: [], symptoms: [] },
  );
  const [saveMessage, setSaveMessage] = useState('');

  const copy = COPY[lang];
  const analysis = useMemo(
    () => analyzeCycles(tracker.entries, todayKey),
    [tracker.entries, todayKey],
  );

  const selectedDate = useMemo(() => parseDateKey(selectedKey), [selectedKey]);
  const selectedSummary = useMemo(
    () => getDayCycleSummary(selectedKey, tracker.entries, analysis),
    [selectedKey, tracker.entries, analysis],
  );

  const openLogForKey = (key: string) => {
    setSelectedKey(key);
    const existing = tracker.entries[key];
    setDraftEntry(
      existing
        ? {
            flow: existing.flow ?? 'none',
            moods: [...existing.moods],
            sleep: existing.sleep,
            symptoms: [...existing.symptoms],
            note: existing.note ?? '',
          }
        : { flow: 'none', moods: [], symptoms: [], note: '' },
    );
    setSaveMessage('');
    setActiveTab('log');
  };

  const selectDate = (key: string) => {
    setSelectedKey(key);
    const d = parseDateKey(key);
    setGregView({ year: d.getFullYear(), month: d.getMonth() });
    const eth = toEthiopicDate(d);
    setEthView({ year: eth.year, month: eth.month });
  };

  const jumpToday = () => {
    selectDate(todayKey);
  };

  const shiftMonth = (delta: number) => {
    if (calendarMode === 'gregorian') {
      const next = new Date(gregView.year, gregView.month + delta, 1);
      setGregView({ year: next.getFullYear(), month: next.getMonth() });
    } else {
      let month = ethView.month + delta;
      let year = ethView.year;
      while (month > 13) {
        month -= 13;
        year += 1;
      }
      while (month < 1) {
        month += 13;
        year -= 1;
      }
      setEthView({ year, month });
    }
  };

  const switchCalendarMode = (nextMode: CalendarMode) => {
    if (nextMode === calendarMode) return;
    if (nextMode === 'ethiopian') {
      const eth = toEthiopicDate(selectedDate);
      setEthView({ year: eth.year, month: eth.month });
    } else {
      setGregView({ year: selectedDate.getFullYear(), month: selectedDate.getMonth() });
    }
    setCalendarMode(nextMode);
  };

  // Build calendar cells
  const { monthHeading, leadingEmpties, cells } = useMemo(() => {
    if (calendarMode === 'gregorian') {
      const totalDays = new Date(gregView.year, gregView.month + 1, 0).getDate();
      const firstWeekday = new Date(gregView.year, gregView.month, 1).getDay();
      const heading = `${lang === 'am' ? GREGORIAN_MONTHS_AM[gregView.month] : GREGORIAN_MONTHS_EN[gregView.month]} ${gregView.year}`;
      const list: DayCell[] = [];
      for (let day = 1; day <= totalDays; day += 1) {
        const d = new Date(gregView.year, gregView.month, day);
        const eth = toEthiopicDate(d);
        list.push({
          key: toDateKey(d),
          date: d,
          primaryNum: String(day),
          secondaryNum: lang === 'am' ? toEthiopicNumeral(eth.day) : String(eth.day),
        });
      }
      return { monthHeading: heading, leadingEmpties: firstWeekday, cells: list };
    }

    const totalDays = ethiopianMonthDays(ethView.year, ethView.month);
    const firstEthDate = fromEthiopicDate({ year: ethView.year, month: ethView.month, day: 1 });
    const firstWeekday = firstEthDate.getDay();
    const heading = `${lang === 'am' ? ETHIOPIC_MONTHS_AM[ethView.month - 1] : ETHIOPIC_MONTHS_EN[ethView.month - 1]} ${ethView.year}`;
    const list: DayCell[] = [];
    for (let day = 1; day <= totalDays; day += 1) {
      const d = fromEthiopicDate({ year: ethView.year, month: ethView.month, day });
      list.push({
        key: toDateKey(d),
        date: d,
        primaryNum: lang === 'am' ? toEthiopicNumeral(day) : String(day),
        secondaryNum: String(d.getDate()),
      });
    }
    return { monthHeading: heading, leadingEmpties: firstWeekday, cells: list };
  }, [calendarMode, ethView, gregView, lang]);

  const handleSaveEntry = () => {
    const nextEntries = { ...tracker.entries };
    if (hasAnyLog(draftEntry)) {
      nextEntries[selectedKey] = {
        flow: draftEntry.flow ?? 'none',
        moods: [...draftEntry.moods],
        sleep: draftEntry.sleep,
        symptoms: [...draftEntry.symptoms],
        note: draftEntry.note?.trim() || undefined,
      };
    } else {
      delete nextEntries[selectedKey];
    }
    const nextState: TrackerState = { entries: nextEntries, isSample: false };
    setTracker(nextState);
    saveTrackerState(nextState);
    setSaveMessage(copy.savedToast);
    setActiveTab('calendar');
  };

  const handleClearDay = () => {
    const nextEntries = { ...tracker.entries };
    delete nextEntries[selectedKey];
    const nextState: TrackerState = { entries: nextEntries, isSample: false };
    setTracker(nextState);
    saveTrackerState(nextState);
    setDraftEntry({ flow: 'none', moods: [], symptoms: [], note: '' });
    setActiveTab('calendar');
  };

  const toggleListen = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const summaryText = selectedSummary.cycleDay
      ? `${copy.dayOfCycle(selectedSummary.cycleDay)}. ${copy.nextPeriodIn(selectedSummary.daysUntilNext ?? 0)}. ${copy.phases[selectedSummary.phase]}.`
      : copy.noCycleYet;
    const utterance = new SpeechSynthesisUtterance(summaryText);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const submitUnlock = (codeToCheck = unlockCode) => {
    if (codeToCheck === pin) {
      setUnlockOpen(false);
      onUnlock();
    } else {
      setUnlockError(copy.wrongPin);
    }
  };

  const handleUnlockInput = (nextRaw: string) => {
    const next = nextRaw.replace(/\D/g, '').slice(0, 4);
    setUnlockCode(next);
    setUnlockError('');
    if (next.length === 4 && next === pin) {
      setUnlockOpen(false);
      onUnlock();
    }
  };

  const weekdayIndex = selectedDate.getDay();
  const weekdayTitle = `${FULL_WEEKDAYS_EN[weekdayIndex]} · ${FULL_WEEKDAYS_AM[weekdayIndex]}`;
  const selectedEntry = tracker.entries[selectedKey];
  const weekdays = lang === 'am' ? WEEKDAYS_AM : WEEKDAYS_EN;

  const translateMood = (id: string) => MOOD_OPTIONS.find((m) => m.id === id)?.[lang] ?? id;
  const translateSleep = (id: string) => SLEEP_OPTIONS.find((s) => s.id === id)?.[lang] ?? id;
  const translateFlow = (flow: FlowLevel) =>
    FLOW_OPTIONS.find((f) => f.value === flow)?.[lang] ?? flow;

  const toggleTheme = () => {
    const next = theme === 'night' ? 'light' : 'night';
    setTheme(next);
    try {
      localStorage.setItem('meskerem_theme', next);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="meskerem-shell" data-theme={theme} lang={lang}>
      <header className="meskerem-topbar">
        <div className="meskerem-topbar-inner">
          <div className="meskerem-brand">
            <CrescentMark />
            <span className="meskerem-brand-name">{copy.brand}</span>
          </div>

          <nav className="meskerem-nav" aria-label="Primary navigation">
            <button
              type="button"
              className={`meskerem-nav-tab${activeTab === 'calendar' ? ' active' : ''}`}
              aria-current={activeTab === 'calendar' ? 'page' : undefined}
              onClick={() => setActiveTab('calendar')}
            >
              {copy.navCalendar}
            </button>
            <button
              type="button"
              className={`meskerem-nav-tab${activeTab === 'log' ? ' active' : ''}`}
              aria-current={activeTab === 'log' ? 'page' : undefined}
              onClick={() => openLogForKey(selectedKey)}
            >
              {copy.navLog}
            </button>
            <button
              type="button"
              className={`meskerem-nav-tab${activeTab === 'insights' ? ' active' : ''}`}
              aria-current={activeTab === 'insights' ? 'page' : undefined}
              onClick={() => setActiveTab('insights')}
            >
              {copy.navInsights}
            </button>
          </nav>

          <div className="meskerem-topbar-actions">
            <button
              type="button"
              className="meskerem-theme-btn"
              aria-label={theme === 'night' ? copy.switchToLight : copy.switchToNight}
              onClick={toggleTheme}
            >
              {theme === 'night' ? `☀ ${copy.lightMode}` : `🌙 ${copy.nightMode}`}
            </button>
            <button
              type="button"
              className="meskerem-btn-primary"
              onClick={() => openLogForKey(todayKey)}
            >
              {copy.logToday}
            </button>
            <button
              type="button"
              className="meskerem-options-btn"
              aria-label={copy.options}
              onClick={() => {
                setUnlockCode('');
                setUnlockError('');
                setUnlockOpen(true);
              }}
            >
              ⋮
            </button>
          </div>
        </div>
      </header>

      <main className="meskerem-main">
        {activeTab === 'calendar' && (
          <div className="meskerem-grid-layout">
            <section className="meskerem-calendar-card" aria-label={monthHeading}>
              <div className="meskerem-card-controls">
                <div className="meskerem-pill-group" role="group" aria-label="Calendar system">
                  <button
                    type="button"
                    className={`meskerem-pill-btn${calendarMode === 'gregorian' ? ' active' : ''}`}
                    aria-pressed={calendarMode === 'gregorian'}
                    onClick={() => switchCalendarMode('gregorian')}
                  >
                    {copy.gregorian}
                  </button>
                  <button
                    type="button"
                    className={`meskerem-pill-btn${calendarMode === 'ethiopian' ? ' active' : ''}`}
                    aria-pressed={calendarMode === 'ethiopian'}
                    onClick={() => switchCalendarMode('ethiopian')}
                  >
                    {copy.ethiopian}
                  </button>
                </div>

                <div className="meskerem-pill-group" role="group" aria-label="Language">
                  <button
                    type="button"
                    className={`meskerem-pill-btn${lang === 'en' ? ' active' : ''}`}
                    aria-pressed={lang === 'en'}
                    onClick={() => setLang('en')}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    className={`meskerem-pill-btn${lang === 'am' ? ' active' : ''}`}
                    aria-pressed={lang === 'am'}
                    onClick={() => setLang('am')}
                  >
                    አማ
                  </button>
                </div>
              </div>

              <div className="meskerem-month-bar">
                <button
                  type="button"
                  className="meskerem-month-nav"
                  aria-label={copy.prevMonth}
                  onClick={() => shiftMonth(-1)}
                >
                  ‹
                </button>
                <div className="meskerem-month-title-wrap">
                  <h2 className="meskerem-month-title">{monthHeading}</h2>
                  <button type="button" className="meskerem-today-chip" onClick={jumpToday}>
                    {copy.today}
                  </button>
                </div>
                <button
                  type="button"
                  className="meskerem-month-nav"
                  aria-label={copy.nextMonth}
                  onClick={() => shiftMonth(1)}
                >
                  ›
                </button>
              </div>

              <div className="meskerem-weekdays" aria-hidden="true">
                {weekdays.map((wd) => (
                  <span key={wd}>{wd}</span>
                ))}
              </div>

              <div className="meskerem-days-grid">
                {Array.from({ length: leadingEmpties }, (_, idx) => (
                  <span className="meskerem-day-empty" key={`empty-${idx}`} />
                ))}
                {cells.map((cell) => {
                  const entry = tracker.entries[cell.key];
                  const isPeriod = isFlowEntry(entry);
                  const isPredicted = !isPeriod && analysis.predictedPeriodKeys.has(cell.key);
                  const isFertile = !isPeriod && analysis.fertileKeys.has(cell.key);
                  const isOvulation = analysis.ovulationKeys.has(cell.key);
                  const hasLog = hasAnyLog(entry);
                  const isSelected = cell.key === selectedKey;
                  const isToday = cell.key === todayKey;

                  const classes = [
                    'meskerem-day-cell',
                    isPeriod ? 'period' : '',
                    isPredicted ? 'predicted' : '',
                    isFertile ? 'fertile' : '',
                    isSelected ? 'selected' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <button
                      type="button"
                      key={cell.key}
                      className={classes}
                      aria-pressed={isSelected}
                      aria-label={formatDualDateSubtitle(cell.date, lang)}
                      onClick={() => selectDate(cell.key)}
                    >
                      {isToday && <span className="meskerem-today-marker" aria-hidden="true" />}
                      <span className="meskerem-day-sub" aria-hidden="true">
                        {cell.secondaryNum}
                      </span>
                      <span className="meskerem-day-num">{cell.primaryNum}</span>
                      <span className="meskerem-day-dots" aria-hidden="true">
                        {hasLog && !isPeriod && <span className="meskerem-dot-log" />}
                        {isOvulation && <span className="meskerem-dot-ovul" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="meskerem-legend">
                <span className="meskerem-legend-item">
                  <span className="meskerem-swatch-period" />
                  {copy.legendPeriod}
                </span>
                <span className="meskerem-legend-item">
                  <span className="meskerem-swatch-predicted" />
                  {copy.legendPredicted}
                </span>
                <span className="meskerem-legend-item">
                  <span className="meskerem-swatch-fertile" />
                  {copy.legendFertile}
                </span>
                <span className="meskerem-legend-item">
                  <span className="meskerem-swatch-ovulation" />
                  {copy.legendOvulation}
                </span>
              </div>
            </section>

            <aside className="meskerem-summary-col" aria-label="Cycle summary">
              <div>
                <div className="meskerem-day-header">
                  <h1 className="meskerem-day-heading">{weekdayTitle}</h1>
                  {tracker.isSample && <span className="meskerem-sample-tag">{copy.sample}</span>}
                </div>
                <p className="meskerem-dual-subtitle">
                  {formatDualDateSubtitle(selectedDate, lang)}
                </p>
              </div>

              <section className="meskerem-info-card">
                <div className="meskerem-cycle-top">
                  <div>
                    <h2 className="meskerem-cycle-title">
                      {selectedSummary.cycleDay
                        ? copy.dayOfCycle(selectedSummary.cycleDay)
                        : copy.noCycleYet}
                    </h2>
                    {selectedSummary.daysUntilNext !== null && (
                      <p className="meskerem-cycle-countdown">
                        {copy.nextPeriodIn(selectedSummary.daysUntilNext)}
                      </p>
                    )}
                  </div>
                  <button type="button" className="meskerem-listen-btn" onClick={toggleListen}>
                    <span aria-hidden="true">🔊</span>
                    <span>{speaking ? copy.listening : copy.listen}</span>
                  </button>
                </div>

                <div className="meskerem-cycle-footer">
                  <span className="meskerem-phase-label">{copy.phases[selectedSummary.phase]}</span>
                  <span className="meskerem-avg-label">
                    {copy.avgSuffix(analysis.avgCycleLength)}
                  </span>
                </div>
              </section>

              <div className="meskerem-diamond-divider" aria-hidden="true">
                ◇◇◇◇◇
              </div>

              <section className="meskerem-info-card">
                <p className="meskerem-entry-date">
                  {lang === 'am'
                    ? GREGORIAN_MONTHS_AM[selectedDate.getMonth()]
                    : GREGORIAN_MONTHS_EN[selectedDate.getMonth()]}{' '}
                  {selectedDate.getDate()}, {selectedDate.getFullYear()}
                </p>

                {hasAnyLog(selectedEntry) ? (
                  <div className="meskerem-entry-list">
                    {isFlowEntry(selectedEntry) && selectedEntry?.flow && (
                      <span>
                        <strong>{copy.flowLabel}:</strong> {translateFlow(selectedEntry.flow)}
                      </span>
                    )}
                    {selectedEntry && selectedEntry.moods.length > 0 && (
                      <span>
                        <strong>{copy.moodLabel}:</strong>{' '}
                        {selectedEntry.moods.map(translateMood).join(', ')}
                      </span>
                    )}
                    {selectedEntry?.sleep && (
                      <span>
                        <strong>{copy.sleepLabel}:</strong> {translateSleep(selectedEntry.sleep)}
                      </span>
                    )}
                    {selectedEntry?.note && <span>{selectedEntry.note}</span>}
                  </div>
                ) : (
                  <p className="meskerem-entry-list">{copy.noEntry}</p>
                )}

                <button
                  type="button"
                  className="meskerem-btn-outline meskerem-full-btn"
                  onClick={() => openLogForKey(selectedKey)}
                >
                  {hasAnyLog(selectedEntry) ? copy.updateEntry : copy.logThisDay}
                </button>
              </section>

              <button
                type="button"
                className="meskerem-btn-primary meskerem-full-btn"
                onClick={() => openLogForKey(todayKey)}
              >
                {copy.logToday}
              </button>
              {saveMessage && (
                <p className="meskerem-cycle-sub" role="status">
                  {saveMessage}
                </p>
              )}
            </aside>
          </div>
        )}

        {activeTab === 'log' && (
          <section className="meskerem-panel-page" aria-label={copy.navLog}>
            <div className="meskerem-day-header">
              <div>
                <h1 className="meskerem-day-heading">{weekdayTitle}</h1>
                <p className="meskerem-dual-subtitle">
                  {formatDualDateSubtitle(selectedDate, lang)}
                </p>
              </div>
              <div className="meskerem-pill-group">
                <button
                  type="button"
                  className="meskerem-pill-btn"
                  onClick={() => openLogForKey(addDaysToKey(selectedKey, -1))}
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="meskerem-pill-btn"
                  onClick={() => openLogForKey(todayKey)}
                >
                  {copy.today}
                </button>
                <button
                  type="button"
                  className="meskerem-pill-btn"
                  onClick={() => openLogForKey(addDaysToKey(selectedKey, 1))}
                >
                  ›
                </button>
              </div>
            </div>

            <div className="meskerem-info-card">
              <p className="meskerem-section-label">{copy.flowLabel}</p>
              <div className="meskerem-chip-row">
                {FLOW_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`meskerem-choice-chip${
                      (draftEntry.flow ?? 'none') === opt.value
                        ? opt.value === 'none'
                          ? ' active'
                          : ' flow-active'
                        : ''
                    }`}
                    onClick={() => setDraftEntry((cur) => ({ ...cur, flow: opt.value }))}
                  >
                    {opt[lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="meskerem-info-card">
              <p className="meskerem-section-label">{copy.moodLabel}</p>
              <div className="meskerem-chip-row">
                {MOOD_OPTIONS.map((opt) => {
                  const selected = draftEntry.moods.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`meskerem-choice-chip${selected ? ' active' : ''}`}
                      onClick={() =>
                        setDraftEntry((cur) => ({
                          ...cur,
                          moods: selected
                            ? cur.moods.filter((m) => m !== opt.id)
                            : [...cur.moods, opt.id],
                        }))
                      }
                    >
                      {opt[lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="meskerem-info-card">
              <p className="meskerem-section-label">{copy.sleepLabel}</p>
              <div className="meskerem-chip-row">
                {SLEEP_OPTIONS.map((opt) => {
                  const selected = draftEntry.sleep === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`meskerem-choice-chip${selected ? ' active' : ''}`}
                      onClick={() =>
                        setDraftEntry((cur) => ({
                          ...cur,
                          sleep: selected ? undefined : opt.id,
                        }))
                      }
                    >
                      {opt[lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="meskerem-info-card">
              <p className="meskerem-section-label">{copy.symptomsLabel}</p>
              <div className="meskerem-chip-row">
                {SYMPTOM_OPTIONS.map((opt) => {
                  const selected = draftEntry.symptoms.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`meskerem-choice-chip${selected ? ' active' : ''}`}
                      onClick={() =>
                        setDraftEntry((cur) => ({
                          ...cur,
                          symptoms: selected
                            ? cur.symptoms.filter((s) => s !== opt.id)
                            : [...cur.symptoms, opt.id],
                        }))
                      }
                    >
                      {opt[lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="meskerem-info-card">
              <label htmlFor="meskerem-note" className="meskerem-section-label">
                {copy.noteLabel}
              </label>
              <textarea
                id="meskerem-note"
                className="meskerem-textarea"
                value={draftEntry.note ?? ''}
                onChange={(e) => setDraftEntry((cur) => ({ ...cur, note: e.target.value }))}
              />
            </div>

            <div className="meskerem-modal-actions">
              <button type="button" className="meskerem-btn-outline" onClick={handleClearDay}>
                {copy.clearDay}
              </button>
              <button type="button" className="meskerem-btn-primary" onClick={handleSaveEntry}>
                {copy.saveEntry}
              </button>
            </div>
          </section>
        )}

        {activeTab === 'insights' && (
          <section className="meskerem-panel-page" aria-label={copy.insightsTitle}>
            <div className="meskerem-day-header">
              <h1 className="meskerem-day-heading">{copy.insightsTitle}</h1>
              {tracker.isSample && <span className="meskerem-sample-tag">{copy.sample}</span>}
            </div>

            <div className="meskerem-insights-grid">
              <div className="meskerem-info-card">
                <p className="meskerem-section-label">{copy.avgCycleCard}</p>
                <p className="meskerem-stat-value">{analysis.avgCycleLength}d</p>
              </div>
              <div className="meskerem-info-card">
                <p className="meskerem-section-label">{copy.avgPeriodCard}</p>
                <p className="meskerem-stat-value">{analysis.avgPeriodLength}d</p>
              </div>
              <div className="meskerem-info-card">
                <p className="meskerem-section-label">{copy.recordedCyclesCard}</p>
                <p className="meskerem-stat-value">{analysis.cycles.length}</p>
              </div>
            </div>

            <div className="meskerem-info-card">
              <p className="meskerem-section-label">{copy.nextExpectedCard}</p>
              <p className="meskerem-cycle-title">
                {analysis.nextPredictedStart
                  ? formatDualDateSubtitle(parseDateKey(analysis.nextPredictedStart), lang)
                  : copy.noCycleYet}
              </p>
              {analysis.nextPredictedStart && (
                <p className="meskerem-cycle-sub">
                  {copy.nextPeriodIn(
                    Math.max(0, diffDaysKeys(todayKey, analysis.nextPredictedStart)),
                  )}
                </p>
              )}
            </div>

            <div className="meskerem-info-card">
              <p className="meskerem-section-label">{copy.recentLogs}</p>
              <div className="meskerem-entry-list">
                {Object.keys(tracker.entries)
                  .sort()
                  .reverse()
                  .slice(0, 6)
                  .map((key) => {
                    const entry = tracker.entries[key]!;
                    const parts: string[] = [];
                    if (isFlowEntry(entry) && entry.flow) parts.push(translateFlow(entry.flow));
                    if (entry.moods.length > 0)
                      parts.push(entry.moods.map(translateMood).join(', '));
                    if (entry.sleep) parts.push(translateSleep(entry.sleep));
                    return (
                      <span key={key}>
                        <strong>{key}:</strong> {parts.join(' · ') || copy.noEntry}
                      </span>
                    );
                  })}
              </div>
              <div className="meskerem-modal-actions">
                <button
                  type="button"
                  className="meskerem-btn-outline"
                  onClick={() => {
                    const sample = buildSampleState(today);
                    setTracker(sample);
                    saveTrackerState(sample);
                  }}
                >
                  {copy.resetSample}
                </button>
                <button
                  type="button"
                  className="meskerem-btn-outline"
                  onClick={() => {
                    const empty: TrackerState = { entries: {}, isSample: false };
                    setTracker(empty);
                    saveTrackerState(empty);
                  }}
                >
                  {copy.clearAll}
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {unlockOpen && (
        <div
          className="meskerem-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setUnlockOpen(false);
          }}
        >
          <section
            className="meskerem-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="unlock-title"
          >
            <button
              className="meskerem-modal-close"
              type="button"
              aria-label={copy.close}
              onClick={() => setUnlockOpen(false)}
            >
              ×
            </button>
            <h2 id="unlock-title">{copy.unlockTitle}</h2>
            <p>{copy.unlockPrompt}</p>
            <input
              autoFocus
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={unlockCode}
              onChange={(event) => handleUnlockInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') submitUnlock();
              }}
            />
            <div className="meskerem-keypad" role="group" aria-label="Passcode keypad">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  className="meskerem-keypad-btn"
                  onClick={() => handleUnlockInput(unlockCode + digit)}
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                className="meskerem-keypad-btn"
                aria-label="Backspace"
                onClick={() => handleUnlockInput(unlockCode.slice(0, -1))}
              >
                ⌫
              </button>
              <button
                type="button"
                className="meskerem-keypad-btn"
                onClick={() => handleUnlockInput(unlockCode + '0')}
              >
                0
              </button>
              <button
                type="button"
                className="meskerem-keypad-btn"
                aria-label="Clear"
                onClick={() => handleUnlockInput('')}
              >
                C
              </button>
            </div>
            {onResetSetup && (
              <button
                type="button"
                className="meskerem-link-btn"
                onClick={() => {
                  setUnlockOpen(false);
                  onResetSetup();
                }}
              >
                {copy.resetSetup}
              </button>
            )}
            <div className="meskerem-modal-actions">
              <button
                type="button"
                className="meskerem-btn-outline"
                onClick={() => setUnlockOpen(false)}
              >
                {copy.cancel}
              </button>
              <button type="button" className="meskerem-btn-primary" onClick={() => submitUnlock()}>
                {copy.unlock}
              </button>
            </div>
            {unlockError && (
              <p className="meskerem-error" role="alert">
                {unlockError}
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
