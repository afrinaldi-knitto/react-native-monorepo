# BottomBar

### Properties

| Name      | Type                          | Description                                                                                                                                                                                                                |
| :-------- | :---------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`    | `'default' │ 'icon' │ 'text'` | Mengatur mode tampilan untuk setiap item di dalam tab bar. `'default'` menampilkan ikon dan label, `'icon'` hanya menampilkan ikon, dan `'text'` hanya menampilkan label. Defaultnya adalah `'default'`.                   |
| `...rest` | `BottomTabBarProps`           | Menerima semua properti standar dari `@react-navigation/bottom-tabs` `BottomTabBarProps`, seperti `state` (status navigasi), `descriptors` (opsi untuk setiap layar), dan `navigation` (objek navigasi untuk memicu aksi). |

### Contoh Implementasi

Contoh implementasi `BottomBar` dapat ditemukan di dalam `BottomTabNavigator`, di mana komponen ini digunakan sebagai `tabBar` kustom.

```tsx
import React, {useCallback} from 'react';
import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import HomeScreen from '@/screens/examples/bottom-bar/home';
import FavoritesScreen from '@/screens/examples/bottom-bar/favorites';
import ProfileScreen from '@/screens/examples/bottom-bar/profile';
import BottomBar from '@/components/layout/bottom-bar';
import {
  ParamListFromConfig,
  createScreens,
  createNavigationConfig,
} from '@/lib/utils/navigation';
import HouseIcon from '@/components/ui/icon/house';
import HeartIcon from '@/components/ui/icon/heart';
import PersonIcon from '@/components/ui/icon/person';

const HomeIcon = ({color, size}: {color: string; size: number}) => (
  <HouseIcon color={color} size={size} />
);
const FavoritesIcon = ({color, size}: {color: string; size: number}) => (
  <HeartIcon color={color} size={size} />
);
const ProfileIcon = ({color, size}: {color: string; size: number}) => (
  <PersonIcon color={color} size={size} />
);

const bottomTabScreens = createNavigationConfig([
  {
    name: 'Home',
    component: HomeScreen,
    options: {
      tabBarLabel: 'Home',
      tabBarIcon: HomeIcon,
    },
  },
  {
    name: 'Favorites',
    component: FavoritesScreen,
    options: {
      tabBarLabel: 'Favorites',
      tabBarIcon: FavoritesIcon,
    },
  },
  {
    name: 'Profile',
    component: ProfileScreen,
    options: {
      tabBarLabel: 'Profile',
      tabBarIcon: ProfileIcon,
    },
  },
]);

export type BottomTabParamList = ParamListFromConfig<typeof bottomTabScreens>;

const {Navigator, Screen} = createBottomTabNavigator<BottomTabParamList>();

const BottomTabNavigator = () => {
  const renderTabBar = useCallback(
    (props: BottomTabBarProps) => <BottomBar {...props} mode="default" />,
    [],
  );
  return (
    <Navigator screenOptions={{headerShown: false}} tabBar={renderTabBar}>
      {createScreens(Screen, bottomTabScreens)}
    </Navigator>
  );
};

export default BottomTabNavigator;
```
