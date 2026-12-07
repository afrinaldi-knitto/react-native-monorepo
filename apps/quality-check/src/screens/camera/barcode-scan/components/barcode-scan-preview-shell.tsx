import type {ReactNode} from 'react';
import {View} from 'react-native';
import type {LayoutChangeEvent} from 'react-native';

import {styles} from '../styles';
import BarcodeDetectionOverlay from './barcode-detection-overlay';

type OverlayPoint = {
  x: number;
  y: number;
};

type BarcodeScanPreviewShellProps = {
  overlayCorners: OverlayPoint[] | null;
  previewLayout: {width: number; height: number};
  onLayout: (event: LayoutChangeEvent) => void;
  children: ReactNode;
};

const BarcodeScanPreviewShell = ({
  overlayCorners,
  previewLayout,
  onLayout,
  children,
}: BarcodeScanPreviewShellProps) => {
  return (
    <View style={styles.previewWrapper} onLayout={onLayout}>
      <View style={styles.cameraLayer}>{children}</View>
      <BarcodeDetectionOverlay
        corners={overlayCorners}
        layout={previewLayout}
      />
    </View>
  );
};

export default BarcodeScanPreviewShell;
