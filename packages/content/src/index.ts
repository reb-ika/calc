import care from '../care-sv.json';
import friction from '../friction-cards.json';
import helplines from '../helplines.json';
import planSteps from '../plan-steps.json';
import rights from '../rights-cards.json';
import scenarios from '../scenarios.json';
import services from '../services.json';
import techAbuse from '../tech-abuse.json';
import amUi from '../locales/am/ui.json';
import enUi from '../locales/en/ui.json';
import omUi from '../locales/om/ui.json';
import tiUi from '../locales/ti/ui.json';

export type ContentCard = {
  id: string;
  locale: string;
  status: 'draft' | 'reviewed';
  title: string;
  body?: string;
  summary?: string;
  contentIds?: string[];
};

export const helplineRecords = helplines;
export const scenarioRecords = scenarios as ContentCard[];
export const planStepRecords = planSteps as ContentCard[];
export const careRecords = care as ContentCard[];
export const rightsRecords = rights as ContentCard[];
export const frictionRecords = friction as ContentCard[];
export const techAbuseRecords = techAbuse as ContentCard[];
export const serviceRecords = services;

export const uiLocales = {
  en: enUi,
  am: amUi,
  om: omUi,
  ti: tiUi,
} as const;

export function findCard(id: string): ContentCard | undefined {
  const pools = [
    scenarioRecords,
    planStepRecords,
    careRecords,
    rightsRecords,
    frictionRecords,
    techAbuseRecords,
  ];
  for (const pool of pools) {
    const found = pool.find((item) => item.id === id);
    if (found) return found;
  }
  return undefined;
}
