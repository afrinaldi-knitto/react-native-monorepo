import type {NavigationState, PartialState} from '@react-navigation/native';
import {truncateForCrashlytics} from './constants';
import {isCrashlyticsEnabled, crashlytics} from './crashlytics-instance';
import {log as crashlyticsLog} from '@react-native-firebase/crashlytics';

type NavState = NavigationState | PartialState<NavigationState>;

const getActiveRoute = (
  state: NavState | undefined,
): {name: string; params?: object} | null => {
  if (!state?.routes?.length) {
    return null;
  }
  const index = state.index ?? state.routes.length - 1;
  const route = state.routes[index];
  if (!route) {
    return null;
  }
  if (route.state) {
    return getActiveRoute(route.state as NavState);
  }
  return {name: route.name, params: route.params as object | undefined};
};

const serializeParams = (params?: object): string => {
  if (!params || Object.keys(params).length === 0) {
    return '{}';
  }
  try {
    return JSON.stringify(params);
  } catch {
    return '{"serialization":"failed"}';
  }
};

export const logNavigationBreadcrumb = (
  state: NavigationState | undefined,
): void => {
  if (!isCrashlyticsEnabled() || !state) {
    return;
  }
  const route = getActiveRoute(state);
  if (!route) {
    return;
  }
  const message = truncateForCrashlytics(
    `nav:${route.name} params:${serializeParams(route.params)}`,
  );
  crashlyticsLog(crashlytics(), message);
};
