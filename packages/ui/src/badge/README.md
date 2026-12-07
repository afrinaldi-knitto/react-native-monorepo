# Badge

### Properties

| Name              | Type                                                           | Description                                                                                                                                                                                 |
| :---------------- | :------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `size`            | `'small' \| 'medium' \| 'large'`                               | Mengatur ukuran badge. Defaultnya adalah `'medium'`.                                                                                                                                        |
| `rounded`         | `'none' \| 'tiny' \| 'small' \| 'medium' \| 'large' \| 'full'` | Mengatur tingkat kebulatan sudut badge. Defaultnya adalah `'medium'`.                                                                                                                       |
| `backgroundColor` | `string`                                                       | Mengatur warna latar belakang badge. Bisa menggunakan nilai dari `colors` (contoh: `colors["knitto-blue-100"]`) atau hex color (contoh: `"#FF00FF"`). Default: `colors["knitto-blue-100"]`. |
| `textColor`       | `string`                                                       | Mengatur warna teks badge. Bisa menggunakan nilai dari `colors` (contoh: `colors["white-100"]`) atau hex color (contoh: `"#FFFFFF"`). Default: `colors["white-100"]`.                       |
| `backgroundStyle` | `StyleProp<ViewStyle>`                                         | Menerapkan gaya kustom ke container badge.                                                                                                                                                  |
| `textStyle`       | `StyleProp<TextStyle>`                                         | Menerapkan gaya kustom ke teks badge.                                                                                                                                                       |
| `children`        | `React.ReactNode`                                              | Teks yang akan ditampilkan di dalam badge.                                                                                                                                                  |
| `position`        | `'left' \| 'right' \| 'center'`                                | Mengatur posisi teks di dalam badge. Defaultnya adalah `'center'`.                                                                                                                          |
| `LeftIcon`        | `JSX.Element`                                                  | Ikon yang akan ditampilkan di sebelah kiri teks.                                                                                                                                            |
| `RightIcon`       | `JSX.Element`                                                  | Ikon yang akan ditampilkan di sebelah kanan teks.                                                                                                                                           |

### Contoh Implementasi

```tsx
import React from 'react';
import {View} from 'react-native';
import Badge from './badge';
import CheckIcon from '../icon/check';
import {colors} from '../../../styles/colors';

const BadgeExample = () => {
  return (
    <View style={{gap: 8}}>
      {/* Badge Dasar */}
      <Badge>SIAP KIRIM</Badge>

      {/* Badge dengan Warna dari Theme */}
      <Badge
        size="large"
        backgroundColor={colors['burnt-orange-100']}
        rounded="full">
        PENTING
      </Badge>

      {/* Badge dengan Custom Color */}
      <Badge backgroundColor="#FF00FF" textColor="#FFFFFF">
        CUSTOM COLOR
      </Badge>

      {/* Badge dengan Ikon */}
      <Badge
        LeftIcon={<CheckIcon color={colors['white-100']} size={16} />}
        backgroundColor={colors['knitto-blue-100']}>
        TERVERIFIKASI
      </Badge>
    </View>
  );
};

export default BadgeExample;
```
