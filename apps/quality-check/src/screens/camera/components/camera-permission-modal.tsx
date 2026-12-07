import React from 'react';
import {View} from 'react-native';

import Button from '@knitto/ui/button';
import Modal from '@knitto/ui/modal';
import Typography from '@knitto/ui/typography';
import {
  TEXT_BATAL,
  TEXT_CAMERA_PERMISSION_MESSAGE,
  TEXT_CAMERA_PERMISSION_TITLE,
  TEXT_PENGATURAN,
} from '@/lib/variables/label';
import {openAppSettings} from '@/lib/utils/open-app-settings';

import {styles} from './camera-permission-modal-styles';

type CameraPermissionModalProps = {
  visible: boolean;
  onClose: () => void;
};

const CameraPermissionModal = ({
  visible,
  onClose,
}: CameraPermissionModalProps) => {
  const handleOpenSettings = () => {
    openAppSettings();
    onClose();
  };

  const footerContent = (
    <View style={styles.footer}>
      <Button
        variant="outlined"
        onPress={onClose}
        testID="camera-permission-cancel">
        {TEXT_BATAL}
      </Button>
      <Button onPress={handleOpenSettings} testID="camera-permission-settings">
        {TEXT_PENGATURAN}
      </Button>
    </View>
  );

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      dismissOnBackdropPress
      headerContent={
        <Typography size="strong" style={styles.headerContent}>
          {TEXT_CAMERA_PERMISSION_TITLE}
        </Typography>
      }
      footerContent={footerContent}>
      <Typography style={styles.bodyContent}>
        {TEXT_CAMERA_PERMISSION_MESSAGE}
      </Typography>
    </Modal>
  );
};

export default CameraPermissionModal;
