import type {PressableProps, StyleProp, ViewStyle} from 'react-native';

export type RadioSize = 'small' | 'medium' | 'large';

export interface RadioItem {
  index: number;
  text?: string;
}

export interface RadioProps extends PressableProps {
  value?: boolean;
  onValueChange?: (value: boolean, text?: string) => void;
  size?: RadioSize;
  disabled?: boolean;
  children?: React.ReactNode;
  labelPosition?: 'left' | 'right';
  style?: StyleProp<ViewStyle>;
}

export interface RadioGroupProps {
  selectedIndex: number | null;
  onChange: (radioItem: RadioItem | null) => void;
  children: React.ReactElement<RadioProps> | React.ReactElement<RadioProps>[];
  layout?: 'vertical' | 'horizontal';
  allowUncheck?: boolean;
  style?: StyleProp<ViewStyle>;
  size?: RadioSize;
  labelPosition?: 'left' | 'right';
  disabled?: boolean;
}
