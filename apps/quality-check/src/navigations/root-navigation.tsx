import React, {useEffect, useRef, useState} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import LoginScreen from '@/screens/login';
import {
  NavigationContainer,
  NavigationContainerRef,
  NavigationProp,
} from '@react-navigation/native';
import {setNavigationRef} from '@/lib/utils/exception';
import {logNavigationBreadcrumb} from '@/lib/utils/crash-reporting';
import MainNavigator from './main-navigation';
import {TOKEN_KEY} from '@/lib/variables/key';
import Loading from '@knitto/ui/loading';
import {
  createScreens,
  ParamListFromConfig,
  ScreenConfig,
} from '@/lib/utils/navigation';
import {storage} from '@/lib/storage/async-storage';

const rootScreens = [
  {
    name: 'Login' as const,
    component: LoginScreen,
    options: {headerShown: false},
  },
  {
    name: 'Main' as const,
    component: MainNavigator,
    options: {headerShown: false},
  },
] satisfies ScreenConfig[];

export type RootStackParamList = ParamListFromConfig<typeof rootScreens>;
export type RootNavigation = NavigationProp<RootStackParamList>;

const {Navigator, Screen} = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  const navigationRef =
    useRef<NavigationContainerRef<RootStackParamList>>(null);
  const [initialRouteName, setInitialRouteName] = useState<'Login' | 'Main'>();

  useEffect(() => {
    const checkToken = async () => {
      try {
        const token = await storage.getItem(TOKEN_KEY);
        setInitialRouteName(token ? 'Main' : 'Login');
      } catch (error) {
        setInitialRouteName('Login');
      }
    };

    checkToken();
  }, []);

  if (!initialRouteName) {
    return <Loading />;
  }

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => setNavigationRef(navigationRef.current)}
      onStateChange={state => logNavigationBreadcrumb(state)}>
      <Navigator initialRouteName={initialRouteName}>
        {createScreens(Screen, rootScreens)}
      </Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
