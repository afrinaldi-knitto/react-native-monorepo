import React from 'react';
import {View, StyleSheet, ViewStyle} from 'react-native';
import Typography from '../typography';
import {colors} from '@knitto/styles';
import type {BadgeProps, BadgeSize, BadgeRounded} from './types.d';
import type {TypographySize} from '../typography/types.d';

const sizeStyles: Record<BadgeSize, ViewStyle> = {
  small: {paddingVertical: 2, paddingHorizontal: 6},
  medium: {paddingVertical: 4, paddingHorizontal: 8},
  large: {paddingVertical: 6, paddingHorizontal: 10},
};

const roundedStyles: Record<BadgeRounded, ViewStyle> = {
  none: {borderRadius: 0},
  tiny: {borderRadius: 2},
  small: {borderRadius: 4},
  medium: {borderRadius: 8},
  large: {borderRadius: 16},
  full: {borderRadius: 999},
};

const Badge: React.FC<BadgeProps> = ({
  size = 'medium',
  rounded = 'medium',
  backgroundColor = colors['navy-100'],
  textColor = colors['white-100'],
  backgroundStyle,
  textStyle,
  children,
  position = 'center',
  LeftIcon,
  RightIcon,
}) => {
  const getTypographySize = (): TypographySize => {
    switch (size) {
      case 'small':
        return 'reportContent';
      case 'medium':
        return 'description';
      case 'large':
        return 'paragraph';
      default:
        return 'reportContent';
    }
  };

  const containerStyles = [
    styles.container,
    sizeStyles[size],
    roundedStyles[rounded],
    {backgroundColor},
    styles[position],
    backgroundStyle,
  ];

  return (
    <View style={containerStyles}>
      {LeftIcon && <View style={styles.iconContainer}>{LeftIcon}</View>}
      <Typography
        size={getTypographySize()}
        style={[
          styles.text,
          {color: textColor},
          LeftIcon && styles.textWithLeftIcon,
          RightIcon && styles.textWithRightIcon,
          textStyle,
        ]}>
        {children}
      </Typography>
      {RightIcon && <View style={styles.iconContainer}>{RightIcon}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  text: {
    textAlign: 'center',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  textWithLeftIcon: {
    marginLeft: 4,
  },
  textWithRightIcon: {
    marginRight: 4,
  },
  left: {
    justifyContent: 'flex-start',
  },
  right: {
    justifyContent: 'flex-end',
  },
  center: {
    justifyContent: 'center',
  },
});

export default Badge;
