import { Button, Card, Eyebrow } from '@safe-path/ui';
import { useUi, type Locale, type ThemePref } from '../../state/ui.js';

const languages: Array<{ id: Locale; label: string }> = [
  { id: 'en', label: 'English' },
  { id: 'am', label: 'Amharic (draft)' },
  { id: 'om', label: 'Afaan Oromoo (draft)' },
  { id: 'ti', label: 'Tigrinya (draft)' },
];

const themes: Array<{ id: ThemePref; label: string }> = [
  { id: 'system', label: 'Match device' },
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
];

export function Settings() {
  const locale = useUi((s) => s.locale);
  const themePref = useUi((s) => s.themePref);
  const largeText = useUi((s) => s.largeText);
  const pictureOnly = useUi((s) => s.pictureOnly);
  const audioFirst = useUi((s) => s.audioFirst);
  const setLocale = useUi((s) => s.setLocale);
  const setThemePref = useUi((s) => s.setThemePref);
  const setLargeText = useUi((s) => s.setLargeText);
  const setPictureOnly = useUi((s) => s.setPictureOnly);
  const setAudioFirst = useUi((s) => s.setAudioFirst);

  return (
    <div className="flex flex-col gap-4">
      <header>
        <Eyebrow>Settings</Eyebrow>
        <h1 className="font-display text-[1.45rem]">How this screen behaves</h1>
      </header>
      <Card>
        <h2 className="font-display">Language</h2>
        <p className="prose-copy mt-1 text-muted">English is the source. Other files are TODO_REVIEW placeholders.</p>
        <div className="mt-3 grid gap-2">
          {languages.map((item) => (
            <Button
              key={item.id}
              variant={locale === item.id ? 'primary' : 'ghost'}
              onClick={() => setLocale(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </Card>
      <Card>
        <h2 className="font-display">Theme</h2>
        <div className="mt-3 grid gap-2">
          {themes.map((item) => (
            <Button
              key={item.id}
              variant={themePref === item.id ? 'primary' : 'ghost'}
              onClick={() => setThemePref(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </Card>
      <Card tone="none">
        <label className="flex min-h-tap items-center justify-between gap-3">
          Large text
          <input
            type="checkbox"
            className="size-5 accent-[var(--primary)]"
            checked={largeText}
            onChange={(e) => setLargeText(e.target.checked)}
          />
        </label>
        <label className="flex min-h-tap items-center justify-between gap-3">
          Picture-only
          <input
            type="checkbox"
            className="size-5 accent-[var(--primary)]"
            checked={pictureOnly}
            onChange={(e) => setPictureOnly(e.target.checked)}
          />
        </label>
        <label className="flex min-h-tap items-center justify-between gap-3">
          Audio-first
          <input
            type="checkbox"
            className="size-5 accent-[var(--primary)]"
            checked={audioFirst}
            onChange={(e) => setAudioFirst(e.target.checked)}
          />
        </label>
      </Card>
    </div>
  );
}
