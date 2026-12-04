import { create } from 'zustand';
import type { ClassifyOutput } from '@safe-path/nlp';

export type ConsentMap = {
  triage_summary: boolean;
  referral_routing: boolean;
  care_notes: boolean;
};

export type CirclePerson = {
  id: string;
  label: string;
};

type SessionState = {
  lastClassify: ClassifyOutput | null;
  vaultItems: string[];
  consents: ConsentMap;
  passportCode: string | null;
  circle: CirclePerson[];
  pendingShareId: string | null;
  setClassify: (lastClassify: ClassifyOutput | null) => void;
  addVault: (id: string) => void;
  removeVault: (id: string) => void;
  clearVault: () => void;
  setConsent: (key: keyof ConsentMap, value: boolean) => void;
  setPassportCode: (passportCode: string | null) => void;
  addCircle: (label: string) => void;
  requestShare: (id: string | null) => void;
  confirmShare: () => void;
};

export const useSession = create<SessionState>((set, get) => ({
  lastClassify: null,
  vaultItems: [],
  consents: { triage_summary: false, referral_routing: false, care_notes: false },
  passportCode: null,
  circle: [],
  pendingShareId: null,
  setClassify: (lastClassify) => set({ lastClassify }),
  addVault: (id) =>
    set({ vaultItems: get().vaultItems.includes(id) ? get().vaultItems : [...get().vaultItems, id] }),
  removeVault: (id) => set({ vaultItems: get().vaultItems.filter((item) => item !== id) }),
  clearVault: () => set({ vaultItems: [] }),
  setConsent: (key, value) => set({ consents: { ...get().consents, [key]: value } }),
  setPassportCode: (passportCode) => set({ passportCode }),
  addCircle: (label) =>
    set({
      circle: [...get().circle, { id: `c-${get().circle.length + 1}`, label }],
    }),
  requestShare: (id) => set({ pendingShareId: id }),
  confirmShare: () => set({ pendingShareId: null }),
}));
