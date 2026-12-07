import { Login, PayloadLogin } from '@/types/login';
import { createApi } from '@reduxjs/toolkit/query/react';

import Config from 'react-native-config';
import { createBaseService } from './_base-query';

export const loginService = createApi({
  reducerPath: 'loginService',
  baseQuery: createBaseService(Config.BASE_API_URL ?? ''),
  endpoints: build => ({
    login: build.mutation<ApiResponse<Login>, PayloadLogin>({
      query: payload => ({
        url: 'posts',
        method: 'POST',
        body: payload,
      }),
    }),
  }),
});

export const { useLoginMutation } = loginService;
