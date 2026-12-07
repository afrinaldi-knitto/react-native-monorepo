import React, {useEffect, useRef, useState} from 'react';
import {Animated, LayoutChangeEvent, StyleSheet, View} from 'react-native';
import {GestureDetector, usePanGesture} from 'react-native-gesture-handler';
import type {SwipeActionsProps, SwipeActionsRounded} from './types';

const TIMING_DURATION_MS = 250;

const roundedStyles: Record<SwipeActionsRounded, number> = {
  none: 0,
  tiny: 2,
  small: 8,
  medium: 12,
  large: 16,
  full: 999,
};

const SwipeActions: React.FC<SwipeActionsProps> = ({
  children,
  LeftContent,
  RightContent,
  backgroundColorActions = '#D43B3B',
  onContentLeave,
  containerStyle,
  useFullGesture = false,
  rounded = 'none',
}) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const offsetXRef = useRef(0);
  const viewWidthRef = useRef(0);
  const leftContentWidthRef = useRef(0);
  const rightContentWidthRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastTranslationXRef = useRef(0);
  const [viewHeight, setViewHeight] = useState(0);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(false);

  useEffect(() => {
    const listenerId = translateX.addListener(({value}) => {
      setShowLeft(value > 0);
      setShowRight(value < 0);
    });

    return () => {
      translateX.removeListener(listenerId);
    };
  }, [translateX]);

  const clampTranslation = (value: number) => {
    let next = value;
    if (!LeftContent) {
      next = Math.min(0, next);
    }
    if (!RightContent) {
      next = Math.max(0, next);
    }
    return next;
  };

  const animateTo = (toValue: number, onEnd?: () => void) => {
    offsetXRef.current = toValue;
    Animated.timing(translateX, {
      toValue,
      duration: TIMING_DURATION_MS,
      useNativeDriver: true,
    }).start(({finished}) => {
      if (finished) {
        onEnd?.();
      }
    });
  };

  const beginDrag = () => {
    isDraggingRef.current = true;
    lastTranslationXRef.current = 0;
    translateX.stopAnimation(currentValue => {
      offsetXRef.current = currentValue;
      translateX.setValue(currentValue);
    });
  };

  const updateDrag = (translationXValue: number) => {
    lastTranslationXRef.current = translationXValue;
    const next = clampTranslation(offsetXRef.current + translationXValue);
    translateX.setValue(next);
  };

  const endDrag = (translationXValue: number) => {
    if (!isDraggingRef.current) {
      return;
    }

    isDraggingRef.current = false;

    const next = clampTranslation(offsetXRef.current + translationXValue);
    translateX.setValue(next);

    const fullGestureTriggerPoint = viewWidthRef.current * 0.8;

    if (next > 0) {
      const openThreshold = leftContentWidthRef.current / 2;
      if (
        useFullGesture &&
        next >= fullGestureTriggerPoint &&
        leftContentWidthRef.current > 0
      ) {
        animateTo(viewWidthRef.current, onContentLeave);
      } else if (next >= openThreshold) {
        animateTo(leftContentWidthRef.current);
      } else {
        animateTo(0);
      }
      return;
    }

    if (next < 0) {
      const openThreshold = rightContentWidthRef.current / 2;
      if (
        useFullGesture &&
        Math.abs(next) >= fullGestureTriggerPoint &&
        rightContentWidthRef.current > 0
      ) {
        animateTo(-viewWidthRef.current, onContentLeave);
      } else if (Math.abs(next) >= openThreshold) {
        animateTo(-rightContentWidthRef.current);
      } else {
        animateTo(0);
      }
      return;
    }

    animateTo(0);
  };

  const panGesture = usePanGesture({
    disableReanimated: true,
    failOffsetY: [-10, 10],
    activeOffsetX: [-10, 10],
    onBegin: () => {
      beginDrag();
    },
    onUpdate: event => {
      updateDrag(event.translationX);
    },
    onDeactivate: event => {
      endDrag(event.translationX);
    },
    onFinalize: () => {
      endDrag(lastTranslationXRef.current);
    },
  });

  const onLayout = (event: LayoutChangeEvent) => {
    viewWidthRef.current = event.nativeEvent.layout.width;
    setViewHeight(event.nativeEvent.layout.height);
  };

  const onLeftContentLayout = (event: LayoutChangeEvent) => {
    leftContentWidthRef.current = event.nativeEvent.layout.width;
  };

  const onRightContentLayout = (event: LayoutChangeEvent) => {
    rightContentWidthRef.current = event.nativeEvent.layout.width;
  };

  const borderRadius = roundedStyles[rounded];

  return (
    <View style={[styles.rootContainer, {borderRadius}, containerStyle]}>
      <View
        style={[
          styles.backgroundContainer,
          {
            backgroundColor: backgroundColorActions,
            height: viewHeight || undefined,
          },
        ]}>
        {LeftContent ? (
          <View
            style={[
              styles.contentContainerLeft,
              !showLeft && styles.hiddenActions,
            ]}
            onLayout={onLeftContentLayout}>
            {LeftContent}
          </View>
        ) : null}
        {RightContent ? (
          <View
            style={[
              styles.contentContainerRight,
              !showRight && styles.hiddenActions,
            ]}
            onLayout={onRightContentLayout}>
            {RightContent}
          </View>
        ) : null}
      </View>

      <GestureDetector gesture={panGesture}>
        <Animated.View onLayout={onLayout} style={{transform: [{translateX}]}}>
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  rootContainer: {
    justifyContent: 'center',
    overflow: 'hidden',
  },
  backgroundContainer: {
    ...StyleSheet.absoluteFill,
  },
  contentContainerLeft: {
    position: 'absolute',
    left: 0,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  contentContainerRight: {
    position: 'absolute',
    right: 0,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  hiddenActions: {
    opacity: 0,
  },
});

export default SwipeActions;
