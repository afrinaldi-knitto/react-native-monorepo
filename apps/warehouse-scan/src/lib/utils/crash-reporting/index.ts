import {
  crash,
  log as crashlyticsLog,
  recordError,
  setAttribute,
  setCrashlyticsCollectionEnabled,
  setUserId,
} from '@react-native-firebase/crashlytics';
import {crashlytics, isCrashlyticsEnabled} from './crashlytics-instance';
import {truncateForCrashlytics} from './constants';

export {isCrashlyticsEnabled} from './crashlytics-instance';
export {logNavigationBreadcrumb} from './navigation';

const toError = (error: unknown): Error => {
  if (error instanceof Error) {
    return error;
  }
  return new Error(typeof error === 'string' ? error : JSON.stringify(error));
};

export const setCrashlyticsUser = (username: string | null): void => {
  if (!isCrashlyticsEnabled()) {
    return;
  }
  const instance = crashlytics();
  if (username === null || username === '') {
    setUserId(instance, '');
    return;
  }
  setUserId(instance, truncateForCrashlytics(username));
};

export const logBreadcrumb = (message: string): void => {
  if (!isCrashlyticsEnabled()) {
    return;
  }
  crashlyticsLog(crashlytics(), truncateForCrashlytics(message));
};

export const setCrashAttribute = (key: string, value: string): void => {
  if (!isCrashlyticsEnabled()) {
    return;
  }
  setAttribute(
    crashlytics(),
    truncateForCrashlytics(key),
    truncateForCrashlytics(value),
  );
};

export const recordNonFatal = (
  error: unknown,
  context?: Record<string, string>,
): void => {
  if (!isCrashlyticsEnabled()) {
    return;
  }
  const instance = crashlytics();
  if (context) {
    Object.entries(context).forEach(([key, value]) => {
      setAttribute(instance, truncateForCrashlytics(key), truncateForCrashlytics(value));
    });
  }
  recordError(instance, toError(error));
};

export const recordDomainFailure = (
  scope: string,
  error?: unknown,
): void => {
  const err =
    error !== undefined
      ? toError(error)
      : new Error(`Domain failure: ${scope}`);
  recordNonFatal(err, {scope: truncateForCrashlytics(scope)});
};

export type ApiFailureMeta = {
  method: string;
  pathTemplate: string;
  status?: number;
};

export const recordApiFailure = (meta: ApiFailureMeta): void => {
  if (!isCrashlyticsEnabled()) {
    return;
  }
  const statusPart =
    meta.status !== undefined ? String(meta.status) : 'unknown';
  const message = `API ${meta.method} ${meta.pathTemplate} ${statusPart}`;
  recordNonFatal(new Error(message), {
    api_method: meta.method,
    api_path: meta.pathTemplate,
    api_status: statusPart,
  });
};

export const enableCrashlyticsCollection = (): void => {
  setCrashlyticsCollectionEnabled(crashlytics(), isCrashlyticsEnabled());
};

/** QA only — native crash. Terkirim ke Firebase hanya saat `isCrashlyticsEnabled()` (release). */
export const triggerTestCrash = (): void => {
  logBreadcrumb('test:manual_native_crash');
  if (!isCrashlyticsEnabled()) {
    throw new Error(
      'Test crash (development — tidak dikirim ke Firebase Crashlytics)',
    );
  }
  crash(crashlytics());
};
