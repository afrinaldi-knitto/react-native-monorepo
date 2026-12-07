import type {FetchArgs} from '@reduxjs/toolkit/query';

export const resolvePathTemplate = (url: string): string => {
  const withoutQuery = url.split('?')[0] ?? url;
  const path = withoutQuery.startsWith('/')
    ? withoutQuery
    : `/${withoutQuery}`;
  return path.replace(
    /\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
    '/:id',
  ).replace(/\/\d+(?=\/|$)/g, '/:id');
};

export const resolveRequestMeta = (
  args: string | FetchArgs,
): {method: string; pathTemplate: string} => {
  if (typeof args === 'string') {
    return {method: 'GET', pathTemplate: resolvePathTemplate(args)};
  }
  const method = (args.method ?? 'GET').toUpperCase();
  const url = args.url ?? '';
  return {method, pathTemplate: resolvePathTemplate(url)};
};

export const resolveHttpStatus = (error: {
  status?: number | string;
}): number | undefined => {
  const {status} = error;
  if (typeof status === 'number') {
    return status;
  }
  return undefined;
};

export const shouldReportApiError = (error: {
  status?: number | string;
}): boolean => {
  const {status} = error;
  if (status === 401) {
    return false;
  }
  if (
    status === 'TIMEOUT_ERROR' ||
    status === 'FETCH_ERROR' ||
    status === 'PARSING_ERROR' ||
    status === 'CUSTOM_ERROR'
  ) {
    return true;
  }
  if (typeof status === 'number' && status >= 400) {
    return true;
  }
  return false;
};
