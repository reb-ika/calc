import type { Language } from '@safe-path/shared';
import { useState } from 'react';
import { ETHIOPIA_SUPPORT_RESOURCES, type SupportCategory } from '../data/ethiopiaSupport.js';

type FilterTab = 'all' | SupportCategory;

export function DirectoryPage({ language = 'en' }: { language?: Language }) {
  const isAm = language === 'am';
  const [category, setCategory] = useState<FilterTab>('all');
  const [region, setRegion] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const regions = ['all', ...Array.from(new Set(ETHIOPIA_SUPPORT_RESOURCES.map((r) => r.region)))];
  const visible = ETHIOPIA_SUPPORT_RESOURCES.filter(
    (r) =>
      (category === 'all' || r.category === category) && (region === 'all' || r.region === region),
  );

  const tabs: Array<[FilterTab, string]> = isAm
    ? [
        ['all', 'ሁሉም በኢትዮጵያ'],
        ['one_stop_center', 'One-Stop ማዕከላት'],
        ['girls_women_org', 'የሴቶች እና ልጃገረዶች ድጋፍ'],
        ['helpline', 'ነጻ የእርዳታ መስመሮች'],
      ]
    : [
        ['all', 'All in Ethiopia'],
        ['one_stop_center', 'One-Stop Centers'],
        ['girls_women_org', 'Girls & Women Support'],
        ['helpline', 'Toll-Free & Helplines'],
      ];

  return (
    <section aria-label="Ethiopia support directory">
      <div className="sp-support-head">
        <h1>{isAm ? 'የኢትዮጵያ የድጋፍ እና One-Stop ማዕከላት' : 'Ethiopia Support & One-Stop Centers'}</h1>
        <p className="notice">
          {isAm
            ? 'በመላው ኢትዮጵያ የሚገኙ ሚስጥራዊ One-Stop ማዕከላት፣ የደህንነት መጠለያዎች እና የሴቶችና ልጃገረዶች የድጋፍ ድርጅቶች።'
            : 'Confidential One-Stop Centers, safe houses, and women & girls support organizations across Ethiopia.'}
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
              {reg === 'all' ? (isAm ? 'ሁሉም ክልሎች' : 'All regions') : reg}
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
                    ? isAm
                      ? 'ONE-STOP ማዕከል'
                      : 'ONE-STOP CENTER'
                    : item.category === 'helpline'
                      ? isAm
                        ? 'የኢትዮጵያ እርዳታ መስመር'
                        : 'ETHIOPIA HELPLINE'
                      : isAm
                        ? 'የሴቶች እና ልጃገረዶች ድጋፍ'
                        : 'GIRLS & WOMEN SUPPORT'}
                  {' · '}
                  {item.region.toUpperCase()}
                </span>
                <h2>{isAm ? item.nameAm : item.name}</h2>
                <p>{isAm ? item.servicesAm : item.services}</p>
                {isExpanded && (
                  <p className="hint">
                    <strong>{isAm ? 'English:' : 'Amharic:'}</strong>{' '}
                    {isAm
                      ? `${item.name} — ${item.services}`
                      : `${item.nameAm} — ${item.servicesAm}`}
                  </p>
                )}
              </div>

              <div className="sp-support-meta">
                <span>
                  <strong>{isAm ? 'አድራሻ፦' : 'Location:'}</strong> {item.city}
                </span>
                <span>
                  <strong>{isAm ? 'ቋንቋዎች፦' : 'Languages:'}</strong> {item.languages}
                </span>
              </div>

              <div className="sp-support-actions">
                {item.phone && (
                  <a className="sp-call-pill" href={`tel:${item.phone.replace(/\s+/g, '')}`}>
                    {isAm ? `ደውል ${item.phone}` : `Call ${item.phone}`}
                  </a>
                )}
                {item.website && (
                  <a
                    className="sp-outline-pill"
                    href={item.website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {isAm ? 'ድረ-ገጽ ክፈት' : 'Visit website'}
                  </a>
                )}
                {!item.phone && !item.website && (
                  <button
                    type="button"
                    className="sp-outline-pill"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  >
                    {isAm
                      ? isExpanded
                        ? 'ዝርዝር ደብቅ'
                        : 'ዝርዝር ይመልከቱ'
                      : isExpanded
                        ? 'Hide details'
                        : 'View details'}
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
