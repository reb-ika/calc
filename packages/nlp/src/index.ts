import dangerMap from '../data/danger.json';
import euphemismMap from '../data/euphemisms.json';
import {
  AI_CONFIDENCE_CONFIRM_THRESHOLD,
  AI_CONFIDENCE_PROCEED_THRESHOLD,
} from '@safe-path/shared';

export type ClassifyInput = {
  text?: string | undefined;
  menuId?: string | undefined;
  locale?: 'en' | 'am' | 'om' | 'ti' | undefined;
};

export type ClassifyMode = 'proceed' | 'confirm' | 'pictures';

export type ClassifyOutput = {
  category: string;
  danger: boolean;
  confidence: number;
  contentIds: string[];
  label: string;
  script: string;
  language: string;
  mode: ClassifyMode;
  pictureCardIds: string[];
};

const MENU: Record<
  string,
  { category: string; label: string; contentIds: string[]; danger: boolean; confidence: number }
> = {
  'need-now': {
    category: 'immediate_safety',
    label: 'you want a safer option right now',
    contentIds: ['rn-not-safe', 'plan-bag', 'care-first-aid-limit'],
    danger: true,
    confidence: 0.93,
  },
  medical: {
    category: 'care',
    label: 'you may want medical information',
    contentIds: ['rn-medical', 'care-sv-window', 'care-hiv-pep'],
    danger: false,
    confidence: 0.9,
  },
  shelter: {
    category: 'shelter',
    label: 'you may want a place to stay',
    contentIds: ['plan-place'],
    danger: false,
    confidence: 0.88,
  },
  legal: {
    category: 'rights',
    label: 'you may want rights information',
    contentIds: ['rights-report', 'rights-cost'],
    danger: false,
    confidence: 0.88,
  },
  tech: {
    category: 'tech',
    label: 'someone may be checking this phone',
    contentIds: ['rn-phone', 'tech-accounts', 'tech-location'],
    danger: false,
    confidence: 0.9,
  },
  unsure: {
    category: 'unknown',
    label: 'you are not sure yet',
    contentIds: ['rn-unsure'],
    danger: false,
    confidence: 0.4,
  },
};

const PICTURES = ['need-now', 'medical', 'shelter', 'legal', 'tech'] as const;

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u1361-\u1368]/g, ' ')
    .replace(/['’]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function modeFor(confidence: number, danger: boolean): ClassifyMode {
  if (danger) return 'proceed';
  if (confidence >= AI_CONFIDENCE_PROCEED_THRESHOLD) return 'proceed';
  if (confidence >= AI_CONFIDENCE_CONFIRM_THRESHOLD) return 'confirm';
  return 'pictures';
}

export function classify(input: ClassifyInput): ClassifyOutput {
  const language = input.locale ?? 'en';
  const script = language === 'am' || language === 'ti' ? 'ethiopic' : 'latin';

  if (input.menuId && MENU[input.menuId]) {
    const picked = MENU[input.menuId];
    const mode = modeFor(picked.confidence, picked.danger);
    return {
      category: picked.category,
      danger: picked.danger,
      confidence: picked.confidence,
      contentIds: picked.contentIds,
      label: picked.label,
      script,
      language,
      mode,
      pictureCardIds: mode === 'pictures' ? [...PICTURES] : [],
    };
  }

  const text = normalize(input.text ?? '');
  if (!text) {
    return {
      category: 'unknown',
      danger: false,
      confidence: 0.2,
      contentIds: [],
      label: 'you have not chosen anything yet',
      script,
      language,
      mode: 'pictures',
      pictureCardIds: [...PICTURES],
    };
  }

  const dangerTerms = dangerMap.en;
  const danger = dangerTerms.some((term) => text.includes(term));

  const euphemisms = euphemismMap.en as Record<string, string>;
  let menuHit: string | undefined;
  for (const [phrase, menuId] of Object.entries(euphemisms)) {
    if (text.includes(phrase)) {
      menuHit = menuId;
      break;
    }
  }

  if (danger) {
    return {
      category: 'immediate_safety',
      danger: true,
      confidence: 0.86,
      contentIds: ['rn-not-safe', 'care-first-aid-limit'],
      label: 'you may need a safer option right now',
      script,
      language,
      mode: 'proceed',
      pictureCardIds: [],
    };
  }

  if (menuHit && MENU[menuHit]) {
    const picked = MENU[menuHit];
    return {
      category: picked.category,
      danger: false,
      confidence: 0.62,
      contentIds: picked.contentIds,
      label: picked.label,
      script,
      language,
      mode: 'confirm',
      pictureCardIds: [],
    };
  }

  return {
    category: 'unknown',
    danger: false,
    confidence: 0.28,
    contentIds: [],
    label: 'I am not sure yet',
    script,
    language,
    mode: 'pictures',
    pictureCardIds: [...PICTURES],
  };
}

export const classifyContract = {
  input: {
    menuId: 'medical',
    locale: 'en',
  } satisfies ClassifyInput,
  outputExample: classify({ menuId: 'medical', locale: 'en' }),
};
