# TopAppBar

### Properties

| Name                | Type                                     | Description                                                                                                                                                                                                                                                 |
| :------------------ | :--------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`             | `string`                                 | Teks judul yang akan ditampilkan di dalam app bar.                                                                                                                                                                                                          |
| `titleAlign`        | `'left' \| 'center' \| 'right'`          | Mengatur perataan horizontal untuk teks judul. Defaultnya adalah `'left'`.                                                                                                                                                                                  |
| `leadingMode`       | `'none' \| 'back' \| 'menu' \| 'custom'` | Mengatur ikon atau komponen di sisi kiri (leading). `'none'` tidak menampilkan apa-apa, `'back'` menampilkan panah kembali, `'menu'` menampilkan ikon hamburger untuk drawer, dan `'custom'` memungkinkan penggunaan `leadingComponent`. Default: `'none'`. |
| `leadingComponent`  | `ReactNode`                              | Komponen React kustom yang akan dirender di sisi kiri saat `leadingMode` diatur ke `'custom'`.                                                                                                                                                              |
| `onLeadingPress`    | `() => void`                             | Fungsi callback kustom yang dipanggil saat ikon leading ditekan. Jika tidak disediakan, komponen akan menjalankan aksi default (kembali ke layar sebelumnya atau membuka drawer).                                                                           |
| `trailingMode`      | `'none' \| 'menu' \| 'custom'`           | Mengatur ikon atau komponen di sisi kanan (trailing). `'menu'` menampilkan ikon tiga titik yang membuka menu popup, `'custom'` memungkinkan penggunaan `trailingComponent`. Default: `'none'`.                                                              |
| `trailingComponent` | `ReactNode`                              | Komponen React kustom yang akan dirender di sisi kanan saat `trailingMode` diatur ke `'custom'`.                                                                                                                                                            |
| `trailingMenus`     | `TrailingMenuItem[]`                     | Sebuah larik objek untuk membangun item di dalam menu popup saat `trailingMode` adalah `'menu'`. Setiap objek harus memiliki `title: string` dan `onPress: () => void`.                                                                                     |
| `isHeadline`        | `boolean`                                | Jika `true`, app bar akan menggunakan gaya visual yang lebih besar dan menonjol, cocok untuk judul layar utama. Default: `false`.                                                                                                                           |
| `style`             | `StyleProp<ViewStyle>`                   | Menerapkan gaya kustom ke kontainer utama `TopAppBar`.                                                                                                                                                                                                      |

### Contoh Implementasi

```tsx
const renderHeader = (props: DrawerHeaderProps) => {
  const title = getHeaderTitle(
    props.route as RouteProp<DrawerParamList, keyof DrawerParamList>,
    menuData,
  );

  return (
    <TopAppBar
      title={title}
      leadingMode="menu" // Menampilkan ikon hamburger untuk membuka drawer
      trailingMode={props.route.name === 'BottomBarStack' ? 'menu' : 'none'} // Menampilkan menu hanya di layar tertentu
      trailingMenus={
        props.route.name === 'BottomBarStack'
          ? [
              {
                title: 'Logout',
                onPress: async () => {
                  await storage.removeItem(TOKEN_KEY);
                  navigation.reset({
                    index: 0,
                    routes: [{name: 'Login'}],
                  });
                },
              },
            ]
          : []
      }
    />
  );
};

// ...
// Di dalam komponen DrawerNavigator
<Navigator
  drawerContent={renderDrawerContent}
  screenOptions={{
    header: renderHeader, // Menggunakan TopAppBar sebagai header kustom
  }}>
  {createScreens(Screen, drawerScreens)}
</Navigator>;
// ...
```
