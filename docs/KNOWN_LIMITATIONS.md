# Known Limitations

## Honest Limits (Prototype)

- **Not monitored:** Safe Path is a hackathon prototype and is not actively monitored by any responder, hotline, or organization.
- **Cannot dispatch help:** The application cannot dispatch emergency services, police, medical teams, or shelters, and does not send automatic alerts or reports.
- **Not legal or clinical advice:** Information presented in the prototype is general support information only and does not replace qualified medical, legal, or psychosocial care.
- **Quick exit limits:** Using Quick Exit (when implemented) returns the UI to the neutral calculator view, **but it does not erase browser history, operating system records, device notifications, keyboard caches, or network/ISP logs**.
- **Device safety:** No web application can protect against pre-existing spyware/stalkerware, physical coercion, or someone who already has the device passcode or cloud backups.
- **Synthetic data only:** Any services, helplines, or scenarios shown in this demo are synthetic placeholders and have not been verified for real-world emergency use.

## Open Gaps (Scaffolding Phase)

- Frontend disguise/calculator, client-side WebCrypto vault, NLP logic, real support content, and portal UI workflows remain stubbed for their respective feature owners.

## Backend & Infrastructure Limits (Added by Jemmy)

- **Hosting & network metadata:** Server hosts, TLS terminators, and reverse proxies still observe connection timing, source IP metadata at the network layer, and request sizes even though application logs redact IPs, headers, cookies, bodies, and codes.
- **Synthetic staff & directory records:** All seeded services (`verified_by = NULL`) and staff accounts are synthetic development placeholders; no real provider or verified directory integration exists.
- **Out-of-band passport key hand-off:** The server never receives or stores the passport decryption key. If the survivor loses the out-of-band key (QR code or link `#` fragment) or the target institution cannot read it, the encrypted payload cannot be decrypted by the server.
- **Simulated channels only:** `POST /api/v1/ussd`, `POST /api/v1/sms/inbound`, and `POST /api/v1/alerts` are simulated endpoints with mock gateways/coarse region logs. There is no real telecom/SMS integration, no monitoring, and no automatic emergency or police dispatch.
- **AI shell disabled by default:** `POST /api/v1/ai/classify` returns a safe disabled response when `AI_ENABLED=false`; LLM prompt/filtering logic is not implemented yet.
- **Not production-deployed:** No end-to-end verified production deployment exists; the stack has been tested locally and in CI with synthetic data only.
