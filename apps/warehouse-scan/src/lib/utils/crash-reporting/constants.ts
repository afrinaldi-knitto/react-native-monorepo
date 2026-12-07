export const MAX_CRASHLYTICS_STRING_LENGTH = 1024;

/** Documented in README — helpers do not block these at runtime (O2). */
export const FORBIDDEN_CRASH_ATTRIBUTE_KEYS = [
  'password',
  'token',
  'authorization',
  'refreshToken',
  'accessToken',
] as const;

export const truncateForCrashlytics = (value: string): string => {
  if (value.length <= MAX_CRASHLYTICS_STRING_LENGTH) {
    return value;
  }
  return `${value.slice(0, MAX_CRASHLYTICS_STRING_LENGTH - 3)}...`;
};
