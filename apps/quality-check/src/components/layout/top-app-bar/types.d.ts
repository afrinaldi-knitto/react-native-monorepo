import type {ReactNode} from 'react';
import type {StyleProp, ViewStyle} from 'react-native';

export type TopAppBarLeadingMode = 'none' | 'back' | 'menu' | 'custom';
export type TopAppBarTrailingMode = 'none' | 'menu' | 'custom';

export interface TrailingMenuItem {
  title: string;
  onPress: () => void;
}

export interface TopAppBarProps {
  title: string;
  titleAlign?: 'left' | 'center' | 'right';
  leadingMode?: TopAppBarLeadingMode;
  leadingComponent?: ReactNode;
  onLeadingPress?: () => void;
  trailingMode?: TopAppBarTrailingMode;
  trailingComponent?: ReactNode;
  trailingMenus?: TrailingMenuItem[];
  isHeadline?: boolean;
  style?: StyleProp<ViewStyle>;
}
