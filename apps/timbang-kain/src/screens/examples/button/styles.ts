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
    gap: 24,
  },
  buttonWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonLabel: {
    width: 100,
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
