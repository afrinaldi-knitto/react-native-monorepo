import {
  checkNotifications,
  openSettings,
  requestNotifications,
  RESULTS,
  type PermissionStatus,
} from 'react-native-permissions';
import type {NotificationPermissionResult} from '@/types/push-notification';

const toNotificationPermissionResult = (
  status: PermissionStatus,
): NotificationPermissionResult => {
  if (status === RESULTS.GRANTED || status === RESULTS.LIMITED) {
    return 'granted';
  }

  if (status === RESULTS.BLOCKED) {
    return 'blocked';
  }

  return 'denied';
};

export const getNotificationPermissionStatus =
  async (): Promise<NotificationPermissionResult> => {
    const {status} = await checkNotifications();
    return toNotificationPermissionResult(status);
  };

/**
 * Uses checkNotifications / requestNotifications (not PERMISSIONS.ANDROID.POST_NOTIFICATIONS,
 * which was removed in react-native-permissions v5).
 *
 * API 24–32: typically resolves as granted without a dialog.
 * API 33+: shows the system POST_NOTIFICATIONS dialog when status is DENIED.
 */
export const ensureNotificationPermission =
  async (): Promise<NotificationPermissionResult> => {
    const current = await checkNotifications();

    if (
      current.status === RESULTS.GRANTED ||
      current.status === RESULTS.LIMITED
    ) {
      return 'granted';
    }

    if (current.status === RESULTS.DENIED) {
      const requested = await requestNotifications([
        'alert',
        'sound',
        'badge',
      ]);
      return toNotificationPermissionResult(requested.status);
    }

    return toNotificationPermissionResult(current.status);
  };

export const openNotificationSettings = async () => {
  await openSettings('notifications');
};
