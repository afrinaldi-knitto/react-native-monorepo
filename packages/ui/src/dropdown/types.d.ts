import type {StyleProp, ViewStyle} from 'react-native';

export interface DropdownItem {
  label: string;
  value: any;
}

export type DropdownSize = 'small' | 'medium' | 'large';
export type DropdownRounded =
  | 'none'
  | 'tiny'
  | 'small'
  | 'medium'
  | 'large'
  | 'full';
export type PopoverWidth = 'fit' | 'full';
export type SelectionMode = 'single' | 'multiple';

interface BaseDropdownProps {
  data: DropdownItem[];
  placeholder?: string;
  size?: DropdownSize;
  rounded?: DropdownRounded;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  popoverWidth?: PopoverWidth;
  selectionMode?: SelectionMode;
}

export interface DropdownSingleProps extends BaseDropdownProps {
  selectionMode?: 'single';
  value: DropdownItem | null;
  onValueChange: (value: DropdownItem | null) => void;
}

export interface DropdownMultipleProps extends BaseDropdownProps {
  selectionMode: 'multiple';
  value: DropdownItem[];
  onValueChange: (value: DropdownItem[]) => void;
}

export type DropdownProps = DropdownSingleProps | DropdownMultipleProps;
