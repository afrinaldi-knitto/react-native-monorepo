# Switch

### Properties

| Name            | Type                             | Description                                                                                |
| :-------------- | :------------------------------- | :----------------------------------------------------------------------------------------- |
| `value`         | `boolean`                        | Status dari switch. `true` untuk aktif (on), `false` untuk nonaktif (off).                 |
| `onValueChange` | `(value: boolean) => void`       | Fungsi callback yang dipanggil ketika status switch berubah.                               |
| `size`          | `'small' \| 'medium' \| 'large'` | Mengatur ukuran switch dan labelnya. Defaultnya adalah `'medium'`.                         |
| `disabled`      | `boolean`                        | Jika `true`, switch tidak dapat berinteraksi dan akan tampak nonaktif. Defaultnya `false`. |
| `children`      | `React.ReactNode`                | Konten yang akan dirender sebagai label untuk switch.                                      |
| `labelPosition` | `'left' \| 'right'`              | Menentukan posisi label relatif terhadap komponen switch. Defaultnya adalah `'right'`.     |
| `style`         | `StyleProp<ViewStyle>`           | Menerapkan gaya kustom ke kontainer utama switch (`Pressable`).                            |
| `...rest`       | `PressableProps`                 | Menerima semua properti standar dari `Pressable`.                                          |

### Contoh Implementasi

```tsx
import React, {useState} from 'react';
import {View, StyleSheet} from 'react-native';
import Switch from './switch';
import Typography from '../typography';

const SwitchExample = () => {
  const [isEnabled, setIsEnabled] = useState(false);

  return (
    <View style={styles.container}>
      <Typography>
        Status Notifikasi: {isEnabled ? 'Aktif' : 'Nonaktif'}
      </Typography>
      <Switch value={isEnabled} onValueChange={setIsEnabled} size="large">
        Notifikasi Push
      </Switch>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    gap: 16,
  },
});

export default SwitchExample;
```
