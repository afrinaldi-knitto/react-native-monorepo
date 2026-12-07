# Swipe Actions

### Properties

| Name                     | Type                                                           | Description                                                                                                           |
| :----------------------- | :------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------- |
| `children`               | `React.ReactNode`                                              | **Wajib.** Konten utama yang akan ditampilkan dan dapat digeser.                                                      |
| `LeftContent`            | `React.ReactNode`                                              | Konten yang ditampilkan di sisi kiri saat digeser ke kanan. Jika tidak disediakan, geser ke kanan akan dinonaktifkan. |
| `RightContent`           | `React.ReactNode`                                              | Konten yang ditampilkan di sisi kanan saat digeser ke kiri. Jika tidak disediakan, geser ke kiri akan dinonaktifkan.  |
| `backgroundColorActions` | `string`                                                       | Warna latar belakang untuk area tindakan. Default: `'#D43B3B'`.                                                       |
| `onContentLeave`         | `() => void`                                                   | Callback saat konten hilang dari layar (hanya jika `useFullGesture` adalah `true`).                                   |
| `containerStyle`         | `ViewStyle`                                                    | Gaya kustom untuk kontainer utama.                                                                                    |
| `useFullGesture`         | `boolean`                                                      | Jika `true`, memungkinkan konten digeser sepenuhnya. Ambang batasnya adalah 80% dari lebar. Default: `false`.         |
| `rounded`                | `'none' \| 'tiny' \| 'small' \| 'medium' \| 'large' \| 'full'` | Mengatur tingkat kebulatan sudut. Default: `'none'`.                                                                  |

### Contoh Implementasi

```tsx
import React from 'react';
import {View} from 'react-native';
import SwipeActions from '@/components/ui/swipe-actions';
import Typography from '@/components/ui/typography';
import Button from '@/components/ui/button';
import EditIcon from '@/components/ui/icon/edit';
import TrashIcon from '@/components/ui/icon/trash';

const SwipeActionsExample = () => {
  const renderRightActions = () => (
    <View style={{flexDirection: 'row'}}>
      <Button
        size="giant"
        color="burnt-orange-100"
        onPress={() => console.log('Edit pressed')}
        Icon={<EditIcon color="white" size={24} />}
        rounded="none"
      />
      <Button
        size="giant"
        color="knitto-blue-100"
        onPress={() => console.log('Delete pressed')}
        Icon={<TrashIcon color="white" size={24} />}
        rounded="none"
      />
    </View>
  );

  return (
    <View style={{padding: 16}}>
      <SwipeActions RightContent={renderRightActions()}>
        <View style={{backgroundColor: 'white', padding: 20}}>
          <Typography>Swipe Left to See Actions</Typography>
        </View>
      </SwipeActions>
    </View>
  );
};

export default SwipeActionsExample;
```
