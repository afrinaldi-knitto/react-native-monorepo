import type {ReactNode} from 'react';
import type {StyleProp, ViewStyle} from 'react-native';

export type CollapseViewMode = 'up' | 'down';

export interface CollapseViewProps {
  children: ReactNode;
  collapseContent: ReactNode;
  mode?: CollapseViewMode;
  isCollapse?: boolean;
  useContentClicked?: boolean;
  onCollapseChange?: (isCollapsed: boolean) => void;
  style?: StyleProp<ViewStyle>;
}
