// Core
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

// Storage
import { defaultSettings, settingsStorage } from '@/storage/settingsStorage';

// Types
import { ThemeMode } from '@/types/models';

export const useThemeMode = () => {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>(defaultSettings.themeMode);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const settings = await settingsStorage.get();
      if (!mounted) {
        return;
      }
      setModeState(settings.themeMode);
      setIsLoaded(true);
    };

    void load();

    return () => {
      mounted = false;
    };
  }, []);

  const setMode = useCallback(async (next: ThemeMode) => {
    setModeState(next);
    const prev = await settingsStorage.get();
    await settingsStorage.save({
      ...prev,
      themeMode: next,
    });
  }, []);

  const resolvedMode = useMemo<'light' | 'dark'>(() => {
    if (mode === 'light') {
      return 'light';
    }
    if (mode === 'dark') {
      return 'dark';
    }
    return systemScheme === 'dark' ? 'dark' : 'light';
  }, [mode, systemScheme]);

  return {
    mode,
    setMode,
    resolvedMode,
    isLoaded,
  };
};
