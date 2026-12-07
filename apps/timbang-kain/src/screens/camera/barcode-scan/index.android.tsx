import {Pressable, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import SwitchCameraIcon from '@knitto/ui/icon/switch-camera';
import Typography from '@knitto/ui/typography';
import {TEXT_CAMERA_PERMISSION_DENIED} from '@/lib/variables/label';
import {colors} from '@knitto/styles';

import BarcodeCamera from './components/barcode-camera';
import {useBarcodeScan} from './hooks/use-barcode-scan';
import {styles} from './styles';

const BarcodeScanScreen = () => {
  const {state, func} = useBarcodeScan();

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
      <BarcodeCamera
        key={state.cameraPosition}
        cameraPosition={state.cameraPosition}
        onBarcodeDetected={func.handleBarcodeDetected}
      />

      <Pressable
        accessibilityRole="button"
        onPress={func.handleToggleCamera}
        style={styles.switchButton}
        testID="barcode-switch-camera-button">
        <SwitchCameraIcon color={colors['white-100']} size={24} />
      </Pressable>
    </View>
  );
};

export default BarcodeScanScreen;
