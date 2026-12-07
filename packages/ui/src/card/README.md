# Card

### Properties

| Name       | Type                                                           | Description                                                                                                                        |
| :--------- | :------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| `header`   | `ReactNode`                                                    | Konten yang akan dirender di bagian atas (header) kartu.                                                                           |
| `children` | `ReactNode`                                                    | Konten utama yang akan dirender di dalam kartu. Ini adalah prop utama untuk isi kartu.                                             |
| `footer`   | `ReactNode`                                                    | Konten yang akan dirender di bagian bawah (footer) kartu.                                                                          |
| `style`    | `StyleProp<ViewStyle>`                                         | Menerapkan gaya kustom ke kontainer kartu.                                                                                         |
| `rounded`  | `'none' \| 'tiny' \| 'small' \| 'medium' \| 'large' \| 'full'` | Mengatur tingkat kebulatan sudut kartu. Defaultnya adalah `'large'`.                                                               |
| `...rest`  | `PressableProps`                                               | Menerima semua properti standar dari `Pressable` seperti `onPress`, `onLongPress`, dll., yang membuat seluruh kartu dapat ditekan. |

### Contoh Implementasi

```tsx
import React from 'react';
import {View, StyleSheet} from 'react-native';
import Card from './card';
import Typography from '../typography';
import Button from '../button';
import {colors} from '../../../styles/colors';

const CardExample = () => {
  return (
    <View style={styles.container}>
      <Card
        rounded="large"
        onPress={() => console.log('Card pressed!')}
        header={
          <View style={styles.header}>
            <Typography>Judul Kartu</Typography>
          </View>
        }
        footer={
          <View style={styles.footer}>
            <Button size="small">Aksi</Button>
          </View>
        }>
        <View style={styles.content}>
          <Typography>
            Ini adalah konten utama dari komponen Card. Anda dapat menempatkan
            elemen apa pun di sini.
          </Typography>
        </View>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    backgroundColor: colors['greyish-semi-dark-50'],
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors['greyish-semi-dark'],
  },
  content: {
    padding: 16,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors['greyish-semi-dark'],
    alignItems: 'flex-end',
  },
});

export default CardExample;
```
