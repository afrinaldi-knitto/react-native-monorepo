# CollapseView

### Properties

| Name                | Type                             | Description                                                                                                                                                        |
| :------------------ | :------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`          | `ReactNode`                      | Konten utama yang akan selalu terlihat di dalam Card.                                                                                                              |
| `collapseContent`   | `ReactNode`                      | Konten yang dapat diciutkan (collapsible) atau diperluas.                                                                                                          |
| `mode`              | `'up' \| 'down'`                 | Menentukan arah ekspansi konten. `'down'` (default) akan memperluas ke bawah, `'up'` akan memperluas ke atas.                                                      |
| `isCollapse`        | `boolean`                        | Properti untuk mengontrol status ciut/perluas dari luar komponen. Jika diatur, komponen menjadi _controlled_. `true` berarti diciutkan, `false` berarti diperluas. |
| `useContentClicked` | `boolean`                        | Jika `true`, menekan area `children` akan memicu perluasan/penciutan. Defaultnya adalah `false`.                                                                   |
| `onCollapseChange`  | `(isCollapsed: boolean) => void` | Fungsi callback yang dipanggil saat status perluasan berubah. Mengembalikan `true` jika menjadi diciutkan, dan `false` jika menjadi diperluas.                     |
| `style`             | `StyleProp<ViewStyle>`           | Menerapkan gaya kustom ke kontainer `Card` utama.                                                                                                                  |

### Contoh Implementasi

```tsx
import React, {useState} from 'react';
import {View, StyleSheet} from 'react-native';
import CollapseView from './collapse-view';
import Typography from '../typography';
import Button from '../button';

const CollapseViewExample = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <View style={styles.container}>
      <CollapseView
        isCollapse={!isExpanded}
        onCollapseChange={collapsed => setIsExpanded(!collapsed)}
        collapseContent={
          <View style={styles.details}>
            <Typography>Ini adalah detail yang bisa disembunyikan.</Typography>
          </View>
        }>
        <View style={styles.summary}>
          <Typography>Judul Konten</Typography>
          <Button onPress={() => setIsExpanded(prev => !prev)}>
            {isExpanded ? 'Sembunyikan' : 'Tampilkan'}
          </Button>
        </View>
      </CollapseView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  summary: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  details: {
    padding: 16,
    backgroundColor: '#f0f0f0',
  },
});

export default CollapseViewExample;
```
