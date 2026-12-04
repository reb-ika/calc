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

  it('renders guided Care (72h), silent location report, Ethiopia Support, and Reset PINs in More', async () => {
    localStorage.setItem('cycle_theme', 'light');
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (success: PositionCallback) =>
          success({
            coords: { latitude: 7.05, longitude: 38.48 } as GeolocationCoordinates,
            timestamp: Date.now(),
          } as GeolocationPosition),
      },
    });

    render(<ProtectedApp />);

    expect(screen.getByRole('heading', { name: 'Has 72 hours passed?' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'No — within 72 hours' }));
    expect(screen.getByRole('heading', { name: 'Help Chat' })).toBeTruthy();

    // Sidebar dynamically suggests Hawassa One-Stop Center as nearest instead of Gandhi for everyone
    expect(screen.getByText('Nearest')).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Hawassa University Hospital One-Stop Center' }),
    ).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Message AI helper'), {
      target: { value: 'I feel unsafe at home' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, prepare report' }));
    expect(screen.getByText('Prepared Confidential Report')).toBeTruthy();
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

    // Open a card -> draft translation badge, footer notice, & AudioPlayer shown
    fireEvent.click(screen.getAllByRole('listitem')[1]!);
    await waitFor(() => expect(screen.getByText('draft translation')).toBeTruthy());
    expect(
      screen.getByText('Draft translation: not yet reviewed by a native speaker.'),
    ).toBeTruthy();
    expect(screen.getByText(/Keep volume low/i)).toBeTruthy();
  });

  it('never autoplays audio, supports multi-segment play all & draft voice tag, stops on unmount, and falls back on missing audio', async () => {
    const playSpy = vi
      .spyOn(window.HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    const pauseSpy = vi
      .spyOn(window.HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => undefined);

    const { container, unmount } = render(
      <AudioPlayer
        src="/api/v1/audio/am/card-need-doctor_title_am.mp3"
        transcript="በ72 ሰዓት ውስጥ የሕክምና እርዳታ"
        reviewStatus="draft"
        source="tts"
        segments={[
          {
            segmentId: 'title',
            label: 'Title',
            src: '/api/v1/audio/am/card-need-doctor_title_am.mp3',
            transcript: 'በ72 ሰዓት ውስጥ የሕክምና እርዳታ',
            source: 'tts',
            reviewStatus: 'draft',
          },
          {
            segmentId: 'summary',
            label: 'Summary',
            src: '/api/v1/audio/am/card-need-doctor_summary_am.mp3',
            transcript: 'ነፃ እና ሚስጥራዊ ሕክምና ይገኛል።',
            source: 'tts',
            reviewStatus: 'draft',
          },
        ]}
      />,
    );

    const audioEl = container.querySelector('audio');
    expect(audioEl).not.toBeNull();
    expect(audioEl?.hasAttribute('autoplay')).toBe(false);
    expect(playSpy).not.toHaveBeenCalled();
    expect(screen.getByText('draft voice')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Play all' })).toBeTruthy();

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
        source="human"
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
});
