import type { Service, ServiceType, StaffAdminUserSummary, StaffRole } from '@safe-path/shared';
import { Badge, Button, Card, Eyebrow } from '@safe-path/ui';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { PortalApiError, portalApi } from '../lib/portalApi.js';

const ROLES: readonly StaffRole[] = [
  'nurse',
  'shelter_coordinator',
  'legal_officer',
  'counsellor',
  'responder',
  'admin',
];

const SERVICE_TYPES: readonly ServiceType[] = [
  'one_stop_centre',
  'health_facility',
  'shelter',
  'specialised_police_unit',
  'free_legal_aid',
  'psychosocial',
  'hotline',
  'livelihood',
];

export function AdminDesk() {
  const [users, setUsers] = useState<StaffAdminUserSummary[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<StaffRole>('nurse');
  const [serviceId, setServiceId] = useState('');
  const [password, setPassword] = useState('');
  const [totpProvisioned, setTotpProvisioned] = useState<{
    email: string;
    totpSecret: string;
    otpauthUri: string;
  } | null>(null);

  const [newSvcId, setNewSvcId] = useState('');
  const [newSvcName, setNewSvcName] = useState('');
  const [newSvcType, setNewSvcType] = useState<ServiceType>('one_stop_centre');
  const [newSvcRegion, setNewSvcRegion] = useState('Addis Ababa');
  const [newSvcPhone, setNewSvcPhone] = useState('');
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    setError('');
    try {
      const [uRes, sRes] = await Promise.all([
        portalApi.listAdminUsers(),
        portalApi.listServices(),
      ]);
      setUsers(uRes.items);
      setServices(sRes.items);
      setServiceId((prev) => prev || sRes.items[0]?.id || '');
    } catch (err) {
      setError(err instanceof PortalApiError ? err.message : 'Unable to load admin records');
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleCreateUser(event: FormEvent) {
    event.preventDefault();
    setError('');
    setTotpProvisioned(null);
    try {
      const res = await portalApi.createAdminUser({
        email: email.trim(),
        role,
        serviceId,
        password,
      });
      setTotpProvisioned({
        email: res.user.email,
        totpSecret: res.totpSecret,
        otpauthUri: res.otpauthUri,
      });
      setEmail('');
      setPassword('');
      await loadAll();
    } catch (err) {
      setError(err instanceof PortalApiError ? err.message : 'Failed to create staff user');
    }
  }

  async function handleUserAction(
    userId: string,
    payload: { active?: boolean; unlock?: boolean; rotateTotp?: boolean },
  ) {
    setError('');
    try {
      const res = await portalApi.updateAdminUser(userId, payload);
      if (res.totpSecret && res.otpauthUri) {
        setTotpProvisioned({
          email: res.user.email,
          totpSecret: res.totpSecret,
          otpauthUri: res.otpauthUri,
        });
      }
      await loadAll();
    } catch (err) {
      setError(err instanceof PortalApiError ? err.message : 'Failed to update staff user');
    }
  }

  async function handleCreateService(event: FormEvent) {
    event.preventDefault();
    setError('');
    try {
      await portalApi.createAdminService({
        id: newSvcId.trim(),
        type: newSvcType,
        names: {
          en: newSvcName.trim(),
          am: newSvcName.trim(),
          om: newSvcName.trim(),
          ti: newSvcName.trim(),
        },
        region: newSvcRegion.trim(),
        zone: newSvcRegion.trim(),
        woreda: 'Woreda 01',
        landmark: 'Partner intake desk',
        phone_public: newSvcPhone.trim(),
        hours: '24/7',
        languages: ['en', 'am'],
        female_staff: true,
        accessibility: [],
        capacity_status: 'available',
        source: 'ORG_ADMIN',
        synthetic: false,
        content_ids: [],
        verified: true,
      });
      setNewSvcId('');
      setNewSvcName('');
      setNewSvcPhone('');
      await loadAll();
    } catch (err) {
      setError(err instanceof PortalApiError ? err.message : 'Failed to create service');
    }
  }

  async function toggleVerify(svc: Service) {
    setError('');
    try {
      await portalApi.updateAdminService(svc.id, {
        verified: !svc.verified_by,
        ...(svc.synthetic ? { synthetic: false } : {}),
      });
      await loadAll();
    } catch (err) {
      setError(err instanceof PortalApiError ? err.message : 'Failed to update service');
    }
  }

  return (
    <div className="grid gap-6">
      <header>
        <Eyebrow>Admin</Eyebrow>
        <h1 className="font-display text-2xl">Staff &amp; verified directory management</h1>
        <p className="mt-2 text-muted">
          Provision staff accounts with one-time TOTP secrets and verify partner organizations.
        </p>
      </header>

      {error ? (
        <p role="alert" className="text-[#c0392b]">
          {error}
        </p>
      ) : null}

      {totpProvisioned ? (
        <Card className="grid gap-2 bg-white">
          <Badge tone="warning">Save once — TOTP authenticator secret</Badge>
          <p className="text-sm">
            Account: <strong>{totpProvisioned.email}</strong>
          </p>
          <p className="font-mono text-sm">Secret: {totpProvisioned.totpSecret}</p>
          <p className="break-all font-mono text-xs text-muted">{totpProvisioned.otpauthUri}</p>
        </Card>
      ) : null}

      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <Card className="org-portal-card bg-white p-5">
          <h2 className="mb-3 font-display text-xl">Create staff account</h2>
          <form className="grid min-w-0 gap-3" onSubmit={(e) => void handleCreateUser(e)}>
            <input
              type="email"
              required
              placeholder="counselor@org.et"
              className="org-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <select
              className="org-input"
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRole)}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <select
              className="org-input"
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.names.en} ({s.id})
                </option>
              ))}
            </select>
            <input
              type="password"
              required
              minLength={10}
              placeholder="Initial password (min 10 chars)"
              className="org-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button type="submit">Create staff &amp; issue TOTP</Button>
          </form>
        </Card>

        <Card className="org-portal-card bg-white p-5">
          <h2 className="mb-3 font-display text-xl">Register verified service</h2>
          <form className="grid min-w-0 gap-3" onSubmit={(e) => void handleCreateService(e)}>
            <input
              type="text"
              required
              pattern="[a-z0-9-]+"
              placeholder="org-addis-osc-01"
              className="org-input"
              value={newSvcId}
              onChange={(e) => setNewSvcId(e.target.value)}
            />
            <input
              type="text"
              required
              placeholder="Organization / Center name"
              className="org-input"
              value={newSvcName}
              onChange={(e) => setNewSvcName(e.target.value)}
            />
            <select
              className="org-input"
              value={newSvcType}
              onChange={(e) => setNewSvcType(e.target.value as ServiceType)}
            >
              {SERVICE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Region (e.g. Addis Ababa)"
              className="org-input"
              value={newSvcRegion}
              onChange={(e) => setNewSvcRegion(e.target.value)}
            />
            <input
              type="text"
              required
              placeholder="Public helpline / desk phone"
              className="org-input"
              value={newSvcPhone}
              onChange={(e) => setNewSvcPhone(e.target.value)}
            />
            <Button type="submit">Create &amp; verify service</Button>
          </form>
        </Card>
      </div>

      <section>
        <h2 className="mb-2 font-display text-xl">Staff accounts ({users.length})</h2>
        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Role</th>
                <th>Service</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td data-label="Email">{u.email}</td>
                  <td data-label="Role">{u.role}</td>
                  <td data-label="Service">{u.serviceId}</td>
                  <td data-label="Status">
                    <Badge tone={u.active ? 'info' : 'danger'}>
                      {u.active ? 'active' : 'disabled'}
                    </Badge>
                  </td>
                  <td data-label="Actions" className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="border border-border px-2 py-1 text-xs"
                      onClick={() => void handleUserAction(u.id, { active: !u.active })}
                    >
                      {u.active ? 'Disable' : 'Enable'}
                    </button>
                    {(u.lockedUntil || u.mfaLockedUntil) && (
                      <button
                        type="button"
                        className="border border-border px-2 py-1 text-xs"
                        onClick={() => void handleUserAction(u.id, { unlock: true })}
                      >
                        Unlock
                      </button>
                    )}
                    <button
                      type="button"
                      className="border border-border px-2 py-1 text-xs"
                      onClick={() => void handleUserAction(u.id, { rotateTotp: true })}
                    >
                      Rotate TOTP
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-2 font-display text-xl">
          Registered organizations &amp; pending reviews ({services.length})
        </h2>
        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Type</th>
                <th>Region</th>
                <th>Verification</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {[...services]
                .sort((a, b) => Number(Boolean(a.verified_by)) - Number(Boolean(b.verified_by)))
                .map((s) => (
                  <tr key={s.id}>
                    <td data-label="ID">{s.id}</td>
                    <td data-label="Name">{s.names.en}</td>
                    <td data-label="Type">{s.type}</td>
                    <td data-label="Region">{s.region}</td>
                    <td data-label="Verification">
                      <Badge tone={s.verified_by ? 'info' : 'warning'}>
                        {s.verified_by ? `Verified (${s.verified_by})` : 'Pending verification'}
                      </Badge>
                    </td>
                    <td data-label="Actions">
                      <button
                        type="button"
                        className="border border-border px-2 py-1 text-xs"
                        onClick={() => void toggleVerify(s)}
                      >
                        {s.verified_by ? 'Revoke verification' : 'Verify organization'}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
