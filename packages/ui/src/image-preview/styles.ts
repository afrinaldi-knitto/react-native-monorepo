import { StyleSheet } from 'react-native';

import { colors } from '@knitto/styles';

export const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  toolbar: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    zIndex: 10,
    elevation: 10,
  },
  zoomGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 4,
    gap: 2,
    overflow: 'hidden',
  },
  zoomButton: {
    minWidth: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors['greyish-semi-dark'],
  },
  zoomButtonDisabled: {
    opacity: 0.45,
  },
  zoomIndicator: {
    minWidth: 64,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors['greyish-semi-dark'],
    paddingHorizontal: 8,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors['greyish-semi-dark'],
  },
  previewContainer: {
    width: '100%',
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  gestureArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
