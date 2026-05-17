import { apiRequest } from './client';
import type { PaginatedData, RandomProduct, RandomUser } from '../types';

export const coursesApi = {
  getProducts(page = 1, limit = 20): Promise<PaginatedData<RandomProduct>> {
    return apiRequest(`/public/randomproducts?page=${page}&limit=${limit}`, {
      skipAuth: true,
    });
  },

  getInstructors(page = 1, limit = 20): Promise<PaginatedData<RandomUser>> {
    return apiRequest(`/public/randomusers?page=${page}&limit=${limit}`, {
      skipAuth: true,
    });
  },
};
