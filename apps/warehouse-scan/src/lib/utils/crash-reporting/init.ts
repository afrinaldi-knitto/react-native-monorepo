import Config from 'react-native-config';
import DeviceInfo from 'react-native-device-info';
import {
  didCrashOnPreviousExecution,
  setAttribute,
} from '@react-native-firebase/crashlytics';
import {Platform} from 'react-native';
import {
  crashlytics,
  isCrashlyticsEnabled,
} from './crashlytics-instance';
import {
  log as crashlyticsLog,
  recordError,
  setCrashlyticsCollectionEnabled,
} from '@react-native-firebase/crashlytics';
import {truncateForCrashlytics} from './constants';

const PREVIOUS_SESSION_CRASH = 'PreviousSessionCrash';

const setStaticAttributes = (): void => {
  const instance = crashlytics();
  const pairs: Record<string, string> = {
    platform: Platform.OS,
    app_version: DeviceInfo.getVersion(),
    build_number: DeviceInfo.getBuildNumber(),
    bundle_id: DeviceInfo.getBundleId(),
  };
  const env = Config.ENV?.trim();
  if (env) {
    pairs.env = env;
  }
  Object.entries(pairs).forEach(([key, value]) => {
    setAttribute(instance, truncateForCrashlytics(key), truncateForCrashlytics(value));
  });
};

const handlePreviousSessionCrash = async (): Promise<void> => {
  const instance = crashlytics();
  const hadCrash = await didCrashOnPreviousExecution(instance);
  if (!hadCrash) {
    return;
  }
  setAttribute(instance, 'previous_session_crashed', 'true');
  crashlyticsLog(instance, truncateForCrashlytics('previous_session_crashed'));
  setAttribute(
    instance,
    truncateForCrashlytics('reason'),
    truncateForCrashlytics('did_crash_on_previous_execution'),
  );
  recordError(instance, new Error(PREVIOUS_SESSION_CRASH));
};

const bootstrapCrashlytics = (): void => {
  setCrashlyticsCollectionEnabled(crashlytics(), isCrashlyticsEnabled());
  if (!isCrashlyticsEnabled()) {
    return;
  }
  setStaticAttributes();
  void handlePreviousSessionCrash();
};

bootstrapCrashlytics();
