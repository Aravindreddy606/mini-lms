import { create } from 'zustand';
import { appStorage } from '../services/storage';
import { requestNotificationPermissions } from '../services/notifications';
import type { UserPreferences } from '../types';

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'system',
  notificationsEnabled: true,
};

interface PreferencesState extends UserPreferences {
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setTheme: (theme: UserPreferences['theme']) => Promise<void>;
  setNotificationsEnabled: (enabled: boolean) => Promise<void>;
}

export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  ...DEFAULT_PREFERENCES,
  isHydrated: false,

  async hydrate() {
    const stored = await appStorage.getPreferences<UserPreferences>();
    set({ ...(stored ?? DEFAULT_PREFERENCES), isHydrated: true });
  },

  async setTheme(theme) {
    const next = { ...get(), theme };
    await appStorage.setPreferences({
      theme: next.theme,
      notificationsEnabled: next.notificationsEnabled,
    });
    set({ theme });
  },

  async setNotificationsEnabled(notificationsEnabled) {
    if (notificationsEnabled) {
      await requestNotificationPermissions();
    }
    const next = { ...get(), notificationsEnabled };
    await appStorage.setPreferences({
      theme: next.theme,
      notificationsEnabled: next.notificationsEnabled,
    });
    set({ notificationsEnabled });
  },
}));
