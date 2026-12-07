import type {StyleProp, ViewStyle} from 'react-native';

export interface SelectItem {
  label: string;
  value: any;
}

export type SelectSize = 'small' | 'medium' | 'large';
export type SelectRounded =
  | 'none'
  | 'tiny'
  | 'small'
  | 'medium'
  | 'large'
  | 'full';

interface BaseSelectProps {
  data: SelectItem[];
  placeholder?: string;
  modalTitle?: string;
  searchPlaceholder?: string;
  size?: SelectSize;
  rounded?: SelectRounded;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export interface SelectProps extends BaseSelectProps {
  value: SelectItem | null;
  onValueChange: (value: SelectItem | null) => void;
}

export interface SelectWithRadioProps extends BaseSelectProps {
  value: SelectItem | null;
  onValueChange: (value: SelectItem | null) => void;
}

export interface SelectWithCheckboxProps extends BaseSelectProps {
  value: SelectItem[];
  onValueChange: (value: SelectItem[]) => void;
}
