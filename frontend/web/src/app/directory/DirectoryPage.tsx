import { useEffect, useState } from 'react';
import {
  detectTimezoneLocation,
  ETHIOPIA_SUPPORT_RESOURCES,
  findNearestSupportResource,
  type GeoCoords,
  type SupportCategory,
} from '../data/ethiopiaSupport.js';

type FilterTab = 'all' | SupportCategory;

export function DirectoryPage() {
  const [category, setCategory] = useState<FilterTab>('all');
  const [region, setRegion] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [coords, setCoords] = useState<GeoCoords | null>(null);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => undefined,
      { timeout: 4000, maximumAge: 600000 },
    );
  }, []);

  const nearestMatch = findNearestSupportResource({
    coords,
    locationText: detectTimezoneLocation(),
    category: 'one_stop_center',
  });

  const regions = ['all', ...Array.from(new Set(ETHIOPIA_SUPPORT_RESOURCES.map((r) => r.region)))];
  const filtered = ETHIOPIA_SUPPORT_RESOURCES.filter(
    (r) =>
      (category === 'all' || r.category === category) && (region === 'all' || r.region === region),
  );
  const visible = [...filtered].sort((a, b) => {
    if (a.id === nearestMatch.resource.id) return -1;
    if (b.id === nearestMatch.resource.id) return 1;
    return 0;
  });

  const tabs: Array<[FilterTab, string]> = [
    ['all', 'All in Ethiopia'],
    ['one_stop_center', 'One-Stop Centers'],
    ['girls_women_org', 'Girls & Women Support'],
    ['helpline', 'Toll-Free & Helplines'],
  ];

  return (
    <section aria-label="Ethiopia support directory">
      <div className="sp-support-head">
        <h1>Ethiopia Support &amp; One-Stop Centers</h1>
        <p className="notice">
          Confidential One-Stop Centers, safe houses, and women &amp; girls support organizations
          across Ethiopia.
        </p>
      </div>

      <div className="sp-filter-row">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`sp-filter-pill${category === key ? ' active' : ''}`}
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

      <div className="sp-support-list">
        {visible.map((item) => {
          const isExpanded = expandedId === item.id;
          return (
            <article key={item.id} className="sp-support-row">
              <div className="sp-support-main">
                <span className="sp-support-eyebrow">
                  {item.category === 'one_stop_center'
                    ? 'ONE-STOP CENTER'
                    : item.category === 'helpline'
                      ? 'ETHIOPIA HELPLINE'
                      : 'GIRLS & WOMEN SUPPORT'}
                  {' · '}
                  {item.region.toUpperCase()}
                </span>
                {item.id === nearestMatch.resource.id && (
                  <span className="sp-nearest-pill">Nearest to {nearestMatch.cityLabel}</span>
                )}
                <h2>{item.name}</h2>
                <p>{item.services}</p>
                {isExpanded && (
                  <p className="hint">
                    <strong>Amharic:</strong> {item.nameAm} — {item.servicesAm}
                  </p>
                )}
              </div>

              <div className="sp-support-meta">
                <span>
                  <strong>Location:</strong> {item.city}
                </span>
                <span>
                  <strong>Languages:</strong> {item.languages}
                </span>
              </div>

              <div className="sp-support-actions">
                {item.phone && (
                  <a className="sp-call-pill" href={`tel:${item.phone.replace(/\s+/g, '')}`}>
                    Call {item.phone}
                  </a>
                )}
                {item.website && (
                  <a
                    className="sp-outline-pill"
                    href={item.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit website
                  </a>
                )}
                {!item.phone && !item.website && (
                  <button
                    type="button"
                    className="sp-outline-pill"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  >
                    {isExpanded ? 'Hide details' : 'View details'}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
