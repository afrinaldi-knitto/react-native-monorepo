import type {
  StyleProp,
  TextStyle,
  TouchableOpacityProps,
  ViewStyle,
} from 'react-native';
import { TypographySize } from '../typography/types';

export type ButtonSize = 'tiny' | 'small' | 'medium' | 'large' | 'giant';

export type ButtonColor =
  | 'knitto-blue-100'
  | 'navy-100'
  | 'steel-blue-100'
  | 'burnt-orange-100'
  | 'black-100'
  | 'white-100';

export type ButtonVariant = 'filled' | 'outlined';
export type ButtonRounded = 'none' | 'small' | 'medium' | 'large' | 'full';

export interface ButtonProps extends TouchableOpacityProps {
  size?: ButtonSize;
  color?: ButtonColor;
  variant?: ButtonVariant;
  rounded?: ButtonRounded;
  disabled?: boolean;
  loading?: boolean;
  children?: React.ReactNode;
  textColor?: ButtonColor;
  textSize?: TypographySize;
  styleButton?: StyleProp<ViewStyle>;
  styleText?: StyleProp<TextStyle>;
  styleDisabled?: StyleProp<ViewStyle>;
  LeftIcon?: JSX.Element;
  RightIcon?: JSX.Element;
  Icon?: JSX.Element;
  badge?: number;
}
