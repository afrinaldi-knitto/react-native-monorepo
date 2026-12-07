import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  View,
  ViewStyle,
} from 'react-native';
import Typography from '../typography';
import {colors} from '@knitto/styles';
import type {ButtonProps, ButtonSize, ButtonRounded} from './types.d';
import type {TypographySize} from '../typography/types.d';

const sizeStyles: Record<ButtonSize, ViewStyle> = {
  tiny: {paddingVertical: 4, paddingHorizontal: 8},
  small: {paddingVertical: 6, paddingHorizontal: 12},
  medium: {paddingVertical: 10, paddingHorizontal: 14},
  large: {paddingVertical: 12, paddingHorizontal: 16},
  giant: {paddingVertical: 16, paddingHorizontal: 24},
};

const roundedStyles: Record<ButtonRounded, ViewStyle> = {
  none: {borderRadius: 0},
  small: {borderRadius: 4},
  medium: {borderRadius: 8},
  large: {borderRadius: 12},
  full: {borderRadius: 999},
};

const Button: React.FC<ButtonProps> = ({
  size = 'medium',
  color = 'navy-100',
  variant = 'filled',
  rounded = 'medium',
  disabled = false,
  loading = false,
  children,
  textColor,
  textSize,
  styleButton,
  styleText,
  styleDisabled,
  LeftIcon,
  RightIcon,
  Icon,
  badge,
  ...rest
}) => {
  const isOutlined = variant === 'outlined';
  const isColorLight = color.includes('greyish') || color.includes('white');

  const getTextColor = () => {
    if (disabled) {
      return colors['black-40'];
    }
    if (textColor) {
      return colors[textColor];
    }
    if (isOutlined) {
      return colors[color];
    }
    if (isColorLight) {
      return colors['black-100'];
    }
    return colors['white-100'];
  };

  const getActivityIndicatorColor = () => {
    if (isOutlined) {
      return colors[color];
    }
    if (isColorLight) {
      return colors['black-100'];
    }
    return colors['white-100'];
  };

  const getTypographySize = (): TypographySize => {
    switch (size) {
      case 'tiny':
        return 'button';
      case 'small':
        return 'button';
      case 'medium':
        return 'labelLarge';
      case 'large':
        return 'labelLarge';
      case 'giant':
        return 'bodyLarge';
      default:
        return 'button';
    }
  };

  const buttonStyles = [
    styles.base,
    sizeStyles[size],
    roundedStyles[rounded],
    isOutlined
      ? {...styles.outlined, borderColor: colors[color]}
      : {...styles.filled, backgroundColor: colors[color]},
    disabled &&
      (styleDisabled
        ? styleDisabled
        : isOutlined
        ? styles.disabledOutlined
        : styles.disabledFilled),
    styleButton,
  ];

  const renderBadge = () => {
    if (typeof badge !== 'number') {
      return null;
    }
    const badgeText = badge > 99 ? '99+' : badge.toString();
    const isMoreThan99 = badge > 99;

    return (
      <View style={styles.badgeContainer}>
        <Typography
          size="labelSmall"
          style={[styles.badgeText, isMoreThan99 && {fontSize: 8}]}>
          {badgeText}
        </Typography>
      </View>
    );
  };

  const content = (
    <>
      {loading ? (
        <ActivityIndicator color={getActivityIndicatorColor()} size="small" />
      ) : (
        <>
          {Icon && !children ? (
            Icon
          ) : (
            <View style={styles.contentWrapper}>
              {LeftIcon}
              {children && (
                <Typography
                  size={textSize || getTypographySize()}
                  style={[
                    styles.text,
                    {color: getTextColor()},
                    LeftIcon && {marginLeft: 8},
                    RightIcon && {marginRight: 8},
                    styleText,
                  ]}>
                  {children}
                </Typography>
              )}
              {RightIcon}
            </View>
          )}
        </>
      )}
    </>
  );

  return (
    <TouchableOpacity
      style={buttonStyles}
      disabled={disabled || loading}
      {...rest}>
      {content}
      {renderBadge()}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  contentWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: {
    borderWidth: 0,
    borderColor: 'transparent',
  },
  outlined: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  disabledFilled: {
    backgroundColor: colors['greyish-down'],
    borderColor: colors['greyish-down'],
  },
  disabledOutlined: {
    borderColor: colors['greyish-down'],
  },
  text: {
    textAlign: 'center',
  },
  badgeContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
    transform: [{translateX: 11}, {translateY: -10}],
    backgroundColor: colors['burnt-orange-100'],
    borderRadius: 99,
    height: 22,
    width: 22,
    paddingStart: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    borderWidth: 1,
    borderColor: colors['white-100'],
  },
  badgeText: {
    color: colors['white-100'],
    fontWeight: 'bold',
    width: '100%',
    textAlign: 'center',
  },
});

export default Button;
