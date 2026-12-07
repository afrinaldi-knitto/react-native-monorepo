import {StyleSheet} from 'react-native';
import Svg, {Polygon} from 'react-native-svg';

import {colors} from '@knitto/styles';

import {BARCODE_OVERLAY_STROKE_WIDTH} from '../../constants';

type OverlayPoint = {
  x: number;
  y: number;
};

type BarcodeDetectionOverlayProps = {
  corners: OverlayPoint[] | null;
  layout: {
    width: number;
    height: number;
  };
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
  },
});

const BarcodeDetectionOverlay = ({
  corners,
  layout,
}: BarcodeDetectionOverlayProps) => {
  if (!corners || corners.length < 4 || layout.width <= 0 || layout.height <= 0) {
    return null;
  }

  const points = corners.map(point => `${point.x},${point.y}`).join(' ');

  return (
    <Svg
      pointerEvents="none"
      style={styles.overlay}
      testID="barcode-detection-overlay"
      width={layout.width}
      height={layout.height}>
      <Polygon
        fill="none"
        points={points}
        stroke={colors['scale-red-100']}
        strokeWidth={BARCODE_OVERLAY_STROKE_WIDTH}
      />
    </Svg>
  );
};

export default BarcodeDetectionOverlay;
