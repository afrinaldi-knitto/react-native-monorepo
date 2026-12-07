import type {StyleProp, TextStyle, ViewStyle} from 'react-native';

export type BadgeSize = 'small' | 'medium' | 'large';
export type BadgeRounded =
  | 'none'
  | 'tiny'
  | 'small'
  | 'medium'
  | 'large'
  | 'full';
export type BadgePosition = 'left' | 'right' | 'center';

export interface BadgeProps {
  size?: BadgeSize;
  rounded?: BadgeRounded;
  backgroundColor?: string;
  textColor?: string;
  backgroundStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  children: React.ReactNode;
  position?: BadgePosition;
  LeftIcon?: JSX.Element;
  RightIcon?: JSX.Element;
}
