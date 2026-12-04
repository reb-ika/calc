import { create } from 'zustand';

export type Locale = 'en' | 'am' | 'om' | 'ti';
export type ThemePref = 'system' | 'dark' | 'light';

type UiState = {
  locale: Locale;
  themePref: ThemePref;
  largeText: boolean;
  pictureOnly: boolean;
  audioFirst: boolean;
  setLocale: (locale: Locale) => void;
  setThemePref: (themePref: ThemePref) => void;
  setLargeText: (largeText: boolean) => void;
  setPictureOnly: (pictureOnly: boolean) => void;
  setAudioFirst: (audioFirst: boolean) => void;
};

function systemTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function resolveTheme(pref: ThemePref): 'dark' | 'light' {
  return pref === 'system' ? systemTheme() : pref;
}

export const useUi = create<UiState>((set) => ({
  locale: 'en',
  themePref: 'system',
  largeText: false,
  pictureOnly: false,
  audioFirst: false,
  setLocale: (locale) => set({ locale }),
  setThemePref: (themePref) => set({ themePref }),
  setLargeText: (largeText) => set({ largeText }),
  setPictureOnly: (pictureOnly) => set({ pictureOnly }),
  setAudioFirst: (audioFirst) => set({ audioFirst }),
}));
