// OWNER: Elsa | TASK: B6
const encoder = new TextEncoder();
export async function deriveVaultKey(pin: string, salt: Uint8Array): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey('raw', encoder.encode(pin), 'PBKDF2', false, ['deriveKey']);
  const safeSalt = new Uint8Array(salt.byteLength);
  safeSalt.set(salt);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: safeSalt, iterations: 600_000, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function encryptVaultRecord(key: CryptoKey, value: unknown): Promise<{ iv: Uint8Array; ciphertext: ArrayBuffer }> {
  const iv = new Uint8Array(12);
  crypto.getRandomValues(iv);
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(JSON.stringify(value)));
  return { iv, ciphertext };
}
