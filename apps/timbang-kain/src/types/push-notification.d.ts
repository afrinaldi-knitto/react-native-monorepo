export type NotificationPermissionResult = 'granted' | 'denied' | 'blocked';

/**
 * Custom data key `template` from Firebase Console / FCM payload.
 * Example custom data: template = chat_reply
 */
export type NotificationTemplate =
  | 'simple'
  | 'chat_reply'
  | 'big_picture'
  | 'big_text'
  | 'inbox'
  | 'actions'
  | 'progress';

/** FCM `data` payload values are always strings. */
export type PushNotificationData = {
  template?: NotificationTemplate | string;
  screen?: string;
  id?: string;
  title?: string;
  body?: string;
  image?: string;
  sender?: string;
  senderId?: string;
  [key: string]: string | undefined;
};
