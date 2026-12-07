import type {
  TextInputProps,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';

export type TextInputSize = 'small' | 'medium' | 'large';
export type TextInputVariant = 'filled' | 'outlined';
export type TextInputRounded = 'none' | 'small' | 'medium' | 'large' | 'full';

export interface TextInputRef {
  focus: () => void;
  blur: () => void;
  clear: () => void;
  isFocused: () => boolean;
}

export interface CustomTextInputProps extends Omit<TextInputProps, 'style'> {
  variant?: TextInputVariant;
  size?: TextInputSize;
  rounded?: TextInputRounded;
  disabled?: boolean;
  LeftIcon?: JSX.Element;
  RightIcon?: JSX.Element;
  useClearIcon?: boolean;
  useScanMode?: boolean;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
}
