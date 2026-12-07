import React from 'react';
import {
  createNativeStackNavigator,
  NativeStackHeaderProps,
} from '@react-navigation/native-stack';
import DrawerNavigator from './drawer-navigation';
import ListFavoritesScreen from '@/screens/list-favorites';
import TimbangKainScreen from '@/screens/timbang-kain';
import CameraScreen from '@/screens/camera';
import TakePhotoScreen from '@/screens/camera/take-photo';
import BarcodeScanScreen from '@/screens/camera/barcode-scan';
import TopAppBar from '@/components/layout/top-app-bar';
import {
  ParamListFromConfig,
  createScreens,
  ScreenConfig,
} from '@/lib/utils/navigation';
import KNUI from '@knitto/ui/knui';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';

const mainScreens = [
  {
    name: 'Drawer' as const,
    component: DrawerNavigator,
    options: {headerShown: false},
    knui: '',
  },
  {
    name: 'ListFavorites' as const,
    component: ListFavoritesScreen,
    options: {title: 'List Favorites'},
    params: {id: ''},
    knui: 'KN UI XXX',
  },
  {
    name: 'TimbangKain' as const,
    component: TimbangKainScreen,
    options: {title: 'Timbang Kain'},
    knui: 'KT UI XXXXX',
  },
  {
    name: 'Camera' as const,
    component: CameraScreen,
    options: {title: 'Kamera'},
    params: {photoUri: '', barcodeText: ''},
    knui: 'KT UI XXX',
  },
  {
    name: 'CameraTakePhoto' as const,
    component: TakePhotoScreen,
    options: {headerShown: false},
    knui: '',
  },
  {
    name: 'CameraBarcodeScan' as const,
    component: BarcodeScanScreen,
    options: {headerShown: false},
    knui: '',
  },
] satisfies ScreenConfig[];

const getKnuiForRoute = (routeName: string): string | undefined => {
  const screen = mainScreens.find(mainScreen => mainScreen.name === routeName);
  return screen?.knui;
};

const renderHeader = (props: NativeStackHeaderProps) => {
  const {options, route} = props;
  const title = (options.headerTitle || options.title || route.name) as string;
  const knui = getKnuiForRoute(route.name);

  return (
    <>
      {knui && <KNUI>{knui}</KNUI>}
      <TopAppBar title={title} leadingMode="back" />
    </>
  );
};

export type MainStackParamList = ParamListFromConfig<typeof mainScreens>;
export type MainNavigation = NativeStackNavigationProp<MainStackParamList>;

const Stack = createNativeStackNavigator<MainStackParamList>();

const MainNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{header: renderHeader}}>
      {createScreens(Stack.Screen, mainScreens)}
    </Stack.Navigator>
  );
};

export default MainNavigator;
