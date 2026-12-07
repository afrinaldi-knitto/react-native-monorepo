import {useCallback, useRef, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import type {CameraPosition} from '../../constants';

import type {MainNavigation} from '@/navigations/main-navigation';
import {returnToCameraHub} from '@/lib/utils/return-to-camera-hub';
import {
  ensureCameraPermission,
  type CameraPermissionResult,
} from '@/lib/utils/camera-permission';

export const useBarcodeScan = () => {
  const navigation = useNavigation<MainNavigation>();
  const hasScannedRef = useRef(false);
  const isActiveRef = useRef(true);

  const [cameraPosition, setCameraPosition] =
    useState<CameraPosition>('back');
  const [hasPermission, setHasPermission] =
    useState<CameraPermissionResult | null>(null);

  const handleBarcodeDetected = (value: string) => {
    if (hasScannedRef.current || !isActiveRef.current) {
      return;
    }

    hasScannedRef.current = true;

    returnToCameraHub(navigation, {
      photoUri: '',
      barcodeText: value,
    });
  };

  useFocusEffect(
    useCallback(() => {
      isActiveRef.current = true;
      hasScannedRef.current = false;

      const syncPermission = async () => {
        const result = await ensureCameraPermission();
        if (isActiveRef.current) {
          setHasPermission(result);
        }
      };

      void syncPermission();

      return () => {
        isActiveRef.current = false;
        hasScannedRef.current = true;
      };
    }, []),
  );

  const handleToggleCamera = () => {
    setCameraPosition(current => (current === 'back' ? 'front' : 'back'));
  };

  const handleGoBack = () => {
    navigation.goBack();
  };

  return {
    state: {
      cameraPosition,
      hasPermission: hasPermission === 'granted',
      isPermissionLoading: hasPermission === null,
    },
    func: {
      handleBarcodeDetected,
      handleToggleCamera,
      handleGoBack,
    },
  };
};
