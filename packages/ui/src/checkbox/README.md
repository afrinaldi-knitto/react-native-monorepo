# Checkbox

### Properties

| Name            | Type                             | Description                                                                                  |
| :-------------- | :------------------------------- | :------------------------------------------------------------------------------------------- |
| `value`         | `boolean`                        | Status tercentang dari checkbox. `true` untuk tercentang, `false` untuk tidak.               |
| `onValueChange` | `(value: boolean) => void`       | Fungsi callback yang dipanggil ketika status checkbox berubah.                               |
| `size`          | `'small' \| 'medium' \| 'large'` | Mengatur ukuran checkbox dan labelnya. Defaultnya adalah `'medium'`.                         |
| `disabled`      | `boolean`                        | Jika `true`, checkbox tidak dapat berinteraksi dan akan tampak nonaktif. Defaultnya `false`. |
| `children`      | `React.ReactNode`                | Konten yang akan dirender sebagai label untuk checkbox.                                      |
| `labelPosition` | `'left' \| 'right'`              | Menentukan posisi label relatif terhadap kotak centang. Defaultnya adalah `'right'`.         |
| `style`         | `StyleProp<ViewStyle>`           | Menerapkan gaya kustom ke kontainer utama checkbox (`Pressable`).                            |
| `...rest`       | `PressableProps`                 | Menerima semua properti standar dari `Pressable`.                                            |

### Contoh Implementasi

```tsx
import React, {useState} from 'react';
import {View, StyleSheet} from 'react-native';
import Checkbox from './checkbox';

const CheckboxExample = () => {
  const [isChecked, setIsChecked] = useState(false);

  return (
    <View style={styles.container}>
      <Checkbox
        value={isChecked}
        onValueChange={setIsChecked}
        size="large"
        labelPosition="right">
        Setuju dengan Syarat & Ketentuan
      </Checkbox>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
});

export default CheckboxExample;
```
