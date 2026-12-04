import { useState } from 'react';
import helplines from '../../../../../packages/content/helplines.json';
import syntheticServices from '../../../../../packages/content/services-synthetic.json';

export function DirectoryPage() {
  const [filterType, setFilterType] = useState('all');

  const types = ['all', ...Array.from(new Set(syntheticServices.map((s) => s.type)))];
  const visible =
    filterType === 'all'
      ? syntheticServices
      : syntheticServices.filter((s) => s.type === filterType);

  return (
    <section aria-label="Support directory">
      <div className="banner-row">
        <span className="badge warn">SYNTHETIC DEMO</span>
        <span className="badge warn">Draft, not reviewed</span>
      </div>
      <h1>Support directory &amp; helplines</h1>
      <p className="notice">
        All listings below are fictional synthetic demo records (0900000000, Sample Zone). Real
        services must be verified before launch.
      </p>

      <div className="grid-2">
        {helplines.map((h) => (
          <article key={h.id} className="panel">
            <span className="badge warn">SYNTHETIC HELPLINE · {h.status}</span>
            <h2>{h.title}</h2>
            <p>{h.body}</p>
            <p>
              <strong>Phone:</strong> {h.phone} · <strong>Region:</strong> {h.region}
            </p>
          </article>
        ))}
      </div>

      <div className="banner-row">
        <label htmlFor="svc-filter">Filter by service type:</label>
        <select
          id="svc-filter"
          className="lang-select"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="cards">
        {visible.map((svc) => (
          <article key={svc.id} className="panel">
            <span className="badge warn">SYNTHETIC · {svc.type}</span>
            <h2>{svc.names.en}</h2>
            <p>
              <strong>Region:</strong> {svc.region} ({svc.woreda})
            </p>
            <p>
              <strong>Landmark:</strong> {svc.landmark}
            </p>
            <p>
              <strong>Phone:</strong> {svc.phone_public} · <strong>Hours:</strong> {svc.hours}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
