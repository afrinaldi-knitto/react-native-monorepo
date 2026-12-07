import {Platform} from 'react-native';
import {
  check,
  request,
  PERMISSIONS,
  RESULTS,
  type PermissionStatus,
} from 'react-native-permissions';

export type CameraPermissionResult = 'granted' | 'denied';

const CAMERA_PERMISSION =
  Platform.OS === 'ios' ? PERMISSIONS.IOS.CAMERA : PERMISSIONS.ANDROID.CAMERA;

const toCameraPermissionResult = (
  status: PermissionStatus,
): CameraPermissionResult => {
  if (status === RESULTS.GRANTED || status === RESULTS.LIMITED) {
    return 'granted';
  }

  return 'denied';
};

export const getCameraPermissionStatus =
  async (): Promise<CameraPermissionResult> => {
    const status = await check(CAMERA_PERMISSION);
    return toCameraPermissionResult(status);
  };

export const ensureCameraPermission =
  async (): Promise<CameraPermissionResult> => {
    const current = await check(CAMERA_PERMISSION);

    if (current === RESULTS.GRANTED || current === RESULTS.LIMITED) {
      return 'granted';
    }

    if (current === RESULTS.DENIED) {
      const requested = await request(CAMERA_PERMISSION);
      return toCameraPermissionResult(requested);
    }

    return 'denied';
  };
