import type { TextProps, StyleProp, TextStyle } from 'react-native';

export type TypographySize =
  | 'displayLarge'
  | 'displayMedium'
  | 'displaySmall'
  | 'headlineLarge'
  | 'headlineMedium'
  | 'headlineSmall'
  | 'titleLarge'
  | 'titleMedium'
  | 'titleSmall'
  | 'bodyLarge'
  | 'bodyMedium'
  | 'bodySmall'
  | 'labelLarge'
  | 'labelMedium'
  | 'labelSmall'
  | 'h4'
  | 'h4_bold'
  | 'paragraph'
  | 'reportTitle'
  | 'button'
  | 'strong'
  | 'reportContent'
  | 'description';

export interface TypographyProps extends TextProps {
  size?: TypographySize;
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}
