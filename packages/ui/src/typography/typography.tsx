import React from 'react';
import {Text, StyleSheet} from 'react-native';
import type {TypographyProps} from './types.d';

const Typography: React.FC<TypographyProps> = ({
  size = 'bodyMedium',
  style,
  children,
  ...rest
}) => {
  return (
    <Text style={[typographyStyles[size], style]} {...rest}>
      {children}
    </Text>
  );
};

export const typographyStyles = StyleSheet.create({
  displayLarge: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 57,
    lineHeight: 64,
    letterSpacing: -0.25,
  },
  displayMedium: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 45,
    lineHeight: 52,
    letterSpacing: 0,
  },
  displaySmall: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: 0,
  },
  headlineLarge: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: 0,
  },
  headlineMedium: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: 0,
  },
  headlineSmall: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: 0,
  },
  titleLarge: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: 0,
  },
  titleMedium: {
    fontFamily: 'OpenSans-Medium',
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0.15,
  },
  titleSmall: {
    fontFamily: 'OpenSans-Medium',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  bodyLarge: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0.5,
  },
  bodyMedium: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.25,
  },
  bodySmall: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.4,
  },
  labelLarge: {
    fontFamily: 'OpenSans-Medium',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  labelMedium: {
    fontFamily: 'OpenSans-Medium',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.5,
  },
  labelSmall: {
    fontFamily: 'OpenSans-Medium',
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.5,
  },
  h4: {
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 20,
    lineHeight: 30, // 150% dari 20px
    letterSpacing: 0,
  },
  h4_bold: {
    fontFamily: 'OpenSans-ExtraBold',
    fontSize: 20,
    lineHeight: 30, // 150% dari 20px
    letterSpacing: 0,
  },
  paragraph: {
    fontFamily: 'SourceSansPro-Regular',
    fontSize: 16,
    lineHeight: 24, // 150% dari 16px
    letterSpacing: 0.24, // 1.5% dari 16px
  },
  reportTitle: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 13,
    lineHeight: 19.55, // 150% dari 13px
    letterSpacing: 0,
  },
  button: {
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 14,
    lineHeight: 21, // 150% dari 14px
    letterSpacing: 0.28, // 2% dari 14px
  },
  strong: {
    fontFamily: 'SourceSansPro-Bold',
    fontSize: 16,
    lineHeight: 24, // 150% dari 16px
    letterSpacing: 0.16, // 1% dari 16px
  },
  reportContent: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 13,
    lineHeight: 19.5, // 150% dari 13px
    letterSpacing: 0,
  },
  description: {
    fontFamily: 'OpenSans-Regular',
    fontSize: 14,
    lineHeight: 21, // 150% dari 14px
    letterSpacing: 0.28, // 2% dari 14px
  },
});

export default Typography;
