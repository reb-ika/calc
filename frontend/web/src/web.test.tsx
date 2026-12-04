import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProtectedApp from './app/index.js';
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

  it('rejects sequence/repeated PINs on setup without confirm fields, toggles password eye icon, and opens calendar', async () => {
    localStorage.clear();
    render(<CalcRoot />);
    expect(screen.getByText('Kokeb (ኮከብ)')).toBeTruthy();

    // Eye icon reveals hidden passcode
    const safeInput = screen.getByLabelText('Protected passcode (4–6 digits)') as HTMLInputElement;
    expect(safeInput.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: 'Show protected passcode' }));
    expect(safeInput.type).toBe('text');

    // Reject simple sequence 1234
    fireEvent.change(safeInput, {
      target: { value: '1234' },
    });
    fireEvent.change(screen.getByLabelText('Diary passcode — face password (4–6 digits)'), {
      target: { value: '7391' },
    });
    fireEvent.click(screen.getByText('Save and open calendar'));
    expect(screen.getByRole('alert').textContent).toMatch(/sequence/i);

    // Valid distinct dual PINs
    fireEvent.change(safeInput, {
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
    expect(screen.queryByRole('button', { name: 'Picture mode' })).toBeNull();
  });

  it('shows the green Partner Portal button on setup and calendar entry', async () => {
    localStorage.clear();
    const onOrgFromSetup = vi.fn();
    const { unmount } = render(<CalcRoot onOpenOrganization={onOrgFromSetup} />);
    fireEvent.click(screen.getByRole('button', { name: 'Partner Portal' }));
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
    fireEvent.click(screen.getByRole('button', { name: 'Partner Portal' }));
    expect(onOrgFromCalendar).toHaveBeenCalledTimes(1);
  });
});
