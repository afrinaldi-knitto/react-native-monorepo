import {Alert, Platform, ToastAndroid} from 'react-native';

/** Platform toast/alert fallback — no app or Redux dependency. */
export const showNativeToast = (message: string) => {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
    return;
  }
  Alert.alert(message);
};
