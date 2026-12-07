import type {Notification} from '@notifee/react-native';
import {
  AndroidCategory,
  AndroidImportance,
  AndroidStyle,
} from '@notifee/react-native';
import type {RemoteMessage} from '@react-native-firebase/messaging';
import {
  DUMMY_BIG_TEXT,
  DUMMY_CHAT_MESSAGES,
  DUMMY_CHAT_SELF_ID,
  DUMMY_CHAT_SELF_NAME,
  DUMMY_CHAT_SENDER_ID,
  DUMMY_CHAT_SENDER_NAME,
  DUMMY_INBOX_LINES,
  DUMMY_NOTIFICATION_IMAGE_URL,
} from '@/lib/variables/dummy-notification';
import {
  DEFAULT_NOTIFICATION_CHANNEL_ID,
  NOTIFICATION_ACTION_ACCEPT,
  NOTIFICATION_ACTION_DECLINE,
  NOTIFICATION_ACTION_REPLY,
  NOTIFICATION_SMALL_ICON,
} from '@/lib/variables/notification';
import type {
  NotificationTemplate,
  PushNotificationData,
} from '@/types/push-notification';

type BuildTemplateArgs = {
  remoteMessage: RemoteMessage;
  title: string;
  body: string;
  data: PushNotificationData;
};

const resolveImageUrl = (
  remoteMessage: RemoteMessage,
  data: PushNotificationData,
) => {
  return (
    data.image ??
    remoteMessage.notification?.android?.imageUrl ??
    DUMMY_NOTIFICATION_IMAGE_URL
  );
};

const resolveTemplate = (
  data: PushNotificationData,
): NotificationTemplate => {
  const raw = data.template?.trim().toLowerCase();

  switch (raw) {
    case 'chat_reply':
    case 'big_picture':
    case 'big_text':
    case 'inbox':
    case 'actions':
    case 'progress':
    case 'simple':
      return raw;
    default:
      return 'simple';
  }
};

const toNotifeeData = (data: PushNotificationData): Record<string, string> => {
  const result: Record<string, string> = {};

  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }

  return result;
};

const baseAndroid = {
  channelId: DEFAULT_NOTIFICATION_CHANNEL_ID,
  smallIcon: NOTIFICATION_SMALL_ICON,
  color: '#2F3574',
  pressAction: {
    id: 'default',
  },
  importance: AndroidImportance.HIGH,
} as const;

export const buildNotificationFromTemplate = ({
  remoteMessage,
  title,
  body,
  data,
}: BuildTemplateArgs): Notification => {
  const template = resolveTemplate(data);
  const notificationId = remoteMessage.messageId ?? undefined;
  const common: Notification = {
    id: notificationId,
    title,
    body,
    data: toNotifeeData(data),
  };

  switch (template) {
    case 'chat_reply': {
      const senderName = data.sender ?? DUMMY_CHAT_SENDER_NAME;
      const now = Date.now();

      return {
        ...common,
        title: senderName,
        body: body || DUMMY_CHAT_MESSAGES[DUMMY_CHAT_MESSAGES.length - 1],
        android: {
          ...baseAndroid,
          category: AndroidCategory.MESSAGE,
          actions: [
            {
              title: 'Balas',
              pressAction: {id: NOTIFICATION_ACTION_REPLY},
              input: {
                allowFreeFormInput: true,
                placeholder: 'Tulis balasan (dummy)...',
              },
            },
          ],
          style: {
            type: AndroidStyle.MESSAGING,
            person: {
              name: DUMMY_CHAT_SELF_NAME,
              id: DUMMY_CHAT_SELF_ID,
            },
            title: senderName,
            messages: DUMMY_CHAT_MESSAGES.map((text, index) => ({
              text,
              timestamp: now - (DUMMY_CHAT_MESSAGES.length - index) * 60_000,
              person: {
                name: senderName,
                id: data.senderId ?? DUMMY_CHAT_SENDER_ID,
              },
            })),
          },
        },
      };
    }

    case 'big_picture': {
      const picture = resolveImageUrl(remoteMessage, data);

      return {
        ...common,
        android: {
          ...baseAndroid,
          style: {
            type: AndroidStyle.BIGPICTURE,
            picture,
            title,
            summary: body,
          },
        },
      };
    }

    case 'big_text': {
      const text = body.trim().length > 0 ? body : DUMMY_BIG_TEXT;

      return {
        ...common,
        body: text,
        android: {
          ...baseAndroid,
          style: {
            type: AndroidStyle.BIGTEXT,
            text,
            title,
            summary: 'Expand untuk baca selengkapnya',
          },
        },
      };
    }

    case 'inbox': {
      return {
        ...common,
        title: title || 'Ringkasan hari ini',
        body: `${DUMMY_INBOX_LINES.length} update baru`,
        android: {
          ...baseAndroid,
          style: {
            type: AndroidStyle.INBOX,
            lines: [...DUMMY_INBOX_LINES],
            title: title || 'Ringkasan hari ini',
            summary: `${DUMMY_INBOX_LINES.length} update`,
          },
        },
      };
    }

    case 'actions': {
      return {
        ...common,
        android: {
          ...baseAndroid,
          actions: [
            {
              title: 'Accept',
              pressAction: {id: NOTIFICATION_ACTION_ACCEPT},
            },
            {
              title: 'Decline',
              pressAction: {id: NOTIFICATION_ACTION_DECLINE},
            },
          ],
        },
      };
    }

    case 'progress': {
      return {
        ...common,
        title: title || 'Upload dokumen',
        body: body || 'Sedang mengunggah... (dummy)',
        android: {
          ...baseAndroid,
          onlyAlertOnce: true,
          progress: {
            max: 100,
            current: 45,
            indeterminate: false,
          },
        },
      };
    }

    case 'simple':
    default:
      return {
        ...common,
        android: {
          ...baseAndroid,
        },
      };
  }
};
