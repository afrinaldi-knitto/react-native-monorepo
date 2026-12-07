import type {StyleProp, TextStyle, ViewStyle} from 'react-native';

export interface KNUIProps {
  children: string;
  style?: StyleProp<ViewStyle>;
  styleText?: StyleProp<TextStyle>;
  /** Base docs URL provided by the host app (e.g. Config.DOCUMENTATION_URL). */
  documentationBaseUrl?: string;
  /** Host callback when opening the link fails. */
  onOpenFailed?: (message: string) => void;
}
