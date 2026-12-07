# Dropdown

### Base Properties

| Name            | Type                   | Description                                                                                                                        |
| :-------------- | :--------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| `data`          | `DropdownItem[]`       | Larik objek yang akan ditampilkan sebagai opsi dalam daftar pilihan.                                                               |
| `placeholder`   | `string`               | Teks yang ditampilkan saat tidak ada nilai yang dipilih. Default: `'Pilih item'`.                                                  |
| `size`          | `DropdownSize`         | Mengatur ukuran komponen input dropdown. Opsi: `'small'`, `'medium'`, `'large'`. Default: `'medium'`.                              |
| `rounded`       | `DropdownRounded`      | Mengatur tingkat kebulatan sudut input. Opsi: `'none'`, `'tiny'`, `'small'`, `'medium'`, `'large'`, `'full'`. Default: `'medium'`. |
| `disabled`      | `boolean`              | Jika `true`, komponen tidak dapat berinteraksi. Default: `false`.                                                                  |
| `style`         | `StyleProp<ViewStyle>` | Gaya kustom untuk kontainer input dropdown.                                                                                        |
| `popoverWidth`  | `PopoverWidth`         | Mengatur lebar popover. Opsi: `'fit'` (sama dengan trigger), `'full'` (100% layar). Default: `'fit'`.                              |
| `selectionMode` | `SelectionMode`        | Mengatur mode pemilihan. Opsi: `'single'`, `'multiple'`. Default: `'single'`.                                                      |

### Single Selection Properties

| Name            | Type                                    | Description                                     |
| :-------------- | :-------------------------------------- | :---------------------------------------------- |
| `value`         | `DropdownItem \| null`                  | Item yang saat ini dipilih.                     |
| `onValueChange` | `(value: DropdownItem \| null) => void` | Callback yang dipanggil saat item baru dipilih. |

### Multiple Selection Properties

| Name            | Type                              | Description                                        |
| :-------------- | :-------------------------------- | :------------------------------------------------- |
| `value`         | `DropdownItem[]`                  | Larik item yang saat ini dipilih.                  |
| `onValueChange` | `(value: DropdownItem[]) => void` | Callback yang dipanggil saat pilihan item berubah. |

## Contoh Implementasi

```tsx
import React, {useState} from 'react';
import {View, StyleSheet} from 'react-native';
import Dropdown from './components/ui/dropdown';
import type {DropdownItem} from './components/ui/dropdown/types.d';

const DUMMY_DATA: DropdownItem[] = Array.from({length: 20}, (_, i) => ({
  label: `Item Nomor ${i + 1}`,
  value: `item_${i + 1}`,
}));

const SingleDropdownExample = () => {
  const [selectedValue, setSelectedValue] = useState<DropdownItem | null>(null);

  return (
    <View style={styles.container}>
      <Dropdown
        data={DUMMY_DATA}
        value={selectedValue}
        onValueChange={setSelectedValue}
        placeholder="Pilih Salah Satu Item"
        size="medium"
        popoverWidth="fit"
        selectionMode="single"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
});

export default SingleDropdownExample;
```
