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
  ScreenConfig,
  createScreens,
} from '@/lib/utils/navigation';
import HistoryScreen from '@/screens/examples/top-tabs/history';
import {NavigationProp} from '@react-navigation/native';

const topTabScreens = [
  {
    name: 'Chat' as const,
    component: ChatScreen,
    options: {
      tabBarLabel: 'Chat',
    },
  },
  {
    name: 'Contacts' as const,
    component: ContactsScreen,
    options: {
      tabBarLabel: 'Contacts',
    },
  },
  {
    name: 'History' as const,
    component: HistoryScreen,
    options: {
      tabBarLabel: 'History',
    },
  },
] satisfies ScreenConfig[];

export type TopTabsParamList = ParamListFromConfig<typeof topTabScreens>;
export type TopTabsNavigation = NavigationProp<TopTabsParamList>;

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
