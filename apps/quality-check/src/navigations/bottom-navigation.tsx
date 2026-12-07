import React, {useCallback} from 'react';
import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import HomeScreen from '@/screens/examples/bottom-bar/home';
import FavoritesScreen from '@/screens/examples/bottom-bar/favorites';
import ScanScreen from '@/screens/examples/bottom-bar/scan';
import BottomBar from '@/components/layout/bottom-bar';
import {
  ParamListFromConfig,
  ScreenConfig,
  createScreens,
} from '@/lib/utils/navigation';
import HouseIcon from '@knitto/ui/icon/house';
import HeartIcon from '@knitto/ui/icon/heart';
import ScanIcon from '@knitto/ui/icon/scan';
import {NavigationProp} from '@react-navigation/native';

const HomeIcon = ({color, size}: {color: string; size: number}) => (
  <HouseIcon color={color} size={size} />
);
const FavoritesIcon = ({color, size}: {color: string; size: number}) => (
  <HeartIcon color={color} size={size} />
);
const ScannedIcon = ({color, size}: {color: string; size: number}) => (
  <ScanIcon color={color} size={size} />
);

const bottomTabScreens = [
  {
    name: 'Dashboard' as const,
    component: HomeScreen,
    options: {
      tabBarLabel: 'Dashboard',
      tabBarIcon: HomeIcon,
    },
  },
  {
    name: 'Favorites' as const,
    component: FavoritesScreen,
    options: {
      tabBarLabel: 'Favorites',
      tabBarIcon: FavoritesIcon,
    },
  },
  {
    name: 'Scan' as const,
    component: ScanScreen,
    options: {
      tabBarLabel: 'Scan',
      tabBarIcon: ScannedIcon,
    },
  },
] satisfies ScreenConfig[];

export type BottomTabParamList = ParamListFromConfig<typeof bottomTabScreens>;
export type BottomTabNavigation = NavigationProp<BottomTabParamList>;

const {Navigator, Screen} = createBottomTabNavigator<BottomTabParamList>();

const BottomTabNavigator = () => {
  const renderTabBar = useCallback(
    (props: BottomTabBarProps) => <BottomBar {...props} />,
    [],
  );
  return (
    <Navigator screenOptions={{headerShown: false}} tabBar={renderTabBar}>
      {createScreens(Screen, bottomTabScreens)}
    </Navigator>
  );
};

export default BottomTabNavigator;
