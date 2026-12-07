import { Platform } from 'react-native';
import notifee, {
  AndroidImportance,
  AndroidStyle,
  EventType,
  type Event,
  type Notification,
} from '@notifee/react-native';
import {
  getMessaging,
  onRegistered,
  register,
  unregister,
  type RemoteMessage,
} from '@react-native-firebase/messaging';
import {
  DEFAULT_NOTIFICATION_CHANNEL_ID,
  DEFAULT_NOTIFICATION_CHANNEL_NAME,
  NOTIFICATION_ACTION_ACCEPT,
  NOTIFICATION_ACTION_DECLINE,
  NOTIFICATION_ACTION_REPLY,
} from '@/lib/variables/notification';
import {
  DUMMY_CHAT_SELF_ID,
  DUMMY_CHAT_SELF_NAME,
  DUMMY_CHAT_SENDER_NAME,
  TEXT_DUMMY_ACTION_ACCEPT,
  TEXT_DUMMY_ACTION_DECLINE,
  TEXT_DUMMY_REPLY_SENT,
} from '@/lib/variables/dummy-notification';
import { FCM_TOKEN_KEY } from '@/lib/variables/key';
import { storage } from '@/lib/storage/async-storage';
import {showNativeToast as showToast} from '@knitto/utils/show-native-toast';
import {
  buildNotificationFromTemplate,
} from '@/lib/utils/push-notification-templates';
import type { PushNotificationData } from '@/types/push-notification';

type NotificationDataBag =
  | RemoteMessage['data']
  | Notification['data']
  | undefined;

export const createDefaultNotificationChannel = async () => {
  if (Platform.OS !== 'android') {
    return;
  }

  await notifee.createChannel({
    id: DEFAULT_NOTIFICATION_CHANNEL_ID,
    name: DEFAULT_NOTIFICATION_CHANNEL_NAME,
    importance: AndroidImportance.HIGH,
    vibration: true,
    sound: 'default',
  });
};

const toPushNotificationData = (
  data: NotificationDataBag,
): PushNotificationData | undefined => {
  if (!data) {
    return undefined;
  }

  const result: PushNotificationData = {};

  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string') {
      result[key] = value;
    } else if (value != null) {
      result[key] = String(value);
    }
  }

  return result;
};

export const handleNotificationOpen = (data: NotificationDataBag) => {
  const payload = toPushNotificationData(data);
  console.debug('[FCM] notification opened', payload);
};

const resolveTitleAndBody = (remoteMessage: RemoteMessage) => {
  const data = toPushNotificationData(remoteMessage.data) ?? {};

  const title =
    remoteMessage.notification?.title ?? data.title ?? 'Notification';
  const body = remoteMessage.notification?.body ?? data.body ?? '';

  return { title, body, data };
};

export const displayRemoteMessageAsNotification = async (
  remoteMessage: RemoteMessage,
) => {
  if (Platform.OS !== 'android') {
    return;
  }

  const { title, body, data } = resolveTitleAndBody(remoteMessage);
  const notification = buildNotificationFromTemplate({
    remoteMessage,
    title,
    body,
    data,
  });

  await notifee.displayNotification(notification);
  console.debug('[FCM] displayed template', data.template ?? 'simple');
};

/**
 * Background/quit handler.
 * - Tanpa `template`: biarkan system tray jika ada `notification` payload.
 * - Dengan `template`: tampilkan Notifee rich (bisa dobel dengan tray Console).
 */
export const handleBackgroundRemoteMessage = async (
  remoteMessage: RemoteMessage,
) => {
  console.debug('[FCM] background message', remoteMessage.messageId);

  const data = toPushNotificationData(remoteMessage.data);
  const hasTemplate = Boolean(data?.template);

  if (remoteMessage.notification && !hasTemplate) {
    return;
  }

  await displayRemoteMessageAsNotification(remoteMessage);
};

export const getFcmToken = async (): Promise<string | null> => {
  try {
    const messaging = getMessaging();
    const registrationId = await new Promise<string>((resolve, reject) => {
      const unsubscribe = onRegistered(messaging, fid => {
        unsubscribe();
        resolve(fid);
      });
      register(messaging).catch(error => {
        unsubscribe();
        reject(error);
      });
    });
    await persistFcmToken(registrationId);
    console.debug('[FCM] registration id', registrationId);
    return registrationId;
  } catch (error) {
    console.debug('[FCM] register failed:', error);
    return null;
  }
};

export const persistFcmToken = async (token: string) => {
  await storage.setItem(FCM_TOKEN_KEY, token);
};

export const deleteFcmToken = async () => {
  try {
    const messaging = getMessaging();
    await unregister(messaging);
    await storage.removeItem(FCM_TOKEN_KEY);
  } catch (error) {
    console.debug('[FCM] unregister failed:', error);
  }
};

const appendDummyChatReply = async (
  notification: Notification | undefined,
  replyText: string,
) => {
  if (!notification?.id) {
    return;
  }

  const existingStyle = notification.android?.style;
  if (!existingStyle || existingStyle.type !== AndroidStyle.MESSAGING) {
    return;
  }

  const senderName =
    (typeof notification.data?.sender === 'string'
      ? notification.data.sender
      : undefined) ?? DUMMY_CHAT_SENDER_NAME;

  await notifee.displayNotification({
    ...notification,
    body: replyText,
    android: {
      ...notification.android,
      style: {
        ...existingStyle,
        messages: [
          ...existingStyle.messages,
          {
            text: replyText,
            timestamp: Date.now(),
            // no person = "me" / self in Messaging style
          },
        ],
        person: {
          name: DUMMY_CHAT_SELF_NAME,
          id: DUMMY_CHAT_SELF_ID,
        },
        title: senderName,
      },
      actions: [
        {
          title: 'Balas',
          pressAction: { id: NOTIFICATION_ACTION_REPLY },
          input: {
            allowFreeFormInput: true,
            placeholder: 'Tulis balasan (dummy)...',
          },
        },
      ],
    },
  });
};

const handleNotifeeEvent = async ({ type, detail }: Event) => {
  if (type === EventType.PRESS) {
    handleNotificationOpen(detail.notification?.data);
    return;
  }

  if (type !== EventType.ACTION_PRESS) {
    return;
  }

  const actionId = detail.pressAction?.id;
  const input = detail.input?.trim();

  if (actionId === NOTIFICATION_ACTION_REPLY) {
    const message = input && input.length > 0 ? input : '(kosong)';
    console.debug('[FCM] dummy reply', message);
    showToast(TEXT_DUMMY_REPLY_SENT(message));
    await appendDummyChatReply(detail.notification, message);
    return;
  }

  if (actionId === NOTIFICATION_ACTION_ACCEPT) {
    console.debug('[FCM] dummy accept');
    showToast(TEXT_DUMMY_ACTION_ACCEPT);
    handleNotificationOpen(detail.notification?.data);
    return;
  }

  if (actionId === NOTIFICATION_ACTION_DECLINE) {
    console.debug('[FCM] dummy decline');
    showToast(TEXT_DUMMY_ACTION_DECLINE);
    if (detail.notification?.id) {
      await notifee.cancelNotification(detail.notification.id);
    }
    return;
  }

  handleNotificationOpen(detail.notification?.data);
};

export const registerNotifeeForegroundOpenHandler = () => {
  return notifee.onForegroundEvent(event => {
    void handleNotifeeEvent(event);
  });
};

export const registerNotifeeBackgroundOpenHandler = () => {
  notifee.onBackgroundEvent(async event => {
    await handleNotifeeEvent(event);
  });
};
