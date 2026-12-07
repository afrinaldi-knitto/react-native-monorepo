## Struktur Dasar

Konfigurasi layar memakai utilitas di `src/lib/utils/navigation.tsx`:

- `ScreenConfig`: _interface_ untuk setiap layar (`name`, `component`, `options`, `params` opsional, `knui` opsional).
- `createScreens`: me-render larik konfigurasi menjadi komponen `<Screen>` (hanya `name`, `component`, `options` yang diteruskan ke navigator).
- `ParamListFromConfig`: _utility type_ untuk _parameter list_ agar `navigation.navigate()` tetap _type-safe_.
- Larik konfigurasi memakai `satisfies ScreenConfig[]` untuk pengecekan tipe.
- `knui`: teks opsional untuk blok KNUI di header; dipakai di header kustom (`main-navigation`, `drawer-navigation`), bukan oleh `createScreens`.

---

## Hierarki Navigator

1. **`root-navigation.tsx`** — `NavigationContainer`, stack `Login` | `Main`, rute awal dari token (`await storage.getItem(TOKEN_KEY)` via AsyncStorage).
2. **`main-navigation.tsx`** — stack di atas `Main`: `Drawer` (tanpa header stack) dan `ListFavorites` (dengan header kustom + KNUI per rute).
3. **`drawer-navigation.tsx`** — isi `Drawer`: `react-native-drawer-layout` + `createNativeStackNavigator`; daftar rute di `drawerScreens` harus selaras dengan item `menuData` untuk drawer UI.
4. **`bottom-navigation.tsx`** — tab bawah (contoh): Home, Favorites, Scan; `tabBar` kustom `BottomBar`.
5. **`top-tabs-navigation.tsx`** — material top tabs; `tabBar` kustom `TopTabs`.

---

## 0. Root Stack (`root-navigation.tsx`)

Stack paling luar: hanya `Login` dan `Main` (`MainNavigator`). Rute awal ditentukan setelah pengecekan token; sebelum itu ditampilkan `Loading`.

Menambah rute root: tambahkan entri di `rootScreens` (biasanya `headerShown: false` untuk layar penuh).

---

## 1. Stack Navigator (`main-navigation.tsx`)

Stack untuk alur utama aplikasi (misalnya drawer + layar terpisah seperti favorit).

### Menambah layar baru ke stack ini

1. Buat layar di `src/screens/...`.
2. Buka `src/navigations/main-navigation.tsx`.
3. Impor komponen dan tambahkan ke `mainScreens`.

```tsx
// src/navigations/main-navigation.tsx

import NewScreen from '@/screens/new-screen';
// ... import lainnya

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
    name: 'NewScreen' as const,
    component: NewScreen,
    options: {title: 'Layar Baru'},
    params: {userId: ''},
    knui: 'KN UI XXX',
  },
] satisfies ScreenConfig[];
```

`MainStackParamList` mengikuti `mainScreens` lewat `ParamListFromConfig`. Header dirender lewat `renderHeader` + `TopAppBar`; sesuaikan `getKnuiForRoute` jika menambah `knui` per rute.

---

## 2. Bottom Tab Navigator (`bottom-navigation.tsx`)

Memakai `createBottomTabNavigator` dan komponen `BottomBar` sebagai `tabBar`.

### Menambah tab baru

1. Buat layar tab (misalnya `src/screens/examples/bottom-bar/settings/index.tsx`).
2. Siapkan ikon (misalnya dari `@/components/ui/icon/...`).
3. Tambahkan entri di `bottomTabScreens` dengan `tabBarLabel` dan `tabBarIcon`.

