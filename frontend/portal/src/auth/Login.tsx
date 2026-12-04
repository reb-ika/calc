import type { SelfRegisterStaffRole, ServiceType, StaffProfile } from '@safe-path/shared';
import { Button, Card, SyntheticBadge } from '@safe-path/ui';
import { type FormEvent, useState } from 'react';
import { PortalApiError, portalApi } from '../lib/portalApi.js';

const SERVICE_TYPE_OPTIONS: Array<{
  value: ServiceType;
  label: string;
  defaultRole: SelfRegisterStaffRole;
}> = [
  { value: 'one_stop_centre', label: 'One-Stop Centre (Medical + Triage)', defaultRole: 'nurse' },
  { value: 'shelter', label: 'Safe House / Emergency Shelter', defaultRole: 'shelter_coordinator' },
  { value: 'free_legal_aid', label: 'Legal Aid & Protection Clinic', defaultRole: 'legal_officer' },
  { value: 'psychosocial', label: 'Psychosocial & Trauma Support', defaultRole: 'counsellor' },
  { value: 'health_facility', label: 'Hospital / Health Facility', defaultRole: 'nurse' },
  {
    value: 'specialised_police_unit',
    label: 'Specialised Police Family Unit',
    defaultRole: 'legal_officer',
  },
  { value: 'hotline', label: 'Helpline / Crisis Desk', defaultRole: 'counsellor' },
  { value: 'livelihood', label: 'Economic / Livelihood Program', defaultRole: 'counsellor' },
];

const REGISTER_ROLE_OPTIONS: Array<{ value: SelfRegisterStaffRole; label: string }> = [
  { value: 'nurse', label: 'Clinical Triage Nurse (One-Stop / Health)' },
  { value: 'shelter_coordinator', label: 'Safe House Coordinator (Shelter)' },
  { value: 'legal_officer', label: 'Legal Aid Officer (Law / Protection)' },
  { value: 'counsellor', label: 'Psychosocial Counsellor (Trauma Care)' },
];

