import React, {useEffect, useRef} from 'react';
import {Animated, Pressable, StyleSheet} from 'react-native';
import Typography from '../typography';
import {colors} from '@knitto/styles';
import type {SwitchProps} from './types';

const SWITCH_DIMENSIONS = {
  small: {
    width: 40,
    height: 24,
    thumbSize: 20,
    padding: 2,
  },
  medium: {
    width: 52,
    height: 32,
    thumbSize: 28,
    padding: 2,
  },
  large: {
    width: 64,
    height: 40,
    thumbSize: 36,
    padding: 2,
  },
};

const Switch: React.FC<SwitchProps> = ({
  value,
  onValueChange,
  size = 'medium',
  disabled = false,
  children,
  labelPosition = 'right',
  style,
  ...rest
}) => {
  const dimensions = SWITCH_DIMENSIONS[size];
  const progress = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(progress, {
      toValue: value ? 1 : 0,
      mass: 0.5,
      damping: 20,
      stiffness: 200,
      overshootClamping: true,
      useNativeDriver: false,
    }).start();
  }, [value, progress]);

  const handlePress = () => {
    if (!disabled) {
      onValueChange(!value);
    }
  };

  const thumbTravel =
    dimensions.width - dimensions.thumbSize - dimensions.padding * 2;

  const animatedTrackStyle = {
    backgroundColor: progress.interpolate({
      inputRange: [0, 1],
      outputRange: ['#D2D5DA', colors['navy-100']],
    }),
    opacity: disabled ? 0.8 : 1,
  };

  const animatedThumbStyle = {
    transform: [
      {
        translateX: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [dimensions.padding, dimensions.padding + thumbTravel],
        }),
      },
    ],
  };

  const switchComponent = (
    <Animated.View
      style={[
        styles.track,
        {
          width: dimensions.width,
          height: dimensions.height,
          borderRadius: dimensions.height / 2,
        },
        animatedTrackStyle,
      ]}>
      <Animated.View
        style={[
          styles.thumb,
          {
            width: dimensions.thumbSize,
            height: dimensions.thumbSize,
            borderRadius: dimensions.thumbSize / 2,
          },
          animatedThumbStyle,
        ]}
      />
    </Animated.View>
  );

  const labelComponent = children ? (
    <Typography
      style={[styles.label, disabled && styles.disabledText]}
      size={size === 'small' ? 'reportContent' : 'paragraph'}>
      {children}
    </Typography>
  ) : null;

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={[
        styles.container,
        {flexDirection: labelPosition === 'left' ? 'row-reverse' : 'row'},
        style,
      ]}
      {...rest}>
      {switchComponent}
      {labelComponent}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  track: {
    justifyContent: 'center',
  },
  thumb: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  label: {
    color: colors['black-100'],
  },
  disabledText: {
    opacity: 0.6,
  },
});

export default Switch;
