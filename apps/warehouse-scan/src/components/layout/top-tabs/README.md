# TopTabs

### Properties

| Name      | Type                          | Description                                                                                                                                                                                                                       |
| :-------- | :---------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`    | `'default' │ 'icon' │ 'text'` | Mengatur mode tampilan untuk setiap tab. `'default'` menampilkan ikon dan label, `'icon'` hanya menampilkan ikon saat aktif dan label saat tidak aktif, dan `'text'` sebaliknya. Defaultnya adalah `'default'`.                   |
| `...rest` | `MaterialTopTabBarProps`      | Menerima semua properti standar dari `MaterialTopTabBarProps`, seperti `state` (status navigasi), `descriptors` (opsi untuk setiap layar), `navigation` (objek navigasi), dan `position` (Animated.Value untuk posisi indikator). |

### Contoh Implementasi

`TopTabs` harus digunakan sebagai nilai untuk prop `tabBar` pada `MaterialTopTabNavigator`.

```tsx
import React, {useCallback} from 'react';
import {
  createMaterialTopTabNavigator,
  MaterialTopTabBarProps,
} from '@react-navigation/material-top-tabs';
import ChatScreen from '@/screens/examples/top-tabs/chat';
import ContactsScreen from '@/screens/examples/top-tabs/contacts';
import TopTabs from '@/components/layout/top-tabs';
import {
  ParamListFromConfig,
  createScreens,
  createNavigationConfig,
} from '@/lib/utils/navigation';

const topTabScreens = createNavigationConfig([
  {
    name: 'Chat',
    component: ChatScreen,
    options: {
      tabBarLabel: 'Chat',
    },
  },
  {
    name: 'Contacts',
    component: ContactsScreen,
    options: {
      tabBarLabel: 'Contacts',
    },
  },
]);

export type TopTabsParamList = ParamListFromConfig<typeof topTabScreens>;

const {Navigator, Screen} = createMaterialTopTabNavigator<TopTabsParamList>();

const TopTabsNavigator = () => {
  const renderTabBar = useCallback(
    (props: MaterialTopTabBarProps) => <TopTabs {...props} mode="default" />,
    [],
  );

  return (
    <Navigator tabBar={renderTabBar}>
      {createScreens(Screen, topTabScreens)}
    </Navigator>
  );
};

export default TopTabsNavigator;
```
