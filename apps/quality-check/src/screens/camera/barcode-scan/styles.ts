import { StyleSheet } from 'react-native';

import { colors } from '@knitto/styles';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors['burnt-orange-100'],
  },
  camera: {
    flex: 1,
  },
  previewWrapper: {
    flex: 1,
  },
  cameraLayer: {
    flex: 1,
  },
  cameraLayerHidden: {
    opacity: 0,
  },
  switchButton: {
    position: 'absolute',
    top: 48,
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors['black-100'],
  },
});
