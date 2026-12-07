import React, {useEffect, useRef} from 'react';
import {
  Animated,
  Image,
  Modal,
  Pressable,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import CloseIcon from '../icon/close';
import Typography from '../typography';
import {colors} from '@knitto/styles';

import {useImagePreviewZoom} from './hooks/use-image-preview-zoom';
import {styles} from './styles';
import type {ImagePreviewProps} from './types';

const VR_CAPTURE_PERCENTS = [0, 100, 200] as const;

const ImagePreview = ({
  visible,
  imageUri,
  onClose,
  testID = 'image-preview',
  onDevZoomCapture,
}: ImagePreviewProps) => {
  const insets = useSafeAreaInsets();
  const {height: windowHeight} = useWindowDimensions();
  const previewHeight = windowHeight * 0.6;
  const lastVrCapturePercentRef = useRef<number | null>(null);

  const {state, func, gesture} = useImagePreviewZoom({
    visible,
    imageUri,
  });

  useEffect(() => {
    if (!visible || !state.isImageReady || !__DEV__ || !onDevZoomCapture) {
      lastVrCapturePercentRef.current = null;
      return;
    }

    const matchedPercent = VR_CAPTURE_PERCENTS.find(
      percent => state.displayPercent === percent,
    );

    if (matchedPercent == null) {
      return;
    }

    if (lastVrCapturePercentRef.current === matchedPercent) {
      return;
    }

    lastVrCapturePercentRef.current = matchedPercent;
    onDevZoomCapture({
      screenName: `ImagePreview-${matchedPercent}`,
      zoomPercent: matchedPercent,
    });
  }, [visible, state.displayPercent, state.isImageReady, onDevZoomCapture]);

  if (!imageUri) {
    return null;
  }

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.modalContainer} testID={testID}>
        <View style={styles.backdrop} />

        <View
          style={[styles.toolbar, {top: insets.top + 8}]}
          pointerEvents="box-none">
          <View style={styles.zoomGroup}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Zoom out"
              testID="image-preview-zoom-out"
              disabled={state.isZoomOutDisabled}
              onPress={func.handleZoomOut}
              style={[
                styles.zoomButton,
                state.isZoomOutDisabled && styles.zoomButtonDisabled,
              ]}>
              <Typography size="paragraph">-</Typography>
            </Pressable>

            <View
              style={styles.zoomIndicator}
              testID="image-preview-zoom-indicator">
              <Typography size="paragraph">{state.displayPercent}%</Typography>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Zoom in"
              testID="image-preview-zoom-in"
              disabled={state.isZoomInDisabled}
              onPress={func.handleZoomIn}
              style={[
                styles.zoomButton,
                state.isZoomInDisabled && styles.zoomButtonDisabled,
              ]}>
              <Typography size="paragraph">+</Typography>
            </Pressable>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close preview"
            testID="image-preview-close"
            onPress={onClose}
            style={styles.closeButton}>
            <CloseIcon color={colors['black-100']} size={20} />
          </Pressable>
        </View>

        <View style={styles.content} pointerEvents="box-none">
          <View
            style={[styles.previewContainer, {height: previewHeight}]}
            onLayout={func.handleContainerLayout}>
            <GestureDetector gesture={gesture.composedGesture}>
              <Animated.View
                style={styles.gestureArea}
                testID="image-preview-gesture-area">
                {state.fittedSize ? (
                  <Animated.View
                    style={[
                      styles.imageWrapper,
                      {
                        width: state.fittedSize.width,
                        height: state.fittedSize.height,
                      },
                      gesture.animatedImageStyle,
                    ]}>
                    <Image
                      source={{uri: imageUri}}
                      style={{
                        width: state.fittedSize.width,
                        height: state.fittedSize.height,
                      }}
                      resizeMode="contain"
                      onLoad={event => {
                        const {width, height} = event.nativeEvent.source;

                        func.handleImageLoad(width, height);
                      }}
                    />
                  </Animated.View>
                ) : (
                  <Image
                    source={{uri: imageUri}}
                    style={{width: 1, height: 1, opacity: 0}}
                    onLoad={event => {
                      const {width, height} = event.nativeEvent.source;

                      func.handleImageLoad(width, height);
                    }}
                  />
                )}
              </Animated.View>
            </GestureDetector>
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default ImagePreview;
