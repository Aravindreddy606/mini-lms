import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SECURE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
} as const;

const ASYNC_KEYS = {
  BOOKMARKS: '@mini_lms/bookmarks',
  ENROLLED: '@mini_lms/enrolled',
  PREFERENCES: '@mini_lms/preferences',
  LAST_OPEN: '@mini_lms/last_open',
  BOOKMARK_NOTIFIED: '@mini_lms/bookmark_notified',
  AVATAR_URI: '@mini_lms/avatar_uri',
} as const;

export const secureStorage = {
  async getTokens(): Promise<{ accessToken: string | null; refreshToken: string | null }> {
    const [accessToken, refreshToken] = await Promise.all([
      SecureStore.getItemAsync(SECURE_KEYS.ACCESS_TOKEN),
      SecureStore.getItemAsync(SECURE_KEYS.REFRESH_TOKEN),
    ]);
    return { accessToken, refreshToken };
  },

  async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    await Promise.all([
      SecureStore.setItemAsync(SECURE_KEYS.ACCESS_TOKEN, accessToken),
      SecureStore.setItemAsync(SECURE_KEYS.REFRESH_TOKEN, refreshToken),
    ]);
  },

  async clearTokens(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(SECURE_KEYS.ACCESS_TOKEN),
      SecureStore.deleteItemAsync(SECURE_KEYS.REFRESH_TOKEN),
    ]);
  },
};

export const appStorage = {
  async getBookmarks(): Promise<string[]> {
    const raw = await AsyncStorage.getItem(ASYNC_KEYS.BOOKMARKS);
    return raw ? (JSON.parse(raw) as string[]) : [];
  },

  async setBookmarks(ids: string[]): Promise<void> {
    await AsyncStorage.setItem(ASYNC_KEYS.BOOKMARKS, JSON.stringify(ids));
  },

  async getEnrolled(): Promise<string[]> {
    const raw = await AsyncStorage.getItem(ASYNC_KEYS.ENROLLED);
    return raw ? (JSON.parse(raw) as string[]) : [];
  },

  async setEnrolled(ids: string[]): Promise<void> {
    await AsyncStorage.setItem(ASYNC_KEYS.ENROLLED, JSON.stringify(ids));
  },

  async getPreferences<T>(): Promise<T | null> {
    const raw = await AsyncStorage.getItem(ASYNC_KEYS.PREFERENCES);
    return raw ? (JSON.parse(raw) as T) : null;
  },

  async setPreferences<T>(prefs: T): Promise<void> {
    await AsyncStorage.setItem(ASYNC_KEYS.PREFERENCES, JSON.stringify(prefs));
  },

  async getLastOpen(): Promise<number | null> {
    const raw = await AsyncStorage.getItem(ASYNC_KEYS.LAST_OPEN);
    return raw ? Number(raw) : null;
  },

  async setLastOpen(timestamp: number): Promise<void> {
    await AsyncStorage.setItem(ASYNC_KEYS.LAST_OPEN, String(timestamp));
  },

  async getBookmarkNotified(): Promise<boolean> {
    const raw = await AsyncStorage.getItem(ASYNC_KEYS.BOOKMARK_NOTIFIED);
    return raw === 'true';
  },

  async setBookmarkNotified(value: boolean): Promise<void> {
    await AsyncStorage.setItem(ASYNC_KEYS.BOOKMARK_NOTIFIED, String(value));
  },

  async getAvatarUri(): Promise<string | null> {
    return AsyncStorage.getItem(ASYNC_KEYS.AVATAR_URI);
  },

  async setAvatarUri(uri: string): Promise<void> {
    await AsyncStorage.setItem(ASYNC_KEYS.AVATAR_URI, uri);
  },

  async clearAvatarUri(): Promise<void> {
    await AsyncStorage.removeItem(ASYNC_KEYS.AVATAR_URI);
  },
};
