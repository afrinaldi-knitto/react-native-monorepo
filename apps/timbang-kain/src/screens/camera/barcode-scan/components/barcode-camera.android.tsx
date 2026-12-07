import {useRef} from 'react';
import {showNativeToast as showToast} from '@knitto/utils/show-native-toast';

import {
  BARCODE_PREVIEW_RESOLUTION,
  BARCODE_SCAN_COOLDOWN_MS,
  BARCODE_SCAN_FORMATS,
  type CameraPosition,
} from '../../constants';
import {useBarcodeScanSession} from '../hooks/use-barcode-scan-session';
import {styles} from '../styles';
import {cornersFromBarcodeBounds} from '../utils/corners-from-barcode-bounds';
import BarcodeScanPreviewShell from './barcode-scan-preview-shell';
import {BarcodeScanResult, CameraScan} from '@knittotextile/android-camera';

type BarcodeCameraProps = {
  cameraPosition: CameraPosition;
  onBarcodeDetected: (value: string) => void;
};

const BarcodeCamera = ({
  cameraPosition,
  onBarcodeDetected,
}: BarcodeCameraProps) => {
  const {state, func} = useBarcodeScanSession(onBarcodeDetected);
  const hasCommittedRef = state.hasCommittedRef;
  const previewLayoutRef = useRef(state.previewLayout);
  previewLayoutRef.current = state.previewLayout;

  const handleBarcodeScanned = (results: BarcodeScanResult[]) => {
    if (hasCommittedRef.current) {
      return;
    }

    const scan = results[0];
    const value = scan?.value?.trim();

    if (!value || !scan.bounds) {
      return;
    }

    const corners = cornersFromBarcodeBounds(
      scan.bounds,
      previewLayoutRef.current,
    );

    func.commitBarcodeDetection(value, corners);
  };

  const handleCameraError = (error: {code: string; message: string}) => {
    console.error('Barcode camera error:', error.code, error.message);
    showToast('Kamera barcode tidak tersedia');
  };

  return (
    <BarcodeScanPreviewShell
      overlayCorners={state.overlayCorners}
      previewLayout={state.previewLayout}
      onLayout={func.handlePreviewLayout}>
      <CameraScan
        style={styles.camera}
        cameraPosition={cameraPosition}
        previewResolution={BARCODE_PREVIEW_RESOLUTION}
        barcodeFormats={BARCODE_SCAN_FORMATS}
        scanCooldownMs={BARCODE_SCAN_COOLDOWN_MS}
        freezeOnScan
        enableTapToFocus
        onBarcodeScanned={handleBarcodeScanned}
        onError={handleCameraError}
      />
    </BarcodeScanPreviewShell>
  );
};

export default BarcodeCamera;
