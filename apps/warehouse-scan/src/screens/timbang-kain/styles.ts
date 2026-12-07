import { StyleSheet } from 'react-native';
import { colors } from '@knitto/styles';

export const SCALE_LIST_GAP = 16;

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors['white-100'],
  },
  scrollContent: {
    paddingVertical: SCALE_LIST_GAP,
    gap: SCALE_LIST_GAP,
  },
});