function slugifyOrgId(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function Login({
  initialStaff,
  onAuthenticated,
  onBackToCalendar,
}: {
  initialStaff?: StaffProfile | null;
  onAuthenticated: (staff: StaffProfile) => void;
  onBackToCalendar?: () => void;
}) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<'credentials' | 'mfa'>(
    initialStaff && !initialStaff.mfaVerified ? 'mfa' : 'credentials',
  );
  const [pendingStaff, setPendingStaff] = useState<StaffProfile | null>(initialStaff ?? null);

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');

  // Organization registration state
  const [orgName, setOrgName] = useState('');
  const [orgId, setOrgId] = useState('');
  const [orgIdEdited, setOrgIdEdited] = useState(false);
  const [serviceType, setServiceType] = useState<ServiceType>('one_stop_centre');
  const [region, setRegion] = useState('Addis Ababa');
  const [phonePublic, setPhonePublic] = useState('');
  const [staffRole, setStaffRole] = useState<SelfRegisterStaffRole>('nurse');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [annualPlan, setAnnualPlan] = useState<'pilot' | 'standard' | 'multi'>('standard');
  const [registeredNotice, setRegisteredNotice] = useState<{
    serviceId: string;
    email: string;
    totpSecret?: string;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function submitCredentials(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await portalApi.login(email.trim(), password);
      setPendingStaff(res.staff);
      if (res.mfaRequired && !res.staff.mfaVerified) {
        setStep('mfa');
      } else {
        onAuthenticated(res.staff);
      }
    } catch (err) {
      if (err instanceof PortalApiError) {
        setError(
          err.status === 423
            ? 'Account temporarily locked after failed login attempts. Try again shortly.'
            : err.message,
        );
      } else {
        setError('Unable to reach the backend API.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function submitMfa(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await portalApi.verifyMfa(totpCode.trim());
      onAuthenticated(res.staff);
    } catch (err) {
      if (err instanceof PortalApiError) {
        setError(
          err.status === 423
            ? 'Account temporarily locked after failed verification attempts.'
            : err.message,
        );
      } else {
        setError('Unable to verify authenticator code.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function submitRegisterOrganization(event: FormEvent) {
    event.preventDefault();
    setError('');
    setRegisteredNotice(null);
    setSubmitting(true);
    try {
      const effectiveId = (orgId.trim() || slugifyOrgId(orgName)).toLowerCase();
      const res = await portalApi.registerOrganization({
        serviceId: effectiveId,
        organizationName: orgName.trim(),
        serviceType,
        region: region.trim(),
        zone: region.trim(),
        woreda: 'Woreda 01',
        phonePublic: phonePublic.trim(),
        hours: '24/7',
        languages: ['en', 'am'],
        femaleStaff: true,
        role: staffRole,
        email: regEmail.trim(),
        password: regPassword,
      });

      if (!res.mfaRequired && res.staff.mfaVerified) {
        onAuthenticated(res.staff);
        return;
      }

      setRegisteredNotice({
        serviceId: res.service.id,
        email: res.staff.email,
        ...(res.totpSecret ? { totpSecret: res.totpSecret } : {}),
      });
      setEmail(res.staff.email);
      setMode('login');
    } catch (err) {
      setError(err instanceof PortalApiError ? err.message : 'Unable to register organization.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleOrgNameChange(value: string) {
    setOrgName(value);
    if (!orgIdEdited) {
      setOrgId(slugifyOrgId(value));
    }
  }

  function handleServiceTypeChange(nextType: ServiceType) {
    setServiceType(nextType);
    const match = SERVICE_TYPE_OPTIONS.find((item) => item.value === nextType);
    if (match) {
      setStaffRole(match.defaultRole);
    }
  }

  const annualPrices = { pilot: 25000, standard: 75000, multi: 150000 } as const;
  const annualEstimate = annualPrices[annualPlan];

  return (
    <main className="org-portal-shell px-4 py-6">
      {onBackToCalendar ? (
        <div className="mx-auto mb-6 max-w-5xl">
          <button type="button" className="org-back-pill" onClick={onBackToCalendar}>
            &larr; Back to Cycle Care
          </button>
        </div>
      ) : null}
      <div className="mx-auto grid max-w-5xl gap-8 py-6 lg:grid-cols-[0.95fr_1.1fr] lg:items-center">
        <div className="grid gap-3">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-block h-6 w-6 rounded-full border-[5px] border-[#1b4332]"
            />
            <span className="text-lg font-bold tracking-tight text-[#1c261e]">
              Cycle Care · Organization Entity
            </span>
          </div>
          <SyntheticBadge />
          <h1 className="font-display text-3xl text-[#1c261e]">
            Institution Portal (SYNTHETIC DEMO)
          </h1>
          <p className="max-w-md text-[#6c7268]">
            Role-tailored desks for Ethiopian One-Stop Centres, Safe Shelters, Legal Aid clinics,
            and Psychosocial teams. Register a new support organization or sign in to an existing
            desk.
          </p>
          <section className="annual-plan-card" aria-labelledby="annual-plan-title">
            <div className="flex items-center justify-between gap-3">
              <span className="annual-plan-kicker">YEARLY ONLY</span>
              <span className="annual-plan-badge">Safe Workplace</span>
            </div>
            <h2 id="annual-plan-title">Annual employer reporting channel</h2>
            <p>
              One private reporting portal, staff dashboard, training, and annual participation
              badge for a factory, campus, or large employer.
            </p>
            <label className="grid gap-1 text-sm font-medium" htmlFor="annual-plan">
              Choose one annual plan
              <select
                id="annual-plan"
                value={annualPlan}
                onChange={(event) => setAnnualPlan(event.target.value as typeof annualPlan)}
              >
                <option value="pilot">Pilot · one organization</option>
                <option value="standard">Standard · full reporting program</option>
                <option value="multi">Multi-site · several locations</option>
              </select>
            </label>
            <div className="annual-plan-price">
              <strong>{annualEstimate.toLocaleString()} ETB / year</strong>
              <span>Illustrative pilot price · fixed yearly fee, not per worker</span>
            </div>
            <button
              type="button"
              className="annual-plan-cta"
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Start annual organization setup
            </button>
            <small>Pricing is a pilot assumption, not an official quote. No monthly plan.</small>
          </section>
        </div>

        <Card className="org-portal-card bg-white">
          {step === 'credentials' ? (
            <div className="grid gap-4">
              <div role="tablist" aria-label="Portal authentication mode" className="org-pill-tabs">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={`org-pill-tab ${mode === 'login' ? 'active' : ''}`}
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  className={`org-pill-tab ${mode === 'register' ? 'active' : ''}`}
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                >
                  Register organization
                </button>
              </div>

              {registeredNotice ? (
                <div
                  role="status"
                  className="grid gap-1 border border-[#b8d8cc] bg-[#eaf4f0] p-3 text-sm"
                >
                  <strong>Organization registered: {registeredNotice.serviceId}</strong>
                  <span>
                    Account {registeredNotice.email} created (Pending admin verification).
                  </span>
                  {registeredNotice.totpSecret ? (
                    <span className="font-mono text-xs">
                      Save TOTP secret: {registeredNotice.totpSecret}
                    </span>
                  ) : null}
                </div>
              ) : null}

              {mode === 'login' ? (
                <form className="grid gap-3" onSubmit={(e) => void submitCredentials(e)}>
                  <label className="grid gap-1">
                    Staff email
                    <input
                      type="email"
                      required
                      className="min-h-tap border border-[#cbd8c3] px-3"
                      placeholder="gandhi@synthetic.local"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="username"
                    />
                  </label>
                  <label className="grid gap-1">
                    Password
                    <input
                      type="password"
                      required
                      className="min-h-tap border border-[#cbd8c3] px-3"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                    />
                  </label>
                  {error ? (
                    <p role="alert" className="text-[#c0392b]">
                      {error}
                    </p>
                  ) : null}
                  <button type="submit" className="org-btn-primary" disabled={submitting}>
                    {submitting ? 'Signing in…' : 'Sign in'}
                  </button>
                </form>
              ) : (
                <form className="grid gap-3" onSubmit={(e) => void submitRegisterOrganization(e)}>
                  <label className="grid gap-1">
                    Organization / NGO name
                    <input
                      type="text"
                      required
                      minLength={2}
                      placeholder="e.g. Selam Women One-Stop Centre"
                      className="min-h-tap border border-[#cbd8c3] px-3"
                      value={orgName}
                      onChange={(e) => handleOrgNameChange(e.target.value)}
                    />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="grid gap-1">
                      Organization ID (slug)
                      <input
                        type="text"
                        required
                        minLength={3}
                        pattern="[a-z0-9-]+"
                        placeholder="selam-women-osc"
                        className="min-h-tap border border-[#cbd8c3] px-3 font-mono text-sm"
                        value={orgId}
                        onChange={(e) => {
                          setOrgIdEdited(true);
                          setOrgId(e.target.value.toLowerCase());
                        }}
                      />
                    </label>
                    <label className="grid gap-1">
                      Organization type
                      <select
                        className="min-h-tap border border-[#cbd8c3] bg-white px-3"
                        value={serviceType}
                        onChange={(e) => handleServiceTypeChange(e.target.value as ServiceType)}
                      >
                        {SERVICE_TYPE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="grid gap-1">
                      Region / City
                      <input
                        type="text"
                        required
                        placeholder="Addis Ababa"
                        className="min-h-tap border border-[#cbd8c3] px-3"
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                      />
                    </label>
                    <label className="grid gap-1">
                      Public desk phone
                      <input
                        type="text"
                        required
                        placeholder="+251-11-..."
                        className="min-h-tap border border-[#cbd8c3] px-3"
                        value={phonePublic}
                        onChange={(e) => setPhonePublic(e.target.value)}
                      />
                    </label>
                  </div>
                  <label className="grid gap-1">
                    Primary desk role
                    <select
                      className="min-h-tap border border-[#cbd8c3] bg-white px-3"
                      value={staffRole}
                      onChange={(e) => setStaffRole(e.target.value as SelfRegisterStaffRole)}
                    >
                      {REGISTER_ROLE_OPTIONS.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="grid gap-1">
                      Staff email
                      <input
                        type="email"
                        required
                        placeholder="intake@org.et"
                        className="min-h-tap border border-[#cbd8c3] px-3"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                      />
                    </label>
                    <label className="grid gap-1">
                      Password (min 10 chars)
                      <input
                        type="password"
                        required
                        minLength={10}
                        placeholder="Min 10 characters"
                        className="min-h-tap border border-[#cbd8c3] px-3"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                      />
                    </label>
                  </div>
                  <p className="text-xs text-[#44574a]">
                    New organizations start as <strong>Unverified</strong> until approved by a
                    platform administrator in Admin Desk, and immediately appear in the live
                    network.
                  </p>
                  {error ? (
                    <p role="alert" className="text-[#c0392b]">
                      {error}
                    </p>
                  ) : null}
                  <button type="submit" className="org-btn-primary" disabled={submitting}>
                    {submitting ? 'Registering…' : 'Register organization & open desk'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <form className="grid gap-3" onSubmit={(e) => void submitMfa(e)}>
              <p className="text-sm text-[#44574a]">
                Signed in as <strong>{pendingStaff?.email}</strong> ({pendingStaff?.role}). Enter
                the 6-digit code from your authenticator app.
              </p>
              <label className="grid gap-1">
                6-digit TOTP verification code
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  placeholder="123456"
                  className="min-h-tap border border-[#cbd8c3] px-3 tracking-[0.25em]"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  autoComplete="one-time-code"
                />
              </label>
              {error ? (
                <p role="alert" className="text-[#c0392b]">
                  {error}
                </p>
              ) : null}
              <Button type="submit" disabled={submitting || totpCode.length !== 6}>
                {submitting ? 'Verifying…' : 'Verify & enter desk'}
              </Button>
              <button
                type="button"
                className="min-h-tap text-left text-sm text-[#44574a] underline"
                onClick={() => {
                  setStep('credentials');
                  setTotpCode('');
                  setError('');
                }}
              >
                Use a different account
              </button>
            </form>
          )}
        </Card>
      </div>
    </main>
  );
}
