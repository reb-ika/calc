// OWNER: Sosi & Elsa | TASK: C1 / B2 / B4 / B6 / B7
import { useEffect, useState } from 'react';
import { initAutoLock } from '../lib/autoLock.js';
import { initShakeToExit, quickExit } from '../lib/quickExit.js';
import { wipeLocalData } from '../lib/wipe.js';
import { deriveVaultKey, encryptVaultRecord } from '../lib/crypto/vault.js';
import { PrivacyNotice } from './trust/PrivacyNotice.js';
import { createApiClient } from '../lib/api.js';

type View = 'home' | 'safety' | 'support' | 'plan' | 'trust';
const safetySteps = ['Move to a place where you feel more able to choose what happens next.', 'Keep your essentials close if leaving feels like the safer option.', 'Consider contacting someone you trust, only if doing so feels safe.'];
const supportCards = [['Care information', 'Gentle information about support and recovery.', 'You can choose support at your own pace. You do not have to share more than feels safe.'], ['Rights information', 'Plain-language prompts for questions you may want to ask a trusted service.', 'You can ask what information will be recorded, who can access it, and whether a service can explain your options before you decide.'], ['Device safety', 'Review practical ways to reduce exposure on a shared device.', 'Consider whether notifications, shared accounts, browser history, or someone nearby could expose this visit. Quick Exit cannot erase those records.']];

function Header({ onExit }: { onExit: () => void }) { return <><button className="exit" onClick={onExit}>Exit</button><p className="eyebrow">Safe Path · Synthetic demo</p></>; }
function Footer({ view, setView }: { view: View; setView: (view: View) => void }) { return <nav className="bottom-nav" aria-label="Protected area navigation"><button className={view === 'home' ? 'selected' : ''} onClick={() => setView('home')}>Home</button><button className={view === 'trust' ? 'selected' : ''} onClick={() => setView('trust')}>Privacy</button><button onClick={() => setView('plan')}>My options</button></nav>; }

