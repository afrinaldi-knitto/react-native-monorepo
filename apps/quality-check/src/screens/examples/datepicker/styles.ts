import {StyleSheet} from 'react-native';
import {colors} from '@knitto/styles';

export const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
    backgroundColor: colors['white-60'],
  },
  showcaseContainer: {
    padding: 16,
  },
  title: {
    fontWeight: '600',
    marginBottom: 16,
  },
  codeSnippetContainer: {
    backgroundColor: colors['greyish-semi-dark-50'],
    padding: 16,
  },
  codeSnippetText: {
    fontFamily: 'monospace',
  },
});
