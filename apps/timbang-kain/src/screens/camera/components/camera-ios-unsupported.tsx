import {Pressable} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import Typography from '@knitto/ui/typography';
import {TEXT_IOS_CAMERA_NOT_SUPPORTED, TEXT_KEMBALI} from '@/lib/variables/label';
import {colors} from '@knitto/styles';

import {styles} from '../styles';

type CameraIosUnsupportedProps = {
  onGoBack?: () => void;
};

const CameraIosUnsupported = ({onGoBack}: CameraIosUnsupportedProps) => {
  return (
    <SafeAreaView style={styles.iosUnsupportedContainer}>
      <Typography
        size="paragraph"
        style={styles.iosUnsupportedText}
        testID="camera-ios-unsupported">
        {TEXT_IOS_CAMERA_NOT_SUPPORTED}
      </Typography>
      {onGoBack ? (
        <Pressable
          accessibilityRole="button"
          onPress={onGoBack}
          style={styles.iosUnsupportedBackButton}>
          <Typography size="paragraph" style={{color: colors['white-100']}}>
            {TEXT_KEMBALI}
          </Typography>
        </Pressable>
      ) : null}
    </SafeAreaView>
  );
};

export default CameraIosUnsupported;
