import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';

const AVATAR_FILE = `${FileSystem.documentDirectory}profile-avatar.jpg`;

const PLACEHOLDER_PATTERN = /placeholder|dummyimage|via\.placeholder/i;

export function isUsableRemoteAvatarUrl(url: string | undefined): boolean {
  if (!url) return false;
  if (!url.startsWith('http')) return false;
  return !PLACEHOLDER_PATTERN.test(url);
}

export function toDisplayUri(uri: string): string {
  if (uri.startsWith('http')) return uri;
  if (uri.startsWith('file://') || uri.startsWith('content://')) return uri;
  return Platform.OS === 'android' ? `file://${uri}` : uri;
}

export async function persistAvatarLocally(sourceUri: string): Promise<string> {
  try {
    await FileSystem.copyAsync({ from: sourceUri, to: AVATAR_FILE });
    return toDisplayUri(AVATAR_FILE);
  } catch {
    return toDisplayUri(sourceUri);
  }
}

export function getPersistedAvatarPath(): string {
  return AVATAR_FILE;
}
