# Image Preview

Fullscreen overlay untuk preview gambar dengan zoom tombol (step 25%, 0–200%) dan gesture pinch/pan.

**Zoom:** `0%` = gambar contain (fit penuh di container), `200%` = 2× contain. Default saat dibuka: `0%`.

**Pan:** drag bebas saat gesture aktif; saat jari dilepas gambar bounce kembali ke posisi valid (center di `0%`, dalam batas saat zoom in).

**Pinch zoom:** boleh overshoot di bawah `0%` atau di atas `200%` saat gesture; saat jari dilepas otomatis snap ke `0%` / `200%` dengan **rescale translate** agar tidak ada gap kosong di tepi container.

## Props

| Prop       | Type         | Required | Description                                    |
| ---------- | ------------ | -------- | ---------------------------------------------- |
| `visible`  | `boolean`    | Yes      | Menampilkan atau menyembunyikan overlay.       |
| `imageUri` | `string`     | Yes      | URI gambar (`file://` atau path lokal).        |
| `onClose`  | `() => void` | Yes      | Dipanggil saat tombol close atau Android back. |
| `testID`   | `string`     | No       | Default `image-preview`.                       |

Backdrop **tidak** menutup preview; hanya tombol **X**.

## Contoh

```tsx
import {useState} from 'react';
import {Pressable, Image} from 'react-native';
import ImagePreview from '@/components/ui/image-preview';
import {toFileUri} from '@/lib/utils/to-file-uri';

const Example = () => {
  const [uri, setUri] = useState('');
  const [visible, setVisible] = useState(false);

  return (
    <>
      <Pressable onPress={() => uri && setVisible(true)}>
        <Image source={{uri: toFileUri(uri)}} />
      </Pressable>
      <ImagePreview
        visible={visible}
        imageUri={toFileUri(uri)}
        onClose={() => setVisible(false)}
      />
    </>
  );
};
```
