import { useMemo, useState, type FormEvent } from 'react';

interface DiaryEntry {
  id: string;
  date: string;
  title: string;
  mood: string;
  body: string;
  tags?: string[];
  favorite?: boolean;
  updatedAt?: string;
}

const DIARY_KEY = 'cycle_diary_entries_v1';

const MOOD_OPTIONS = ['Peaceful', 'Happy', 'Reflective', 'Grateful', 'Busy', 'Tired'] as const;

const WRITING_PROMPTS = [
  'What brought a small smile or calm moment today?',
  'Three quiet things I am grateful for this week',
  'Goals and plans I want to keep in mind for tomorrow',
  'A favorite book line, song, or coffee conversation',
] as const;

const DEFAULT_ENTRIES: DiaryEntry[] = [
  {
    id: 'diary-1',
    date: '2026-12-04',
    title: 'Morning coffee & rain outside',
    mood: 'Peaceful',
    tags: ['morning', 'routine'],
    favorite: true,
    updatedAt: '2026-12-04T08:30:00.000Z',
    body: 'Made buna early before starting work. The air felt crisp after the light morning shower, and finishing my chapter before noon made the whole day feel unhurried.',
  },
  {
    id: 'diary-2',
    date: '2026-12-02',
    title: 'Weekend reading list & market notes',
    mood: 'Reflective',
    tags: ['books', 'home'],
    favorite: false,
    updatedAt: '2026-12-02T19:15:00.000Z',
    body: 'Picked up fresh shiro, avocados, and mint tea on the way back. Want to finish two chapters this weekend and organize my desk notebooks.',
  },
];

