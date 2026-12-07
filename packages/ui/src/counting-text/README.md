# Counting Text

### Properties

| Name               | Type             | Default        | Description                                                         |
| :----------------- | :--------------- | :------------- | :------------------------------------------------------------------ |
| `value`            | `number \| null` | —              | Nilai target. `null` menampilkan `emptyDisplay` tanpa animasi.      |
| `decimalPlaces`    | `number`         | `2`            | Jumlah digit desimal pada tampilan.                                 |
| `decimalSeparator` | `string`         | `'.'`          | Pemisah desimal.                                                    |
| `emptyDisplay`     | `string`         | `'--'`         | Teks saat `value` adalah `null`.                                    |
| `duration`         | `number`         | `250`          | Durasi animasi `withTiming` (ms).                                   |
| `throttleMs`       | `number`         | `200`          | Jeda minimum antar animasi. Di dalam window: snap ke nilai terbaru. |
| `size`             | `TypographySize` | `'bodyMedium'` | Ukuran tipografi (sama seperti `Typography`).                       |
| `style`            | `TextStyle`      | —              | Gaya tambahan pada teks.                                            |
| `paused`           | `boolean`        | `false`        | Jika `true`, nilai langsung di-snap tanpa animasi.                  |

### Contoh Implementasi

```tsx
import CountingText from '@/components/ui/counting-text';

<CountingText value={12.34} decimalPlaces={2} size="displayLarge" />;
```
