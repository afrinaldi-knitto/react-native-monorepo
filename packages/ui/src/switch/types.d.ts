import type {PressableProps, StyleProp, ViewStyle} from 'react-native';

export type SwitchSize = 'small' | 'medium' | 'large';

export interface SwitchProps extends PressableProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  size?: SwitchSize;
  disabled?: boolean;
  children?: React.ReactNode;
  labelPosition?: 'left' | 'right';
  style?: StyleProp<ViewStyle>;
}
