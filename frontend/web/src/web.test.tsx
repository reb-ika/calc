import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProtectedApp from './app/index.js';
import { AudioPlayer } from './app/components/AudioPlayer.js';
import { CycleApp } from './disguise/EthCalendar/CycleApp.js';
import { toEthiopicDate } from './disguise/EthCalendar/ethiopic.js';
import { hashPin, loadDualPinStore } from './lib/pinCrypto.js';
import { CalcRoot } from './main.js';

describe('@safe-path/web', () => {
  afterEach(() => cleanup());

  it('converts Gregorian dates accurately to the 13-month Ethiopian calendar', () => {
    const eth = toEthiopicDate(new Date(2026, 8, 26)); // September 26, 2026
    expect(eth).toEqual({ year: 2019, month: 1, day: 16 });
  });

  it('rejects sequence/repeated PINs on setup, hashes dual PINs, and opens Cycle Care', async () => {
    localStorage.clear();
    render(<CalcRoot />);
    expect(screen.getByText('Cycle Care')).toBeTruthy();

    // Reject simple sequence 1234
    fireEvent.change(screen.getByLabelText('Protected passcode (4–6 digits)'), {
      target: { value: '1234' },
    });
    fireEvent.change(screen.getByLabelText('Confirm protected passcode'), {
      target: { value: '1234' },
    });
    fireEvent.change(screen.getByLabelText('Diary passcode (4–6 digits)'), {
      target: { value: '7391' },
    });
    fireEvent.change(screen.getByLabelText('Confirm diary passcode'), {
      target: { value: '7391' },
    });
    fireEvent.click(screen.getByText('Save and open calendar'));
    expect(screen.getByRole('alert').textContent).toMatch(/sequence/i);

    // Valid distinct dual PINs
    fireEvent.change(screen.getByLabelText('Protected passcode (4–6 digits)'), {
      target: { value: '2580' },
    });
    fireEvent.change(screen.getByLabelText('Confirm protected passcode'), {
      target: { value: '2580' },
    });
    fireEvent.click(screen.getByText('Save and open calendar'));

    await waitFor(() => expect(screen.getByText('Calendar')).toBeTruthy());
    expect(screen.getByText('Period in 8 days')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'EN' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'አማ' })).toBeNull();

    // Verify plaintext PINs are NOT stored
    const store = loadDualPinStore();
    expect(store).not.toBeNull();
    expect(localStorage.getItem('calc_plus_pin')).toBeNull();
  });

  it('routes safe PIN to protected unlock and diary PIN to the harmless Diary page', async () => {
    const store = {
      safe: await hashPin('2580'),
      duress: await hashPin('7391'),
    };
    const onUnlockSafe = vi.fn();
    const onUnlockDecoy = vi.fn();

    render(
      <CycleApp
        initialLanguage="en"
        pinStore={store}
        onUnlockSafe={onUnlockSafe}
        onUnlockDecoy={onUnlockDecoy}
      />,
    );

    // Tap calendar days 2, 5, 8, 10 (10 -> 0) -> Safe PIN
    fireEvent.click(screen.getByRole('button', { name: 'Day 2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Day 5' }));
    fireEvent.click(screen.getByRole('button', { name: 'Day 8' }));
    fireEvent.click(screen.getByRole('button', { name: 'Day 10' }));
    await waitFor(() => expect(onUnlockSafe).toHaveBeenCalledTimes(1));

    // Type diary PIN on keyboard -> Decoy Diary
    fireEvent.keyDown(window, { key: '7' });
    fireEvent.keyDown(window, { key: '3' });
    fireEvent.keyDown(window, { key: '9' });
    fireEvent.keyDown(window, { key: '1' });
    await waitFor(() => expect(onUnlockDecoy).toHaveBeenCalledTimes(1));
  });

  it('does not silently detect location on mount, supports explicit consent, 8 cards, Support rows, and More settings', async () => {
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
    fireEvent.click(screen.getByRole('button', { name: 'Yes, prepare report' }));
    expect(screen.getByText('Prepared Confidential Report')).toBeTruthy();
    expect(getCurrentPosition).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Use approximate city \(optional\)/i }));
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Hawassa, Ethiopia/)).toBeTruthy();

    fireEvent.click(screen.getAllByRole('button', { name: 'Care (72h)' })[0]!);
    expect(screen.getByRole('heading', { name: 'Care & 72-Hour Guide' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Before you wash' })).toBeTruthy();

    fireEvent.click(screen.getAllByRole('button', { name: 'Support' })[0]!);
    expect(
      screen.getByRole('heading', { name: 'Gandhi Memorial Hospital One-Stop Center' }),
    ).toBeTruthy();

    fireEvent.click(screen.getAllByRole('button', { name: 'More' })[0]!);
    fireEvent.change(screen.getByLabelText('Change protected passcode (4–6 digits)'), {
      target: { value: '4829' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save passcode' }));
    await waitFor(() => expect(screen.getByText('Protected passcode updated.')).toBeTruthy());
  });

  it('toggles Picture Mode with 6 options, keeps language in memory only, and shows draft badges', async () => {
    localStorage.setItem('calc_plus_lang', 'en');
    render(<ProtectedApp />);

    // Dismiss 72h prompt
    fireEvent.click(screen.getByRole('button', { name: 'Skip for now' }));

    // Toggle Picture Mode via eye button
    fireEvent.click(screen.getByRole('button', { name: 'Picture mode' }));
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(6));

    // Switch picture language to Afaan Oromoo (om) in React memory only
    fireEvent.click(screen.getByRole('button', { name: /Afaan Oromoo/i }));
    await waitFor(() => expect(screen.getAllByRole('listitem').length).toBeLessThanOrEqual(6));
    expect(localStorage.getItem('calc_plus_lang')).toBe('en');

    // Open a card -> draft translation badge + AudioPlayer shown
    fireEvent.click(screen.getAllByRole('listitem')[1]!);
    await waitFor(() => expect(screen.getByText('draft translation')).toBeTruthy());
    expect(screen.getByText(/Keep volume low/i)).toBeTruthy();
  });

  it('never autoplays audio, stops playback on unmount, and shows transcript fallback on missing audio', async () => {
    const playSpy = vi
      .spyOn(window.HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    const pauseSpy = vi
      .spyOn(window.HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined);

    const { container, unmount } = render(
      <AudioPlayer
        src="/api/v1/audio/en/card-need-doctor_en.mp3"
        transcript="Visit a hospital One-Stop Center for free care."
        reviewStatus="draft"
      />,
    );

    const audioEl = container.querySelector('audio');
    expect(audioEl).not.toBeNull();
    expect(audioEl?.hasAttribute('autoplay')).toBe(false);
    expect(playSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    await waitFor(() => expect(playSpy).toHaveBeenCalledTimes(1));

    unmount();
    expect(pauseSpy).toHaveBeenCalled();

    playSpy.mockRestore();
    pauseSpy.mockRestore();

    // Missing audio falls back immediately to transcript
    render(
      <AudioPlayer
        src={null}
        transcript="Call 7711 toll-free for legal aid."
        reviewStatus="reviewed"
      />,
    );
    expect(screen.getByText(/Audio unavailable/i)).toBeTruthy();
    expect(screen.getByText('Call 7711 toll-free for legal aid.')).toBeTruthy();
  });

  it('shows the top-left Organization Entity button on setup and calendar entry', async () => {
    localStorage.clear();
    const onOrgFromSetup = vi.fn();
    const { unmount } = render(<CalcRoot onOpenOrganization={onOrgFromSetup} />);
    fireEvent.click(screen.getByRole('button', { name: 'I am an organization entity' }));
    expect(onOrgFromSetup).toHaveBeenCalledTimes(1);
    unmount();

    const store = {
      safe: await hashPin('2580'),
      duress: await hashPin('7391'),
    };
    const onOrgFromCalendar = vi.fn();
    render(
      <CycleApp
        initialLanguage="en"
        pinStore={store}
        onUnlockSafe={vi.fn()}
        onUnlockDecoy={vi.fn()}
        onOpenOrganization={onOrgFromCalendar}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'I am an organization entity' }));
    expect(onOrgFromCalendar).toHaveBeenCalledTimes(1);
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
