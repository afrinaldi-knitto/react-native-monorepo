import React from 'react';
import {StyleSheet, Pressable, View} from 'react-native';
import Typography from '../typography';
import {colors} from '@knitto/styles';
import CheckIcon from '../icon/check';
import type {CheckboxProps} from './types.d';

const CHECKBOX_DIMENSIONS = {
  small: {
    boxSize: 20,
    iconSize: 14,
  },
  medium: {
    boxSize: 24,
    iconSize: 18,
  },
  large: {
    boxSize: 28,
    iconSize: 22,
  },
};

const Checkbox: React.FC<CheckboxProps> = ({
  value,
  onValueChange,
  size = 'medium',
  disabled = false,
  children,
  labelPosition = 'right',
  style,
  ...rest
}) => {
  const dimensions = CHECKBOX_DIMENSIONS[size];

  const handlePress = () => {
    if (!disabled) {
      onValueChange(!value);
    }
  };

  const boxStyle = {
    width: dimensions.boxSize,
    height: dimensions.boxSize,
    backgroundColor: value ? colors['navy-100'] : colors['white-100'],
    borderColor: value ? colors['navy-100'] : '#D2D5DA',
  };

  const checkComponent = (
    <View style={[styles.box, boxStyle, disabled && styles.disabled]}>
      {value && (
        <CheckIcon size={dimensions.iconSize} color={colors['white-100']} />
      )}
    </View>
  );

  const labelComponent = children ? (
    <Typography
      style={[styles.label, disabled && styles.disabledText]}
      size={size === 'small' ? 'reportContent' : 'description'}>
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
      {checkComponent}
      {labelComponent}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  box: {
    borderRadius: 4,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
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

export default Checkbox;
