import { appStore, type AppNotification } from '../appStore';
import { mockApiCall } from './config';
import type { ApiResult } from './types';

export async function getNotifications(): Promise<ApiResult<AppNotification[]>> {
  return mockApiCall(() => appStore.notifications);
}

export async function markRead(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => { appStore.markNotificationRead(id); return true; });
}

export async function markAllRead(): Promise<ApiResult<boolean>> {
  return mockApiCall(() => { appStore.markAllNotificationsRead(); return true; });
}

export async function deleteNotification(id: string): Promise<ApiResult<boolean>> {
  return mockApiCall(() => {
    const result = appStore.deleteNotification(id);
    if (!result) throw new Error(`Notification ${id} not found`);
    return result;
  });
}

export async function addNotification(data: Omit<AppNotification, 'id' | 'timestamp' | 'isRead'>): Promise<ApiResult<AppNotification>> {
  return mockApiCall(() => appStore.addNotification(data));
}
