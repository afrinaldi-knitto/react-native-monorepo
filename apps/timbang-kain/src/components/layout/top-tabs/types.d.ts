import type {MaterialTopTabBarProps} from '@react-navigation/material-top-tabs';

export type TopTabsMode = 'default' | 'icon' | 'text';

export interface TopTabsProps extends MaterialTopTabBarProps {
  mode?: TopTabsMode;
}
