import React, {useEffect, useRef} from 'react';
import {
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import {GestureDetector, usePanGesture} from 'react-native-gesture-handler';

import {styles} from './styles';
import type {DrawerLayoutProps} from './types';

const DEFAULT_DRAWER_WIDTH_RATIO = 0.6;
const DEFAULT_EDGE_WIDTH = 24;
const DEFAULT_ANIMATION_MS = 250;
const OPEN_THRESHOLD = 0.45;
const VELOCITY_OPEN = 500;
const VELOCITY_CLOSE = -500;

/**
 * Drawer shell tanpa react-native-reanimated.
 * Controlled via `open`; gesture edge/pan memanggil onOpen/onClose.
 */
const DrawerLayout = ({
  open,
  onOpen,
  onClose,
  renderDrawerContent,
  children,
  drawerStyle,
  overlayStyle,
  drawerWidthRatio = DEFAULT_DRAWER_WIDTH_RATIO,
  edgeWidth = DEFAULT_EDGE_WIDTH,
  animationDurationMs = DEFAULT_ANIMATION_MS,
}: DrawerLayoutProps) => {
  const screenWidth = Dimensions.get('window').width;
  const drawerWidth = screenWidth * drawerWidthRatio;

  const progress = useRef(new Animated.Value(open ? 1 : 0)).current;
  const progressValueRef = useRef(open ? 1 : 0);
  const dragStartProgressRef = useRef(open ? 1 : 0);
  const isDraggingRef = useRef(false);
  const drawerWidthRef = useRef(drawerWidth);
  const lastTranslationXRef = useRef(0);
  const lastVelocityXRef = useRef(0);

  drawerWidthRef.current = drawerWidth;

  useEffect(() => {
    const id = progress.addListener(({value}) => {
      progressValueRef.current = value;
    });
    return () => {
      progress.removeListener(id);
    };
  }, [progress]);

  useEffect(() => {
    isDraggingRef.current = false;

    Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration: animationDurationMs,
      useNativeDriver: true,
    }).start();
  }, [open, animationDurationMs, progress]);

  const animateTo = (toOpen: boolean) => {
    Animated.timing(progress, {
      toValue: toOpen ? 1 : 0,
      duration: animationDurationMs,
      useNativeDriver: true,
    }).start(({finished}) => {
      if (!finished) {
        return;
      }
      if (toOpen) {
        onOpen();
      } else {
        onClose();
      }
    });
  };

  const beginDrag = () => {
    isDraggingRef.current = true;
    lastTranslationXRef.current = 0;
    lastVelocityXRef.current = 0;
    progress.stopAnimation(value => {
      dragStartProgressRef.current = value;
      progressValueRef.current = value;
      progress.setValue(value);
    });
  };

  const updateDrag = (translationX: number, velocityX: number) => {
    lastTranslationXRef.current = translationX;
    lastVelocityXRef.current = velocityX;
    const next = Math.min(
      1,
      Math.max(
        0,
        dragStartProgressRef.current + translationX / drawerWidthRef.current,
      ),
    );
    progress.setValue(next);
  };

  const endDrag = (translationX: number, velocityX: number) => {
    if (!isDraggingRef.current) {
      return;
    }

    isDraggingRef.current = false;

    const current =
      dragStartProgressRef.current + translationX / drawerWidthRef.current;
    const clamped = Math.min(1, Math.max(0, current));

    let shouldOpen = clamped >= OPEN_THRESHOLD;
    if (velocityX > VELOCITY_OPEN) {
      shouldOpen = true;
    } else if (velocityX < VELOCITY_CLOSE) {
      shouldOpen = false;
    }

    animateTo(shouldOpen);
  };

  const panConfig = {
    disableReanimated: true as const,
    activeOffsetX: [-12, 12] as [number, number],
    failOffsetY: [-20, 20] as [number, number],
    onActivate: () => {
      beginDrag();
    },
    onUpdate: (event: {translationX: number; velocityX: number}) => {
      updateDrag(event.translationX, event.velocityX);
    },
    onDeactivate: (event: {translationX: number; velocityX: number}) => {
      endDrag(event.translationX, event.velocityX);
    },
    onFinalize: () => {
      if (isDraggingRef.current) {
        endDrag(lastTranslationXRef.current, lastVelocityXRef.current);
      }
    },
  };

  const drawerPanGesture = usePanGesture(panConfig);
  const edgePanGesture = usePanGesture({
    ...panConfig,
    enabled: !open,
  });

  const drawerTranslateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-drawerWidth, 0],
    extrapolate: 'clamp',
  });

  const overlayOpacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.root}>
      <View style={styles.content}>{children}</View>

      <Animated.View
        pointerEvents={open ? 'auto' : 'none'}
        style={[styles.overlay, overlayStyle, {opacity: overlayOpacity}]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      <GestureDetector gesture={drawerPanGesture}>
        <Animated.View
          style={[
            styles.drawer,
            {width: drawerWidth},
            drawerStyle,
            {transform: [{translateX: drawerTranslateX}]},
          ]}>
          {renderDrawerContent()}
        </Animated.View>
      </GestureDetector>

      <GestureDetector gesture={edgePanGesture}>
        <View
          pointerEvents={open ? 'none' : 'auto'}
          style={[styles.edgeHitSlop, {width: edgeWidth}]}
        />
      </GestureDetector>
    </View>
  );
};

export default DrawerLayout;