export default function ProtectedApp() {
  const [locked, setLocked] = useState(false); const [view, setView] = useState<View>('home'); const [completedSteps, setCompletedSteps] = useState<number[]>([]); const [supportTopic, setSupportTopic] = useState<number | null>(null); const [vaultPin, setVaultPin] = useState(''); const [vaultMessage, setVaultMessage] = useState(''); const [apiStatus, setApiStatus] = useState<'checking' | 'connected' | 'offline'>('checking'); const [serviceCount, setServiceCount] = useState(0);
  useEffect(() => {
    const stopAutoLock = initAutoLock(() => setLocked(true), 5 * 60 * 1000);
    const supportsMotion = 'DeviceMotionEvent' in window && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const stopShakeExit = supportsMotion ? initShakeToExit(quickExit) : () => undefined;
    const handleEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') quickExit(); };
    window.addEventListener('keydown', handleEscape);
    return () => { stopAutoLock(); stopShakeExit(); window.removeEventListener('keydown', handleEscape); };
  }, []);
  useEffect(() => {
    let usedFallback = false;
    const client = createApiClient({ onFallback: () => { usedFallback = true; setApiStatus('offline'); } });
    void Promise.all([client.getHealth(), client.listServices({ limit: 3 })]).then(([health, services]) => { setServiceCount(services.total); if (!usedFallback && health.status === 'ok') setApiStatus('connected'); }).catch(() => setApiStatus('offline'));
  }, []);
  if (locked) return <main className="protected locked"><h1>Session locked</h1><p>Your private session closed after inactivity.</p><button onClick={quickExit}>Return to calculator</button></main>;
  const toggleStep = (index: number) => setCompletedSteps((current) => current.includes(index) ? current.filter((step) => step !== index) : [...current, index]);
  const selectedSupport = supportTopic === null ? null : supportCards[supportTopic] ?? null;
  const savePlan = async () => {
    if (vaultPin.length < 6) { setVaultMessage('Use at least 6 characters for this optional vault.'); return; }
    const salt = crypto.getRandomValues(new Uint8Array(16)); const key = await deriveVaultKey(vaultPin, salt); const encrypted = await encryptVaultRecord(key, { completedSteps, savedAt: new Date().toISOString() });
    const encode = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)); const cipherBytes = new Uint8Array(encrypted.ciphertext); localStorage.setItem('safe-path-vault', JSON.stringify({ salt: encode(salt), iv: encode(encrypted.iv), ciphertext: encode(cipherBytes) })); setVaultPin(''); setVaultMessage('Saved only on this device in an encrypted vault.');
  };
  return <main className="protected"><Header onExit={quickExit} />
    {view === 'home' && <><div className="welcome"><span className="status-dot" aria-hidden="true" />Private session is active</div><div className="api-status" role="status"><span className={apiStatus === 'connected' ? 'status-dot' : 'status-dot muted'} aria-hidden="true" />{apiStatus === 'checking' ? 'Checking local support connection…' : apiStatus === 'connected' ? `Local support connection ready · ${serviceCount} synthetic records` : 'Offline mode · reviewed synthetic information available'}</div><h1>What would feel most useful right now?</h1><p className="notice">You can take one small step, read information, or leave. You do not need to explain what happened.</p><div className="cards"><button onClick={() => setView('safety')}><span className="card-kicker">START HERE</span><strong>Right now</strong><span>Short, optional steps for the next few minutes.</span><em>Open pathway →</em></button><button onClick={() => setView('support')}><span className="card-kicker">BROWSE</span><strong>Support information</strong><span>Review care, rights, and device-safety cards.</span><em>View cards →</em></button><button onClick={() => setView('plan')}><span className="card-kicker">OPTIONAL</span><strong>My options</strong><span>Keep a small, optional list of next steps in this session.</span><em>See options →</em></button></div><p className="synthetic">SYNTHETIC DEMO · No live referral or emergency response</p></>}
    {view === 'safety' && <><button className="back" onClick={() => setView('home')}>← Back</button><div className="progress-label"><span>RIGHT NOW</span><span>{completedSteps.length} of {safetySteps.length} considered</span></div><div className="progress"><span style={{ width: `${(completedSteps.length / safetySteps.length) * 100}%` }} /></div><h1>One step at a time</h1><p className="notice">Choose only what feels safe. You can stop at any point.</p><ol className="steps">{safetySteps.map((step, index) => <li key={step}><button className={completedSteps.includes(index) ? 'step done' : 'step'} onClick={() => toggleStep(index)} aria-pressed={completedSteps.includes(index)}><span>{completedSteps.includes(index) ? '✓' : index + 1}</span>{step}</button></li>)}</ol><button className="secondary" onClick={() => setView('plan')}>See optional next steps</button></>}
    {view === 'support' && <><button className="back" onClick={() => { setSupportTopic(null); setView('home'); }}>← Back</button><h1>Information you can browse</h1><p className="notice">These cards are general information, not legal, medical, or clinical advice.</p>{selectedSupport === null ? <div className="cards">{supportCards.map(([title, description], index) => <button key={title} onClick={() => setSupportTopic(index)}><strong>{title}</strong><span>{description}</span><em>Read card →</em></button>)}</div> : <article className="detail-card"><span className="card-kicker">SYNTHETIC CONTENT</span><h2>{selectedSupport[0]}</h2><p>{selectedSupport[2]}</p><button className="secondary" onClick={() => setSupportTopic(null)}>Back to cards</button></article>}<p className="synthetic">Content needs trusted-partner review before real use</p></>}
    {view === 'plan' && <><button className="back" onClick={() => setView('home')}>← Back</button><h1>Optional next steps</h1><p className="notice">Nothing is saved unless you choose the vault. The key stays on this device and is never sent to the server.</p><ul className="option-list"><li>Talk with someone you trust, if safe.</li><li>Read one information card.</li><li>Return later only from a device you consider safe.</li></ul><section className="vault-box"><h2>Save this plan on this device</h2><label htmlFor="vault-pin">Vault passphrase</label><input id="vault-pin" type="password" value={vaultPin} onChange={(event) => setVaultPin(event.target.value)} autoComplete="off" minLength={6} /><button onClick={() => void savePlan}>Save encrypted plan</button>{vaultMessage && <p role="status">{vaultMessage}</p>}</section><button className="secondary" onClick={() => { setCompletedSteps([]); setView('home'); }}>Clear this session</button></>}
    {view === 'trust' && <><button className="back" onClick={() => setView('home')}>← Back</button><h1>Privacy and device limits</h1><PrivacyNotice /><button className="secondary" onClick={wipeLocalData}>Delete optional local data</button></>}
    <Footer view={view} setView={setView} />
  </main>;
}
