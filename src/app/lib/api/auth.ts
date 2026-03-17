import { appStore, type User, type UserRole } from '../appStore';
import { mockApiCall, errorResponse } from './config';
import type { ApiResult } from './types';

export async function login(data: { email: string; password: string }): Promise<ApiResult<User>> {
  if (!data.email.trim()) return errorResponse('VALIDATION_ERROR', 'Email is required');
  return mockApiCall(() => {
    const user = appStore.login(data.email, data.password);
    if (!user) throw new Error('Invalid credentials');
    return user;
  });
}

export async function loginByRole(role: UserRole): Promise<ApiResult<User>> {
  return mockApiCall(() => appStore.loginByRole(role));
}

export async function logout(): Promise<ApiResult<boolean>> {
  return mockApiCall(() => { appStore.logout(); return true; });
}

export async function getCurrentUser(): Promise<ApiResult<User | null>> {
  return mockApiCall(() => appStore.currentUser);
}
