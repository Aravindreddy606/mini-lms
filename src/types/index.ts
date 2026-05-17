export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}

export interface PaginatedData<T> {
  page: number;
  limit: number;
  totalPages: number;
  previousPage: boolean;
  nextPage: boolean;
  totalItems: number;
  currentPageItems: number;
  data: T[];
}

export interface UserAvatar {
  url: string;
  localPath: string;
  _id: string;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  role: string;
  loginType: string;
  isEmailVerified: boolean;
  avatar: UserAvatar;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  fullName?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RandomUser {
  id: number;
  gender: string;
  name: { title: string; first: string; last: string };
  email: string;
  picture: { large: string; medium: string; thumbnail: string };
}

export interface RandomProduct {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  instructorName: string;
  instructorAvatar: string;
  rating: number;
  price: number;
  category: string;
  brand: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  notificationsEnabled: boolean;
}

export interface UserStats {
  coursesEnrolled: number;
  bookmarksCount: number;
  progressPercent: number;
}
