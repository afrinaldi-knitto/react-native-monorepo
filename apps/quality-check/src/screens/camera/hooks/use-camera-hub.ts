import {useCallback, useState} from 'react';
import {
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';

import type {MainNavigation, MainStackParamList} from '@/navigations/main-navigation';
import {
  ensureCameraPermission,
  getCameraPermissionStatus,
} from '@/lib/utils/camera-permission';

export const useCameraHub = () => {
  const navigation = useNavigation<MainNavigation>();
  const route = useRoute<RouteProp<MainStackParamList, 'Camera'>>();

  const [photoUri, setPhotoUri] = useState('');
  const [barcodeText, setBarcodeText] = useState('');
  const [isPermissionModalVisible, setIsPermissionModalVisible] =
    useState(false);
  const [isImagePreviewVisible, setIsImagePreviewVisible] = useState(false);

  const applyRouteResults = useCallback(() => {
    const nextPhotoUri = route.params?.photoUri?.trim();
    const nextBarcodeText = route.params?.barcodeText?.trim();

    if (nextPhotoUri) {
      setPhotoUri(nextPhotoUri);
      navigation.setParams({photoUri: ''});
    }

    if (nextBarcodeText) {
      setBarcodeText(nextBarcodeText);
      navigation.setParams({barcodeText: ''});
    }
  }, [navigation, route.params?.barcodeText, route.params?.photoUri]);

  useFocusEffect(
    useCallback(() => {
      applyRouteResults();

      if (!isPermissionModalVisible) {
        return;
      }

      const syncPermissionModal = async () => {
        const status = await getCameraPermissionStatus();

        if (status === 'granted') {
          setIsPermissionModalVisible(false);
        }
      };

      void syncPermissionModal();
    }, [applyRouteResults, isPermissionModalVisible]),
  );

  const requestCameraAccess = async () => {
    const result = await ensureCameraPermission();

    if (result === 'granted') {
      return true;
    }

    setIsPermissionModalVisible(true);
    return false;
  };

  const handleAmbilFoto = async () => {
    const hasAccess = await requestCameraAccess();

    if (hasAccess) {
      navigation.push('CameraTakePhoto');
    }
  };

  const handleAmbilBarcode = async () => {
    const hasAccess = await requestCameraAccess();

    if (hasAccess) {
      navigation.push('CameraBarcodeScan');
    }
  };

  const handleClosePermissionModal = () => {
    setIsPermissionModalVisible(false);
  };

  const handleOpenImagePreview = () => {
    if (photoUri) {
      setIsImagePreviewVisible(true);
    }
  };

  const handleCloseImagePreview = () => {
    setIsImagePreviewVisible(false);
  };

  return {
    state: {
      photoUri,
      barcodeText,
      isPermissionModalVisible,
      isImagePreviewVisible,
    },
    func: {
      handleAmbilFoto,
      handleAmbilBarcode,
      handleClosePermissionModal,
      handleOpenImagePreview,
      handleCloseImagePreview,
    },
  };
};
