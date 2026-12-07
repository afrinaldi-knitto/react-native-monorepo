import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { CardRounded } from '../card/types.d';

export interface ModalProps {
  visible: boolean;
  onClose: () => void;
  dismissOnBackdropPress?: boolean;
  headerContent?: ReactNode;
  children: ReactNode;
  footerContent?: ReactNode;
  style?: StyleProp<ViewStyle>;
  rounded?: CardRounded;
  /** Android: geser kartu modal hanya jika input fokus tertutup keyboard. Default true. */
  enableKeyboardAvoidance?: boolean;
}
