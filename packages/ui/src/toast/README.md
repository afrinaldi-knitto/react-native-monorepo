# Toast

### Properties

| Name               | Type                                                           | Description                                                                     |
| :----------------- | :------------------------------------------------------------- | :------------------------------------------------------------------------------ |
| `type`             | `'success' \| 'info' \| 'warning' \| 'error'`                  | Tipe toast yang menentukan warna default. Default: `'info'`.                    |
| `backgroundColor`  | `string`                                                       | Warna background kustom. Jika diatur, akan override warna default dari type.    |
| `borderColor`      | `string`                                                       | Warna border kustom. Jika diatur, akan override warna default dari type.        |
| `textColor`        | `string`                                                       | Warna teks. Default: `colors['white-100']`.                                     |
| `hiddenLabel`      | `boolean`                                                      | Jika true, label tidak akan ditampilkan. Default: `false`.                      |
| `labelText`        | `string`                                                       | Teks label kustom. Jika tidak diatur, akan mengikuti type.                      |
| `children`         | `React.ReactNode`                                              | Pesan yang akan ditampilkan dalam toast.                                        |
| `rounded`          | `'small' \| 'tiny' \| 'medium' \| 'large' \| 'full' \| 'none'` | Tingkat kebulatan sudut. Default: `'full'`.                                     |
| `duration`         | `'short' \| 'long'`                                            | Durasi tampil toast. Short: 2 detik, Long: 3.5 detik. Default: `'short'`.       |
| `position`         | `'top' \| 'bottom'`                                            | Posisi toast di layar. Default: `'bottom'`.                                     |
| `useAction`        | `boolean`                                                      | Jika true, menampilkan tombol close. Default: `false`.                          |
| `onActionClicked`  | `() => void`                                                   | Callback yang dipanggil saat tombol action diklik.                              |
| `onDismiss`        | `() => void`                                                   | Callback yang dipanggil saat toast di-dismiss (setelah animasi selesai).        |
| `includeTopBar`    | `boolean`                                                      | Jika true, toast akan muncul di bawah top bar (top: 56). Default: `false`.      |
| `includeBottomBar` | `boolean`                                                      | Jika true, toast akan muncul di atas bottom bar (bottom: 54). Default: `false`. |

### Contoh Implementasi

```tsx
import React from 'react';
import {View, Button} from 'react-native';
import {useToast} from '@/components/ui/toast';

const ToastExample = () => {
  const {showSuccessToast, showInfoToast, showWarningToast, showErrorToast} =
    useToast();

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
      }}>
      <Button
        title="Success Toast"
        onPress={() => showSuccessToast('Operasi berhasil disimpan!')}
      />

      <Button
        title="Info Toast"
        onPress={() => showInfoToast('Informasi penting untuk Anda')}
      />

      <Button
        title="Warning Toast"
        onPress={() => showWarningToast('Peringatan: Data belum lengkap')}
      />

      <Button
        title="Error Toast"
        onPress={() => showErrorToast('Terjadi kesalahan pada sistem')}
      />

      <Button
        title="Custom Toast"
        onPress={() =>
          showToast({
            type: 'info',
            message: 'Toast dengan konfigurasi kustom',
            duration: 'long',
            position: 'bottom',
            useAction: true,
            onActionClicked: () => console.log('Action clicked'),
            onDismiss: () => console.log('Toast dismissed'),
          })
        }
      />

      <Button
        title="Toast dari Atas"
        onPress={() =>
          showToast({
            type: 'info',
            message: 'Toast dari atas',
            position: 'top',
            useAction: true,
          })
        }
      />

      <Button
        title="Toast dengan Top Bar"
        onPress={() =>
          showToast({
            type: 'success',
            message: 'Toast dengan top bar',
            position: 'top',
            includeTopBar: true,
          })
        }
      />

      <Button
        title="Toast dengan Bottom Bar"
        onPress={() =>
          showToast({
            type: 'warning',
            message: 'Toast dengan bottom bar',
            position: 'bottom',
            includeBottomBar: true,
          })
        }
      />
    </View>
  );
};

export default ToastExample;
```
