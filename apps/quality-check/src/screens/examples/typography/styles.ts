import {StyleSheet, Platform} from 'react-native';
import {colors} from '@knitto/styles';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors['white-60'],
  },
  mainContentContainer: {
    padding: 16,
  },
  footer: {
    alignItems: 'flex-end',
  },
  typographyList: {
    gap: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors['greyish-semi-dark'],
    paddingBottom: 16,
  },
  label: {
    width: 112,
    color: colors['black-60'],
    textTransform: 'capitalize',
  },
  exampleText: {
    flex: 1,
    textAlign: 'left',
  },
  codeContainer: {
    backgroundColor: colors['greyish-semi-dark-50'],
    padding: 16,
  },
  codeText: {
    color: colors['black-100'],
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});
