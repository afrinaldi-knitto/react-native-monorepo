# Drawer

### Properties

| Name      | Type                          | Description                                                                                                                                                                                                                                                                                                                                      |
| :-------- | :---------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `menu`    | `DrawerMenu[]`                | Larik objek yang mendefinisikan struktur menu drawer. Setiap objek `DrawerMenu` dapat memiliki `module` (judul grup) dan `menu` (larik dari `DrawerMenuItem`). Setiap `DrawerMenuItem` mendefinisikan item menu individual dengan properti seperti `title`, `target` (nama rute tujuan), `children` (untuk sub-menu bertingkat), dan `leftIcon`. |
| `style`   | `StyleProp<ViewStyle>`        | Menerapkan gaya kustom ke kontainer utama komponen drawer.                                                                                                                                                                                                                                                                                       |
| `...rest` | `DrawerContentComponentProps` | Menerima semua properti standar dari `DrawerContentComponentProps` dari `@react-navigation/drawer`, yang paling penting adalah `state` (status navigasi drawer) dan `navigation` (objek navigasi). Properti ini secara otomatis diteruskan oleh `Drawer.Navigator`.                                                                              |

### Struktur Data `menu`

Properti `menu` menerima sebuah array dari objek `DrawerMenu`.

**Interface `DrawerMenu`**

| Name     | Type                | Description                                    |
| :------- | :------------------ | :--------------------------------------------- |
| `module` | `string` (opsional) | Judul untuk grup menu (misalnya "Components"). |
| `menu`   | `DrawerMenuItem[]`  | Daftar item menu di dalam grup tersebut.       |

**Interface `DrawerMenuItem`**

| Name         | Type                           | Description                                                              |
| :----------- | :----------------------------- | :----------------------------------------------------------------------- |
| `title`      | `string`                       | Teks yang ditampilkan untuk item menu.                                   |
| `target`     | `string` (opsional)            | Nama rute tujuan yang akan dinavigasi saat ditekan.                      |
| `leftIcon`   | `(color: string) => ReactNode` | Fungsi yang mengembalikan ikon untuk ditampilkan di sebelah kiri judul.  |
| `children`   | `DrawerMenuItem[]` (opsional)  | Larik `DrawerMenuItem` lain untuk membuat menu bertingkat (sub-menu).    |
| `isExpanded` | `boolean` (opsional)           | Mengontrol status terbuka/tutupnya sub-menu (digunakan secara internal). |

### Contoh Implementasi

`Drawer` umumnya digunakan sebagai nilai untuk prop `drawerContent` pada `Drawer.Navigator`.

```tsx
import React, {useCallback} from 'react';
import {
  createDrawerNavigator,
  DrawerContentComponentProps,
} from '@react-navigation/drawer';
import {DrawerMenu} from '@/components/layout/drawer/types';
import Drawer from '@/components/layout/drawer';
import BottomTabNavigator from './bottom-navigation';
import ButtonScreen from '@/screens/examples/button';
import TopTabsNavigator from './top-tabs-navigation';

const {Navigator, Screen} = createDrawerNavigator();

// Mendefinisikan struktur menu
const menuData: DrawerMenu[] = [
  {
    module: 'Main',
    menu: [{title: 'Dashboard', target: 'BottomBarStack'}],
  },
  {
    module: 'Components',
    menu: [
      {title: 'Button', target: 'ButtonStack'},
      {
        title: 'Menu Lain',
        children: [{title: 'Top Tabs', target: 'TopTabsStack'}],
      },
    ],
  },
];

// Komponen konten drawer kustom
const CustomDrawerContent = (props: DrawerContentComponentProps) => {
  return <Drawer menu={menuData} {...props} />;
};

// Navigator utama yang menggunakan drawer kustom
const DrawerNavigator = () => {
  const renderDrawerContent = useCallback(
    (props: DrawerContentComponentProps) => <CustomDrawerContent {...props} />,
    [],
  );

  return (
    <Navigator
      drawerContent={renderDrawerContent}
      screenOptions={{
        drawerStyle: {
          width: '60%',
        },
        headerShown: false, // Header di-handle secara terpisah oleh TopAppBar
      }}>
      <Screen name="BottomBarStack" component={BottomTabNavigator} />
      <Screen name="ButtonStack" component={ButtonScreen} />
      <Screen name="TopTabsStack" component={TopTabsNavigator} />
    </Navigator>
  );
};

export default DrawerNavigator;
```
