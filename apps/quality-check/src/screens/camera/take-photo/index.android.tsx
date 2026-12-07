import {Pressable, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import SwitchCameraIcon from '@knitto/ui/icon/switch-camera';
import Typography from '@knitto/ui/typography';
import {TEXT_CAMERA_PERMISSION_DENIED} from '@/lib/variables/label';
import {colors} from '@knitto/styles';

import {useTakePhoto} from './hooks/use-take-photo';
import {styles} from './styles';
import {Camera as AndroidCamera} from '@knittotextile/android-camera';

const TakePhotoScreen = () => {
  const {state, func} = useTakePhoto();

  if (state.isPermissionLoading) {
    return <View style={styles.container} />;
  }

  if (!state.hasPermission) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <Typography size="paragraph" style={{color: colors['white-100']}}>
          {TEXT_CAMERA_PERMISSION_DENIED}
        </Typography>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <AndroidCamera
        ref={state.cameraRef}
        style={styles.camera}
        cameraPosition={state.cameraPosition}
        aspectRatio="4:3"
        previewResolution={'480p'}
        enableTapToFocus
        onCameraReady={func.handleCameraReady}
        onError={func.handleCameraError}
      />

      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          disabled={state.isCapturing || !state.isCameraReady}
          onPress={func.handleCapture}
          style={styles.shutterButton}
          testID="take-photo-shutter-button">
          <View style={styles.shutterInner} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={state.isCapturing}
          onPress={func.handleToggleCamera}
          style={styles.switchButton}
          testID="take-photo-switch-camera-button">
          <SwitchCameraIcon color={colors['white-100']} size={24} />
        </Pressable>
      </View>
    </View>
  );
};

export default TakePhotoScreen;
