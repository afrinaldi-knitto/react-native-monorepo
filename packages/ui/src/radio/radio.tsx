import React from 'react';
import {StyleSheet, Pressable, View} from 'react-native';
import Typography from '../typography';
import {colors} from '@knitto/styles';
import type {RadioProps} from './types.d';

const RADIO_DIMENSIONS = {
  small: {
    boxSize: 20,
    dotSize: 10,
  },
  medium: {
    boxSize: 24,
    dotSize: 12,
  },
  large: {
    boxSize: 28,
    dotSize: 14,
  },
};

const Radio: React.FC<RadioProps> = ({
  value = false,
  onValueChange,
  size = 'medium',
  disabled = false,
  children,
  labelPosition = 'right',
  style,
  ...rest
}) => {
  const dimensions = RADIO_DIMENSIONS[size];

  const handleInternalPress = () => {
    if (onValueChange) {
      const text = typeof children === 'string' ? children : undefined;
      onValueChange(!value, text);
    }
  };

  const {onPress, ...otherRest} = rest;

  const radioStyle = {
    borderColor: value ? colors['navy-100'] : '#D2D5DA',
    backgroundColor: value ? colors['navy-100'] : colors['white-100'],
  };

  const radioComponent = (
    <View
      style={[
        styles.outerCircle,
        {
          width: dimensions.boxSize,
          height: dimensions.boxSize,
          borderRadius: dimensions.boxSize / 2,
        },
        radioStyle,
        disabled && styles.disabled,
      ]}>
      <View
        style={[
          styles.innerCircle,
          {
            width: dimensions.dotSize,
            height: dimensions.dotSize,
            borderRadius: dimensions.dotSize / 2,
          },
        ]}
      />
    </View>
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
      style={[
        styles.container,
        {flexDirection: labelPosition === 'left' ? 'row-reverse' : 'row'},
        style,
      ]}
      disabled={disabled}
      onPress={onPress || handleInternalPress}
      {...otherRest}>
      {radioComponent}
      {labelComponent}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  outerCircle: {
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCircle: {
    backgroundColor: colors['white-100'],
  },
  label: {
    color: colors['black-100'],
  },
  disabled: {
    opacity: 0.6,
  },
  disabledText: {
    opacity: 0.6,
  },
});

export default Radio;