function loadEntries(): DiaryEntry[] {
  try {
    const raw = localStorage.getItem(DIARY_KEY);
    if (!raw) return DEFAULT_ENTRIES;
    const parsed = JSON.parse(raw) as DiaryEntry[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ENTRIES;
  } catch {
    return DEFAULT_ENTRIES;
  }
}

function saveEntriesToStorage(entries: DiaryEntry[]): void {
  try {
    localStorage.setItem(DIARY_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors cleanly.
  }
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function DiaryDecoy({ onBack }: { onBack: () => void }) {
  const [entries, setEntries] = useState<DiaryEntry[]>(loadEntries);
  const [searchQuery, setSearchQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState<string>('ALL');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(() => loadEntries()[0]?.id ?? null);
  const [mode, setMode] = useState<'compose' | 'view'>('compose');
  const [editingId, setEditingId] = useState<string | null>(null);

  const todayIso = new Date().toISOString().slice(0, 10);
  const [entryDate, setEntryDate] = useState(todayIso);
  const [title, setTitle] = useState('');
  const [mood, setMood] = useState<string>('Peaceful');
  const [tagsInput, setTagsInput] = useState('');
  const [body, setBody] = useState('');
  const [statusNotice, setStatusNotice] = useState('');

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...entries]
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
      .filter((entry) => {
        if (favoritesOnly && !entry.favorite) return false;
        if (moodFilter !== 'ALL' && entry.mood !== moodFilter) return false;
        if (!q) return true;
        return (
          entry.title.toLowerCase().includes(q) ||
          entry.body.toLowerCase().includes(q) ||
          entry.date.includes(q) ||
          (entry.tags ?? []).some((t) => t.toLowerCase().includes(q))
        );
      });
  }, [entries, searchQuery, moodFilter, favoritesOnly]);

  const totalWords = useMemo(
    () => entries.reduce((sum, entry) => sum + countWords(entry.body), 0),
    [entries],
  );

  const selectedEntry = useMemo(
    () => entries.find((entry) => entry.id === selectedId) ?? null,
    [entries, selectedId],
  );

  const resetComposer = () => {
    setEditingId(null);
    setEntryDate(todayIso);
    setTitle('');
    setMood('Peaceful');
    setTagsInput('');
    setBody('');
    setMode('compose');
    setStatusNotice('');
  };

  const startEditEntry = (entry: DiaryEntry) => {
    setEditingId(entry.id);
    setEntryDate(entry.date);
    setTitle(entry.title);
    setMood(entry.mood);
    setTagsInput((entry.tags ?? []).join(', '));
    setBody(entry.body);
    setMode('compose');
    setStatusNotice('');
  };

  const openReadView = (entry: DiaryEntry) => {
    setSelectedId(entry.id);
    setMode('view');
    setStatusNotice('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleanBody = body.trim();
    if (!cleanBody) return;
    const cleanTitle = title.trim() || 'Untitled reflection';
    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 5);
    const nowIso = new Date().toISOString();

    let nextEntries: DiaryEntry[];
    let nextSelectedId: string;

    if (editingId) {
      nextSelectedId = editingId;
      nextEntries = entries.map((entry) =>
        entry.id === editingId
          ? {
              ...entry,
              date: entryDate || todayIso,
              title: cleanTitle,
              mood,
              tags: parsedTags,
              body: cleanBody,
              updatedAt: nowIso,
            }
          : entry,
      );
      setStatusNotice('Journal entry updated on this device.');
    } else {
      nextSelectedId = `diary-${Date.now()}`;
      const newEntry: DiaryEntry = {
        id: nextSelectedId,
        date: entryDate || todayIso,
        title: cleanTitle,
        mood,
        tags: parsedTags,
        favorite: false,
        updatedAt: nowIso,
        body: cleanBody,
      };
      nextEntries = [newEntry, ...entries];
      setStatusNotice('Journal entry saved to your personal notebook.');
    }

    setEntries(nextEntries);
    saveEntriesToStorage(nextEntries);
    setSelectedId(nextSelectedId);
    setEditingId(null);
    setTitle('');
    setTagsInput('');
    setBody('');
    setMode('view');
  };

  const toggleFavorite = (id: string) => {
    const next = entries.map((entry) =>
      entry.id === id ? { ...entry, favorite: !entry.favorite } : entry,
    );
    setEntries(next);
    saveEntriesToStorage(next);
  };

  const deleteEntry = (id: string) => {
    const next = entries.filter((entry) => entry.id !== id);
    const finalEntries = next.length > 0 ? next : [];
    setEntries(finalEntries);
    saveEntriesToStorage(finalEntries);
    if (selectedId === id) {
      setSelectedId(finalEntries[0]?.id ?? null);
      setMode(finalEntries.length > 0 ? 'view' : 'compose');
    }
    setStatusNotice('Entry removed from notebook.');
  };

  const wordCount = countWords(body);

  return (
    <main className="diary-shell" aria-label="Personal diary">
      <div className="diary-layout">
        <aside className="diary-sidebar">
          <div className="diary-brand-row">
            <div>
              <p className="cycle-eyebrow" style={{ marginBottom: '2px' }}>
                PERSONAL NOTEBOOK
              </p>
              <h1 style={{ margin: 0, fontSize: '1.35rem' }}>My Diary</h1>
            </div>
            <button type="button" className="cycle-btn-primary" onClick={resetComposer}>
              + New entry
            </button>
          </div>

          <div className="diary-stats-strip" aria-label="Journal statistics">
            <div>
              <strong>{entries.length}</strong>
              <span>Entries</span>
            </div>
            <div>
              <strong>{totalWords}</strong>
              <span>Words</span>
            </div>
            <div>
              <strong>{entries.filter((e) => e.favorite).length}</strong>
              <span>Favorites</span>
            </div>
          </div>

          <div className="diary-filter-box">
            <input
              type="search"
              aria-label="Search diary entries"
              placeholder="Search titles, notes, or tags…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="diary-filter-pills">
              <button
                type="button"
                className={`diary-pill${moodFilter === 'ALL' && !favoritesOnly ? ' active' : ''}`}
                onClick={() => {
                  setMoodFilter('ALL');
                  setFavoritesOnly(false);
                }}
              >
                All
              </button>
              <button
                type="button"
                className={`diary-pill${favoritesOnly ? ' active' : ''}`}
                onClick={() => setFavoritesOnly((prev) => !prev)}
              >
                ★ Favorites
              </button>
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`diary-pill${moodFilter === m ? ' active' : ''}`}
                  onClick={() => setMoodFilter((prev) => (prev === m ? 'ALL' : m))}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="diary-list" aria-label="Saved journal entries">
            {filteredEntries.length === 0 ? (
              <p className="cycle-eth-sub" style={{ padding: '12px 4px' }}>
                No matching entries yet. Write your first reflection on the right.
              </p>
            ) : (
              filteredEntries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className={`diary-list-item${selectedId === entry.id && mode === 'view' ? ' active' : ''}`}
                  onClick={() => openReadView(entry)}
                >
                  <div className="diary-list-top">
                    <span className="diary-list-date">{entry.date}</span>
                    <span className="cycle-tag">
                      {entry.favorite ? '★ ' : ''}
                      {entry.mood}
                    </span>
                  </div>
                  <strong>{entry.title}</strong>
                  <p>
                    {entry.body.slice(0, 88)}
                    {entry.body.length > 88 ? '…' : ''}
                  </p>
                </button>
              ))
            )}
          </div>
        </aside>

        <section className="diary-main">
          <header className="diary-topbar">
            <div>
              <p className="cycle-eyebrow" style={{ marginBottom: '2px' }}>
                {mode === 'compose'
                  ? editingId
                    ? 'EDIT ENTRY'
                    : 'WRITE TODAY’S REFLECTION'
                  : 'READING ENTRY'}
              </p>
              <p className="cycle-eth-sub" style={{ margin: 0 }}>
                Saved privately on this browser · Daily reflections &amp; personal notes
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {mode === 'view' && (
                <button type="button" className="cycle-btn-outline" onClick={resetComposer}>
                  Write new entry
                </button>
              )}
              <button type="button" className="cycle-btn-outline" onClick={onBack}>
                Back to calendar
              </button>
            </div>
          </header>

          {statusNotice && (
            <p className="cycle-save-note" role="status" style={{ margin: '0 0 12px' }}>
              {statusNotice}
            </p>
          )}

          {mode === 'view' && selectedEntry ? (
            <article className="cycle-card diary-reader-card">
              <div className="diary-reader-head">
                <div>
                  <span className="cycle-eyebrow">{selectedEntry.date}</span>
                  <h2 style={{ margin: '4px 0 6px', fontSize: '1.5rem' }}>{selectedEntry.title}</h2>
                  <div
                    style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}
                  >
                    <span className="cycle-tag">{selectedEntry.mood}</span>
                    {(selectedEntry.tags ?? []).map((tag) => (
                      <span key={tag} className="diary-tag-chip">
                        #{tag}
                      </span>
                    ))}
                    <span className="cycle-eth-sub">· {countWords(selectedEntry.body)} words</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="cycle-btn-outline"
                    onClick={() => toggleFavorite(selectedEntry.id)}
                  >
                    {selectedEntry.favorite ? '★ Favorited' : '☆ Favorite'}
                  </button>
                  <button
                    type="button"
                    className="cycle-btn-outline"
                    onClick={() => startEditEntry(selectedEntry)}
                  >
                    Edit entry
                  </button>
                  <button
                    type="button"
                    className="cycle-btn-outline"
                    onClick={() => deleteEntry(selectedEntry.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="diary-reader-body">
                {selectedEntry.body.split('\n').map((paragraph, index) => (
                  <p key={`${selectedEntry.id}-p-${index}`}>{paragraph}</p>
                ))}
              </div>
            </article>
          ) : (
            <form className="cycle-card diary-editor-card" onSubmit={handleSubmit}>
              <div className="diary-prompt-bar">
                <span>Prompt ideas:</span>
                {WRITING_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="diary-pill"
                    onClick={() => {
                      if (!title.trim()) setTitle(prompt);
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <div className="diary-meta-row">
                <div className="diary-field">
                  <label htmlFor="diary-date">Date</label>
                  <input
                    id="diary-date"
                    type="date"
                    value={entryDate}
                    onChange={(e) => setEntryDate(e.target.value)}
                  />
                </div>
                <div className="diary-field" style={{ flex: 2 }}>
                  <label htmlFor="diary-title">Title</label>
                  <input
                    id="diary-title"
                    type="text"
                    placeholder="Today’s note title…"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="diary-field">
                  <label htmlFor="diary-mood">Mood</label>
                  <select id="diary-mood" value={mood} onChange={(e) => setMood(e.target.value)}>
                    {MOOD_OPTIONS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="diary-field" style={{ marginTop: '10px' }}>
                <label htmlFor="diary-tags">Tags (comma separated, optional)</label>
                <input
                  id="diary-tags"
                  type="text"
                  placeholder="morning, reading, gratitude"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                />
              </div>

              <div className="diary-field" style={{ marginTop: '10px' }}>
                <label htmlFor="diary-body">Your diary note</label>
                <textarea
                  id="diary-body"
                  rows={8}
                  placeholder="Write freely about your day, reflections, or plans…"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                />
              </div>

              <div className="diary-editor-footer">
                <span className="cycle-eth-sub">
                  {wordCount} {wordCount === 1 ? 'word' : 'words'} · {body.length} characters
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {editingId && (
                    <button
                      type="button"
                      className="cycle-btn-outline"
                      onClick={() => {
                        setEditingId(null);
                        setMode('view');
                      }}
                    >
                      Cancel edit
                    </button>
                  )}
                  <button type="submit" className="cycle-btn-primary" disabled={!body.trim()}>
                    {editingId ? 'Update entry' : 'Save entry'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
