import Typography from '../typography';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Animated, Easing, StyleSheet, View} from 'react-native';
import type {MarqueeTextProps} from './types';

const MarqueeText: React.FC<MarqueeTextProps> = ({
  children,
  size = 'reportContent',
  speed = 60,
  repeatSpacer = 40,
  delay = 0,
  textStyle,
  style,
  paused = false,
}) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const loopAnimationRef = useRef<Animated.CompositeAnimation | null>(null);

  const containerWidth = useRef(0);
  const textWidth = useRef(0);

  const containerMeasured = useRef(false);
  const textMeasured = useRef(false);

  const [isOverflow, setIsOverflow] = useState(false);

  const checkOverflow = () => {
    if (!containerMeasured.current || !textMeasured.current) {
      return;
    }
    const overflows = textWidth.current > containerWidth.current;
    setIsOverflow(overflows);
  };

  const stopMarquee = useCallback(() => {
    loopAnimationRef.current?.stop();
    loopAnimationRef.current = null;
    translateX.stopAnimation();
    translateX.setValue(0);
  }, [translateX]);

  useEffect(() => {
    containerMeasured.current = false;
    textMeasured.current = false;
    setIsOverflow(false);
    stopMarquee();
  }, [children, stopMarquee]);

  useEffect(() => {
    if (!isOverflow || paused) {
      stopMarquee();
      return;
    }

    const totalWidth = textWidth.current + repeatSpacer;
    if (totalWidth <= 0) {
      return;
    }

    const duration = (totalWidth / speed) * 1000;

    const timer = setTimeout(() => {
      translateX.setValue(0);
      const animation = Animated.loop(
        Animated.timing(translateX, {
          toValue: -totalWidth,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
      loopAnimationRef.current = animation;
      animation.start();
    }, delay);

    return () => {
      clearTimeout(timer);
      stopMarquee();
    };
  }, [isOverflow, paused, speed, repeatSpacer, delay, translateX, stopMarquee]);

  return (
    <View
      style={[styles.container, style]}
      onLayout={e => {
        containerWidth.current = e.nativeEvent.layout.width;
        containerMeasured.current = true;
        checkOverflow();
      }}
      accessible>
      <View style={styles.overflow}>
        <Animated.View
          style={[styles.row, {transform: [{translateX}]}]}>
          <Typography
            size={size}
            style={textStyle}
            numberOfLines={1}
            onLayout={e => {
              textWidth.current = e.nativeEvent.layout.width;
              textMeasured.current = true;
              checkOverflow();
            }}>
            {children}
          </Typography>

          {isOverflow && (
            <>
              <View style={{width: repeatSpacer}} />
              <Typography size={size} style={textStyle} numberOfLines={1}>
                {children}
              </Typography>
            </>
          )}
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  overflow: {
    overflow: 'hidden',
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 9999,
  },
});

export default MarqueeText;
