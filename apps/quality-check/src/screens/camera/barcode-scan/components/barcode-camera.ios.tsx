import type {CameraPosition} from '../../constants';

type BarcodeCameraProps = {
  cameraPosition: CameraPosition;
  onBarcodeDetected: (value: string) => void;
};

const BarcodeCamera = (_props: BarcodeCameraProps) => {
  return null;
};

export default BarcodeCamera;
