import React from 'react';
import {View, StyleSheet, Pressable, ViewStyle} from 'react-native';
import type {CardProps, CardRounded} from './types';

const roundedStyles: Record<CardRounded, ViewStyle> = {
  none: {borderRadius: 0},
  tiny: {borderRadius: 2},
  small: {borderRadius: 4},
  medium: {borderRadius: 8},
  large: {borderRadius: 16},
  full: {borderRadius: 999},
};

const Card: React.FC<CardProps> = ({
  header,
  children,
  footer,
  style,
  rounded = 'large',
  ...pressableProps
}) => {
  const roundStyle = roundedStyles[rounded];

  return (
    <Pressable
      style={[styles.pressableContainer, roundStyle]}
      {...pressableProps}>
      <View style={[styles.cardContainer, roundStyle, style]}>
        {header && <View>{header}</View>}
        {children}
        {footer && <View>{footer}</View>}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pressableContainer: {},
  cardContainer: {
    backgroundColor: 'white',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    overflow: 'hidden',
    flexDirection: 'column',
  },
});

export default Card;
