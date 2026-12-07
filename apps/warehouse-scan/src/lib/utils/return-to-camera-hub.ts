import { CommonActions } from '@react-navigation/native';

import type { MainNavigation, MainStackParamList } from '@/navigations/main-navigation';

type CameraHubResultParams = {
  photoUri?: string;
  barcodeText?: string;
};

export const returnToCameraHub = (
  navigation: MainNavigation,
  params: CameraHubResultParams,
) => {
  const state = navigation.getState();
  const cameraRouteIndex = state.routes.findIndex(route => route.name === 'Camera');

  if (cameraRouteIndex === -1) {
    navigation.navigate('Camera', {
      photoUri: params.photoUri ?? '',
      barcodeText: params.barcodeText ?? '',
    });
    return;
  }

  const routes = state.routes.slice(0, cameraRouteIndex + 1).map((route, index) => {
    if (index !== cameraRouteIndex) {
      return route;
    }

    const cameraParams = route.params as MainStackParamList['Camera'];

    return {
      ...route,
      params: {
        photoUri: params.photoUri ?? cameraParams?.photoUri ?? '',
        barcodeText: params.barcodeText ?? cameraParams?.barcodeText ?? '',
      },
    };
  });

  navigation.dispatch(
    CommonActions.reset({
      ...state,
      routes,
      index: routes.length - 1,
    }),
  );
};
