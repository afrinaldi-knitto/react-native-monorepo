import type {StyleProp, TextStyle} from 'react-native';
import type {TypographySize} from '../typography/types';

interface CountingTextProps {
  value: number | null;
  decimalPlaces?: number;
  decimalSeparator?: string;
  emptyDisplay?: string;
  duration?: number;
  throttleMs?: number;
  size?: TypographySize;
  style?: StyleProp<TextStyle>;
  paused?: boolean;
}

export type {CountingTextProps};
