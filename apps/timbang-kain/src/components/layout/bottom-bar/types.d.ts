import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';

export type BottomBarMode = 'default' | 'icon' | 'text';

export interface BottomBarProps extends BottomTabBarProps {
  mode?: BottomBarMode;
}
