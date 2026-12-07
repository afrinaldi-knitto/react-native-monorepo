# Video Preview

## Props

| Prop         | Type                                                  | Required | Default           | Description                                                                                                                                        |
| ------------ | ----------------------------------------------------- | -------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `visible`    | `boolean`                                             | Yes      | -                 | Menampilkan/menyembunyikan modal preview.                                                                                                          |
| `source`     | `ReactVideoSource` (tipe bawaan `react-native-video`) | Yes      | -                 | `{uri: 'file://...'}` untuk file lokal, `{uri: 'https://...'}` untuk link remote, atau `{uri: require('./video.mp4')}` untuk asset yang di-bundle. |
| `onClose`    | `() => void`                                          | Yes      | -                 | Dipanggil saat tombol close atau Android back.                                                                                                     |
| `testID`     | `string`                                              | No       | `'video-preview'` | Prefix testID root modal.                                                                                                                          |
| `title`      | `string`                                              | No       | -                 | Judul di toolbar.                                                                                                                                  |
| `autoPlay`   | `boolean`                                             | No       | `true`            | Video otomatis play saat modal dibuka.                                                                                                             |
| `loop`       | `boolean`                                             | No       | `false`           | Ulangi video setelah selesai.                                                                                                                      |
| `muted`      | `boolean`                                             | No       | `false`           | Mute audio.                                                                                                                                        |
| `posterUri`  | `string`                                              | No       | -                 | Thumbnail yang tampil sebelum video siap.                                                                                                          |
| `resizeMode` | `'contain' \| 'cover' \| 'stretch' \| 'none'`         | No       | `'contain'`       | Mode resize video di dalam container.                                                                                                              |
| `onError`    | `(error: unknown) => void`                            | No       | -                 | Callback saat video gagal dimuat/diputar.                                                                                                          |
| `onEnd`      | `() => void`                                          | No       | -                 | Callback saat video selesai (tidak dipanggil jika `loop` true).                                                                                    |

## Contoh

### Dari file lokal (hasil pick video)

```tsx
import {useState} from 'react';
import {Button} from 'react-native';
import VideoPreview from '@/components/ui/video-preview';

const Example = () => {
  const [videoUri, setVideoUri] = useState('');
  const [visible, setVisible] = useState(false);

  const handlePickVideo = async () => {
    // contoh: hasil dari document/media picker
    const pickedUri = 'file:///data/user/0/app/files/sample.mp4';
    setVideoUri(pickedUri);
    setVisible(true);
  };

  return (
    <>
      <Button title="Pilih Video" onPress={handlePickVideo} />
      <VideoPreview
        visible={visible}
        source={{uri: videoUri}}
        onClose={() => setVisible(false)}
        title="Preview Video"
      />
    </>
  );
};
```

### Dari link remote (mp4 / HLS / DASH)

```tsx
import {useState} from 'react';
import {Button} from 'react-native';
import VideoPreview from '@/components/ui/video-preview';

const Example = () => {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <Button title="Tonton Video" onPress={() => setVisible(true)} />
      <VideoPreview
        visible={visible}
        source={{uri: 'https://example.com/stream/playlist.m3u8'}}
        onClose={() => setVisible(false)}
        posterUri="https://example.com/thumbnail.jpg"
      />
    </>
  );
};
```
