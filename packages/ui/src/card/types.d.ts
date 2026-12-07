import type {ReactNode} from 'react';
import type {PressableProps, StyleProp, ViewStyle} from 'react-native';

export type CardRounded =
  | 'none'
  | 'tiny'
  | 'small'
  | 'medium'
  | 'large'
  | 'full';

export interface CardProps
  extends Pick<
    PressableProps,
    | 'onPress'
    | 'onPressIn'
    | 'onPressOut'
    | 'onLongPress'
    | 'onHoverIn'
    | 'onHoverOut'
  > {
  header?: ReactNode;
  children?: React.ReactNode;
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
  rounded?: CardRounded;
}
