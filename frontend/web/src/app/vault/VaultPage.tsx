import { useState } from 'react';
import { deriveVaultKey, encryptVaultRecord } from '../../lib/crypto/vault.js';

export function VaultPage() {
  const [note, setNote] = useState('');
  const [pin, setPin] = useState('');
  const [receiptHash, setReceiptHash] = useState<string | null>(null);
  const [receiptTime, setReceiptTime] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const createReceiptAndSave = async () => {
    if (!note.trim()) {
      setStatusMsg('Write a short note first.');
      return;
    }
    if (pin.length < 6) {
      setStatusMsg('Use at least 6 characters for the local vault passphrase.');
      return;
    }

    const encoded = new TextEncoder().encode(note);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    const hashHex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join(
      '',
    );

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const key = await deriveVaultKey(pin, salt);
    const timestamp = new Date().toISOString();
    const encrypted = await encryptVaultRecord(key, {
      note,
      hashHex,
      timestamp,
    });
    const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
    localStorage.setItem(
      'safe-path-vault',
      JSON.stringify({
        salt: toBase64(salt),
        iv: toBase64(encrypted.iv),
        ciphertext: toBase64(new Uint8Array(encrypted.ciphertext)),
      }),
    );

    setReceiptHash(hashHex);
    setReceiptTime(timestamp);
    setPin('');
    setStatusMsg('Encrypted on this device. Evidence hash generated locally.');
  };

  return (
    <section aria-label="Encrypted vault and evidence receipt">
      <div className="banner-row">
        <span className="badge">Keys stay on device</span>
        <span className="badge">No upload needed</span>
      </div>
      <h1>Private record &amp; evidence receipt</h1>
      <p className="notice">
        Record what happened in your own words. Your note is encrypted on this device, and a SHA-256
        hash + timestamp receipt is created locally.
      </p>

      <div className="panel">
        <label htmlFor="vault-note">Private record</label>
        <textarea
          id="vault-note"
          rows={4}
          placeholder="Date, time, what happened (stored encrypted on this device only)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <label htmlFor="vault-pass">Vault passphrase (min 6 chars)</label>
        <input
          id="vault-pass"
          type="password"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          autoComplete="off"
        />
        <button type="button" onClick={() => void createReceiptAndSave()}>
          Encrypt on device &amp; generate receipt
        </button>
        {statusMsg && <p role="status">{statusMsg}</p>}
      </div>

      {receiptHash && (
        <article className="panel">
          <span className="card-kicker">LOCAL SHA-256 EVIDENCE RECEIPT</span>
          <h2>Timestamp: {receiptTime}</h2>
          <p style={{ overflowWrap: 'anywhere' }}>
            <strong>SHA-256:</strong> {receiptHash}
          </p>
        </article>
      )}
    </section>
  );
}
