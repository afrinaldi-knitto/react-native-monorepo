import Config from 'react-native-config';

export const USE_API_MOCK = false;

const stripTrailingSlash = (url: string): string => url.replace(/\/$/, '');

export const resolveApiBaseUrl = (configuredBaseUrl: string): string => {
  if (USE_API_MOCK) {
    return stripTrailingSlash(Config.BASE_API_MOCK?.trim() || '');
  }

  return stripTrailingSlash(configuredBaseUrl.trim());
};

export const getApiBaseUrl = (): string => {
  return resolveApiBaseUrl(Config.BASE_API_URL ?? '');
};
