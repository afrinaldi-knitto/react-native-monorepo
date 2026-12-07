import type {ReactNode} from 'react';
import type {TextStyle, ViewStyle} from 'react-native';
import type {TypographySize} from '../typography/types';

export interface MarqueeTextProps {
  children: ReactNode;
  size?: TypographySize;
  speed?: number;
  repeatSpacer?: number;
  delay?: number;
  textStyle?: TextStyle;
  style?: ViewStyle;
  paused?: boolean;
}
