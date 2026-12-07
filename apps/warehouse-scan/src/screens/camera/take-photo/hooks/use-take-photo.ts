import { useCallback, useRef, useState } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

import type { MainNavigation } from '@/navigations/main-navigation';
import {showNativeToast as showToast} from '@knitto/utils/show-native-toast';
import { returnToCameraHub } from '@/lib/utils/return-to-camera-hub';
import {
  ensureCameraPermission,
  type CameraPermissionResult,
} from '@/lib/utils/camera-permission';
import { toFileUri } from '@/lib/utils/to-file-uri';
import { CameraPosition, CameraRef } from '@knittotextile/android-camera';

export const useTakePhoto = () => {
  const navigation = useNavigation<MainNavigation>();
  const cameraRef = useRef<CameraRef>(null);
  const isActiveRef = useRef(true);
  const hasCapturedRef = useRef(false);

  const [cameraPosition, setCameraPosition] = useState<CameraPosition>('back');
  const [hasPermission, setHasPermission] =
    useState<CameraPermissionResult | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);

  useFocusEffect(
    useCallback(() => {
      isActiveRef.current = true;
      hasCapturedRef.current = false;
      setIsCameraReady(false);

      const syncPermission = async () => {
        const result = await ensureCameraPermission();
        if (isActiveRef.current) {
          setHasPermission(result);
        }
      };

      void syncPermission();

      return () => {
        isActiveRef.current = false;
        hasCapturedRef.current = true;
        setIsCameraReady(false);
      };
    }, []),
  );

  const handleToggleCamera = () => {
    const nextPosition: CameraPosition =
      cameraPosition === 'back' ? 'front' : 'back';

    setIsCameraReady(false);
    setCameraPosition(nextPosition);
    cameraRef.current?.switchCamera(nextPosition);
  };

  const handleGoBack = () => {
    navigation.goBack();
  };

  const handleCameraReady = () => {
    setIsCameraReady(true);
  };

  const handleCameraError = (error: { code: string; message: string }) => {
    console.error('Take photo camera error:', error.code, error.message);
    setIsCameraReady(false);
    showToast('Kamera tidak tersedia');
  };

  const handleCapture = async () => {
    if (
      isCapturing ||
      hasCapturedRef.current ||
      !isCameraReady ||
      !cameraRef.current
    ) {
      return;
    }

    setIsCapturing(true);

    try {
      const result = await cameraRef.current.takePhoto({ quality: 0.9 });

      if (!isActiveRef.current || hasCapturedRef.current || !result?.path) {
        return;
      }

      hasCapturedRef.current = true;

      returnToCameraHub(navigation, {
        photoUri: toFileUri(result.path),
        barcodeText: '',
      });
    } catch (error) {
      console.error('Capture photo failed:', error);

      if (isActiveRef.current) {
        showToast('Gagal mengambil foto');
      }
    } finally {
      if (isActiveRef.current) {
        setIsCapturing(false);
      }
    }
  };

  return {
    state: {
      cameraRef,
      cameraPosition,
      isCapturing,
      hasPermission: hasPermission === 'granted',
      isPermissionLoading: hasPermission === null,
      isCameraReady,
    },
    func: {
      handleToggleCamera,
      handleGoBack,
      handleCapture,
      handleCameraReady,
      handleCameraError,
    },
  };
};
