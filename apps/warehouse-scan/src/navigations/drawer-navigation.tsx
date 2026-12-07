import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {BackHandler, StyleSheet, View} from 'react-native';
import {
  createNativeStackNavigator,
  type NativeStackHeaderProps,
  type NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import DrawerLayout from '@/components/layout/drawer-layout';

import BottomTabNavigator from './bottom-navigation';
import ColorScreen from '@/screens/examples/color';
import TypographyScreen from '@/screens/examples/typography';
import ButtonScreen from '@/screens/examples/button';
import SelectionScreen from '@/screens/examples/selection';
import ModalScreen from '@/screens/examples/modal';
import TextInputScreen from '@/screens/examples/textinput';
import DatepickerScreen from '@/screens/examples/datepicker';

import CollapseViewScreen from '@/screens/examples/collapse-view';
import {RouteProp, useNavigation} from '@react-navigation/native';
import TopTabsNavigator from './top-tabs-navigation';
import CheckboxScreen from '@/screens/examples/checkbox';
import RadioScreen from '@/screens/examples/radio';
import LoadingScreen from '@/screens/examples/loading';
import KnuiScreen from '@/screens/examples/knui';
import TableScreen from '@/screens/examples/table';
import SwitchScreen from '@/screens/examples/switch';
import DividerScreen from '@/screens/examples/divider';
import type {
  DrawerMenu,
  DrawerMenuItem,
} from '@/components/layout/drawer/types';
import DrawerPanel from '@/components/layout/drawer';
import TopAppBar from '@/components/layout/top-app-bar';
import {ParamListFromConfig, ScreenConfig} from '@/lib/utils/navigation';
import {storage} from '@/lib/storage/async-storage';
import {TOKEN_KEY} from '@/lib/variables/key';
import BottomSheetScreen from '@/screens/examples/bottom-sheet';
import BadgeScreen from '@/screens/examples/badge';
import DropdownScreen from '@/screens/examples/dropdown';
import ToastScreen from '@/screens/examples/toast';
import SwipeActionsScreen from '@/screens/examples/swipe-actions';
import KNUI from '@knitto/ui/knui';

const drawerScreens = [
  {
    name: 'BottomBarStack' as const,
    component: BottomTabNavigator,
    knui: 'KN UI XXX',
  },
  {name: 'BadgeStack' as const, component: BadgeScreen},
  {name: 'BottomSheetStack' as const, component: BottomSheetScreen},
  {name: 'ColorStack' as const, component: ColorScreen},
  {name: 'TypographyStack' as const, component: TypographyScreen},
  {name: 'ButtonStack' as const, component: ButtonScreen},
  {name: 'CheckboxStack' as const, component: CheckboxScreen},
  {name: 'DatepickerStack' as const, component: DatepickerScreen},
  {name: 'DividerStack' as const, component: DividerScreen},
  {name: 'DropdownStack' as const, component: DropdownScreen},
  {name: 'KnuiStack' as const, component: KnuiScreen},
  {name: 'LoadingStack' as const, component: LoadingScreen},
  {name: 'ModalStack' as const, component: ModalScreen},
  {name: 'RadioStack' as const, component: RadioScreen},
  {name: 'SelectionStack' as const, component: SelectionScreen},
  {name: 'SwipeActionsStack' as const, component: SwipeActionsScreen},
  {name: 'SwitchStack' as const, component: SwitchScreen},
  {name: 'TableStack' as const, component: TableScreen},
  {name: 'TextInputStack' as const, component: TextInputScreen},
  {name: 'ToastStack' as const, component: ToastScreen},
  {name: 'CollapseViewStack' as const, component: CollapseViewScreen},
  {
    name: 'TopTabsStack' as const,
    component: TopTabsNavigator,
    knui: 'KN UI XXX',
  },
] satisfies ScreenConfig[];

export type DrawerParamList = ParamListFromConfig<typeof drawerScreens>;
export type DrawerNavigation = NativeStackNavigationProp<
  DrawerParamList,
  keyof DrawerParamList
>;

const Stack = createNativeStackNavigator<DrawerParamList>();

const menuData: DrawerMenu[] = [
  {
    module: 'Main',
    menu: [{title: 'Dashboard', target: 'BottomBarStack'}],
  },
  {
    module: 'Utilities',
    menu: [
      {title: 'Color', target: 'ColorStack'},
      {title: 'Typography', target: 'TypographyStack'},
    ],
  },
  {
    module: 'Components',
    menu: [
      {title: 'Badge', target: 'BadgeStack'},
      {title: 'Bottom Sheet', target: 'BottomSheetStack'},
      {title: 'Button', target: 'ButtonStack'},
      {title: 'Checkbox', target: 'CheckboxStack'},
      {title: 'Datepicker', target: 'DatepickerStack'},
      {title: 'Divider', target: 'DividerStack'},
      {title: 'Dropdown', target: 'DropdownStack'},
      {title: 'KNUI', target: 'KnuiStack'},
      {title: 'Loading', target: 'LoadingStack'},
      {title: 'Modal', target: 'ModalStack'},
      {title: 'Radio', target: 'RadioStack'},
      {title: 'Selection', target: 'SelectionStack'},
      {title: 'Swipe Actions', target: 'SwipeActionsStack'},
      {title: 'Switch', target: 'SwitchStack'},
      {title: 'Table', target: 'TableStack'},
      {title: 'Text Input', target: 'TextInputStack'},
      {title: 'Toast', target: 'ToastStack'},
    ],
  },
  {
    menu: [
      {
        title: 'Other',
        children: [
          {title: 'Collapse View', target: 'CollapseViewStack'},
          {
            title: 'Menu',
            children: [{title: 'Top Tabs', target: 'TopTabsStack'}],
          },
        ],
      },
    ],
  },
];

const DEFAULT_DRAWER_ROUTE: keyof DrawerParamList = 'BottomBarStack';

const getHeaderTitle = (
  route: RouteProp<DrawerParamList, keyof DrawerParamList>,
  menuGroups: DrawerMenu[],
): string => {
  const findTitle = (
    items: DrawerMenuItem[],
    target: string,
  ): string | null => {
    for (const item of items) {
      if (item.target === target) {
        return item.title;
      }
      if (item.children) {
        const found = findTitle(item.children, target);
        if (found) {
          return found;
        }
      }
    }
    return null;
  };
  for (const group of menuGroups) {
    const found = findTitle(group.menu, route.name);
    if (found) {
      return found;
    }
  }
  return 'Drawer';
};

const getKnuiForRoute = (routeName: string): string | undefined => {
  const screen = drawerScreens.find(
    drawerScreen => drawerScreen.name === routeName,
  );
  return screen?.knui;
};

export type DrawerNavigatorHeight = 'full' | 'under-header';

export type DrawerNavigatorProps = {
  height?: DrawerNavigatorHeight;
};

const DrawerNavigator = ({height = 'under-header'}: DrawerNavigatorProps) => {
  const mainNavigation = useNavigation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeRouteName, setActiveRouteName] =
    useState<keyof DrawerParamList>(DEFAULT_DRAWER_ROUTE);
  const stackNavRef = useRef<DrawerNavigation | null>(null);
  const activeRouteNameRef = useRef(activeRouteName);
  activeRouteNameRef.current = activeRouteName;

  const handleLogout = useCallback(async () => {
    try {
      await storage.removeItem(TOKEN_KEY);
    } catch (error) {
      console.error('Logout failed to clear token:', error);
    }
    mainNavigation.getParent()?.reset({
      index: 0,
      routes: [{name: 'Login'}],
    });
  }, [mainNavigation]);

  const drawerMenuState = useMemo(
    () => ({
      routes: [
        {name: activeRouteName as string, key: activeRouteName as string},
      ],
      index: 0,
    }),
    [activeRouteName],
  );

  const toggleDrawer = useCallback(() => {
    setDrawerOpen(prev => !prev);
  }, []);

  const drawerMenuNavigation = useMemo(
    () => ({
      navigate: (target: string) => {
        setDrawerOpen(false);
        if (target === activeRouteNameRef.current) {
          return;
        }
        requestAnimationFrame(() => {
          stackNavRef.current?.replace(target as keyof DrawerParamList);
        });
      },
      closeDrawer: () => setDrawerOpen(false),
    }),
    [],
  );

  const renderDrawerPanel = useCallback(
    () => (
      <DrawerPanel
        menu={menuData}
        state={drawerMenuState}
        navigation={drawerMenuNavigation}
        drawerOpen={drawerOpen}
      />
    ),
    [drawerMenuState, drawerMenuNavigation, drawerOpen],
  );

  const routeForHeader = useMemo(
    () =>
      ({name: activeRouteName} as RouteProp<
        DrawerParamList,
        keyof DrawerParamList
      >),
    [activeRouteName],
  );

  const renderShellHeader = useCallback(() => {
    const title = getHeaderTitle(routeForHeader, menuData);
    const knui = getKnuiForRoute(activeRouteName);
    return (
      <>
        {knui ? <KNUI>{knui}</KNUI> : null}
        <TopAppBar
          title={title}
          leadingMode="menu"
          onLeadingPress={toggleDrawer}
          trailingMode={activeRouteName === 'BottomBarStack' ? 'menu' : 'none'}
          trailingMenus={
            activeRouteName === 'BottomBarStack'
              ? [
                  {
                    title: 'Logout',
                    onPress: handleLogout,
                  },
                ]
              : []
          }
        />
      </>
    );
  }, [activeRouteName, routeForHeader, handleLogout, toggleDrawer]);

  const renderStackHeader = useCallback(
    (props: NativeStackHeaderProps) => {
      const title = getHeaderTitle(
        props.route as RouteProp<DrawerParamList, keyof DrawerParamList>,
        menuData,
      );
      const knui = getKnuiForRoute(props.route.name);
      return (
        <>
          {knui ? <KNUI>{knui}</KNUI> : null}
          <TopAppBar
            title={title}
            leadingMode="menu"
            onLeadingPress={toggleDrawer}
            trailingMode={
              props.route.name === 'BottomBarStack' ? 'menu' : 'none'
            }
            trailingMenus={
              props.route.name === 'BottomBarStack'
                ? [
                    {
                      title: 'Logout',
                      onPress: handleLogout,
                    },
                  ]
                : []
            }
          />
        </>
      );
    },
    [handleLogout, toggleDrawer],
  );

  const syncStackNavRef = useCallback((nav: DrawerNavigation) => {
    stackNavRef.current = nav;
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (drawerOpen) {
        setDrawerOpen(false);
        return true;
      }
      if (activeRouteName !== DEFAULT_DRAWER_ROUTE) {
        stackNavRef.current?.replace(DEFAULT_DRAWER_ROUTE);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [drawerOpen, activeRouteName]);

  const stackScreens = useMemo(
    () =>
      drawerScreens.map(screen => (
        <Stack.Screen
          key={screen.name}
          name={screen.name}
          component={screen.component}
          {...('options' in screen && screen.options
            ? {options: screen.options}
            : {})}
          listeners={({navigation, route}) => ({
            focus: () => {
              syncStackNavRef(navigation as unknown as DrawerNavigation);
              setActiveRouteName(route.name as keyof DrawerParamList);
            },
          })}
        />
      )),
    [syncStackNavRef],
  );

  const stackNavigator = (
    <Stack.Navigator
      initialRouteName={DEFAULT_DRAWER_ROUTE}
      screenOptions={{
        headerShown: height === 'full',
        header: height === 'full' ? renderStackHeader : undefined,
        animation: 'fade',
      }}>
      {stackScreens}
    </Stack.Navigator>
  );

  const drawerChrome = (
    <DrawerLayout
      open={drawerOpen}
      onOpen={() => setDrawerOpen(true)}
      onClose={() => setDrawerOpen(false)}
      renderDrawerContent={renderDrawerPanel}
      drawerStyle={styles.drawerPanel}
      overlayStyle={styles.drawerOverlay}
      drawerWidthRatio={0.6}>
      {height === 'under-header' ? (
        <View style={styles.stackUnderHeader}>{stackNavigator}</View>
      ) : (
        stackNavigator
      )}
    </DrawerLayout>
  );

  if (height === 'under-header') {
    return (
      <View style={styles.root}>
        <View style={styles.shellHeader}>{renderShellHeader()}</View>
        <View style={styles.body}>{drawerChrome}</View>
      </View>
    );
  }

  return <View style={styles.root}>{drawerChrome}</View>;
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  shellHeader: {},
  body: {
    flex: 1,
  },
  stackUnderHeader: {
    flex: 1,
  },
  drawerPanel: {
    width: '60%',
    backgroundColor: 'transparent',
  },
  drawerOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
});

export default DrawerNavigator;
