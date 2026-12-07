import {StyleSheet, View} from 'react-native';
import Modal from '@knitto/ui/modal';
import Typography from '@knitto/ui/typography';
import Spacer from '@knitto/ui/spacer';
import Button from '@knitto/ui/button';
import {useModal} from '@/lib/hooks/use-modal';

const SimpleModal = () => {
  const {isVisible, title, message, buttonText, hideModal, onButtonPress} =
    useModal();

  const handleButtonPress = () => {
    if (onButtonPress) {
      onButtonPress();
    }
    hideModal();
  };

  return (
    <Modal visible={isVisible} onClose={hideModal} rounded="small">
      <View style={styles.container}>
        <Typography size="strong">{title}</Typography>
        <Spacer height={24} />
        <Typography size="paragraph">{message}</Typography>
        <Spacer height={24} />
        <View style={styles.footer}>
          <Button
            size="small"
            color="navy-100"
            onPress={handleButtonPress}
            rounded="small">
            {buttonText}
          </Button>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
});

export default SimpleModal;
