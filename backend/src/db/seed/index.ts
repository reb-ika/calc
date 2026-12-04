import { randomBytes } from 'node:crypto';
import type { Language, Service, StaffRole } from '@safe-path/shared';
import { eq } from 'drizzle-orm';
import { generateSecret } from 'otplib';
import type { DbClient } from '../client.js';
import { services, staffUsers } from '../schema.js';
import { encryptAes256Gcm, hashSecretArgon2id } from '../../lib/crypto.js';

export function assertSafeSeedEnvironment(nodeEnv = process.env['NODE_ENV']): void {
  if (nodeEnv === 'production') {
    throw new Error('Refusing to run synthetic seed when NODE_ENV=production');
  }
}

export const SYNTHETIC_SERVICES_SEED: readonly Omit<Service, 'verified_by' | 'verified_at'>[] = [
  {
    id: 'svc-synth-001',
    type: 'one_stop_centre',
    names: {
      en: 'Synthetic Demo One-Stop Centre 01 (SYNTHETIC)',
      am: 'TODO_REVIEW',
      om: 'TODO_REVIEW',
      ti: 'TODO_REVIEW',
    },
    region: 'Synthetic Region A',
    zone: 'Synthetic Zone 1',
    woreda: 'Synthetic Woreda 01',
    landmark: 'SYNTHETIC landmark 01',
    phone_public: 'SYNTHETIC-0001',
    hours: '24/7 (SYNTHETIC)',
    languages: ['en', 'am'] satisfies Language[],
    female_staff: true,
    accessibility: ['step_free_entry'],
    capacity_status: 'available',
    source: 'SYNTHETIC_SEED',
    synthetic: true,
    content_ids: ['rightnow-placeholder-01', 'care-placeholder-01'],
  },
  {
    id: 'svc-synth-002',
    type: 'health_facility',
    names: {
      en: 'Synthetic Demo Health Centre A (SYNTHETIC)',
      am: 'TODO_REVIEW',
      om: 'TODO_REVIEW',
      ti: 'TODO_REVIEW',
    },
    region: 'Synthetic Region A',
    zone: 'Synthetic Zone 2',
    woreda: 'Synthetic Woreda 02',
    landmark: 'SYNTHETIC landmark 02',
    phone_public: 'SYNTHETIC-0002',
    hours: '24/7 (SYNTHETIC)',
    languages: ['en', 'am', 'om'] satisfies Language[],
    female_staff: true,
    accessibility: ['step_free_entry'],
    capacity_status: 'available',
    source: 'SYNTHETIC_SEED',
    synthetic: true,
    content_ids: ['care-placeholder-01'],
  },
  {
    id: 'svc-synth-003',
    type: 'health_facility',
    names: {
      en: 'Synthetic Demo Clinic B (SYNTHETIC)',
      am: 'TODO_REVIEW',
      om: 'TODO_REVIEW',
      ti: 'TODO_REVIEW',
    },
    region: 'Synthetic Region B',
    zone: 'Synthetic Zone 1',
    woreda: 'Synthetic Woreda 03',
    landmark: 'SYNTHETIC landmark 03',
    phone_public: 'SYNTHETIC-0003',
    hours: '08:00-20:00 (SYNTHETIC)',
    languages: ['en', 'om'] satisfies Language[],
    female_staff: true,
    accessibility: [],
    capacity_status: 'limited',
    source: 'SYNTHETIC_SEED',
    synthetic: true,
    content_ids: ['care-placeholder-02'],
  },
  {
    id: 'svc-synth-004',
    type: 'shelter',
    names: {
      en: 'Synthetic Demo Safe House A (SYNTHETIC)',
      am: 'TODO_REVIEW',
      om: 'TODO_REVIEW',
      ti: 'TODO_REVIEW',
    },
    region: 'Synthetic Region A',
    zone: 'Synthetic Zone 3',
    woreda: 'Synthetic Woreda 04',
    landmark: 'SYNTHETIC landmark 04',
    phone_public: 'SYNTHETIC-0004',
    hours: '24/7 intake by referral (SYNTHETIC)',
    languages: ['en', 'am'] satisfies Language[],
    female_staff: true,
    accessibility: ['step_free_entry'],
    capacity_status: 'limited',
    source: 'SYNTHETIC_SEED',
    synthetic: true,
    content_ids: ['rightnow-placeholder-02'],
  },
  {
    id: 'svc-synth-005',
    type: 'shelter',
    names: {
      en: 'Synthetic Demo Safe House B (SYNTHETIC)',
      am: 'TODO_REVIEW',
      om: 'TODO_REVIEW',
      ti: 'TODO_REVIEW',
    },
    region: 'Synthetic Region C',
    zone: 'Synthetic Zone 1',
    woreda: 'Synthetic Woreda 05',
    landmark: 'SYNTHETIC landmark 05',
    phone_public: 'SYNTHETIC-0005',
    hours: '08:00-18:00 (SYNTHETIC)',
    languages: ['en', 'ti'] satisfies Language[],
    female_staff: true,
    accessibility: [],
    capacity_status: 'full',
    source: 'SYNTHETIC_SEED',
    synthetic: true,
    content_ids: ['rightnow-placeholder-02'],
  },
  {
    id: 'svc-synth-006',
    type: 'specialised_police_unit',
    names: {
      en: 'Synthetic Demo Protection Desk A (SYNTHETIC)',
      am: 'TODO_REVIEW',
      om: 'TODO_REVIEW',
      ti: 'TODO_REVIEW',
    },
    region: 'Synthetic Region B',
    zone: 'Synthetic Zone 2',
    woreda: 'Synthetic Woreda 06',
    landmark: 'SYNTHETIC landmark 06',
    phone_public: 'SYNTHETIC-0006',
    hours: '24/7 (SYNTHETIC)',
    languages: ['en', 'am', 'om'] satisfies Language[],
    female_staff: true,
    accessibility: [],
    capacity_status: 'available',
    source: 'SYNTHETIC_SEED',
    synthetic: true,
    content_ids: ['rights-placeholder-01'],
  },
  {
    id: 'svc-synth-007',
    type: 'free_legal_aid',
    names: {
      en: 'Synthetic Demo Legal Aid Clinic A (SYNTHETIC)',
      am: 'TODO_REVIEW',
      om: 'TODO_REVIEW',
      ti: 'TODO_REVIEW',
    },
    region: 'Synthetic Region A',
    zone: 'Synthetic Zone 1',
    woreda: 'Synthetic Woreda 07',
    landmark: 'SYNTHETIC landmark 07',
    phone_public: 'SYNTHETIC-0007',
    hours: 'Mon-Fri 08:30-17:00 (SYNTHETIC)',
    languages: ['en', 'am'] satisfies Language[],
    female_staff: true,
    accessibility: ['step_free_entry'],
    capacity_status: 'available',
    source: 'SYNTHETIC_SEED',
    synthetic: true,
    content_ids: ['rights-placeholder-02'],
  },
  {
    id: 'svc-synth-008',
    type: 'free_legal_aid',
    names: {
      en: 'Synthetic Demo Legal Aid Desk B (SYNTHETIC)',
      am: 'TODO_REVIEW',
      om: 'TODO_REVIEW',
      ti: 'TODO_REVIEW',
    },
    region: 'Synthetic Region D',
    zone: 'Synthetic Zone 2',
    woreda: 'Synthetic Woreda 08',
    landmark: 'SYNTHETIC landmark 08',
    phone_public: 'SYNTHETIC-0008',
    hours: 'Mon-Fri 09:00-16:30 (SYNTHETIC)',
    languages: ['en', 'om'] satisfies Language[],
    female_staff: false,
    accessibility: [],
    capacity_status: 'limited',
    source: 'SYNTHETIC_SEED',
    synthetic: true,
    content_ids: ['rights-placeholder-02'],
  },
  {
    id: 'svc-synth-009',
    type: 'psychosocial',
    names: {
      en: 'Synthetic Demo Counselling Unit A (SYNTHETIC)',
      am: 'TODO_REVIEW',
      om: 'TODO_REVIEW',
      ti: 'TODO_REVIEW',
    },
    region: 'Synthetic Region C',
    zone: 'Synthetic Zone 2',
    woreda: 'Synthetic Woreda 09',
    landmark: 'SYNTHETIC landmark 09',
    phone_public: 'SYNTHETIC-0009',
    hours: '08:00-17:30 (SYNTHETIC)',
    languages: ['en', 'ti', 'am'] satisfies Language[],
    female_staff: true,
    accessibility: ['step_free_entry'],
    capacity_status: 'available',
    source: 'SYNTHETIC_SEED',
    synthetic: true,
    content_ids: ['plan-placeholder-01'],
  },
  {
    id: 'svc-synth-010',
    type: 'hotline',
    names: {
      en: 'Synthetic Demo Info Line A (SYNTHETIC)',
      am: 'TODO_REVIEW',
      om: 'TODO_REVIEW',
      ti: 'TODO_REVIEW',
    },
    region: 'Synthetic Region A',
    zone: 'Synthetic Zone 1',
    woreda: 'Synthetic Woreda 10',
    landmark: 'SYNTHETIC landmark 10',
    phone_public: 'SYNTHETIC-0010',
    hours: '24/7 (SYNTHETIC)',
    languages: ['en', 'am', 'om', 'ti'] satisfies Language[],
    female_staff: true,
    accessibility: [],
    capacity_status: 'available',
    source: 'SYNTHETIC_SEED',
    synthetic: true,
    content_ids: ['rightnow-placeholder-01'],
  },
  {
    id: 'svc-synth-011',
    type: 'livelihood',
    names: {
      en: 'Synthetic Demo Livelihood Hub A (SYNTHETIC)',
      am: 'TODO_REVIEW',
      om: 'TODO_REVIEW',
      ti: 'TODO_REVIEW',
    },
    region: 'Synthetic Region D',
    zone: 'Synthetic Zone 1',
    woreda: 'Synthetic Woreda 11',
    landmark: 'SYNTHETIC landmark 11',
    phone_public: 'SYNTHETIC-0011',
    hours: 'Mon-Fri 09:00-17:00 (SYNTHETIC)',
    languages: ['en', 'om'] satisfies Language[],
    female_staff: true,
    accessibility: ['step_free_entry'],
    capacity_status: 'paused',
    source: 'SYNTHETIC_SEED',
    synthetic: true,
    content_ids: ['plan-placeholder-02'],
  },
  {
    id: 'svc-synth-012',
    type: 'one_stop_centre',
    names: {
      en: 'Synthetic Demo One-Stop Centre 02 (SYNTHETIC)',
      am: 'TODO_REVIEW',
      om: 'TODO_REVIEW',
      ti: 'TODO_REVIEW',
    },
    region: 'Synthetic Region B',
    zone: 'Synthetic Zone 3',
    woreda: 'Synthetic Woreda 12',
    landmark: 'SYNTHETIC landmark 12',
    phone_public: 'SYNTHETIC-0012',
    hours: '24/7 (SYNTHETIC)',
    languages: ['en', 'am', 'om'] satisfies Language[],
    female_staff: true,
    accessibility: ['step_free_entry'],
    capacity_status: 'available',
    source: 'SYNTHETIC_SEED',
    synthetic: true,
    content_ids: ['care-placeholder-01', 'rights-placeholder-01'],
  },
];

