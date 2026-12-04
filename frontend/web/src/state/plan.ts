import { create } from 'zustand';

type PlanState = {
  checked: Record<string, boolean>;
  notes: string;
  toggle: (id: string) => void;
  setNotes: (notes: string) => void;
  clear: () => void;
};

export const usePlan = create<PlanState>((set, get) => ({
  checked: {},
  notes: '',
  toggle: (id) => set({ checked: { ...get().checked, [id]: !get().checked[id] } }),
  setNotes: (notes) => set({ notes }),
  clear: () => set({ checked: {}, notes: '' }),
}));
