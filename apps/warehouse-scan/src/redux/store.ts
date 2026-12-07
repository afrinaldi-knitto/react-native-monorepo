import {combineReducers, configureStore} from '@reduxjs/toolkit';
import {loginService} from './api/login-api';
import {loadingSlice} from './slice/loading-slice';
import simpleModalReducer from './slice/simple-modal-slice';

const apiServices = [loginService];

const layoutReducers = {
  [loadingSlice.name]: loadingSlice.reducer,
  simpleModal: simpleModalReducer,
};

const apiReducers = apiServices.reduce(
  (acc, service) => {
    acc[service.reducerPath] = service.reducer;
    return acc;
  },
  {} as Record<string, any>,
);

const apiMiddleware = apiServices.map(service => service.middleware);

const rootReducer = combineReducers({
  ...layoutReducers,
  ...apiReducers,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
      immutableCheck: false,
    }).concat(apiMiddleware as any),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
