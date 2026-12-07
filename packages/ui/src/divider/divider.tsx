import React from 'react';
import {View, StyleSheet, ViewStyle} from 'react-native';
import {colors} from '@knitto/styles';
import Typography from '../typography';
import Svg, {Line} from 'react-native-svg';
import type {DividerProps, DividerSize} from './types';

const sizeStyles: Record<DividerSize, {thickness: number}> = {
  thin: {thickness: 1},
  medium: {thickness: 2},
  thick: {thickness: 4},
};

const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  type = 'line',
  size = 'thin',
  color = colors['greyish-semi-dark'],
  dashLength = 8,
  dashSpacing = 4,
  length,
  margin,
  marginHorizontal,
  marginVertical,
  marginTop,
  marginBottom,
  marginLeft,
  marginRight,
  style,
  label,
  labelStyle,
  labelPosition = 'center',
  ...rest
}) => {
  const isHorizontal = orientation === 'horizontal';
  const thickness = sizeStyles[size].thickness;

  // resolve color custom: jika key palette dipakai, else gunakan langsung
  const resolvedColor = (colors as Record<string, string>)[color] ?? color;

  // Konfigurasi margin
  const marginStyles: ViewStyle = {
    ...(margin !== undefined && {margin}),
    ...(marginHorizontal !== undefined && {marginHorizontal}),
    ...(marginVertical !== undefined && {marginVertical}),
    ...(marginTop !== undefined && {marginTop}),
    ...(marginBottom !== undefined && {marginBottom}),
    ...(marginLeft !== undefined && {marginLeft}),
    ...(marginRight !== undefined && {marginRight}),
  };

  // Style untuk divider tanpa label
  let dividerStyle: ViewStyle = {
    ...marginStyles,
  };

  if (type === 'line') {
    dividerStyle = {
      ...dividerStyle,
      ...(isHorizontal
        ? {
            backgroundColor: resolvedColor,
            height: thickness,
            width: (length as any) || '100%',
          }
        : {
            backgroundColor: resolvedColor,
            width: thickness,
            height: (length as any) || '100%',
          }),
    };
  } else {
    dividerStyle = {
      ...dividerStyle,
      ...(isHorizontal
        ? {
            width: (length as any) || '100%',
            borderBottomWidth: thickness,
            borderBottomColor: resolvedColor,
            borderStyle: 'dashed',
          }
        : {
            height: (length as any) || '100%',
            borderRightWidth: thickness,
            borderRightColor: resolvedColor,
            borderStyle: 'dashed',
          }),
    };
  }

  // Jika tidak ada label, return divider sederhana
  if (!label) {
    if (type === 'dashed') {
      // Custom dashed line dengan SVG untuk mendukung dashLength dan dashSpacing
      if (isHorizontal) {
        return (
          <Svg
            width={length || '100%'}
            height={thickness}
            style={[marginStyles, style]}>
            <Line
              x1={0}
              y1={thickness / 2}
              x2={typeof length === 'number' ? length : '100%'}
              y2={thickness / 2}
              stroke={resolvedColor}
              strokeWidth={thickness}
              strokeDasharray={[dashLength, dashSpacing]}
            />
          </Svg>
        );
      } else {
        return (
          <Svg
            width={thickness}
            height={length || '100%'}
            style={[marginStyles, style]}>
            <Line
              x1={thickness / 2}
              y1={0}
              x2={thickness / 2}
              y2={typeof length === 'number' ? length : '100%'}
              stroke={resolvedColor}
              strokeWidth={thickness}
              strokeDasharray={[dashLength, dashSpacing]}
            />
          </Svg>
        );
      }
    }
    // Solid line fallback
    return <View style={[dividerStyle, style]} {...rest} />;
  }

  // Jika ada label, render divider dengan label
  if (isHorizontal) {
    return (
      <View
        style={[styles.horizontalLabelContainer, marginStyles, style]}
        {...rest}>
        {labelPosition === 'left' && (
          <>
            <Typography size="reportContent" style={[styles.label, labelStyle]}>
              {label}
            </Typography>
            <View
              style={[
                styles.horizontalLine,
                {backgroundColor: resolvedColor, height: thickness},
              ]}
            />
          </>
        )}

        {labelPosition === 'center' && (
          <>
            <View
              style={[
                styles.horizontalLine,
                {backgroundColor: resolvedColor, height: thickness},
              ]}
            />
            <Typography size="reportContent" style={[styles.label, labelStyle]}>
              {label}
            </Typography>
            <View
              style={[
                styles.horizontalLine,
                {backgroundColor: resolvedColor, height: thickness},
              ]}
            />
          </>
        )}

        {labelPosition === 'right' && (
          <>
            <View
              style={[
                styles.horizontalLine,
                {backgroundColor: resolvedColor, height: thickness},
              ]}
            />
            <Typography size="reportContent" style={[styles.label, labelStyle]}>
              {label}
            </Typography>
          </>
        )}
      </View>
    );
  } else {
    // Vertical divider dengan label
    return (
      <View
        style={[styles.verticalLabelContainer, marginStyles, style]}
        {...rest}>
        {labelPosition === 'top' && (
          <>
            <Typography
              size="reportContent"
              style={[styles.verticalLabel, labelStyle]}>
              {label}
            </Typography>
            <View
              style={[
                styles.verticalLine,
                {backgroundColor: resolvedColor, width: thickness},
              ]}
            />
          </>
        )}

        {labelPosition === 'center' && (
          <>
            <View
              style={[
                styles.verticalLine,
                {backgroundColor: resolvedColor, width: thickness},
              ]}
            />
            <Typography
              size="reportContent"
              style={[styles.verticalLabel, labelStyle]}>
              {label}
            </Typography>
            <View
              style={[
                styles.verticalLine,
                {backgroundColor: resolvedColor, width: thickness},
              ]}
            />
          </>
        )}

        {labelPosition === 'bottom' && (
          <>
            <View
              style={[
                styles.verticalLine,
                {backgroundColor: resolvedColor, width: thickness},
              ]}
            />
            <Typography
              size="reportContent"
              style={[styles.verticalLabel, labelStyle]}>
              {label}
            </Typography>
          </>
        )}
      </View>
    );
  }
};

const styles = StyleSheet.create({
  horizontalLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  verticalLabelContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    height: '100%',
  },
  horizontalLine: {
    flex: 1,
  },
  verticalLine: {
    flex: 1,
  },
  label: {
    paddingHorizontal: 8,
    color: colors['black-40'],
  },
  verticalLabel: {
    paddingVertical: 8,
    color: colors['black-40'],
  },
});

export default Divider;
