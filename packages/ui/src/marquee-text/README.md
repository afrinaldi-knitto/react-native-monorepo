# Marquee Text

### Properties

| Name            | Type              | Description                                                                                                                                                                      |
| :-------------- | :---------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`      | `React.ReactNode` | Teks atau konten yang akan ditampilkan. Jika lebar konten melebihi lebar kontainer, teks akan bergulir horizontal secara berulang.                                                |
| `size`          | `TypographySize`  | Ukuran teks mengikuti prop `size` pada komponen Typography. Default: `'reportContent'`.                                                                                          |
| `speed`         | `number`          | Kecepatan animasi scroll relatif terhadap lebar konten (nilai lebih besar = bergulir lebih cepat). Default: `60`.                                                                |
| `repeatSpacer`  | `number`          | Jarak horizontal (dalam piksel) antara salinan teks pertama dan kedua saat teks overflow, agar loop terasa natural. Default: `40`.                                               |
| `delay`         | `number`          | Penundaan sebelum animasi dimulai setelah overflow terdeteksi, dalam milidetik. Default: `0`.                                                                                    |
| `textStyle`     | `TextStyle`       | Gaya kustom yang diterapkan ke teks (Typography).                                                                                                                                |
| `style`         | `ViewStyle`       | Gaya kustom untuk kontainer luar (`View`). Kontainer memakai lebar penuh (`width: '100%'`).                                                                                      |
| `paused`        | `boolean`         | Jika `true`, animasi marquee dihentikan dan posisi kembali ke awal. Berguna saat layar tidak aktif atau pengguna berinteraksi. Default: `false`.                                 |

### Contoh Implementasi

```tsx
import React, {useState} from 'react';
import {View, StyleSheet, Pressable} from 'react-native';
import MarqueeText from '@/components/ui/marquee-text';
import Typography from '@/components/ui/typography';

const MarqueeTextExample = () => {
  const [paused, setPaused] = useState(false);

  return (
    <View style={styles.container}>
      <Pressable onPress={() => setPaused(p => !p)}>
        <Typography size="hint">
          Ketuk untuk {paused ? 'lanjutkan' : 'jeda'} marquee
        </Typography>
      </Pressable>

      <View style={styles.bar}>
        <MarqueeText
          size="sub2"
          speed={50}
          repeatSpacer={32}
          delay={500}
          paused={paused}
          textStyle={styles.marqueeText}>
          Judul panjang yang tidak muat dalam satu baris akan bergulir otomatis
        </MarqueeText>
      </View>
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
  bar: {
    maxWidth: '100%',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  marqueeText: {
    color: '#333',
  },
});

export default MarqueeTextExample;
```
