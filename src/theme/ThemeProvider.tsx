// Core
import React, { createContext, useContext, useMemo } from 'react';

// Hooks
import { useThemeMode } from '@/hooks/useThemeMode';

// Theme
import { AppTheme, darkTheme, lightTheme } from '@/theme/theme';

// Types
import { ThemeMode } from '@/types/models';

type ThemeContextValue = {
  theme: AppTheme;
  mode: ThemeMode;
  setMode: (next: ThemeMode) => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

type Props = {
  children: React.ReactNode;
};

export const ThemeProvider = ({ children }: Props) => {
  const { mode, resolvedMode, setMode } = useThemeMode();

  const value = useMemo<ThemeContextValue>(() => {
    return {
      theme: resolvedMode === 'dark' ? darkTheme : lightTheme,
      mode,
      setMode,
    };
  }, [mode, resolvedMode, setMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }

  return context;
};
