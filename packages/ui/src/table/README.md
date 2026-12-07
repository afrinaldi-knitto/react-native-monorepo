# Table

### Properties

| Name                     | Type                                           | Description                                                                                                                                                 |
| :----------------------- | :--------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data`                   | `string[][]`                                   | Larik dua dimensi yang berisi data baris tabel. Setiap larik dalam adalah satu baris.                                                                       |
| `headers`                | `string[]`                                     | Larik string yang mendefinisikan header untuk setiap kolom.                                                                                                 |
| `stylesTable`            | `StylesTable`                                  | Objek untuk kustomisasi visual tabel, seperti `borderColor`, `borderWidth`, `textColor`, `columnWidth`, `headerBackgroundColor`, `rowBackgroundColor`, dll. |
| `enableHorizontalScroll` | `boolean`                                      | Jika `true`, mengaktifkan scrolling horizontal untuk tabel. Default: `false`.                                                                               |
| `enableSortButton`       | `boolean`                                      | Jika `true`, menampilkan tombol pengurutan pada header kolom. Default: `false`.                                                                             |
| `defaultActiveCell`      | `{ rowIndex: number, columnIndex: number }`    | Mengatur sel mana yang aktif secara default saat komponen pertama kali dirender.                                                                            |
| `onCellPress`            | `(data: CellCallbackData \| null) => void`     | Fungsi callback yang dipanggil saat sebuah sel ditekan. Mengembalikan data baris dan informasi sel tersebut.                                                |
| `onCellLongPress`        | `(data: any) => void`                          | Fungsi callback yang dipanggil saat sebuah sel ditekan lama.                                                                                                |
| `onEndReach`             | `() => void`                                   | Fungsi callback yang dipanggil saat pengguna scroll hingga ke akhir daftar, berguna untuk implementasi _infinite scroll_.                                   |
| `onHeaderSortChange`     | `(header: string, state: ToggleState) => void` | Fungsi callback yang dipanggil saat status pengurutan pada header berubah. `ToggleState` bisa berupa `0` (netral), `1` (turun), atau `2` (naik).            |

### Contoh Implementasi

```tsx
import React from 'react';
import {View, StyleSheet} from 'react-native';
import Table from './'; // or './table'
import {colors} from '../../../styles/colors';

const generateData = (rowCount: number) => {
  const headers = ['ID Pengguna', 'Nama Lengkap', 'Email', 'Status'];
  const data: string[][] = [];
  for (let i = 1; i <= rowCount; i++) {
    data.push([
      `USR-00${i}`,
      `Pengguna Ke-${i}`,
      `user${i}@example.com`,
      i % 2 === 0 ? 'Aktif' : 'Nonaktif',
    ]);
  }
  return {headers, data};
};

const TableExample = () => {
  const {headers, data} = generateData(50);

  return (
    <View style={styles.container}>
      <Table
        headers={headers}
        data={data}
        enableSortButton={true}
        stylesTable={{
          columnWidthsByHeader: {
            ID: 80,
            Email: 200,
          },
          headerBackgroundColor: colors['knitto-blue-100'],
          textColor: 'white',
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
});

export default TableExample;
```
