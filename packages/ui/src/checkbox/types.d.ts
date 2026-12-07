import type {PressableProps, StyleProp, ViewStyle} from 'react-native';

export type CheckboxSize = 'small' | 'medium' | 'large';

export interface CheckboxProps extends PressableProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  size?: CheckboxSize;
  disabled?: boolean;
  children?: React.ReactNode;
  labelPosition?: 'left' | 'right';
  style?: StyleProp<ViewStyle>;
}
