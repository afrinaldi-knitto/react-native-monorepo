import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import {
  getInitialNotification,
  getMessaging,
  onMessage,
  onNotificationOpenedApp,
  onRegistered,
} from '@react-native-firebase/messaging';
import {
  ensureNotificationPermission,
  getNotificationPermissionStatus,
  openNotificationSettings,
} from '@/lib/utils/notification-permission';
import {
  createDefaultNotificationChannel,
  deleteFcmToken,
  displayRemoteMessageAsNotification,
  getFcmToken,
  handleNotificationOpen,
  persistFcmToken,
  registerNotifeeForegroundOpenHandler,
} from '@/lib/utils/push-notification';
import type { NotificationPermissionResult } from '@/types/push-notification';

type Unsubscribe = () => void;

const subscribeMessagingListeners = (
  setFcmToken: (token: string | null) => void,
): Unsubscribe => {
  const messaging = getMessaging();

  const unsubscribeOnMessage = onMessage(messaging, async remoteMessage => {
    await displayRemoteMessageAsNotification(remoteMessage);
  });

  const unsubscribeOnOpened = onNotificationOpenedApp(
    messaging,
    remoteMessage => {
      handleNotificationOpen(remoteMessage.data);
    },
  );

  const unsubscribeOnRegistered = onRegistered(
    messaging,
    async nextRegistrationId => {
      setFcmToken(nextRegistrationId);
      await persistFcmToken(nextRegistrationId);
    },
  );

  const unsubscribeNotifeeForeground = registerNotifeeForegroundOpenHandler();

  return () => {
    unsubscribeOnMessage();
    unsubscribeOnOpened();
    unsubscribeOnRegistered();
    unsubscribeNotifeeForeground();
  };
};

export const usePushNotifications = () => {
  const listenersRef = useRef<Unsubscribe | null>(null);
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] =
    useState<NotificationPermissionResult>('denied');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      setIsReady(true);
      return;
    }

    let isCancelled = false;

    const bootstrapPushNotifications = async () => {
      try {
        await createDefaultNotificationChannel();

        const permission = await ensureNotificationPermission();
        if (isCancelled) {
          return;
        }
        setPermissionStatus(permission);

        if (permission !== 'granted') {
          return;
        }

        const token = await getFcmToken();
        if (isCancelled) {
          return;
        }
        setFcmToken(token);

        listenersRef.current = subscribeMessagingListeners(setFcmToken);

        const initialNotification = await getInitialNotification(
          getMessaging(),
        );
        if (initialNotification && !isCancelled) {
          handleNotificationOpen(initialNotification.data);
        }
      } catch (error) {
        console.debug('[FCM] bootstrap failed:', error);
      } finally {
        if (!isCancelled) {
          setIsReady(true);
        }
      }
    };

    bootstrapPushNotifications();

    return () => {
      isCancelled = true;
      listenersRef.current?.();
      listenersRef.current = null;
    };
  }, []);

  const requestPermission = async () => {
    if (Platform.OS !== 'android') {
      return 'denied' as const;
    }

    await createDefaultNotificationChannel();
    const permission = await ensureNotificationPermission();
    setPermissionStatus(permission);

    if (permission !== 'granted') {
      return permission;
    }

    const token = await getFcmToken();
    setFcmToken(token);

    if (!listenersRef.current) {
      listenersRef.current = subscribeMessagingListeners(setFcmToken);
    }

    return permission;
  };

  const refreshPermissionStatus = async () => {
    const status = await getNotificationPermissionStatus();
    setPermissionStatus(status);
    return status;
  };

  const clearFcmToken = async () => {
    await deleteFcmToken();
    setFcmToken(null);
  };

  return {
    state: {
      fcmToken,
      permissionStatus,
      isReady,
    },
    func: {
      requestPermission,
      refreshPermissionStatus,
      openNotificationSettings,
      clearFcmToken,
    },
  };
};
