import { getCrashlytics } from '@react-native-firebase/crashlytics';

export const isCrashlyticsEnabled = (): boolean => true;

export const crashlytics = () => getCrashlytics();
