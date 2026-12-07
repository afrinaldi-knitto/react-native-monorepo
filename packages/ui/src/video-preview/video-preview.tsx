import React from 'react';
import {Modal, Pressable, useWindowDimensions, View} from 'react-native';
import Video from 'react-native-video';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import CloseIcon from '../icon/close';
import Typography from '../typography';
import {colors} from '@knitto/styles';

import {useVideoPreview} from './hooks/use-video-preview';
import {styles} from './styles';
import type {VideoPreviewProps} from './types';

const VideoPreview = ({
  visible,
  source,
  onClose,
  testID = 'video-preview',
  title,
  autoPlay = true,
  loop = false,
  muted = false,
  posterUri,
  resizeMode = 'contain',
  onError,
  onEnd,
}: VideoPreviewProps) => {
  const insets = useSafeAreaInsets();
  const {width: windowWidth, height: windowHeight} = useWindowDimensions();

  const {videoRef, state, func} = useVideoPreview({
    visible,
    autoPlay,
    loop,
    onEnd,
    onError,
  });

  if (!source) {
    return null;
  }

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      supportedOrientations={['portrait', 'landscape']}>
      <View style={styles.modalContainer} testID={testID}>
        <View style={styles.backdrop} />

        <View
          style={[styles.toolbar, {top: insets.top + 8}]}
          pointerEvents="box-none">
          {title ? (
            <Typography size="paragraph" style={styles.title} numberOfLines={1}>
              {title}
            </Typography>
          ) : (
            <View style={{flex: 1}} />
          )}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close preview"
            testID="video-preview-close"
            onPress={onClose}
            style={styles.closeButton}>
            <CloseIcon color={colors['black-100']} size={20} />
          </Pressable>
        </View>

        <View style={styles.content} pointerEvents="box-none">
          <View
            style={[
              styles.videoContainer,
              {width: windowWidth, height: windowHeight * 0.6},
            ]}>
            <Video
              ref={videoRef}
              source={source}
              style={styles.video}
              resizeMode={resizeMode}
              paused={state.isPaused}
              muted={muted}
              repeat={loop}
              poster={posterUri}
              onLoad={func.handleLoad}
              onEnd={func.handleEnd}
              onError={func.handleError}
              controls={true}
            />

            {state.hasError && (
              <View style={styles.errorOverlay}>
                <Typography size="paragraph" style={styles.errorText}>
                  Video gagal dimuat. Periksa file atau koneksi Anda.
                </Typography>
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default VideoPreview;
