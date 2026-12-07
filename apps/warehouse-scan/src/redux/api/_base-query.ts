import {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
  fetchBaseQuery,
} from '@reduxjs/toolkit/query/react';
import { TOKEN_KEY } from '@/lib/variables/key';
import { resolveApiBaseUrl } from '@/lib/utils/api-base-url';
import { isTokenExpired, logout } from '@/lib/utils/exception';
import { storage } from '@/lib/storage/async-storage';
import {recordApiFailure} from '@/lib/utils/crash-reporting';
import {
  resolveHttpStatus,
  resolveRequestMeta,
  shouldReportApiError,
} from '@/lib/utils/crash-reporting/api-meta';

export const createBaseService = (
  baseUrl: string,
): BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> => {
  return async (args, api, extraOptions) => {
    const token = await storage.getItem(TOKEN_KEY);

    const baseQuery = fetchBaseQuery({
      baseUrl: resolveApiBaseUrl(baseUrl),
      prepareHeaders(headers) {
        if (token) {
          headers.set('Authorization', `Bearer ${token}`);
        }
        return headers;
      },
      responseHandler: response => response.json(),
      timeout: 30000,
    });

    const modifiedArgs = typeof args === 'string' ? { url: args } : args;

    const result = await baseQuery(modifiedArgs, api, extraOptions);

    if (result.error) {
      if (shouldReportApiError(result.error)) {
        const {method, pathTemplate} = resolveRequestMeta(modifiedArgs);
        recordApiFailure({
          method,
          pathTemplate,
          status: resolveHttpStatus(result.error),
        });
      }
      if (isTokenExpired(result.error)) {
        await logout();
      }
    }

    return result;
  };
};
