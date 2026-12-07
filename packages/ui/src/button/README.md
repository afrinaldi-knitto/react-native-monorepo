# Button

Tombol aksi berbasis `TouchableOpacity` dengan dukungan varian `filled` / `outlined`, ikon, loading, dan badge notifikasi. Teks di dalam tombol dirender lewat komponen `Typography`.

### Properties

| Name            | Type                                                                                                      | Description                                                                                                                                          |
| :-------------- | :-------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------- |
| `size`          | `'tiny' \| 'small' \| 'medium' \| 'large' \| 'giant'`                                                     | Mengatur padding tombol. Default: `'medium'`.                                                                                                        |
| `color`         | `'knitto-blue-100' \| 'navy-100' \| 'steel-blue-100' \| 'burnt-orange-100' \| 'black-100' \| 'white-100'` | Warna utama tombol (latar `filled` atau border `outlined`). Default: `'navy-100'`.                                                                   |
| `variant`       | `'filled' \| 'outlined'`                                                                                  | Gaya visual tombol. Default: `'filled'`.                                                                                                             |
| `rounded`       | `'none' \| 'small' \| 'medium' \| 'large' \| 'full'`                                                        | Tingkat kebulatan sudut. Default: `'medium'`.                                                                                                        |
| `disabled`      | `boolean`                                                                                                 | Menonaktifkan tombol dan menerapkan gaya nonaktif. Default: `false`.                                                                                 |
| `loading`       | `boolean`                                                                                                 | Menampilkan `ActivityIndicator` dan menonaktifkan tombol. Default: `false`.                                                                          |
| `children`      | `React.ReactNode`                                                                                         | Teks atau konten di dalam tombol.                                                                                                                    |
| `textColor`     | `ButtonColor`                                                                                             | Warna teks manual. Jika tidak diatur, ditentukan otomatis dari `color`, `variant`, dan `disabled`.                                                   |
| `textSize`      | `TypographySize`                                                                                          | Ukuran tipografi teks. Jika tidak diatur, dipetakan dari `size` (`tiny`/`small` → `button`, `medium`/`large` → `labelLarge`, `giant` → `bodyLarge`). |
| `styleButton`   | `StyleProp<ViewStyle>`                                                                                    | Gaya kustom pada kontainer `TouchableOpacity`.                                                                                                     |
| `styleText`     | `StyleProp<TextStyle>`                                                                                    | Gaya kustom pada elemen teks.                                                                                                                        |
| `styleDisabled` | `StyleProp<ViewStyle>`                                                                                    | Gaya kustom saat `disabled`. Jika tidak diatur, memakai gaya nonaktif bawaan (`disabledFilled` / `disabledOutlined`).                              |
| `LeftIcon`      | `JSX.Element`                                                                                             | Ikon di sebelah kiri teks (margin kiri 8px pada teks).                                                                                               |
| `RightIcon`     | `JSX.Element`                                                                                             | Ikon di sebelah kanan teks (margin kanan 8px pada teks).                                                                                             |
| `Icon`          | `JSX.Element`                                                                                             | Ikon sebagai satu-satunya konten (diabaikan jika tidak ada `children`).                                                                              |
| `badge`         | `number`                                                                                                  | Badge notifikasi di sudut kanan atas. Menampilkan `99+` jika angka > 99.                                                                           |
| `...rest`       | `TouchableOpacityProps`                                                                                   | Properti standar `TouchableOpacity`, misalnya `onPress`, `onLongPress`, `activeOpacity`, `testID`, dll.                                              |

### Contoh Implementasi

```tsx
import React from 'react';
import {View, Alert} from 'react-native';
import Button from '@/components/ui/button';
import HeartIcon from '@/components/ui/icon/heart';
import {colors} from '@/styles/colors';

const ButtonExample = () => {
  return (
    <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
      <Button
        onPress={() => Alert.alert('Tombol Ditekan!')}
        size="large"
        color="knitto-blue-100"
        rounded="full"
        LeftIcon={<HeartIcon color={colors['white-100']} size={18} />}
        badge={5}>
        Sukai Halaman Ini
      </Button>
    </View>
  );
};

export default ButtonExample;
```
