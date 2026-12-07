# Select

## General Properties

Properti ini berlaku untuk ketiga varian `Select`.

| Name                | Type                   | Description                                                                                                                       |
| :------------------ | :--------------------- | :-------------------------------------------------------------------------------------------------------------------------------- |
| `data`              | `SelectItem[]`         | Larik objek yang akan ditampilkan sebagai opsi dalam daftar pilihan.                                                              |
| `placeholder`       | `string`               | Teks yang ditampilkan saat tidak ada nilai yang dipilih. Default: `'Pilih item'`.                                                 |
| `modalTitle`        | `string`               | Judul yang ditampilkan di header modal pemilihan. Default: `'Pilih Item'`.                                                        |
| `searchPlaceholder` | `string`               | Teks placeholder untuk input pencarian di dalam modal. Default: `'Cari item...'`.                                                 |
| `size`              | `SelectSize`           | Mengatur ukuran komponen input select. Opsi: `'small'`, `'medium'`, `'large'`. Default: `'medium'`.                               |
| `rounded`           | `SelectRounded`        | Mengatur tingkat kebulatan sudut input. Opsi: `'none'`, `'tiny'`,`'small'`, `'medium'`, `'large'`, `'full'`. Default: `'medium'`. |
| `disabled`          | `boolean`              | Jika `true`, komponen tidak dapat berinteraksi. Default: `false`.                                                                 |
| `style`             | `StyleProp<ViewStyle>` | Gaya kustom untuk kontainer input select.                                                                                         |

---

## Select

### Properties

| Name            | Type                                  | Description                                     |
| :-------------- | :------------------------------------ | :---------------------------------------------- |
| `value`         | `SelectItem \| null`                  | Item yang saat ini dipilih.                     |
| `onValueChange` | `(value: SelectItem \| null) => void` | Callback yang dipanggil saat item baru dipilih. |

### Contoh Implementasi

```tsx
import React, {useState} from 'react';
import {View, StyleSheet} from 'react-native';
import {Select} from './';
import type {SelectItem} from './types';

const DUMMY_DATA: SelectItem[] = Array.from({length: 20}, (_, i) => ({
  label: `Item Nomor ${i + 1}`,
  value: `item_${i + 1}`,
}));

const SelectExample = () => {
  const [selectedValue, setSelectedValue] = useState<SelectItem | null>(null);

  return (
    <View style={styles.container}>
      <Select
        data={DUMMY_DATA}
        value={selectedValue}
        onValueChange={setSelectedValue}
        placeholder="Pilih Salah Satu Item"
        modalTitle="Daftar Item"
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

export default SelectExample;
```

---

## SelectWithRadio

### Properties

| Name            | Type                                  | Description                                     |
| :-------------- | :------------------------------------ | :---------------------------------------------- |
| `value`         | `SelectItem \| null`                  | Item yang saat ini dipilih.                     |
| `onValueChange` | `(value: SelectItem \| null) => void` | Callback yang dipanggil saat item baru dipilih. |

---

## SelectWithCheckbox

### Properties

| Name            | Type                            | Description                                        |
| :-------------- | :------------------------------ | :------------------------------------------------- |
| `value`         | `SelectItem[]`                  | Larik item yang saat ini dipilih.                  |
| `onValueChange` | `(value: SelectItem[]) => void` | Callback yang dipanggil saat pilihan item berubah. |
