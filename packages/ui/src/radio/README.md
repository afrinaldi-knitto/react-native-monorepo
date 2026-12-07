# Radio & RadioGroup

## Radio

### Properties

| Name            | Type                                      | Description                                                                                                                     |
| :-------------- | :---------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------ |
| `value`         | `boolean`                                 | Status terpilih dari tombol radio. `true` untuk terpilih, `false` untuk tidak.                                                  |
| `onValueChange` | `(value: boolean, text?: string) => void` | Fungsi callback yang dipanggil ketika status radio berubah. Mengembalikan nilai boolean baru dan teks dari `children` jika ada. |
| `size`          | `'small' \| 'medium' \| 'large'`          | Mengatur ukuran tombol radio dan labelnya. Defaultnya adalah `'medium'`.                                                        |
| `disabled`      | `boolean`                                 | Jika `true`, radio tidak dapat berinteraksi dan akan tampak nonaktif. Defaultnya `false`.                                       |
| `children`      | `React.ReactNode`                         | Konten yang akan dirender sebagai label untuk radio.                                                                            |
| `labelPosition` | `'left' \| 'right'`                       | Menentukan posisi label relatif terhadap tombol radio. Defaultnya adalah `'right'`.                                             |
| `style`         | `StyleProp<ViewStyle>`                    | Menerapkan gaya kustom ke kontainer utama radio (`Pressable`).                                                                  |
| `...rest`       | `PressableProps`                          | Menerima semua properti standar dari `Pressable`.                                                                               |

## RadioGroup

### Properties

| Name            | Type                                                                 | Description                                                                                                                                             |
| :-------------- | :------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `selectedIndex` | `number \| null`                                                     | Indeks dari `Radio` anak yang saat ini dipilih. Gunakan `null` jika tidak ada yang dipilih.                                                             |
| `onChange`      | `(radioItem: RadioItem \| null) => void`                             | Fungsi callback yang dipanggil saat pilihan berubah. Mengembalikan objek `{index, text}` dari anak yang dipilih, atau `null` jika `allowUncheck` aktif. |
| `children`      | `React.ReactElement<RadioProps> \| React.ReactElement<RadioProps>[]` | Kumpulan komponen `Radio` yang akan dikelola oleh grup.                                                                                                 |
| `layout`        | `'vertical' \| 'horizontal'`                                         | Menentukan tata letak anak-anak `Radio`. Defaultnya adalah `'vertical'`.                                                                                |
| `allowUncheck`  | `boolean`                                                            | Jika `true`, menekan radio yang sudah terpilih akan membatalkan pilihan. Defaultnya `false`.                                                            |
| `size`          | `RadioSize`                                                          | Mengatur `size` untuk semua `Radio` anak. Nilai ini dapat ditimpa oleh prop `size` pada `Radio` individual.                                             |
| `labelPosition` | `'left' \| 'right'`                                                  | Mengatur `labelPosition` untuk semua `Radio` anak. Nilai ini dapat ditimpa oleh prop `labelPosition` pada `Radio` individual.                           |
| `disabled`      | `boolean`                                                            | Jika `true`, menonaktifkan semua `Radio` anak di dalam grup.                                                                                            |
| `style`         | `StyleProp<ViewStyle>`                                               | Menerapkan gaya kustom ke kontainer grup.                                                                                                               |

### Contoh Implementasi

```tsx
import React, {useState} from 'react';
import {View, StyleSheet} from 'react-native';
import {Radio, RadioGroup} from './';
import type {RadioItem} from './types';
import Typography from '../typography';

const RadioGroupExample = () => {
  const [selectedOption, setSelectedOption] = useState<RadioItem | null>(null);

  return (
    <View style={styles.container}>
      <Typography>
        Pilihan Anda: {selectedOption?.text ?? 'Belum memilih'}
      </Typography>
      <RadioGroup
        selectedIndex={selectedOption?.index ?? null}
        onChange={setSelectedOption}
        labelPosition="left"
        size="large">
        <Radio>Opsi A</Radio>
        <Radio>Opsi B</Radio>
        <Radio>Opsi C</Radio>
      </RadioGroup>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    gap: 20,
  },
});

export default RadioGroupExample;
```
