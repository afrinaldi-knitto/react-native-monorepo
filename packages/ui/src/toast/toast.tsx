import React from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import Typography from '../typography';
import Badge from '../badge';
import CloseIcon from '../icon/close';
import {colors} from '@knitto/styles';
import type {ToastProps, ToastType, ToastRounded} from './types';
import type {TypographySize} from '../typography/types.d';

const toastTypeConfig = {
  success: {
    backgroundColor: '#2AC441',
    borderColor: '#27982B',
    label: 'Success',
  },
  info: {
    backgroundColor: colors['steel-blue-60'],
    borderColor: colors['steel-blue-100'],
    label: 'Info',
  },
  warning: {
    backgroundColor: colors['burnt-orange-60'],
    borderColor: colors['burnt-orange-100'],
    label: 'Warning',
  },
  error: {
    backgroundColor: '#D43B3B',
    borderColor: '#882426',
    label: 'Error',
  },
};

const toastSizeConfig = {
  paddingVertical: 8,
  paddingHorizontal: 8,
  typographySize: 'paragraph' as TypographySize,
  labelTypographySize: 'reportContent' as TypographySize,
};

const roundedConfig = {
  none: 0,
  tiny: 2,
  small: 4,
  medium: 8,
  large: 12,
  full: 999,
};

const ToastComponent = ({
  type = 'info',
  backgroundColor,
  borderColor,
  textColor = colors['white-100'],
  hiddenLabel = false,
  labelText,
  children,
  rounded = 'full',
  useAction = false,
  onActionClicked,
  onDismiss,
}: ToastProps) => {
  const validType = toastTypeConfig[type as ToastType] ? type : 'info';
  const validRounded =
    roundedConfig[rounded as ToastRounded] !== undefined ? rounded : 'full';

  const config = toastTypeConfig[validType as ToastType];
  const sizeStyle = toastSizeConfig;
  const borderRadius = roundedConfig[validRounded as ToastRounded];

  const finalBackgroundColor = backgroundColor || config.backgroundColor;
  const finalBorderColor = borderColor || config.borderColor;
  const finalLabelText = labelText || config.label;

  const handleActionClick = () => {
    try {
      onActionClicked?.();
      onDismiss?.();
    } catch (error) {
      onDismiss?.();
    }
  };

  return (
    <View
      style={[
        styles.toast,
        {
          backgroundColor: finalBackgroundColor,
          borderColor: finalBorderColor,
          borderRadius,
          paddingVertical: sizeStyle.paddingVertical,
          paddingHorizontal: sizeStyle.paddingHorizontal,
        },
      ]}>
      {!hiddenLabel && (
        <View style={styles.labelBadge}>
          <Badge
            size="small"
            rounded={rounded}
            backgroundColor={finalBorderColor}
            textColor={textColor}>
            {finalLabelText}
          </Badge>
        </View>
      )}

      <Typography
        size={sizeStyle.typographySize}
        style={[
          styles.message,
          {
            color: textColor,
            marginStart: hiddenLabel ? 0 : 8,
          },
        ]}>
        {children}
      </Typography>

      {useAction && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleActionClick}
          activeOpacity={0.7}>
          <CloseIcon color={textColor} size={16} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 40,
  },
  labelBadge: {
    flexShrink: 0,
    alignSelf: 'center',
  },
  message: {
    flex: 1,
    textAlign: 'left',
    flexWrap: 'wrap',
  },
  actionButton: {
    marginStart: 8,
    padding: 4,
    alignSelf: 'center',
  },
});

export const Toast = React.memo(ToastComponent);
