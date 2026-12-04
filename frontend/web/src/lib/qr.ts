// OWNER: Elsa & Sosi | TASK: B6 / C3
// QR payloads carry only synthetic, user-approved references. The QR library
// can render this canonical string without ever receiving private notes.
export type SafePathQrPayload = { version: 1; kind: 'synthetic-reference'; reference: string };

export function createQrPayload(reference: string): string {
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(reference)) throw new Error('Invalid QR reference');
  return JSON.stringify({
    version: 1,
    kind: 'synthetic-reference',
    reference,
  } satisfies SafePathQrPayload);
}

export function parseQrPayload(raw: string): SafePathQrPayload | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return null;
    const candidate = value as Record<string, unknown>;
    if (
      candidate.version !== 1 ||
      candidate.kind !== 'synthetic-reference' ||
      typeof candidate.reference !== 'string'
    )
      return null;
    return /^[A-Za-z0-9_-]{1,64}$/.test(candidate.reference)
      ? { version: 1, kind: 'synthetic-reference', reference: candidate.reference }
      : null;
  } catch {
    return null;
  }
}
