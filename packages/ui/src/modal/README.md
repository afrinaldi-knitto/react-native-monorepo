# Modal

Dialog overlay transparan berbasis `Modal` React Native. Konten dirender di dalam komponen `Card` (lebar ~80% layar) dengan slot header, body, dan footer.

### Properties

| Name                     | Type                   | Description                                                                                                                                 |
| :----------------------- | :--------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| `visible`                | `boolean`              | Mengontrol visibilitas modal. `true` untuk menampilkan, `false` untuk menyembunyikan.                                                         |
| `onClose`                | `() => void`           | Callback saat modal diminta ditutup (misalnya dari backdrop atau tombol aksi).                                                              |
| `dismissOnBackdropPress` | `boolean`              | Jika `true`, menekan backdrop memanggil `onClose` dan `onRequestClose` (tombol back Android) juga memanggil `onClose`. Default: `false`. |
| `headerContent`          | `ReactNode`            | Konten header `Card` internal.                                                                                                              |
| `children`               | `ReactNode`            | Konten utama di dalam `Card`.                                                                                                               |
| `footerContent`          | `ReactNode`            | Konten footer `Card` internal.                                                                                                              |
| `style`                  | `StyleProp<ViewStyle>` | Gaya kustom pada `Card` (digabung dengan lebar bawaan `screenWidth * 0.8`).                                                                |
| `rounded`                | `CardRounded`          | Kebulatan sudut `Card`. Nilai: `'none' \| 'tiny' \| 'small' \| 'medium' \| 'large' \| 'full'`. Default: `'medium'`.                       |

### Perilaku

- Animasi: `fade`.
- Backdrop: overlay hitam semi-transparan (`rgba(0, 0, 0, 0.5)`).
- Area backdrop dan `Card` terpisah: tap backdrop hanya menutup jika `dismissOnBackdropPress` aktif.

### Contoh Implementasi

```tsx
import React, {useState} from 'react';
import {View, StyleSheet, Image} from 'react-native';
import Modal from '@/components/ui/modal';
import Button from '@/components/ui/button';
import Typography from '@/components/ui/typography';
import {colors} from '@/styles/colors';

const ModalExample = () => {
  const [isVisible, setIsVisible] = useState(false);

  const successHeader = (
    <View style={styles.header}>
      <Image
        source={require('@/assets/icon/ic-check.png')}
        style={styles.iconImage}
      />
      <Typography size="bodyMedium" style={styles.title}>
        Berhasil
      </Typography>
    </View>
  );

  const successContent = (
    <Typography size="paragraph" style={styles.description}>
      Proses yang Anda minta telah berhasil diselesaikan.
    </Typography>
  );

  const successFooter = (
    <View style={styles.footer}>
      <View style={styles.divider} />
      <View style={styles.footerActions}>
        <Button size="small" onPress={() => setIsVisible(false)}>
          OK
        </Button>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Button onPress={() => setIsVisible(true)}>Tampilkan Modal</Button>
      <Modal
        visible={isVisible}
        onClose={() => setIsVisible(false)}
        dismissOnBackdropPress
        headerContent={successHeader}
        footerContent={successFooter}>
        {successContent}
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
  iconImage: {
    width: 24,
    height: 24,
  },
  title: {
    flex: 1,
    fontWeight: 'bold',
  },
  description: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  footer: {
    flexDirection: 'column',
  },
  divider: {
    height: 1,
    backgroundColor: colors['greyish-semi-dark'],
  },
  footerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
  },
});

export default ModalExample;
```
