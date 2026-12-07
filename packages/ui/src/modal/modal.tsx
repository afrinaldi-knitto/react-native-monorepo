import React from 'react';
import {
  Modal as RNModal,
  View,
  TouchableWithoutFeedback,
  StyleSheet,
  Dimensions,
} from 'react-native';
import {ModalProps} from './types';
import Card from '../card';
import {ModalKeyboardContext} from './modal-keyboard-context';
import {useModalKeyboardOffset} from './use-modal-keyboard-offset';

const {width: screenWidth} = Dimensions.get('window');

const Modal: React.FC<ModalProps> = ({
  visible,
  onClose,
  dismissOnBackdropPress,
  headerContent,
  children,
  footerContent,
  style,
  rounded = 'medium',
  enableKeyboardAvoidance = true,
}) => {
  const {translateY, reportFocusedInputFrame} = useModalKeyboardOffset(
    visible,
    enableKeyboardAvoidance,
  );

  return (
    <RNModal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={dismissOnBackdropPress ? onClose : undefined}>
      <ModalKeyboardContext.Provider value={{reportFocusedInputFrame}}>
        <View style={styles.container}>
          <TouchableWithoutFeedback
            onPress={dismissOnBackdropPress ? onClose : undefined}>
            <View style={styles.backdrop} />
          </TouchableWithoutFeedback>
          <View style={[styles.cardWrapper, {transform: [{translateY}]}]}>
            <Card
              header={headerContent}
              footer={footerContent}
              style={[{width: screenWidth * 0.8}, style]}
              rounded={rounded}>
              {children}
            </Card>
          </View>
        </View>
      </ModalKeyboardContext.Provider>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardWrapper: {
    alignItems: 'center',
  },
});

export default Modal;
