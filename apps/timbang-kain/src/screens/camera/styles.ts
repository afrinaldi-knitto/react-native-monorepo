import { StyleSheet } from 'react-native';

import { colors } from '@knitto/styles';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors['greyish-semi-white'],
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  card: {
    padding: 16,
    gap: 12,
    backgroundColor: colors['white-100'],
    shadowColor: colors['black-100'],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  previewBox: {
    width: '100%',
    height: 160,
    borderWidth: 1,
    borderColor: colors['black-20'],
    backgroundColor: colors['white-100'],
    overflow: 'hidden',
    alignSelf: 'center',
  },
  barcodePreviewBox: {
    width: '100%',
    minHeight: 80,
    borderWidth: 1,
    borderColor: colors['black-20'],
    backgroundColor: colors['white-100'],
    padding: 12,
    justifyContent: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  barcodeText: {
    flexShrink: 1,
  },
  iosUnsupportedContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors['black-100'],
    gap: 16,
  },
  iosUnsupportedText: {
    color: colors['white-100'],
    textAlign: 'center',
  },
  iosUnsupportedBackButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: colors['black-60'],
  },
});
