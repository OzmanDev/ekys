import { type ThemeMode } from '../types';

export interface Theme {
  colors: {
    background: string;
    surface: string;
    primary: string;
    primaryText: string;
    text: string;
    textSecondary: string;
    border: string;
    error: string;
    success: string;
    warning: string;
    inputBackground: string;
  };
}

const lightTheme: Theme = {
  colors: {
    background: '#F5F5F5',
    surface: '#FFFFFF',
    primary: '#2563EB',
    primaryText: '#FFFFFF',
    text: '#1F2937',
    textSecondary: '#6B7280',
    border: '#D1D5DB',
    error: '#DC2626',
    success: '#16A34A',
    warning: '#D97706',
    inputBackground: '#FFFFFF',
  },
};

const darkTheme: Theme = {
  colors: {
    background: '#111827',
    surface: '#1F2937',
    primary: '#3B82F6',
    primaryText: '#FFFFFF',
    text: '#F9FAFB',
    textSecondary: '#9CA3AF',
    border: '#374151',
    error: '#EF4444',
    success: '#22C55E',
    warning: '#F59E0B',
    inputBackground: '#374151',
  },
};

export function getTheme(mode: ThemeMode): Theme {
  return mode === 'dark' ? darkTheme : lightTheme;
}
