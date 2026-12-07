import Typography from '@knitto/ui/typography';
import {View} from 'react-native';
import {styles} from './styles';
import {useScan} from '@/lib/hooks/use-scan';
import Spacer from '@knitto/ui/spacer';

const ScanScreen = () => {
  const {scanResult} = useScan();

  return (
    <View style={styles.container}>
      <Typography size="paragraph">Scan Result:</Typography>
      <Spacer height={8} />
      <Typography size="strong">{scanResult ? scanResult : '...'}</Typography>
    </View>
  );
};

export default ScanScreen;
