import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Animated, Dimensions, Modal, View} from 'react-native';
import {
  GestureDetector,
  GestureHandlerRootView,
  usePanGesture,
} from 'react-native-gesture-handler';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {styles} from './styles';
import {BottomSheetProps} from './types';

const {height: SCREEN_HEIGHT} = Dimensions.get('window');

export const BottomSheet: React.FC<BottomSheetProps> = ({
  children,
  isShow,
  backgroundColor = '#FFFFFF',
  indicatorColor = '#FFFFFF',
  bottomSheetListener,
  dismissOnBackdropPress = false,
  disabledPanning = false,
}) => {
  const insets = useSafeAreaInsets();
  const [contentHeight, setContentHeight] = useState(0);
  const [isSheetVisible, setIsSheetVisible] = useState(false);

  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const dragStartYRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastTranslationYRef = useRef(0);
  const lastVelocityYRef = useRef(0);
  const contentHeightRef = useRef(0);

  contentHeightRef.current = contentHeight;

  const INDICATOR_HEIGHT = 32;
  const THRESHOLD_PERCENTAGE = 0.6;
  const ANIMATION_DURATION_MS = 300;

  const animateOpen = useCallback(() => {
    setIsSheetVisible(true);
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: ANIMATION_DURATION_MS,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0.5,
        duration: ANIMATION_DURATION_MS,
        useNativeDriver: true,
      }),
    ]).start();
  }, [translateY, backdropOpacity]);

  const animateClose = useCallback(
    (onEnd?: () => void) => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: SCREEN_HEIGHT,
          duration: ANIMATION_DURATION_MS,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: ANIMATION_DURATION_MS,
          useNativeDriver: true,
        }),
      ]).start(({finished}) => {
        if (finished) {
          setIsSheetVisible(false);
          onEnd?.();
        }
      });
    },
    [translateY, backdropOpacity],
  );

  const animateCancel = () => {
    Animated.timing(translateY, {
      toValue: 0,
      duration: ANIMATION_DURATION_MS,
      useNativeDriver: true,
    }).start();
    Animated.timing(backdropOpacity, {
      toValue: 0.5,
      duration: ANIMATION_DURATION_MS,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    if (isShow) {
      animateOpen();
      bottomSheetListener?.('open');
      return;
    }

    animateClose();
  }, [isShow, animateClose, animateOpen, bottomSheetListener]);

  const handleClose = () => {
    animateClose();
    bottomSheetListener?.('close');
  };

  const handleCancel = () => {
    animateCancel();
    bottomSheetListener?.('cancel');
  };

  const updateBackdropFromDrag = (translationY: number) => {
    const totalHeight = contentHeightRef.current + INDICATOR_HEIGHT;
    const progress =
      totalHeight > 0 ? Math.min(Math.max(translationY, 0) / totalHeight, 1) : 0;
    backdropOpacity.setValue(0.5 * (1 - progress));
  };

  const beginDrag = () => {
    isDraggingRef.current = true;
    lastTranslationYRef.current = 0;
    lastVelocityYRef.current = 0;
    translateY.stopAnimation(current => {
      dragStartYRef.current = current;
      translateY.setValue(current);
    });
  };

  const updateDrag = (translationY: number, velocityY: number) => {
    if (translationY < 0) {
      return;
    }

    lastTranslationYRef.current = translationY;
    lastVelocityYRef.current = velocityY;
    translateY.setValue(dragStartYRef.current + translationY);
    updateBackdropFromDrag(translationY);
  };

  const endDrag = (translationY: number, velocityY: number) => {
    if (!isDraggingRef.current) {
      return;
    }

    isDraggingRef.current = false;

    const dragDistance = Math.max(translationY, 0);
    const totalHeight = contentHeightRef.current + INDICATOR_HEIGHT;
    const threshold = totalHeight * THRESHOLD_PERCENTAGE;

    if (velocityY > 1000) {
      handleClose();
      return;
    }

    if (velocityY < -1000) {
      handleCancel();
      return;
    }

    if (dragDistance > threshold) {
      handleClose();
    } else {
      handleCancel();
    }
  };

  const panGesture = usePanGesture({
    disableReanimated: true,
    enabled: !disabledPanning,
    onBegin: () => {
      beginDrag();
    },
    onUpdate: event => {
      updateDrag(event.translationY, event.velocityY);
    },
    onDeactivate: event => {
      endDrag(event.translationY, event.velocityY);
    },
    onFinalize: () => {
      endDrag(lastTranslationYRef.current, lastVelocityYRef.current);
    },
  });

  const handleContentLayout = (event: {
    nativeEvent: {layout: {height: number}};
  }) => {
    setContentHeight(event.nativeEvent.layout.height);
  };

  const handleBackdropPress = () => {
    if (dismissOnBackdropPress && !disabledPanning) {
      handleClose();
    }
  };

  return (
    <Modal transparent visible={isShow} animationType="none">
      <GestureHandlerRootView style={styles.modalContainer}>
        <Animated.View
          style={[
            styles.backdrop,
            {
              opacity: backdropOpacity,
              display: isSheetVisible ? 'flex' : 'none',
            },
          ]}
          onTouchStart={handleBackdropPress}
        />

        <Animated.View
          style={[
            styles.bottomSheetContainer,
            {
              transform: [{translateY}],
              display: isSheetVisible ? 'flex' : 'none',
            },
          ]}>
          <View
            style={[
              styles.bottomSheet,
              {backgroundColor},
              contentHeight > 0 && {height: contentHeight + INDICATOR_HEIGHT},
            ]}>
            <GestureDetector gesture={panGesture}>
              <Animated.View style={styles.indicatorZone}>
                <View
                  style={[styles.indicator, {backgroundColor: indicatorColor}]}
                />
              </Animated.View>
            </GestureDetector>

            <View
              style={[
                styles.contentZone,
                {paddingBottom: 16 + insets.bottom},
              ]}
              onLayout={handleContentLayout}>
              {children}
            </View>
          </View>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
};
