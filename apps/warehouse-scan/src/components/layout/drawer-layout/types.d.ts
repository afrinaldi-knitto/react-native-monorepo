import type {ReactNode} from 'react';
import type {StyleProp, ViewStyle} from 'react-native';

export type DrawerLayoutProps = {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  renderDrawerContent: () => ReactNode;
  children: ReactNode;
  drawerStyle?: StyleProp<ViewStyle>;
  overlayStyle?: StyleProp<ViewStyle>;
  /** Lebar drawer sebagai fraksi lebar layar (0–1). Default 0.6. */
  drawerWidthRatio?: number;
  /** Lebar zona edge swipe saat drawer tertutup. Default 24. */
  edgeWidth?: number;
  animationDurationMs?: number;
};
