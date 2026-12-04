import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProtectedApp from './app/index.js';
import { CycleApp } from './disguise/EthCalendar/CycleApp.js';
import { toEthiopicDate } from './disguise/EthCalendar/ethiopic.js';
import { CalcRoot } from './main.js';

describe('@safe-path/web', () => {
  afterEach(() => cleanup());

  it('converts Gregorian dates accurately to the 13-month Ethiopian calendar', () => {
    const eth = toEthiopicDate(new Date(2026, 8, 26)); // September 26, 2026
    expect(eth).toEqual({ year: 2019, month: 1, day: 16 });
  });

  it('renders setup without Meskerem brand, and calendar without EN/Am toggle or settings link', () => {
    localStorage.clear();
    render(<CalcRoot />);
    expect(screen.getByText('Cycle Care')).toBeTruthy();
    expect(screen.queryByText(/Meskerem/i)).toBeNull();

    fireEvent.change(screen.getByLabelText('4-digit passcode'), { target: { value: '1234' } });
    fireEvent.click(screen.getByText('Save and open calendar'));

    expect(screen.getByText('Calendar')).toBeTruthy();
    expect(screen.getByText('Period in 8 days')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'EN' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'አማ' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Calendar options' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Insights' }));
    expect(screen.queryByRole('button', { name: 'Change passcode or language' })).toBeNull();
  });

  it('unlocks when tapping calendar day numbers (including day 10 for 0) or typing on keyboard', () => {
    const onUnlockTap = vi.fn();
    render(<CycleApp initialLanguage="en" pin="2580" onUnlock={onUnlockTap} />);

    fireEvent.click(screen.getByRole('button', { name: 'Day 2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Day 5' }));
    fireEvent.click(screen.getByRole('button', { name: 'Day 8' }));
    fireEvent.click(screen.getByRole('button', { name: 'Day 10' })); // 10 -> 0
    expect(onUnlockTap).toHaveBeenCalledTimes(1);

    cleanup();
    const onUnlockKey = vi.fn();
    render(<CycleApp initialLanguage="en" pin="1234" onUnlock={onUnlockKey} />);
    fireEvent.keyDown(window, { key: '1' });
    fireEvent.keyDown(window, { key: '2' });
    fireEvent.keyDown(window, { key: '3' });
    fireEvent.keyDown(window, { key: '4' });
    expect(onUnlockKey).toHaveBeenCalledTimes(1);
  });

  it('does not silently detect location on mount, supports explicit consent, 8 cards, Support rows, and More settings', () => {
    localStorage.setItem('cycle_theme', 'light');
    const getCurrentPosition = vi.fn((success: PositionCallback) =>
      success({
        coords: { latitude: 7.05, longitude: 38.48 } as GeolocationCoordinates,
        timestamp: Date.now(),
      } as GeolocationPosition),
    );
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition },
    });

    render(<ProtectedApp />);

    expect(document.querySelector('.protected')?.getAttribute('data-theme')).toBe('light');
    expect(screen.getByRole('heading', { name: 'Has 72 hours passed?' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'No — within 72 hours' }));
    expect(screen.getByRole('heading', { name: 'Help Chat' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Call 7711' })).toBeTruthy();
    expect(getCurrentPosition).not.toHaveBeenCalled();

    // All 8 survivor-support cards are rendered
    const expectedCards = [
      'How Safe Path works',
      'I need to feel safe',
      'Health and medical care',
      'Know my rights',
      'Find someone to help',
      'Protect my information',
      "My phone isn't safe",
      'Help someone I care about',
    ];
    for (const title of expectedCards) {
      expect(screen.getByRole('button', { name: new RegExp(title) })).toBeTruthy();
    }

    fireEvent.change(screen.getByLabelText('Message AI helper'), {
      target: { value: 'I feel unsafe at home' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.queryByText(/\b991\b/)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Yes, prepare report' }));
    expect(screen.getByText('Prepared Confidential Report')).toBeTruthy();
    expect(getCurrentPosition).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Use approximate city \(optional\)/i }));
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Hawassa, Ethiopia/)).toBeTruthy();

    fireEvent.click(screen.getAllByRole('button', { name: 'Support' })[0]!);
    expect(
      screen.getByRole('heading', { name: 'Gandhi Memorial Hospital One-Stop Center' }),
    ).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'View details' }).length).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByRole('button', { name: 'More' })[0]!);
    expect(screen.getByLabelText('Language')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Change 4-digit passcode'), {
      target: { value: '4321' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save passcode' }));
    expect(screen.getByText('Passcode updated.')).toBeTruthy();
    expect(localStorage.getItem('calc_plus_pin')).toBe('4321');
  });

  it('explains How Safe Path works when clicked and shows translation-pending notice for non-English chat', () => {
    render(<ProtectedApp />);
    fireEvent.click(screen.getByRole('button', { name: 'No — within 72 hours' }));

    fireEvent.click(screen.getByRole('button', { name: /How Safe Path works/i }));
    expect(screen.getAllByText(/Cycle Care/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Evidence Vault/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Tell-once Passport/i).length).toBeGreaterThan(0);

    fireEvent.change(screen.getByLabelText('App language'), { target: { value: 'am' } });
    expect(screen.getByRole('heading', { name: 'የእገዛ ውይይት' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'ውጣ' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Safe Path እንዴት ይሰራል/i }));
    expect(screen.getAllByText(/በተሸፈነ የቀን መቁጠሪያ ገጽ/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByRole('button', { name: 'ድጋፍ' })[0]!);
    expect(screen.getByRole('heading', { name: 'የኢትዮጵያ የድጋፍ እና One-Stop ማዕከላት' })).toBeTruthy();

    fireEvent.change(screen.getByLabelText('App language'), { target: { value: 'om' } });
    expect(screen.getAllByText(/Translation pending, showing English/).length).toBeGreaterThan(0);
    localStorage.clear();
  });

  it('supports voice input preview/edit/send, graceful text fallback when mic unavailable, and explicit-only TTS', () => {
    localStorage.clear();
    const speakSpy = vi.fn();
    const cancelSpy = vi.fn();
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { speak: speakSpy, cancel: cancelSpy, pause: vi.fn(), resume: vi.fn() },
    });
    (window as unknown as Record<string, unknown>).SpeechSynthesisUtterance = class {
      text: string;
      lang = 'en-US';
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    };
    delete (window as unknown as Record<string, unknown>).SpeechRecognition;
    delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    render(<ProtectedApp />);
    fireEvent.click(screen.getByRole('button', { name: 'No — within 72 hours' }));

    // TTS must never auto-play
    expect(speakSpy).not.toHaveBeenCalled();

    // Mic unavailable shows non-blocking status and text chat still works
    fireEvent.click(screen.getByRole('button', { name: 'Speak' }));
    expect(screen.getByRole('status').textContent).toMatch(/not supported/i);

    // Explicit TTS trigger plays the welcome message
    fireEvent.click(screen.getByRole('button', { name: /Listen to message welcome/i }));
    expect(speakSpy).toHaveBeenCalledTimes(1);

    // Mock SpeechRecognition for recording -> editable transcript -> send flow
    let triggerResult: ((e: unknown) => void) | null = null;
    (window as unknown as Record<string, unknown>).SpeechRecognition = class {
      lang = 'en-US';
      continuous = false;
      interimResults = false;
      onresult: ((e: unknown) => void) | null = null;
      onerror: ((e: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      start() {
        triggerResult = (e: unknown) => this.onresult?.(e);
      }
      stop() {
        this.onend?.();
      }
      abort() {}
    };

    fireEvent.click(screen.getByRole('button', { name: 'Speak' }));
    expect(triggerResult).not.toBeNull();
    triggerResult!({
      results: [[{ transcript: 'I need medical help' }]],
    });
    fireEvent.click(screen.getAllByRole('button', { name: 'Stop recording' })[0]!);

    const preview = screen.getByLabelText(
      'Review and edit your voice transcript before sending:',
    ) as HTMLTextAreaElement;
    expect(preview.value).toBe('I need medical help');
    fireEvent.change(preview, { target: { value: 'I need medical help within 72 hours' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send transcript' }));

    expect(screen.getByText('I need medical help within 72 hours')).toBeTruthy();
  });
});
