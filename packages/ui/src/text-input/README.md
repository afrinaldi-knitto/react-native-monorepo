# Text Input

Field input berbasis `TextInput` React Native dengan varian `filled` / `outlined`, slot ikon, tombol clear, dan mode scan (input hanya dari barcode/scanner, keyboard dinonaktifkan).

Mendukung `ref` imperatif lewat `TextInputRef`.

### Properties

| Name           | Type                                                           | Description                                                                                                                                            |
| :------------- | :------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`      | `'filled' \| 'outlined'`                                       | Gaya visual input. `'filled'` (default) tanpa border, `'outlined'` dengan border.                                                                      |
| `size`         | `'small' \| 'medium' \| 'large'`                               | Tinggi, padding horizontal, ukuran font, dan gap ikon. Default: `'medium'`.                                                                            |
| `rounded`      | `'none' \| 'small' \| 'medium' \| 'large' \| 'full'`           | Kebulatan sudut kontainer. Default: `'medium'`.                                                                                                      |
| `disabled`     | `boolean`                                                      | Input tidak dapat diedit; latar `greyish-down`. Default: `false`.                                                                                      |
| `multiline`    | `boolean`                                                      | Mode multi-baris; kontainer tanpa tinggi tetap, `textAlignVertical: 'top'`. Default: `false`.                                                        |
| `LeftIcon`     | `JSX.Element`                                                  | Ikon di sebelah kiri input.                                                                                                                            |
| `RightIcon`    | `JSX.Element`                                                  | Ikon di sebelah kanan input.                                                                                                                           |
| `useClearIcon` | `boolean`                                                      | Menampilkan tombol clear (`CloseIcon`) saat `value` tidak kosong. Default: `false`.                                                                    |
| `useScanMode`  | `boolean`                                                      | Mode scanner: `showSoftInputOnFocus={false}` dan `onChangeText` dari keyboard diabaikan — nilai hanya diubah lewat prop `value`. Default: `false`. |
| `style`        | `StyleProp<ViewStyle>`                                         | Gaya kustom pada kontainer luar.                                                                                                                        |
| `inputStyle`   | `StyleProp<TextStyle>`                                         | Gaya kustom pada `TextInput` internal.                                                                                                                 |
| `ref`          | `Ref<TextInputRef>`                                            | Ref imperatif: `focus()`, `blur()`, `clear()`, `isFocused()`.                                                                                         |
| `...rest`      | `TextInputProps` (kecuali `style`)                             | Properti standar RN, misalnya `value`, `onChangeText`, `placeholder`, `keyboardType`, `secureTextEntry`, `testID`, dll.                                |

### Ukuran per `size`

| `size`   | Tinggi | Padding horizontal | Font size |
| :------- | :----- | :----------------- | :-------- |
| `small`  | 40     | 12                 | 14        |
| `medium` | 48     | 14                 | 14        |
| `large`  | 56     | 16                 | 16        |

### Contoh Implementasi

```tsx
import React, {useRef, useState} from 'react';
import {View, StyleSheet} from 'react-native';
import TextInput from '@/components/ui/text-input';
import type {TextInputRef} from '@/components/ui/text-input/types.d';
import SearchIcon from '@/components/ui/icon/search';
import {colors} from '@/styles/colors';

const TextInputExample = () => {
  const inputRef = useRef<TextInputRef>(null);
  const [query, setQuery] = useState('');
  const [scannedCode, setScannedCode] = useState('');

  return (
    <View style={styles.container}>
      <TextInput
        ref={inputRef}
        value={query}
        onChangeText={setQuery}
        placeholder="Cari produk..."
        size="large"
        rounded="full"
        variant="outlined"
        LeftIcon={<SearchIcon color={colors['greyish-down']} size={20} />}
        useClearIcon
      />

      <TextInput
        value={scannedCode}
        onChangeText={setScannedCode}
        placeholder="Scan barcode..."
        useScanMode
        variant="outlined"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    gap: 16,
    backgroundColor: '#fff',
  },
});

export default TextInputExample;
```
