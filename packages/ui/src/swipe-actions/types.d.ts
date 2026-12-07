import type {ReactNode} from 'react';
import type {ViewStyle} from 'react-native';

export type SwipeActionsRounded =
  | 'none'
  | 'tiny'
  | 'small'
  | 'medium'
  | 'large'
  | 'full';

export interface SwipeActionsProps {
  children: ReactNode;
  LeftContent?: ReactNode;
  RightContent?: ReactNode;
  backgroundColorActions?: string;
  onContentLeave?: () => void;
  containerStyle?: ViewStyle;
  useFullGesture?: boolean;
  rounded?: SwipeActionsRounded;
}
