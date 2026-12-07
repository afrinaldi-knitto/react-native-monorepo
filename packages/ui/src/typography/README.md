# Typography

Komponen teks berbasis `Text` React Native dengan preset tipografi desain sistem (Material Design 3 + token kustom proyek).

### Properties

| Name       | Type                   | Description                                                                                                                                 |
| :--------- | :--------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| `size`     | `TypographySize`       | Variant tipografi (font family, ukuran, line height, letter spacing). Default: `'bodyMedium'`. Lihat tabel di bawah.                        |
| `children` | `React.ReactNode`      | Konten teks yang ditampilkan.                                                                                                               |
| `style`    | `StyleProp<TextStyle>` | Gaya tambahan; digabung dengan gaya dari `size` (properti di `style` dapat menimpa yang sebelumnya).                                      |
| `...rest`  | `TextProps`            | Properti standar `Text`, misalnya `numberOfLines`, `onPress`, `ellipsizeMode`, `selectable`, `testID`, dll.                               |

### Nilai `TypographySize`

**Material Design 3**

| `size`           | Font family        | Font size |
| :--------------- | :----------------- | :-------- |
| `displayLarge`   | OpenSans-Regular   | 57        |
| `displayMedium`  | OpenSans-Regular   | 45        |
| `displaySmall`   | OpenSans-Regular   | 36        |
| `headlineLarge`  | OpenSans-Regular   | 32        |
| `headlineMedium` | OpenSans-Regular   | 28        |
| `headlineSmall`  | OpenSans-Regular   | 24        |
| `titleLarge`     | OpenSans-Regular   | 22        |
| `titleMedium`    | OpenSans-Medium    | 16        |
| `titleSmall`     | OpenSans-Medium    | 14        |
| `bodyLarge`      | OpenSans-Regular   | 16        |
| `bodyMedium`     | OpenSans-Regular   | 14        |
| `bodySmall`      | OpenSans-Regular   | 12        |
| `labelLarge`     | OpenSans-Medium    | 14        |
| `labelMedium`    | OpenSans-Medium    | 12        |
| `labelSmall`     | OpenSans-Medium    | 11        |

**Token kustom proyek**

| `size`           | Font family           | Font size |
| :--------------- | :-------------------- | :-------- |
| `h4`             | OpenSans-SemiBold     | 20        |
| `h4_bold`        | OpenSans-ExtraBold    | 20        |
| `paragraph`      | SourceSansPro-Regular | 16        |
| `reportTitle`    | OpenSans-Bold         | 13        |
| `button`         | OpenSans-SemiBold     | 14        |
| `strong`         | SourceSansPro-Bold    | 16        |
| `reportContent`  | OpenSans-Regular      | 13        |
| `description`    | OpenSans-Regular      | 14        |

### Contoh Implementasi

```tsx
import React from 'react';
import {View, StyleSheet} from 'react-native';
import Typography from '@/components/ui/typography';
import {colors} from '@/styles/colors';

const TypographyExample = () => {
  return (
    <View style={styles.container}>
      <Typography size="headlineLarge">Judul Halaman</Typography>
      <Typography size="titleMedium">Subjudul</Typography>
      <Typography size="bodyMedium">
        Teks isi bawaan untuk konten utama aplikasi.
      </Typography>
      <Typography size="paragraph">
        Paragraf dengan font Source Sans Pro.
      </Typography>
      <Typography size="description" style={{color: colors['black-40']}}>
        Teks deskripsi atau keterangan sekunder.
      </Typography>
      <Typography size="labelSmall" numberOfLines={1}>
        Label kecil (satu baris).
      </Typography>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
    backgroundColor: '#fff',
  },
});

export default TypographyExample;
```
