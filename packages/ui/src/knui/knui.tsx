import React from 'react';
import {View, TouchableOpacity, StyleSheet, Linking} from 'react-native';
import Typography from '../typography';
import {colors} from '@knitto/styles';
import {showNativeToast} from '@knitto/utils/show-native-toast';
import type {KNUIProps} from './types';

const KNUI: React.FC<KNUIProps> = ({
  children,
  style,
  styleText,
  documentationBaseUrl,
  onOpenFailed,
}) => {
  const notify = onOpenFailed ?? showNativeToast;

  const handlePress = async () => {
    if (!documentationBaseUrl) {
      notify('Documentation URL is not configured.');
      return;
    }

    const url = `${documentationBaseUrl}${children.replace(/ /g, '%20')}`;

    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        notify(`Tidak dapat membuka URL: ${url}`);
      }
    } catch {
      notify('Terjadi kesalahan saat mencoba membuka tautan.');
    }
  };

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity onPress={handlePress}>
        <Typography size="strong" style={[styles.text, styleText]}>
          {children}
        </Typography>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'flex-end',
    backgroundColor: 'white',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  text: {
    color: colors['navy-100'],
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
});

export default KNUI;
