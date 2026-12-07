import {StyleSheet, Platform} from 'react-native';
import {colors} from '@knitto/styles';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors['white-60'],
  },
  contentContainer: {
    padding: 16,
  },
  title: {
    color: colors['knitto-blue-100'],
    marginBottom: 16,
    textAlign: 'center',
  },
  mainContentContainer: {
    padding: 16,
  },
  groupContainer: {
    gap: 16,
    alignItems: 'flex-start',
  },
  groupTitle: {
    fontWeight: '600',
    marginBottom: 8,
  },
  exampleContainer: {
    marginVertical: 8,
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