interface SeedStaffSpec {
  email: string;
  role: StaffRole;
  serviceId: string;
}

const SYNTHETIC_STAFF_SPECS: readonly SeedStaffSpec[] = [
  { email: 'admin@synthetic.local', role: 'admin', serviceId: 'svc-synth-001' },
  { email: 'nurse@synthetic.local', role: 'nurse', serviceId: 'svc-synth-002' },
  { email: 'shelter@synthetic.local', role: 'shelter_coordinator', serviceId: 'svc-synth-004' },
  { email: 'legal@synthetic.local', role: 'legal_officer', serviceId: 'svc-synth-007' },
  { email: 'counsellor@synthetic.local', role: 'counsellor', serviceId: 'svc-synth-009' },
  { email: 'responder@synthetic.local', role: 'responder', serviceId: 'svc-synth-010' },
];

export interface SeededStaffCredential {
  email: string;
  role: StaffRole;
  serviceId: string;
  password: string;
  totpSecret: string;
}

export interface SeedResult {
  servicesCount: number;
  createdStaff: SeededStaffCredential[];
}

export async function seedDatabase(db: DbClient, appEncryptionKey: string): Promise<SeedResult> {
  assertSafeSeedEnvironment();
  for (const svc of SYNTHETIC_SERVICES_SEED) {
    await db
      .insert(services)
      .values({
        ...svc,
        verified_by: null,
        verified_at: null,
      })
      .onConflictDoNothing({ target: services.id });
  }

  const createdStaff: SeededStaffCredential[] = [];

  for (const spec of SYNTHETIC_STAFF_SPECS) {
    const existing = await db
      .select({ id: staffUsers.id })
      .from(staffUsers)
      .where(eq(staffUsers.email, spec.email))
      .limit(1);

    if (existing.length > 0) {
      continue;
    }

    const password = randomBytes(12).toString('base64url');
    const passwordHash = await hashSecretArgon2id(password);
    const totpSecret = generateSecret();
    const totpSecretEnc = encryptAes256Gcm(totpSecret, appEncryptionKey);

    await db
      .insert(staffUsers)
      .values({
        email: spec.email,
        role: spec.role,
        service_id: spec.serviceId,
        password_hash: passwordHash,
        totp_secret_enc: totpSecretEnc,
      })
      .onConflictDoNothing({ target: staffUsers.email });

    createdStaff.push({
      email: spec.email,
      role: spec.role,
      serviceId: spec.serviceId,
      password,
      totpSecret,
    });
  }

  return {
    servicesCount: SYNTHETIC_SERVICES_SEED.length,
    createdStaff,
  };
}