```tsx
// src/navigations/bottom-navigation.tsx

import SettingsScreen from '@/screens/examples/bottom-bar/settings';
import SettingsIcon from '@/components/ui/icon/settings';

const SettingsIconComponent = ({
  color,
  size,
}: {
  color: string;
  size: number;
}) => <SettingsIcon color={color} size={size} />;

const bottomTabScreens = [
  // Home, Favorites, Scan ...
  {
    name: 'Settings' as const,
    component: SettingsScreen,
    options: {
      tabBarLabel: 'Settings',
      tabBarIcon: SettingsIconComponent,
    },
  },
] satisfies ScreenConfig[];
```

---

## 3. Top Tabs Navigator (`top-tabs-navigation.tsx`)

Memakai `createMaterialTopTabNavigator` dan `TopTabs` sebagai `tabBar`.

Saat ini tab yang terdaftar: **Chat**, **Contacts**, **History** (masing-masing layar di `src/screens/examples/top-tabs/`).

### Menambah tab baru

1. Buat layar tab baru.
2. Impor dan tambahkan satu objek di `topTabScreens` dengan `tabBarLabel`.

```tsx
// src/navigations/top-tabs-navigation.tsx

import StatusScreen from '@/screens/examples/top-tabs/status';

const topTabScreens = [
  {
    name: 'Chat' as const,
    component: ChatScreen,
    options: {tabBarLabel: 'Chat'},
  },
  {
    name: 'Contacts' as const,
    component: ContactsScreen,
    options: {tabBarLabel: 'Contacts'},
  },
  {
    name: 'History' as const,
    component: HistoryScreen,
    options: {tabBarLabel: 'History'},
  },
  {
    name: 'Status' as const,
    component: StatusScreen,
    options: {tabBarLabel: 'Status'},
  },
] satisfies ScreenConfig[];
```

Jika layar top tabs dibuka dari drawer, daftarkan juga stack pembungkusnya di `drawer-navigation.tsx` dan tautkan dari `menuData` bila perlu.

---

## 4. Drawer (`drawer-navigation.tsx`)

Bukan `@react-navigation/drawer`, melainkan **`Drawer` dari `react-native-drawer-layout`** yang membungkus **`createNativeStackNavigator`** isi `drawerScreens`. Panel menu memakai `DrawerPanel` + tipe `DrawerMenu` / `DrawerMenuItem` dari `@/components/layout/drawer/types`.

- **`drawerScreens`**: nama rute stack (misalnya `ColorStack`, `BottomBarStack`) → komponen layar atau navigator bersarang.
- **`menuData`**: struktur modul menu untuk UI drawer; properti `target` harus sama dengan `name` di `drawerScreens` agar navigasi dari menu benar.
- **`DrawerNavigator`**: prop opsional `height` — `'under-header'` (default): header shell di luar stack + drawer; `'full'`: header di dalam opsi stack. Logout memanggil `mainNavigation.getParent()?.reset` ke rute `Login`.

Layar dirender dengan `listeners` pada `focus` (sinkron rute aktif untuk header dan ref stack), bukan hanya lewat `createScreens`.

### Menambah item menu baru

1. **Daftarkan rute di `drawerScreens`** (nama unik, biasanya sufiks `Stack`).

```tsx
// src/navigations/drawer-navigation.tsx

import MyNewFeatureScreen from '@/screens/my-new-feature';

const drawerScreens = [
  // ... entri yang ada
  {
    name: 'MyNewFeatureStack' as const,
    component: MyNewFeatureScreen,
    knui: 'KN UI XXX',
  },
] satisfies ScreenConfig[];
```

2. **Tambahkan item di `menuData`** dengan `target` yang sama persis dengan `name` di atas.

```tsx
const menuData: DrawerMenu[] = [
  {
    module: 'Components',
    menu: [
      // ... item lain
      {title: 'My New Feature', target: 'MyNewFeatureStack'},
    ],
  },
];
```

### Sub-menu (menu bertingkat)

Gunakan `children` pada item menu. Contoh struktur yang dipakai proyek (modul **Other**):

```tsx
const menuData: DrawerMenu[] = [
  // ...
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
```

Setiap `target` harus punya pasangan di `drawerScreens`.
