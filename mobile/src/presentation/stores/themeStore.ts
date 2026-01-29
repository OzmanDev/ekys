import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../../core/constants';

type ThemeMode = 'light' | 'dark';

interface ThemeState {
  mode: ThemeMode;
  toggle: () => void;
  restore: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'light',

  toggle: () => {
    const newMode = get().mode === 'light' ? 'dark' : 'light';
    set({ mode: newMode });
    AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, newMode).catch(() => { });
  },

  restore: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.THEME_MODE);
      if (stored === 'light' || stored === 'dark') {
        set({ mode: stored });
      }
    } catch {
      // Default to light
    }
  },
}));
