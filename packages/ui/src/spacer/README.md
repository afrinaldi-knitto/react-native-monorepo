# Spacer

### Properties

| Name     | Type     | Description                                                              |
| :------- | :------- | :----------------------------------------------------------------------- |
| `width`  | `number` | Menambahkan jarak horizontal dengan lebar yang ditentukan. Default: `0`. |
| `height` | `number` | Menambahkan jarak vertikal dengan tinggi yang ditentukan. Default: `0`.  |

### Contoh Implementasi

```tsx
import React from 'react';
import {View, StyleSheet} from 'react-native';
import Spacer from './spacer';
import Typography from '../typography';
import {colors} from '../../../styles/colors';

const SpacerExample = () => {
  return (
    <View style={styles.container}>
      <View style={styles.box} />
      <Spacer height={20} />
      <View style={styles.row}>
        <View style={styles.box} />
        <Spacer width={20} />
        <View style={styles.box} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  row: {
    flexDirection: 'row',
  },
  box: {
    width: 50,
    height: 50,
    backgroundColor: colors['knitto-blue-100'],
  },
});

export default SpacerExample;
```
