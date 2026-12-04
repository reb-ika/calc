import type { StaffProfile } from '@safe-path/shared';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PortalApp } from './App.js';
import { PortalShell } from './layout/PortalShell.js';
import { Intake } from './intake/Intake.js';

describe('@safe-path/portal', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('enforces real login -> TOTP MFA and loads role-gated intake from API', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            mfaRequired: true,
            staff: {
              id: '1',
              serviceId: 'svc-synth-002',
              role: 'nurse',
              email: 'nurse@synthetic.local',
              mfaVerified: false,
            },
          }),
          {
            status: 200,
            headers: { 'content-type': 'application/json' },
          },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            authenticated: true,
            staff: {
              id: '1',
              serviceId: 'svc-synth-002',
              role: 'nurse',
              email: 'nurse@synthetic.local',
              mfaVerified: true,
            },
          }),
          {
            status: 200,
            headers: { 'content-type': 'application/json' },
          },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ items: [], total: 0, page: 1, limit: 50 }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Not found' } }), {
          status: 404,
          headers: { 'content-type': 'application/json' },
        }),
      );

    render(<PortalApp skipSessionCheck />);
    expect(screen.getByText('Institution Portal (SYNTHETIC DEMO)')).toBeTruthy();
    expect(screen.getByText('Annual employer reporting channel')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Choose one annual plan'), {
      target: { value: 'standard' },
    });
    expect(screen.getByText('75,000 ETB / year')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Staff email'), {
      target: { value: 'nurse@synthetic.local' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'secret-pass-123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await screen.findByLabelText('6-digit TOTP verification code');
    fireEvent.change(screen.getByLabelText('6-digit TOTP verification code'), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Verify & enter desk' }));

    await waitFor(() => {
      expect(screen.getByText('Clinical intake & 72h PEP queue')).toBeTruthy();
      expect(screen.getByText('Clinical & 72h Emergency Checklist')).toBeTruthy();
      expect(screen.getByText('No clinical passports waiting in queue.')).toBeTruthy();
    });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('renders distinct workspaces, navigation, and protocols per organization role', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ items: [], total: 0, page: 1, limit: 50 }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );

    const roleCases: Array<{
      staff: StaffProfile;
      portalTitle: string;
      heading: string;
      protocolTitle: string;
    }> = [
      {
        staff: {
          id: '2',
          serviceId: 'awsad-shelter',
          role: 'shelter_coordinator',
          email: 'awsad@synthetic.local',
          mfaVerified: true,
        },
        portalTitle: 'Safe Shelter Desk',
        heading: 'Safe-house placement & bed queue',
        protocolTitle: 'Safe Shelter Intake & OPSEC Checklist',
      },
      {
        staff: {
          id: '3',
          serviceId: 'ewla-legal',
          role: 'legal_officer',
          email: 'ewla@synthetic.local',
          mfaVerified: true,
        },
        portalTitle: 'Legal Aid & Protection Desk',
        heading: 'Legal aid & evidence intake docket',
        protocolTitle: 'Legal Representation & Evidence Checklist',
      },
      {
        staff: {
          id: '4',
          serviceId: 'setaweet',
          role: 'counsellor',
          email: 'setaweet@synthetic.local',
          mfaVerified: true,
        },
        portalTitle: 'Psychosocial & Trauma Care Desk',
        heading: 'Trauma support & follow-up requests',
        protocolTitle: 'Psychological First Aid (PFA) Guidelines',
      },
    ];

    for (const c of roleCases) {
      const { unmount } = render(
        <MemoryRouter>
          <PortalShell staff={c.staff} onExit={() => undefined} />
          <Intake staff={c.staff} refreshKey={0} />
        </MemoryRouter>,
      );
      expect(screen.getAllByText(c.portalTitle).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText(c.heading)).toBeTruthy();
      expect(screen.getByText(c.protocolTitle)).toBeTruthy();
      unmount();
    }
  });

  it('allows self-registering a new organization from the portal welcome screen', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            service: {
              id: 'selam-safe-house',
              type: 'shelter',
              names: {
                en: 'Selam Safe House',
                am: 'Selam Safe House',
                om: 'Selam Safe House',
                ti: 'Selam Safe House',
              },
              region: 'Addis Ababa',
              zone: 'Addis Ababa',
              woreda: 'Woreda 01',
              landmark: 'Partner intake desk',
              phone_public: '+251-11-555-0100',
              hours: '24/7',
              languages: ['en', 'am'],
              female_staff: true,
              accessibility: [],
              capacity_status: 'available',
              source: 'ORG_SELF_REGISTERED',
              verified_by: null,
              verified_at: null,
              synthetic: false,
              content_ids: [],
            },
            staff: {
              id: '99',
              serviceId: 'selam-safe-house',
              role: 'shelter_coordinator',
              email: 'selam@org.et',
              mfaVerified: true,
            },
            mfaRequired: false,
          }),
          { status: 201, headers: { 'content-type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ items: [], total: 0, page: 1, limit: 50 }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: { code: 'NOT_FOUND', message: 'Not found' } }), {
          status: 404,
          headers: { 'content-type': 'application/json' },
        }),
      );

    render(<PortalApp skipSessionCheck />);
    fireEvent.click(screen.getByRole('tab', { name: 'Register organization' }));

    fireEvent.change(screen.getByLabelText('Organization / NGO name'), {
      target: { value: 'Selam Safe House' },
    });
    fireEvent.change(screen.getByLabelText('Organization type'), {
      target: { value: 'shelter' },
    });
    fireEvent.change(screen.getByLabelText('Public desk phone'), {
      target: { value: '+251-11-555-0100' },
    });
    fireEvent.change(screen.getByLabelText('Staff email'), {
      target: { value: 'selam@org.et' },
    });
    fireEvent.change(screen.getByLabelText('Password (min 10 chars)'), {
      target: { value: 'SafePassword123!' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Register organization & open desk' }));

    await waitFor(() => {
      expect(screen.getAllByText('Safe Shelter Desk').length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('Safe-house placement & bed queue')).toBeTruthy();
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
