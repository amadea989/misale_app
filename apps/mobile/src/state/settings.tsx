import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { DEFAULT_SETTINGS, normalizeSettings, type Settings } from '@/lib/settings';
import { syncReminders } from '@/lib/notifications';

const KEY = 'misale.settings.v1';

interface Ctx {
  settings: Settings;
  ready: boolean;
  update: (patch: (s: Settings) => Settings) => void;
}

const SettingsContext = createContext<Ctx>({ settings: DEFAULT_SETTINGS, ready: false, update: () => {} });

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setSettings(normalizeSettings(raw ? JSON.parse(raw) : null)))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const update = useCallback((patch: (s: Settings) => Settings) => {
    setSettings((prev) => {
      const next = normalizeSettings(patch(prev));
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      syncReminders(next).catch(() => {});
      return next;
    });
  }, []);

  return <SettingsContext.Provider value={{ settings, ready, update }}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
