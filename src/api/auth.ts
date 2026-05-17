import { apiRequest, ApiError } from './client';
import type {
  AuthTokens,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  User,
} from '../types';

const BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://api.freeapi.app/api/v1';

type TokenGetter = () => string | null;

let getAccessToken: TokenGetter = () => null;

export function setAvatarUploadTokenGetter(getter: TokenGetter): void {
  getAccessToken = getter;
}

export const authApi = {
  register(payload: RegisterPayload): Promise<{ user: User }> {
    return apiRequest('/users/register', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
  },

  login(payload: LoginPayload): Promise<LoginResponse> {
    return apiRequest('/users/login', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
  },

  logout(): Promise<Record<string, never>> {
    return apiRequest('/users/logout', { method: 'POST' });
  },

  getCurrentUser(): Promise<User> {
    return apiRequest('/users/current-user');
  },

  refreshToken(refreshToken: string): Promise<AuthTokens> {
    return apiRequest('/users/refresh-token', {
      method: 'POST',
      body: { refreshToken },
      skipAuth: true,
    });
  },

  async uploadAvatar(localUri: string, mimeType = 'image/jpeg'): Promise<User> {
    const token = getAccessToken();
    if (!token) {
      throw new ApiError('Not authenticated', 401);
    }

    const extension = mimeType.includes('png') ? 'png' : 'jpg';
    const formData = new FormData();
    formData.append('avatar', {
      uri: localUri,
      name: `avatar.${extension}`,
      type: mimeType,
    } as unknown as Blob);

    const response = await fetch(`${BASE_URL}/users/avatar`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const json = (await response.json()) as {
      success: boolean;
      message?: string;
      statusCode?: number;
      data?: User & { user?: User };
    };

    if (!response.ok || !json.success) {
      throw new ApiError(
        json.message ?? `Avatar upload failed (${response.status})`,
        json.statusCode ?? response.status,
      );
    }

    const user = json.data?.user ?? json.data;
    if (!user || !user._id) {
      throw new ApiError('Invalid avatar upload response', response.status);
    }

    return user;
  },
};
