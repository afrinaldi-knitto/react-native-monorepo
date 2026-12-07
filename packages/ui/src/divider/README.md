# Divider

### Properties

| Name               | Type                                                 | Description                                                                             |
| ------------------ | ---------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `orientation`      | `"horizontal" \| "vertical"`                         | Orientasi divider (default: `"horizontal"`)                                             |
| `type`             | `"line" \| "dashed"`                                 | Tipe divider: solid atau dashed (default: `"line"`)                                     |
| `size`             | `"thin" \| "medium" \| "thick"`                      | Ketebalan divider (default: `"thin"`)                                                   |
| `color`            | `string`                                             | Warna divider, bisa hex, rgb, atau key palette (default: `colors["greyish-semi-dark"]`) |
| `length`           | `string \| number`                                   | Panjang divider (width untuk horizontal, height untuk vertical) (default: `"100%"`)     |
| `dashLength`       | `number`                                             | Panjang setiap dash saat `type="dashed"` (default: `8`)                                 |
| `dashSpacing`      | `number`                                             | Jarak antar dash saat `type="dashed"` (default: `4`)                                    |
| `margin`           | `number`                                             | Margin di semua sisi                                                                    |
| `marginHorizontal` | `number`                                             | Margin horizontal (kiri & kanan)                                                        |
| `marginVertical`   | `number`                                             | Margin vertical (atas & bawah)                                                          |
| `marginTop`        | `number`                                             | Margin atas                                                                             |
| `marginBottom`     | `number`                                             | Margin bawah                                                                            |
| `marginLeft`       | `number`                                             | Margin kiri                                                                             |
| `marginRight`      | `number`                                             | Margin kanan                                                                            |
| `style`            | `StyleProp<ViewStyle>`                               | Gaya kustom untuk container divider                                                     |
| `label`            | `string`                                             | Teks label divider                                                                      |
| `labelPosition`    | `"left" \| "center" \| "right" \| "top" \| "bottom"` | Posisi label (default: `"center"`)                                                      |
| `labelStyle`       | `StyleProp<TextStyle>`                               | Gaya kustom untuk teks label                                                            |
| `...rest`          | `ViewProps`                                          | Properti View standar                                                                   |

---

### Contoh Implementasi

```tsx
import React from "react";
import { View, Text } from "react-native";
import Divider from "@/components/ui/divider";

export default function ExampleScreen() {
  return (
    <View style={{ padding: 16 }}>
      <Text>Konten pertama</Text>
      <Divider marginVertical={16} />
      <Text>Konten kedua</Text>
      <Divider
        label="Bagian Baru"
        color="knitto-blue-100"
        size="medium"
        marginVertical={24}
      />
      <Text>Konten ketiga</Text>
    </View>
  );
}
```
