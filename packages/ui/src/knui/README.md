# KNUI

### Properties

| Name        | Type                    | Description                                                                                                                                        |
| :---------- | :---------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`  | `string`                | Teks untuk mengisi nomor KN UI.                                                                                                                    |
| `style`     | `StyleProp<ViewStyle>`  | Menerapkan gaya kustom ke kontainer utama komponen (`Pressable`).                                                                                  |
| `styleText` | `StyleProp<TextStyle>`  | Menerapkan gaya kustom ke teks di dalam komponen.                                                                                                  |
| `...rest`   | `TouchableOpacityProps` | Menerima semua properti standar dari `TouchableOpacity`. Komponen ini akan mencoba membuka `DOCUMENTATION_URL` yang diatur di `.env` saat ditekan. |

### Contoh Implementasi

```tsx
import React from 'react';
import {View, StyleSheet} from 'react-native';
import KNUI from './knui';
import {colors} from '../../../styles/colors';

const KNUIExample = () => {
  return (
    <View style={styles.container}>
      <KNUI>KN UI v1.0</KNUI>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors['greyish-semi-dark-50'],
  },
});

export default KNUIExample;
```
