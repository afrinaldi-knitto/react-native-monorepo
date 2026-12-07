# BottomSheet

### Properties

| Name                     | Type                                             | Description                                                                     |
| :----------------------- | :----------------------------------------------- | :------------------------------------------------------------------------------ |
| `children`               | `React.ReactNode`                                | Konten yang akan ditampilkan di dalam BottomSheet.                              |
| `isShow`                 | `boolean`                                        | Menentukan apakah BottomSheet ditampilkan atau disembunyikan.                   |
| `backgroundColor`        | `string`                                         | Warna background BottomSheet. Default: `"#FFFFFF"` (putih).                     |
| `indicatorColor`         | `string`                                         | Warna indikator di bagian atas. Default: `"#FFFFFF"` (putih).                   |
| `bottomSheetListener`    | `(state: "open" \| "close" \| "cancel") => void` | Callback yang dipanggil ketika status BottomSheet berubah.                      |
| `dismissOnBackdropPress` | `boolean`                                        | Jika true, BottomSheet dapat ditutup dengan tap pada backdrop. Default: `false` |
| `disabledPanning`        | `boolean`                                        | Jika true, gesture panning dinonaktifkan. Default: `false`                      |

### Contoh Implementasi

```tsx
import React, {useState} from 'react';
import {View, Text} from 'react-native';
import BottomSheet from '@/components/ui/bottom-sheet';
import Button from '@/components/ui/button';
import {BottomSheetState} from '@/components/ui/bottom-sheet/types';

const BottomSheetExample = () => {
  const [showBottomSheet, setShowBottomSheet] = useState(false);

  const handleBottomSheetListener = (state: BottomSheetState) => {
    if (state === 'close') {
      setShowBottomSheet(false);
    } else if (state === 'cancel') {
      console.log('Swipe dibatalkan karena tidak mencapai threshold 60%');
    }
  };

  return (
    <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
      <Button onPress={() => setShowBottomSheet(true)}>Show BottomSheet</Button>

      <BottomSheet
        isShow={showBottomSheet}
        backgroundColor="#FFFFFF"
        indicatorColor="#E0E0E0"
        bottomSheetListener={handleBottomSheetListener}
        dismissOnBackdropPress={true}
        disabledPanning={false}>
        <Text style={{fontSize: 18, fontWeight: 'bold', marginBottom: 16}}>
          BottomSheet Content
        </Text>
        <Text style={{marginBottom: 16}}>
          Ini adalah konten BottomSheet. Anda bisa menambahkan komponen apapun
          di sini.
        </Text>
        <Button onPress={() => setShowBottomSheet(false)}>
          Close BottomSheet
        </Button>
      </BottomSheet>
    </View>
  );
};

export default BottomSheetExample;
```
