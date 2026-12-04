import type { StaffRole } from '@safe-path/shared';

export type StaffPermission =
  | 'passport:redeem'
  | 'intake:read'
  | 'passport:status:update'
  | 'referral:create'
  | 'capacity:update'
  | 'gaps:read'
  | 'alerts:read'
  | 'audit:read';

const ROLE_PERMISSIONS = new Map<StaffRole, ReadonlySet<StaffPermission>>([
  [
    'nurse',
    new Set([
      'passport:redeem',
      'intake:read',
      'passport:status:update',
      'referral:create',
      'capacity:update',
    ]),
  ],
  [
    'shelter_coordinator',
    new Set([
      'passport:redeem',
      'intake:read',
      'passport:status:update',
      'referral:create',
      'capacity:update',
    ]),
  ],
  [
    'legal_officer',
    new Set([
      'passport:redeem',
      'intake:read',
      'passport:status:update',
      'referral:create',
      'capacity:update',
    ]),
  ],
  [
    'counsellor',
    new Set([
      'passport:redeem',
      'intake:read',
      'passport:status:update',
      'referral:create',
      'capacity:update',
    ]),
  ],
  ['responder', new Set(['gaps:read', 'alerts:read'])],
  [
    'admin',
    new Set([
      'passport:redeem',
      'intake:read',
      'passport:status:update',
      'referral:create',
      'capacity:update',
      'gaps:read',
      'alerts:read',
      'audit:read',
    ]),
  ],
]);

export function hasStaffPermission(role: StaffRole, permission: StaffPermission): boolean {
  return ROLE_PERMISSIONS.get(role)?.has(permission) ?? false;
}
