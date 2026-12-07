import {BottomTabNavigationOptions} from '@react-navigation/bottom-tabs';
import {NativeStackNavigationOptions} from '@react-navigation/native-stack';
import React from 'react';

export interface ScreenConfig {
  name: string;
  component: React.ComponentType<any>;
  options?: NativeStackNavigationOptions | BottomTabNavigationOptions;
  params?: object;
  knui?: string;
}

/**
 * Utility type untuk membuat ParamList dari sebuah larik konfigurasi layar.
 * Mengambil value dari key 'name' pada mainScreens dan mengembalikan type yang kompatibel
 * dengan createNativeStackNavigator.
 */
export type ParamListFromConfig<T extends ReadonlyArray<ScreenConfig>> = {
  [K in T[number] as K['name']]: K['params'] extends object
    ? K['params']
    : undefined;
};

/**
 * Helper function untuk membuat komponen <Screen> dari larik konfigurasi.
 * @param Screen Komponen Screen dari navigator React Navigation (misal, Stack.Screen).
 * @param screens Larik konfigurasi layar.
 * @returns Larik dari komponen <Screen> yang siap dirender.
 */
export function createScreens<T extends ReadonlyArray<ScreenConfig>>(
  Screen: React.ElementType,
  screens: T,
): React.ReactNode {
  return screens.map(({name, component, options}) => (
    <Screen key={name} name={name} component={component} options={options} />
  ));
}
