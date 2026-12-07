import React from 'react';
import {Image, Pressable, ScrollView, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import Button from '@knitto/ui/button';
import Card from '@knitto/ui/card';
import ImagePreview from '@knitto/ui/image-preview';
import Typography from '@knitto/ui/typography';
import {toFileUri} from '@/lib/utils/to-file-uri';
import {TEXT_AMBIL_BARCODE, TEXT_AMBIL_FOTO} from '@/lib/variables/label';

import CameraPermissionModal from './components/camera-permission-modal';
import {useCameraHub} from './hooks/use-camera-hub';
import {styles} from './styles';

const CameraScreen = () => {
  const {state, func} = useCameraHub();

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.card}>
          <Pressable
            disabled={!state.photoUri}
            onPress={func.handleOpenImagePreview}
            style={styles.previewBox}
            testID="camera-photo-preview">
            {state.photoUri ? (
              <Image
                source={{uri: toFileUri(state.photoUri)}}
                style={styles.previewImage}
                resizeMode="cover"
              />
            ) : null}
          </Pressable>
          <Button
            color="navy-100"
            onPress={func.handleAmbilFoto}
            testID="camera-ambil-foto-button">
            {TEXT_AMBIL_FOTO}
          </Button>
        </Card>

        <Card style={styles.card}>
          <View
            style={styles.barcodePreviewBox}
            testID="camera-barcode-preview">
            {state.barcodeText ? (
              <Typography style={styles.barcodeText}>
                {state.barcodeText}
              </Typography>
            ) : null}
          </View>
          <Button
            color="navy-100"
            onPress={func.handleAmbilBarcode}
            testID="camera-ambil-barcode-button">
            {TEXT_AMBIL_BARCODE}
          </Button>
        </Card>
      </ScrollView>

      <ImagePreview
        visible={state.isImagePreviewVisible}
        imageUri={state.photoUri ? toFileUri(state.photoUri) : ''}
        onClose={func.handleCloseImagePreview}
      />

      <CameraPermissionModal
        visible={state.isPermissionModalVisible}
        onClose={func.handleClosePermissionModal}
      />
    </SafeAreaView>
  );
};

export default CameraScreen;
