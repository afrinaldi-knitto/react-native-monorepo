import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export interface DrawerMenuItem {
  title: string;
  target?: string;
  leftIcon?: (color: string) => ReactNode;
  isExpanded?: boolean;
  level?: number;
  children?: DrawerMenuItem[];
  parent?: DrawerMenuItem | null;
}

export interface DrawerMenu {
  module?: string;
  menu: DrawerMenuItem[];
}

export interface ManualDrawerNavState {
  routes: { name: string; key?: string }[];
  index: number;
}

export interface ManualDrawerNavigation {
  navigate: (target: string) => void;
  closeDrawer: () => void;
}

export interface DrawerProps {
  menu: DrawerMenu[];
  state: ManualDrawerNavState;
  navigation: ManualDrawerNavigation;
  style?: StyleProp<ViewStyle>;
  drawerOpen?: boolean;
}
