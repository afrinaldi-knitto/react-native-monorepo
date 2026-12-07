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
  mainContentContainer: {
    padding: 16,
  },
  groupTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
    textTransform: 'capitalize',
  },
  buttonsContainer: {
    gap: 12,
  },
  buttonContainer: {
    backgroundColor: colors['white-60'],
    padding: 16,
    gap: 12,
  },
  button: {
    marginBottom: 8,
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
