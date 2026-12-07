import {colors} from '@knitto/styles';
import {StyleSheet} from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors['white-60'],
  },
  contentContainer: {
    padding: 16,
  },
  header: {
    marginBottom: 16,
    textAlign: 'center',
  },
  section: {},
  title: {
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    color: '#666',
    marginBottom: 12,
  },
  dummyContent: {
    padding: 16,
    backgroundColor: '#f0f4f8',
  },
  dummyCollapseContent: {
    padding: 16,
    backgroundColor: '#e6eaf0',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#d1d9e0',
  },
});
