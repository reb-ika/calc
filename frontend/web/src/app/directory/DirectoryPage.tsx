import { useState } from 'react';
import { ETHIOPIA_SUPPORT_RESOURCES, type SupportCategory } from '../data/ethiopiaSupport.js';

type FilterTab = 'all' | SupportCategory;

export function DirectoryPage() {
  const [category, setCategory] = useState<FilterTab>('all');
  const [region, setRegion] = useState('all');

  const regions = ['all', ...Array.from(new Set(ETHIOPIA_SUPPORT_RESOURCES.map((r) => r.region)))];
  const visible = ETHIOPIA_SUPPORT_RESOURCES.filter(
    (r) =>
      (category === 'all' || r.category === category) && (region === 'all' || r.region === region),
  );

  const tabs: Array<[FilterTab, string]> = [
    ['all', 'All in Ethiopia'],
    ['one_stop_center', 'One-Stop Centers'],
    ['girls_women_org', 'Girls & Women Support'],
    ['helpline', 'Toll-Free & Helplines'],
  ];

  return (
    <section aria-label="Ethiopia support directory">
      <h1>Ethiopia Support &amp; One-Stop Centers</h1>
      <p className="notice">
        Confidential One-Stop Centers, safe houses, and women &amp; girls support organizations
        across Ethiopia.
      </p>

      <div className="banner-row">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={category === key ? 'talk-person' : ''}
            onClick={() => setCategory(key)}
          >
            {label}
          </button>
        ))}

        <select
          aria-label="Filter by region"
          className="lang-select"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
        >
          {regions.map((reg) => (
            <option key={reg} value={reg}>
              {reg === 'all' ? 'All regions' : reg}
            </option>
          ))}
        </select>
      </div>

      <div className="cards">
        {visible.map((item) => (
          <article key={item.id} className="panel">
            <span className="card-kicker">
              {item.category === 'one_stop_center'
                ? 'ONE-STOP CENTER'
                : item.category === 'helpline'
                  ? 'ETHIOPIA HELPLINE'
                  : 'GIRLS & WOMEN SUPPORT'}
              {' · '}
              {item.region.toUpperCase()}
            </span>
            <h2>{item.name}</h2>
            <p>{item.services}</p>
            <p className="hint">
              <strong>Location:</strong> {item.city} · <strong>Languages:</strong> {item.languages}
            </p>
            <div className="sp-msg-actions">
              {item.phone && (
                <a className="sp-link-pill" href={`tel:${item.phone.replace(/\s+/g, '')}`}>
                  Call {item.phone}
                </a>
              )}
              {item.website && (
                <a
                  className="sp-link-pill"
                  href={item.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit website
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
